import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  FlatList,
  Image,
  ImageBackground,
  Modal,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import {
  ChannelProfileType,
  ClientRoleType,
  RtcSurfaceView,
  RtcTextureView,
} from 'react-native-agora';
import InCallManager from 'react-native-incall-manager';
import privateAPI from '../api/privateAPI';
import { Images } from '../constants/assetsImports';
import { useCall } from '../context/CallContext';
import { destroyAgoraEngine, initAgoraEngine } from './AgoraEngine';
import { requestAgoraPermissions } from './requestPermissions';

export default function AudioCall() {
  const { callState, resetCall } = useCall();
  const { channel, token, isCaller, localUid, remoteName, remoteAvatar } = callState;

  const navigation = useNavigation();
  const engineRef = useRef(null);

  const [remoteUids, setRemoteUids] = useState([]);
  const remoteUidsRef = useRef([]);

  const [isMuted, setIsMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [callDuration, setCallDuration] = useState(0);
  const [remoteMutedMap, setRemoteMutedMap] = useState({});
  const [networkQuality, setNetworkQuality] = useState(null);
  const [volumeLevel, setVolumeLevel] = useState(0);

  // Video mode
  const [isVideoMode, setIsVideoMode] = useState(false);
  const [remoteVideoUids, setRemoteVideoUids] = useState({});
  const [isLocalFullScreen, setIsLocalFullScreen] = useState(false);

  // Add user modal
  const [showAddUser, setShowAddUser] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [loadingContacts, setLoadingContacts] = useState(false);

  const wave1 = useRef(new Animated.Value(0)).current;
  const wave2 = useRef(new Animated.Value(0)).current;
  const wave3 = useRef(new Animated.Value(0)).current;
  const timerRef = useRef(null);

  const isConnected = remoteUids.length > 0;
  const { width: SW, height: SH } = Dimensions.get('window');

  const frozenRemoteNameRef = useRef(remoteName);
  const frozenRemoteAvatarRef = useRef(remoteAvatar);
  const pipPosition = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const pipPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pipPosition.setOffset({
          x: pipPosition.x._value,
          y: pipPosition.y._value,
        });
        pipPosition.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event(
        [null, { dx: pipPosition.x, dy: pipPosition.y }],
        { useNativeDriver: false } // ← must stay false for PanResponder event mapping
      ),

      onPanResponderRelease: (_, gesture) => {
        pipPosition.flattenOffset();

        // Snap left or right relative to base position
        const snapX = gesture.moveX < SW / 2
          ? -(SW - 126 - 16)   // snap to left edge
          : 0;                  // snap back to right edge (original position)

        const currentY = pipPosition.y._value;
        const clampedY = Math.max(-40, Math.min(SH - 280, currentY));

        Animated.spring(pipPosition, {
          toValue: { x: snapX, y: clampedY },
          useNativeDriver: true,  // ✅ now works with useNativeDriver: true
          friction: 7,
        }).start();
      },

    })
  ).current;
  /* ── TIMER ── */
  useEffect(() => {
    if (isConnected) {
      timerRef.current = setInterval(() => setCallDuration(p => p + 1), 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [isConnected]);

  const formatTime = s => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m < 10 ? '0' : ''}${m}:${sec < 10 ? '0' : ''}${sec}`;
  };

  /* ── INCALL MANAGER ── */
  useEffect(() => {
    if (isCaller && !isConnected) {
      InCallManager.start({ media: 'audio' });
      InCallManager.startRingback();
    }
    if (isConnected) InCallManager.stopRingback();
    return () => {
      InCallManager.stopRingback();
      InCallManager.stop();
    };
  }, [isCaller, isConnected]);

  /* ── WAVE ANIMATION ── */
  useEffect(() => {
    const normalized = Math.min(volumeLevel / 200, 1);
    Animated.parallel([
      Animated.timing(wave1, { toValue: normalized, duration: 150, useNativeDriver: true }),
      Animated.timing(wave2, { toValue: normalized * 0.8, duration: 200, useNativeDriver: true }),
      Animated.timing(wave3, { toValue: normalized * 0.6, duration: 250, useNativeDriver: true }),
    ]).start();
  }, [volumeLevel]);

  /* ── 30s TIMEOUT ── */
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (remoteUids.length === 0) {
        Alert.alert('No Answer', `${frozenRemoteNameRef.current || 'The user'} didn't pick up.`);
        privateAPI.post('/api/call/end', {
          userId: localUid,
          channelName: channel,
          status: 'missed',
        }).catch(console.log);
        InCallManager.stopRingback();
        InCallManager.stop();
        engineRef.current?.leaveChannel();
        resetCall();
        navigation.goBack();
      }
    }, 30000);
    return () => clearTimeout(timeout);
  }, [remoteUids]);

  useEffect(() => {
    if (anyRemoteHasVideo && !isVideoMode) {
      setIsVideoMode(true);
    }
    if (!anyRemoteHasVideo && isVideoMode && !remoteUids.some(uid => remoteVideoUids[Number(uid)])) {
      setIsVideoMode(false);
    }
  }, [anyRemoteHasVideo]);

  /* ── AGORA SETUP ── */
  useEffect(() => {
    const startCall = async () => {
      await requestAgoraPermissions();
      const engine = initAgoraEngine();
      engineRef.current = engine;

      engine.registerEventHandler({
        onJoinChannelSuccess: () => {
          console.log('✅ Joined channel');
          // ✅ Force subscribe to ALL remote video streams on join
          remoteUidsRef.current.forEach(uid => {
            engineRef.current?.muteRemoteVideoStream(Number(uid), false);
          });
        },
        onUserJoined: (_conn, uid) => {
          const numUid = Number(uid); // ✅ force Number
          remoteUidsRef.current = [...new Set([...remoteUidsRef.current, numUid])];
          setRemoteUids([...remoteUidsRef.current]);
          InCallManager.stopRingback();
          engineRef.current?.muteRemoteVideoStream(numUid, false);
        },

        onUserOffline: (_conn, uid) => {
          remoteUidsRef.current = remoteUidsRef.current.filter(id => id !== uid);
          setRemoteUids([...remoteUidsRef.current]);
          if (remoteUidsRef.current.length === 0) {
            InCallManager.stop();
            resetCall();
            navigation.goBack();
            setTimeout(() => Alert.alert('Call ended'), 300);
          }
        },

        onUserMuteAudio: (_conn, uid, muted) => {
          setRemoteMutedMap(prev => ({ ...prev, [uid]: muted }));
        },

        // ✅ Fires when remote user calls enableLocalVideo(true/false)
        onUserEnableLocalVideo: (_conn, uid, enabled) => {
          console.log(`📹 onUserEnableLocalVideo uid=${uid} enabled=${enabled}`);
          const numUid = Number(uid);
          setRemoteVideoUids(prev => ({ ...prev, [numUid]: enabled }));
          // Force subscribe/unsubscribe
          engineRef.current?.muteRemoteVideoStream(numUid, !enabled);
        },

        onVideoPublishStateChanged: (_source, _conn, oldState, newState) => {
          console.log(`📹 Video publish: ${oldState} → ${newState}`);
        },

        onLocalVideoStateChanged: (_source, state, error) => {
          console.log(`📷 Local video state: ${state}, error: ${error}`);
        },

        onNetworkQuality: (_conn, _local, remoteQ) => setNetworkQuality(remoteQ),

        onAudioVolumeIndication: (_conn, speakers) => {
          if (!speakers?.length) return;
          speakers.forEach(s => { if (s.uid !== 0) setVolumeLevel(s.volume); });
        },
        onError: (errorCode) => {
          console.log('❌ AGORA ERROR:', errorCode);
        },

        onWarning: (warnCode) => {
          console.log('⚠️ AGORA WARNING:', warnCode);
        },
      });

      // ✅ CORRECT ORDER:
      // 1. Audio only first
      engine.enableAudio();
      engine.enableAudioVolumeIndication(200, 3, false);
      engine.setEnableSpeakerphone(true);

      // 2. Join channel as audio-only
      engine.joinChannel(token, channel, Number(localUid), {
        channelProfile: ChannelProfileType.ChannelProfileCommunication,
        clientRoleType: ClientRoleType.ClientRoleBroadcaster,
        publishMicrophoneTrack: true,
        publishCameraTrack: false,
        autoSubscribeAudio: true,
        autoSubscribeVideo: true,
      });

      // 3. ✅ Enable video module AFTER joining — this is the key fix
      // Doing it after joinChannel prevents the publish state conflict
      engine.enableVideo();
      engine.enableLocalVideo(false); // camera off by default
    };


    startCall();
    return () => {
      engineRef.current?.leaveChannel();
      destroyAgoraEngine();
    };
  }, [channel, token, localUid]);

  const toggleVideoMode = () => {
    const engine = engineRef.current;
    if (!engine) return;

    if (!isVideoMode) {
      engine.enableLocalVideo(true);      // ✅ triggers onUserEnableLocalVideo on receiver
      engine.startPreview();
      engine.updateChannelMediaOptions({
        publishCameraTrack: true,
        publishMicrophoneTrack: true,
      });
    } else {
      engine.enableLocalVideo(false);     // ✅ triggers onUserEnableLocalVideo(false) on receiver
      engine.updateChannelMediaOptions({
        publishCameraTrack: false,
        publishMicrophoneTrack: true,
      });
      engine.stopPreview();
      setIsLocalFullScreen(false);
    }

    setIsVideoMode(prev => !prev);
  };




  /* ── ADD USER ── */
  const openAddUser = async () => {
    setShowAddUser(true);
    setLoadingContacts(true);
    try {
      const res = await privateAPI.get('/chat/getAllUser');
      const allUsers = Array.isArray(res.data) ? res.data : [];
      const filtered = allUsers.filter(
        u => !remoteUids.includes(u.userId) && u.userId !== Number(localUid)
      );
      setContacts(filtered);
    } catch (e) {
      console.log('❌ Contacts fetch error:', e);
    }
    setLoadingContacts(false);
  };

  const toggleSelectUser = userId => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const inviteSelected = async () => {
    if (selectedUsers.length === 0) return;
    try {
      await Promise.all(
        selectedUsers.map(async userId => {
          const tokenRes = await privateAPI.post('/agora/rtc-token', {
            userId: String(userId),
            channelName: channel,
            expirationTimeInSeconds: 3600,
          });
          await privateAPI.post('/api/call/start', {
            callerId: Number(localUid),
            receiverId: Number(userId),
            callType: 'voice',
            channelName: channel,
            rtcToken: tokenRes.data?.data,
          });
        })
      );
      setShowAddUser(false);
      setSelectedUsers([]);
      Alert.alert('✅ Invited!');
    } catch (e) {
      Alert.alert('Failed to invite');
    }
  };

  /* ── CONTROLS ── */
  const toggleMute = () => {
    engineRef.current?.muteLocalAudioStream(!isMuted);
    setIsMuted(!isMuted);
  };

  const toggleSpeaker = () => {
    engineRef.current?.setEnableSpeakerphone(!speakerOn);
    setSpeakerOn(!speakerOn);
  };

  const switchCamera = () => engineRef.current?.switchCamera();

  const endCall = () => {
    const status = isConnected ? 'ended' : 'rejected';
    InCallManager.stopRingback();
    InCallManager.stop();
    engineRef.current?.leaveChannel();
    resetCall();
    navigation.goBack();
    privateAPI.post('/api/call/end', {
      userId: localUid,
      channelName: channel,
      status,
    }).catch(console.log);
  };

  const getAvatarSource = () => {
    const av = frozenRemoteAvatarRef.current;
    return typeof av === 'string' && av.trim() ? { uri: av } : Images.profile3d;
  };

  const anyRemoteHasVideo = remoteUids.some(uid => remoteVideoUids[Number(uid)] === true);

  console.log('🖥 RENDER — anyRemoteHasVideo:', anyRemoteHasVideo,
    '| remoteUids:', remoteUids,
    '| remoteVideoUids:', JSON.stringify(remoteVideoUids));


  /* ══════════════════════════════
     🎨 RENDER
  ══════════════════════════════ */
  return (
    <View style={styles.root}>
      {remoteUids.length > 0 && (
        <RtcSurfaceView
          style={[
            StyleSheet.absoluteFill,
            { opacity: anyRemoteHasVideo && !isLocalFullScreen ? 1 : 0 }
          ]}
          canvas={{ uid: Number(remoteUids[0]), renderMode: 1 }}
        />
      )}

      {/* ✅ Local fullscreen — only when PiP tapped */}
      {isVideoMode && isLocalFullScreen && (
        <RtcTextureView
          style={StyleSheet.absoluteFill}
          canvas={{ uid: 0, renderMode: 1 }}
        />
      )}

      {/* ✅ Audio background — shown when no remote video active */}
      {(!anyRemoteHasVideo || isLocalFullScreen) && (
        <ImageBackground
          source={Images.chat_bgdark}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        >
          <View style={styles.audioContainer}>

            {/* Single remote — avatar + waves */}
            {remoteUids.length <= 1 && (
              <View style={styles.avatarWaveContainer}>
                {[wave1, wave2, wave3].map((wave, i) => (
                  <Animated.View key={`l-${i}`} style={[styles.waveLeft, {
                    opacity: wave.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }),
                    transform: [{
                      scale: wave.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.9 + i * 0.1, 1.3 + i * 0.1],
                      }),
                    }],
                  }]} />
                ))}
                {[wave1, wave2, wave3].map((wave, i) => (
                  <Animated.View key={`r-${i}`} style={[styles.waveRight, {
                    opacity: wave.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }),
                    transform: [{
                      scale: wave.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.9 + i * 0.1, 1.3 + i * 0.1],
                      }),
                    }],
                  }]} />
                ))}
                <Image source={getAvatarSource()} style={styles.avatar} />
              </View>
            )}

            {/* Multi-participant grid in audio mode */}
            {remoteUids.length > 1 && (
              <View style={styles.participantsGrid}>
                {remoteUids.map((uid, index) => (
                  <View key={uid} style={styles.participantTile}>
                    <Image source={Images.profile3d} style={styles.tileAvatar} />
                    {remoteMutedMap[uid] && (
                      <View style={styles.mutedBadge}>
                        <Ionicons name="mic-off" size={11} color="#fff" />
                      </View>
                    )}
                    <Text style={styles.tileName} numberOfLines={1}>
                      User {index + 1}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            <Text style={styles.name}>
              {remoteUids.length > 1
                ? `${remoteUids.length} participants`
                : frozenRemoteNameRef.current || 'Unknown User'}
            </Text>

            {isConnected ? (
              <>
                <Text style={styles.status}>Connected</Text>
                <Text style={styles.timerText}>{formatTime(callDuration)}</Text>
              </>
            ) : (
              <Text style={styles.status}>Calling…</Text>
            )}

          </View>
        </ImageBackground>
      )}

      {/* ══════════════════════════════════════
          LAYER 2: PiP — local or remote thumbnail
          Tapping swaps fullscreen/pip
      ══════════════════════════════════════ */}
      {isVideoMode && (
        <Animated.View
          style={[
            styles.pipWrapper,
            {
              transform: pipPosition.getTranslateTransform(), // ✅ uses translateX/translateY — native driver safe
            },
          ]}
          {...pipPanResponder.panHandlers}
        >
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={0.9}
            onPress={() => setIsLocalFullScreen(p => !p)}
          >
            {isLocalFullScreen ? (
              anyRemoteHasVideo ? (
                <RtcSurfaceView
                  style={StyleSheet.absoluteFill}
                  canvas={{ uid: Number(remoteUids[0]), renderMode: 1 }}
                />
              ) : (
                <View style={styles.pipAvatarContainer}>
                  <Image source={getAvatarSource()} style={styles.pipAvatar} />
                </View>
              )
            ) : (
              <RtcTextureView
                style={StyleSheet.absoluteFill}
                canvas={{ uid: 0, renderMode: 1 }}
              />
            )}
          </TouchableOpacity>
        </Animated.View>
      )}


      {/* ══════════════════════════════════════
          LAYER 3: Name + timer (video mode overlay)
          Only shown when there is video — audio mode has its own name/timer
      ══════════════════════════════════════ */}
      {(anyRemoteHasVideo || isVideoMode) && (
        <View style={styles.videoTopBar}>
          <Text style={styles.videoName}>
            {remoteUids.length > 1
              ? `${remoteUids.length} participants`
              : frozenRemoteNameRef.current || 'Unknown'}
          </Text>
          {isConnected
            ? <Text style={styles.videoTimer}>{formatTime(callDuration)}</Text>
            : <Text style={styles.videoTimer}>Calling…</Text>
          }
        </View>
      )}

      {/* Network badge */}
      {networkQuality != null && (
        <View style={styles.networkBadge}>
          <Text style={styles.networkText}>
            {networkQuality <= 2 ? 'Excellent' : networkQuality <= 4 ? 'Good' : 'Weak'}
          </Text>
        </View>
      )}

      {/* ══════════════════════════════════════
          LAYER 4: Controls — always on top
      ══════════════════════════════════════ */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlBtn} onPress={toggleSpeaker}>
          <Ionicons name={speakerOn ? 'volume-high' : 'volume-mute'} size={26} color="#fff" />
        </TouchableOpacity>

        {isConnected && !isVideoMode && (
          <TouchableOpacity style={styles.controlBtn} onPress={openAddUser}>
            <Ionicons name="person-add" size={26} color="#fff" />
          </TouchableOpacity>
        )}

        {/* Switch camera — only in video mode */}
        {isVideoMode && (
          <TouchableOpacity style={styles.controlBtn} onPress={switchCamera}>
            <Ionicons name="camera-reverse" size={26} color="#fff" />
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.endBtn} onPress={endCall}>
          <Ionicons name="call" size={30} color="#fff"
            style={{ transform: [{ rotate: '135deg' }] }} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlBtn} onPress={toggleMute}>
          <Ionicons name={isMuted ? 'mic-off' : 'mic'} size={26} color="#fff" />
        </TouchableOpacity>

        {/* Video toggle — each device independently controls their own camera */}
        {isConnected && (
          <TouchableOpacity
            style={[styles.controlBtn, isVideoMode && { backgroundColor: '#07a4f5' }]}
            onPress={toggleVideoMode}
          >
            <Ionicons
              name={isVideoMode ? 'videocam' : 'videocam-off'}
              size={26}
              color="#fff"
            />
          </TouchableOpacity>
        )}
      </View>

      {/* ══════════════════════════════════════
          Add User Modal
      ══════════════════════════════════════ */}
      <Modal visible={showAddUser} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add to Call</Text>
              <TouchableOpacity onPress={() => setShowAddUser(false)}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            {loadingContacts ? (
              <Text style={styles.loadingText}>Loading contacts…</Text>
            ) : (
              <FlatList
                data={contacts}
                keyExtractor={item => String(item.id)}
                renderItem={({ item }) => {
                  const isSelected = selectedUsers.includes(item.userId);
                  const alreadyInCall = remoteUids.includes(item.userId);
                  return (
                    <TouchableOpacity
                      style={[styles.contactRow, alreadyInCall && styles.contactDisabled]}
                      onPress={() => !alreadyInCall && toggleSelectUser(item.userId)}
                      disabled={alreadyInCall}
                    >
                      <Image
                        source={item.profilePicUrl ? { uri: item.profilePicUrl } : Images.profile3d}
                        style={styles.contactAvatar}
                      />
                      <Text style={styles.contactName}>{item.userName}</Text>
                      {alreadyInCall ? (
                        <Text style={styles.inCallBadge}>In Call</Text>
                      ) : (
                        <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                          {isSelected && <Ionicons name="checkmark" size={14} color="#fff" />}
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                }}
              />
            )}

            {selectedUsers.length > 0 && (
              <TouchableOpacity style={styles.inviteBtn} onPress={inviteSelected}>
                <Text style={styles.inviteBtnText}>
                  Invite {selectedUsers.length}{' '}
                  {selectedUsers.length === 1 ? 'person' : 'people'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>

    </View>
  );
}


const styles = StyleSheet.create({
  // ── Root
  root: { flex: 1, backgroundColor: '#000' },

  // ── Audio mode
  audioContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },


  // ✅ PiP: explicit pixel dimensions — never flex
  pipWrapper: {
    position: 'absolute',
    top: 60,        // ✅ default starting position
    right: 16,      // ✅ default starting position
    width: 110,
    height: 160,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#fff',
    elevation: 20,
    zIndex: 20,
    backgroundColor: '#1e293b',
  },

  videoTopBar: {
    position: 'absolute',
    top: 50,
    left: 16,
    zIndex: 10,
  },
  videoName: {
    color: '#fff', fontSize: 18, fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  videoTimer: {
    color: '#e2e8f0', fontSize: 13, marginTop: 4,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },

  // ── Shared
  avatar: { width: 140, height: 140, borderRadius: 70, borderWidth: 3, borderColor: '#fff', opacity: 0.9 },
  name: { color: '#fff', fontSize: 22, fontWeight: '700', marginTop: 12 },
  status: { color: '#94a3b8', fontSize: 16, marginTop: 6, marginBottom: 60 },
  timerText: { color: '#fff', fontSize: 14, fontWeight: '600', marginTop: 4, marginBottom: 60 },

  controls: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    width: '100%',
    position: 'absolute',
    bottom: 60,
    paddingHorizontal: 10,
  },
  controlBtn: {
    width: 62, height: 62, borderRadius: 31,
    backgroundColor: 'rgba(30,41,59,0.85)',
    alignItems: 'center', justifyContent: 'center',
  },
  endBtn: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#ef4444',
    alignItems: 'center', justifyContent: 'center', elevation: 5,
  },
  networkBadge: {
    position: 'absolute', top: 60, right: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14,
    zIndex: 30,
  },
  networkText: { color: '#fff', fontSize: 12 },

  // ── Audio waves
  avatarWaveContainer: {
    width: 240, height: 240,
    justifyContent: 'center', alignItems: 'center', marginBottom: 24,
  },
  waveLeft: {
    position: 'absolute', width: 220, height: 220, borderRadius: 110,
    borderLeftWidth: 4, borderColor: '#07a4f5',
    shadowColor: '#07a4f5', shadowOpacity: 1, shadowRadius: 15, elevation: 15,
  },
  waveRight: {
    position: 'absolute', width: 220, height: 220, borderRadius: 110,
    borderRightWidth: 4, borderColor: '#07a4f5',
    shadowColor: '#07a4f5', shadowOpacity: 1, shadowRadius: 15, elevation: 15,
  },

  // ── Multi-participant grid (audio mode)
  participantsGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'center', gap: 16, marginBottom: 24,
  },
  participantTile: {
    width: 100, alignItems: 'center',
    backgroundColor: '#1e293b', borderRadius: 16,
    paddingVertical: 16, position: 'relative',
  },
  tileAvatar: { width: 60, height: 60, borderRadius: 30, marginBottom: 8 },
  tileName: { color: '#e2e8f0', fontSize: 12 },
  mutedBadge: {
    position: 'absolute', bottom: 36, right: 8,
    backgroundColor: '#ef4444', borderRadius: 8, padding: 3,
  },

  // ── Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContainer: {
    backgroundColor: '#1e293b',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingHorizontal: 20, paddingBottom: 40, maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingVertical: 20,
  },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  loadingText: { color: '#94a3b8', textAlign: 'center', marginTop: 20 },
  contactRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#334155',
  },
  contactDisabled: { opacity: 0.4 },
  contactAvatar: { width: 44, height: 44, borderRadius: 22, marginRight: 14 },
  contactName: { flex: 1, color: '#e2e8f0', fontSize: 15 },
  inCallBadge: { color: '#22c55e', fontSize: 12, fontWeight: '600' },
  checkbox: {
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 2, borderColor: '#475569',
    alignItems: 'center', justifyContent: 'center',
  },
  checkboxSelected: { backgroundColor: '#3b82f6', borderColor: '#3b82f6' },
  inviteBtn: {
    backgroundColor: '#3b82f6', borderRadius: 16,
    paddingVertical: 16, alignItems: 'center', marginTop: 16,
  },
  inviteBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  pipAvatarContainer: {
    flex: 1, backgroundColor: '#1e293b',
    alignItems: 'center', justifyContent: 'center',
  },
  pipAvatar: {
    width: 60, height: 60, borderRadius: 30,
  },

});
