import AsyncStorage from '@react-native-async-storage/async-storage';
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

const { width: SW, height: SH } = Dimensions.get('window');

export default function AudioCall() {
  const { callState, resetCall, setCallState } = useCall();
  const {
    channel, token, isCaller, localUid,
    remoteName, remoteAvatar,
    isGroupCall,
    type,
    autoStartVideo
  } = callState;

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

  // ✅ isLocalCameraOn = only tracks THIS device's camera, never affected by remote events
  const [isLocalCameraOn, setIsLocalCameraOn] = useState(false);
  const [remoteVideoUids, setRemoteVideoUids] = useState({});
  const [isLocalFullScreen, setIsLocalFullScreen] = useState(false);

  const [showAddUser, setShowAddUser] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [remoteUserMap, setRemoteUserMap] = useState({});

  const wave1 = useRef(new Animated.Value(0)).current;
  const wave2 = useRef(new Animated.Value(0)).current;
  const wave3 = useRef(new Animated.Value(0)).current;
  const timerRef = useRef(null);

  const isConnected = remoteUids.length > 0;

  // ✅ Derived flags — computed every render, never set via useEffect
  const anyRemoteHasVideo = remoteUids.some(uid => remoteVideoUids[Number(uid)] === true);
  const showRemoteVideo = anyRemoteHasVideo && !isLocalFullScreen;
  const showAudioBg = !anyRemoteHasVideo || isLocalFullScreen;

  const frozenRemoteNameRef = useRef(remoteName);
  const frozenRemoteAvatarRef = useRef(remoteAvatar);
  const groupCallIdRef = useRef(null);

  /* ── SEED REMOTE USER + CACHE OWN INFO ── */
  useEffect(() => {
    const cacheOwnInfo = async () => {
      const name = await AsyncStorage.getItem('username');
      const avatar = await AsyncStorage.getItem('profilePic');
      if (localUid && name) {
        await AsyncStorage.setItem(
          `user_${localUid}`,
          JSON.stringify({ name, avatar: avatar || null })
        );
      }
    };

    if (callState.remoteUid && callState.remoteName) {
      setRemoteUserMap(prev => ({
        ...prev,
        [Number(callState.remoteUid)]: {
          name: callState.remoteName,
          avatar: callState.remoteAvatar || null,
        },
      }));
      AsyncStorage.setItem(
        `user_${callState.remoteUid}`,
        JSON.stringify({ name: callState.remoteName, avatar: callState.remoteAvatar || null })
      );
    }

    cacheOwnInfo();
  }, []);

  useEffect(() => {
    groupCallIdRef.current = callState.groupCallId;
  }, [callState.groupCallId]);

  /* ── PiP DRAG ── */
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
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (_, gesture) => {
        pipPosition.flattenOffset();
        const snapX = gesture.moveX < SW / 2 ? -(SW - 126 - 16) : 0;
        const clampedY = Math.max(-40, Math.min(SH - 280, pipPosition.y._value));
        Animated.spring(pipPosition, {
          toValue: { x: snapX, y: clampedY },
          useNativeDriver: true,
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

  /* ── 30s TIMEOUT — only for 1-to-1 caller ── */
  useEffect(() => {
    if (isGroupCall) return;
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

  /* ── AGORA SETUP ── */
  const isGroupCallRef = useRef(isGroupCall);
  useEffect(() => {
    isGroupCallRef.current = callState.isGroupCall;
  }, [callState.isGroupCall]);

  useEffect(() => {
    console.log('🎯 AudioCall useEffect fired | status:', callState?.status);
    console.log('📦 channel:', channel, '| token:', !!token, '| localUid:', localUid);

    if (!channel || !token || !localUid) {
      console.log('⏳ Skipping — waiting for state. Status was:', callState?.status);
      return;
    }

    const startCall = async () => {
      await requestAgoraPermissions();
      const engine = initAgoraEngine();
      engineRef.current = engine;

      engine.registerEventHandler({
        onJoinChannelSuccess: () => {
          console.log('✅ Joined channel | isGroupCall:', isGroupCall, '| localUid:', localUid);

          // ✅ Auto-start camera if this was initiated as a video call
          if (autoStartVideo) {
            engineRef.current?.enableLocalVideo(true);
            engineRef.current?.startPreview();
            engineRef.current?.updateChannelMediaOptions({
              publishCameraTrack: true,
              publishMicrophoneTrack: true,
            });
            setIsLocalCameraOn(true);
          }

          if (isGroupCall) {
            privateAPI.post('/api/call/group/join', {
              channelName: channel,
              userId: Number(localUid),
            }).then(res => console.log('✅ groupJoinCall response:', JSON.stringify(res.data)))
              .catch(e => console.log('❌ groupJoinCall error:', e?.response?.data || e.message));
          }
        },

        onUserJoined: async (_conn, uid) => {
          const numUid = Number(uid);
          remoteUidsRef.current = [...new Set([...remoteUidsRef.current, numUid])];
          setRemoteUids([...remoteUidsRef.current]);
          InCallManager.stopRingback();
          engineRef.current?.muteRemoteVideoStream(numUid, false);

          try {
            const cached = await AsyncStorage.getItem(`user_${numUid}`);
            if (cached) {
              const parsed = JSON.parse(cached);
              console.log(`👤 Loaded user_${numUid} from cache:`, parsed);
              setRemoteUserMap(prev => ({
                ...prev,
                [numUid]: { name: parsed.name, avatar: parsed.avatar },
              }));
            } else {
              console.warn(`⚠️ No cache for user_${numUid}`);
              setRemoteUserMap(prev => ({
                ...prev,
                [numUid]: { name: `User ${numUid}`, avatar: null },
              }));
            }
          } catch (e) {
            console.log('❌ cache read error:', e.message);
          }
        },

        onUserOffline: (_conn, uid) => {
          console.log('🚪 onUserOffline uid:', uid, '| remaining:', remoteUidsRef.current);
          const numUid = Number(uid);
          remoteUidsRef.current = remoteUidsRef.current.filter(id => id !== numUid);
          setRemoteUids([...remoteUidsRef.current]);
          // ✅ Clean up remote video state when user leaves
          setRemoteVideoUids(prev => { const u = { ...prev }; delete u[numUid]; return u; });
          if (!isGroupCallRef.current && remoteUidsRef.current.length === 0) {
            InCallManager.stop();
            resetCall();
            setTimeout(() => Alert.alert('Call ended'), 300);
          }
        },

        onUserMuteAudio: (_conn, uid, muted) => {
          setRemoteMutedMap(prev => ({ ...prev, [Number(uid)]: muted }));
        },

        // ✅ ONLY updates remoteVideoUids — never touches isLocalCameraOn
        onUserEnableLocalVideo: (_conn, uid, enabled) => {
          const numUid = Number(uid);
          setRemoteVideoUids(prev => ({ ...prev, [numUid]: enabled }));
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

        onError: err => console.log('❌ AGORA ERROR:', err),
        onWarning: warn => console.log('⚠️ AGORA WARNING:', warn),
      });

      engine.enableAudio();
      engine.enableAudioVolumeIndication(200, 3, false);
      engine.setEnableSpeakerphone(true);
      engine.joinChannel(token, channel, Number(localUid), {
        channelProfile: ChannelProfileType.ChannelProfileCommunication,
        clientRoleType: ClientRoleType.ClientRoleBroadcaster,
        publishMicrophoneTrack: true,
        publishCameraTrack: false,
        autoSubscribeAudio: true,
        autoSubscribeVideo: true,
      });

      engine.enableVideo();
      engine.enableLocalVideo(false);
    };

    startCall();
    return () => {
      engineRef.current?.leaveChannel();
      destroyAgoraEngine();
    };
  }, [channel, token, localUid]);

  /* ── VIDEO TOGGLE — only controls LOCAL camera ── */
  const toggleVideoMode = () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (!isLocalCameraOn) {
      engine.enableLocalVideo(true);
      engine.startPreview();
      engine.updateChannelMediaOptions({
        publishCameraTrack: true,
        publishMicrophoneTrack: true,
      });
    } else {
      engine.enableLocalVideo(false);
      engine.updateChannelMediaOptions({
        publishCameraTrack: false,
        publishMicrophoneTrack: true,
      });
      engine.stopPreview();
      setIsLocalFullScreen(false);
    }
    setIsLocalCameraOn(prev => !prev);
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
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const inviteSelected = async () => {
    if (selectedUsers.length === 0) return;
    selectedUsers.forEach(userId => {
      const contact = contacts.find(c => c.userId === userId);
      if (contact) {
        setRemoteUserMap(prev => ({
          ...prev,
          [Number(userId)]: {
            name: contact.userName,
            avatar: contact.profilePicUrl || null,
          },
        }));
        AsyncStorage.setItem(
          `user_${userId}`,
          JSON.stringify({ name: contact.userName, avatar: contact.profilePicUrl || null })
        );
      }
    });

    try {
      const groupCallId = await upgradeToGroupCall();
      console.log('🆔 groupCallId for invite:', groupCallId);

      if (!groupCallId) {
        Alert.alert('Error', 'Could not start group call');
        return;
      }

      const inviteResults = await Promise.all(
        selectedUsers.map(userId => {
          console.log('📤 Sending invite:', { hostUserId: Number(localUid), memberIds: [Number(userId)], channelName: channel, groupCallId });
          return privateAPI.post('/api/call/group/invite', {
            hostUserId: Number(localUid),
            memberIds: [Number(userId)],
            channelName: channel,
            groupCallId: groupCallId,
            callType: 'voice',
          });
        })
      );

      inviteResults.forEach((res, i) => {
        console.log(`📥 Invite response [${i}]:`, JSON.stringify(res.data));
      });

      setShowAddUser(false);
      setSelectedUsers([]);
      Alert.alert('✅ Invited!');
    } catch (e) {
      console.log('❌ inviteSelected error:', e?.response?.data || e.message);
      Alert.alert('Failed to invite');
    }
  };

  /* ── REJECTION POLL ── */
  useEffect(() => {
    if (!isCaller || isConnected || isGroupCall) return;

    const pollInterval = setInterval(async () => {
      try {
        const res = await privateAPI.get(`/api/call/status?channelName=${channel}`);
        console.log('📡 Call status poll:', JSON.stringify(res.data));
        if (res.data?.status === 'rejected') {
          clearInterval(pollInterval);
          InCallManager.stopRingback();
          InCallManager.stop();
          engineRef.current?.leaveChannel();
          resetCall();
          navigation.goBack();
          setTimeout(() => Alert.alert('Call Declined', `${frozenRemoteNameRef.current || 'User'} declined the call.`), 300);
        }
      } catch (e) {
        // silent
      }
    }, 3000);

    return () => clearInterval(pollInterval);
  }, [isCaller, isConnected, isGroupCall]);

  const upgradeToGroupCall = async () => {
    console.log('🔄 upgradeToGroupCall | isGroupCall:', isGroupCall, '| groupCallIdRef:', groupCallIdRef.current);

    if (isGroupCall || groupCallIdRef.current) {
      console.log('✅ Already group call, returning:', groupCallIdRef.current);
      return groupCallIdRef.current;
    }

    try {
      const localName = await AsyncStorage.getItem('username');
      const localAvatar = await AsyncStorage.getItem('profilePic');

      const payload = {
        hostUserId: Number(localUid),
        memberIds: remoteUids,
        callType: type || 'voice',
        hostName: localName || '',
        hostPic: localAvatar || '',
        channelName: channel,
      };
      console.log('📤 group/start payload:', JSON.stringify(payload));

      const res = await privateAPI.post('/api/call/group/start', payload);
      console.log('📥 group/start response:', JSON.stringify(res.data));

      const groupCallId = res.data?.data?.groupCallId;
      groupCallIdRef.current = groupCallId;
      setCallState(prev => ({ ...prev, isGroupCall: true, groupCallId }));

      return groupCallId;
    } catch (e) {
      console.log('❌ upgradeToGroupCall error:', e?.response?.data || e.message);
      return null;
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

  /* ── END CALL ── */
  const endCall = () => {
    InCallManager.stopRingback();
    InCallManager.stop();
    engineRef.current?.leaveChannel();
    resetCall();
    navigation.goBack();

    if (isGroupCall) {
      const endpoint = isCaller ? '/api/group-call/end' : '/api/group-call/leave';
      privateAPI.post(endpoint, { channelName: channel, userId: Number(localUid) }).catch(console.log);
    } else {
      privateAPI.post('/api/call/end', {
        userId: localUid,
        channelName: channel,
        status: isConnected ? 'ended' : 'rejected',
      }).catch(console.log);
    }
  };

  const getAvatarSource = () => {
    const av = frozenRemoteAvatarRef.current;
    return typeof av === 'string' && av.trim() ? { uri: av } : Images.profile3d;
  };

  /* ══════════════════════════════
     🎨 RENDER
  ══════════════════════════════ */
  return (
    <View style={styles.root}>

      {/* ── GROUP VIDEO GRID — 2+ remotes + local camera on ── */}
      {remoteUids.length > 1 && anyRemoteHasVideo ? (
        <View style={styles.gridContainer}>

          {/* Local tile */}
          <View style={styles.gridTile}>
            {isLocalCameraOn ? (
              <RtcTextureView
                style={StyleSheet.absoluteFill}
                canvas={{ uid: 0, renderMode: 1 }}
              />
            ) : (
              <View style={styles.gridAvatarContainer}>
                <Image source={getAvatarSource()} style={styles.gridAvatar} />
              </View>
            )}
            <Text style={styles.gridLabel}>You</Text>
            {isMuted && (
              <View style={styles.gridMutedBadge}>
                <Ionicons name="mic-off" size={11} color="#fff" />
              </View>
            )}
          </View>

          {/* Remote tiles */}
          {remoteUids.map((uid) => (
            <View key={uid} style={styles.gridTile}>
              {remoteVideoUids[Number(uid)] ? (
                <RtcSurfaceView
                  style={StyleSheet.absoluteFill}
                  canvas={{ uid: Number(uid), renderMode: 1 }}
                />
              ) : (
                <View style={styles.gridAvatarContainer}>
                  <Image
                    source={
                      remoteUserMap[uid]?.avatar
                        ? { uri: remoteUserMap[uid].avatar }
                        : Images.profile3d
                    }
                    style={styles.gridAvatar}
                  />
                </View>
              )}
              <Text style={styles.gridLabel} numberOfLines={1}>
                {remoteUserMap[uid]?.name || `User ${uid}`}
              </Text>
              {remoteMutedMap[uid] && (
                <View style={styles.gridMutedBadge}>
                  <Ionicons name="mic-off" size={11} color="#fff" />
                </View>
              )}
            </View>
          ))}

        </View>
      ) : (
        <>
          {/* LAYER 1: Remote video fullscreen base — always mounted when connected */}
          {remoteUids.length > 0 && (
            <RtcSurfaceView
              style={[StyleSheet.absoluteFill, { opacity: showRemoteVideo ? 1 : 0 }]}
              canvas={{ uid: Number(remoteUids[0]), renderMode: 1 }}
            />
          )}

          {/* LAYER 2: Local camera fullscreen — only when THIS device's camera is on AND fullscreen tapped */}
          {isLocalCameraOn && isLocalFullScreen && (
            <RtcTextureView
              style={StyleSheet.absoluteFill}
              canvas={{ uid: 0, renderMode: 1 }}
            />
          )}

          {/* LAYER 3: Audio background — visible when no remote video OR local is fullscreen */}
          {showAudioBg && (
            <ImageBackground
              source={Images.chat_bgdark}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
            >
              <View style={styles.audioContainer}>

                {remoteUids.length <= 1 && (
                  <View style={styles.avatarWaveContainer}>
                    {[wave1, wave2, wave3].map((wave, i) => (
                      <Animated.View key={`l-${i}`} style={[styles.waveLeft, {
                        opacity: wave.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }),
                        transform: [{ scale: wave.interpolate({ inputRange: [0, 1], outputRange: [0.9 + i * 0.1, 1.3 + i * 0.1] }) }],
                      }]} />
                    ))}
                    {[wave1, wave2, wave3].map((wave, i) => (
                      <Animated.View key={`r-${i}`} style={[styles.waveRight, {
                        opacity: wave.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }),
                        transform: [{ scale: wave.interpolate({ inputRange: [0, 1], outputRange: [0.9 + i * 0.1, 1.3 + i * 0.1] }) }],
                      }]} />
                    ))}
                    <Image source={getAvatarSource()} style={styles.avatar} />
                  </View>
                )}

                {remoteUids.length > 1 && (
                  <View style={styles.participantsGrid}>
                    {remoteUids.map((uid) => (
                      <View key={uid} style={styles.participantTile}>
                        <Image
                          source={
                            remoteUserMap[uid]?.avatar
                              ? { uri: remoteUserMap[uid].avatar }
                              : Images.profile3d
                          }
                          style={styles.tileAvatar}
                        />
                        {remoteMutedMap[uid] && (
                          <View style={styles.mutedBadge}>
                            <Ionicons name="mic-off" size={11} color="#fff" />
                          </View>
                        )}
                        <Text style={styles.tileName} numberOfLines={1}>
                          {remoteUserMap[uid]?.name || `User ${uid}`}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                <Text style={styles.name}>
                  {remoteUids.length > 1
                    ? `You and ${remoteUids.length} others`
                    : frozenRemoteNameRef.current || 'Unknown User'}
                </Text>

                {isConnected ? (
                  <>
                    <Text style={styles.status}>Connected</Text>
                    <Text style={styles.timerText}>{formatTime(callDuration)}</Text>
                  </>
                ) : (
                  <Text style={styles.status}>
                    {isGroupCall ? 'Starting group call…' : 'Calling…'}
                  </Text>
                )}

              </View>
            </ImageBackground>
          )}

          {/* LAYER 4: Floating PiP — only when LOCAL camera is on */}
          {isLocalCameraOn && (
            <Animated.View
              style={[styles.pipWrapper, { transform: pipPosition.getTranslateTransform() }]}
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
        </>
      )}


      {/* LAYER 5: Name + timer overlay — visible during any video */}
      {(anyRemoteHasVideo || isLocalCameraOn) && (
        <View style={styles.videoTopBar}>
          <Text style={styles.videoName}>
            {remoteUids.length > 1
              ? `${remoteUids.length} participants`
              : frozenRemoteNameRef.current || 'Unknown'}
          </Text>
          <Text style={styles.videoTimer}>
            {isConnected ? formatTime(callDuration) : 'Calling…'}
          </Text>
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

      {/* LAYER 6: Controls */}
      <View style={styles.controls}>
        {/* <TouchableOpacity style={styles.controlBtn} onPress={toggleSpeaker}>
          <Ionicons name={speakerOn ? 'volume-high' : 'volume-mute'} size={26} color="#fff" />
        </TouchableOpacity> */}

        {/* Add user — always shown when connected, regardless of video/audio mode */}
        {isConnected && (
          <TouchableOpacity style={styles.controlBtn} onPress={openAddUser}>
            <Ionicons name="person-add" size={26} color="#fff" />
          </TouchableOpacity>
        )}

        {/* Camera flip — only when local camera is on */}
        {isLocalCameraOn && (
          <TouchableOpacity style={styles.controlBtn} onPress={switchCamera}>
            <Ionicons name="camera-reverse" size={26} color="#fff" />
          </TouchableOpacity>
        )}


        {/* End call — red for host, orange for group participant */}
        <TouchableOpacity
          style={[styles.endBtn, isGroupCall && !isCaller && { backgroundColor: '#f97316' }]}
          onPress={endCall}
        >
          <Ionicons name="call" size={30} color="#fff"
            style={{ transform: [{ rotate: '135deg' }] }} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlBtn} onPress={toggleMute}>
          <Ionicons name={isMuted ? 'mic-off' : 'mic'} size={26} color="#fff" />
        </TouchableOpacity>

        {/* Video toggle — only shown when connected */}
        {isConnected && (
          <TouchableOpacity
            style={[styles.controlBtn, isLocalCameraOn && { backgroundColor: '#07a4f5' }]}
            onPress={toggleVideoMode}
          >
            <Ionicons name={isLocalCameraOn ? 'videocam' : 'videocam-off'} size={26} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {/* Add / Invite User Modal */}
      <Modal visible={showAddUser} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {isGroupCall ? 'Invite to Call' : 'Add to Call'}
              </Text>
              <TouchableOpacity onPress={() => setShowAddUser(false)}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            {loadingContacts ? (
              <Text style={styles.loadingText}>Loading contacts…</Text>
            ) : (
              <FlatList
                data={contacts}
                keyExtractor={(item, index) => String(item.userId ?? item.id ?? index)}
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
  gridContainer: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#000',
  },
  gridTile: {
    width: '50%',
    height: SH / 2,
    backgroundColor: '#111',
    position: 'relative',
  },
  gridAvatarContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1e293b',
  },
  gridAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  gridLabel: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    color: '#fff',
    fontSize: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  gridMutedBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: '#ef4444',
    borderRadius: 8,
    padding: 4,
  },
});
