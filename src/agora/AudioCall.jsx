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
  View,
} from 'react-native';
import {
  ChannelProfileType,
  ClientRoleType,
  RtcSurfaceView,
  RtcTextureView,
} from 'react-native-agora';
import InCallManager from 'react-native-incall-manager';
import privateAPI from '../api/privateAPI';
import { CALL_STATUS } from '../call/CallState';
import { Images } from '../constants/assetsImports';
import { useCall } from '../context/CallContext';
import { destroyAgoraEngine, initAgoraEngine } from './AgoraEngine';
import { requestAgoraPermissions } from './requestPermissions';
import { cancelCallNotification } from '../utils/callNotification';
import { getUserName } from '../utils/utils';

const { width: SW, height: SH } = Dimensions.get('window');

export default function AudioCall() {
  const { callState, resetCall, setCallState, isBusy } = useCall();
  const {
    channel, token, isCaller, localUid,
    remoteName, remoteAvatar,
    isGroupCall,
    type,
    autoStartVideo,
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

  const [isLocalCameraOn, setIsLocalCameraOn] = useState(false);
  const [remoteVideoUids, setRemoteVideoUids] = useState({});
  const [isLocalFullScreen, setIsLocalFullScreen] = useState(false);

  const [showAddUser, setShowAddUser] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [remoteUserMap, setRemoteUserMap] = useState({});
  const [showSelfVideoPreview, setShowSelfVideoPreview] = useState(false);
  const [isUserBusy, setIsUserBusy] = useState(false);
  const [busyCountdown, setBusyCountdown] = useState(5);
  const isBusyLatchRef = useRef(false);       // ← never cleared mid-countdown
  const busyDismissedRef = useRef(false);

  const wave1 = useRef(new Animated.Value(0)).current;
  const wave2 = useRef(new Animated.Value(0)).current;
  const wave3 = useRef(new Animated.Value(0)).current;
  const timerRef = useRef(null);

  const isConnected = remoteUids.length > 0;

  const anyRemoteHasVideo = remoteUids.some(uid => remoteVideoUids[Number(uid)] === true);
  const showRemoteVideo = anyRemoteHasVideo && !isLocalFullScreen;
  const showAudioBg = !anyRemoteHasVideo || isLocalFullScreen;

  const frozenRemoteNameRef = useRef(remoteName);
  const frozenRemoteAvatarRef = useRef(remoteAvatar);
  const groupCallIdRef = useRef(callState.groupCallId);  // ✅ seeded from callState

  /* ── SEED remoteUserMap FROM membersMap — no AsyncStorage ── */
  useEffect(() => {
    // ✅ Group call — seed from membersMap passed directly in callState
    if (callState.membersMap && Object.keys(callState.membersMap).length > 0) {
      console.log('╔══ SEEDING remoteUserMap FROM membersMap ════════════');
      console.log('║', JSON.stringify(callState.membersMap, null, 2));
      console.log('╚═══════════════════════════════════════════════════');
      setRemoteUserMap(callState.membersMap);
    }

    // ✅ 1:1 call — seed from remoteUid/remoteName
    if (callState.remoteUid && callState.remoteName) {
      setRemoteUserMap(prev => ({
        ...prev,
        [Number(callState.remoteUid)]: {
          name: callState.remoteName,
          avatar: callState.remoteAvatar || null,
        },
      }));
    }
  }, []);


  // ✅ Keep groupCallIdRef in sync
  useEffect(() => {
    groupCallIdRef.current = callState.groupCallId;
  }, [callState.groupCallId]);

  useEffect(() => {
    if (callState.status === CALL_STATUS.USER_BUSY || isBusy) {
      isBusyLatchRef.current = true;   // latch it — never unlatched by context
      busyDismissedRef.current = false;
      setIsUserBusy(true);
    }
  }, [callState.status, isBusy]);

  useEffect(() => {
    if (!isUserBusy) return;           // only fires once when isUserBusy becomes true
    setBusyCountdown(5);
    const interval = setInterval(() => {
      setBusyCountdown(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          if (!busyDismissedRef.current) {
            busyDismissedRef.current = true;
            isBusyLatchRef.current = false;
            resetCall();
            navigation.goBack();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isUserBusy]);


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
    const handleCallTimeout = async () => {
      const userName = await getUserName();

      if (isGroupCall) return;

      const timeout = setTimeout(() => {
        if (remoteUids.length === 0) {
          Alert.alert(
            'No Answer',
            `${frozenRemoteNameRef.current || 'The user'} didn't pick up.`
          );

          privateAPI.post('/api/call/end', {
            userId: localUid,
            channelName: channel,
            status: 'missed',
            userName,
          }).catch(console.log);

          InCallManager.stopRingback();
          InCallManager.stop();
          engineRef.current?.leaveChannel();
          resetCall();
          navigation.goBack();
        }
      }, 30000);

      return () => clearTimeout(timeout);
    };

    handleCallTimeout();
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
      const localName = await AsyncStorage.getItem("username")
      await requestAgoraPermissions();
      const engine = initAgoraEngine();
      engineRef.current = engine;

      engine.registerEventHandler({
        onJoinChannelSuccess: () => {
          console.log('✅ Joined channel | isGroupCall:', isGroupCall, '| localUid:', localUid);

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
            console.log('╔══ groupJoinCall REQUEST ═══════════════════════════');
            console.log('║ channelName :', channel);
            console.log('║ userId      :', Number(localUid));
            console.log('║ username      :', localName);
            console.log('╚═══════════════════════════════════════════════════');
            privateAPI.post('/api/call/group/join', {
              channelName: channel,
              userId: Number(localUid),
              userName: localName
            })
              .then(res => {
                console.log('╔══ groupJoinCall RESPONSE ══════════════════════════');
                console.log('║ Full body   :', JSON.stringify(res?.data, null, 2));
                console.log('╚═══════════════════════════════════════════════════');

                // ✅ Merge any new members from join response into remoteUserMap
                const joinMembers = res?.data?.data?.members ?? [];
                if (joinMembers.length > 0) {
                  const newEntries = {};
                  joinMembers.forEach(m => {
                    const mId = Number(m.userId ?? m.id);
                    const mName = m.userName ?? m.name ?? `User ${mId}`;
                    const mAvatar = m.profilePicUrl ?? m.profilePic ?? m.avatar ?? null;
                    if (!isNaN(mId)) newEntries[mId] = { name: mName, avatar: mAvatar };
                  });
                  console.log('╔══ MERGING JOIN MEMBERS ════════════════════════════');
                  console.log('║', JSON.stringify(newEntries, null, 2));
                  console.log('╚═══════════════════════════════════════════════════');
                  setRemoteUserMap(prev => ({ ...prev, ...newEntries }));
                }
              })
              .catch(e => console.log('❌ groupJoinCall error:', e?.response?.data || e.message));
          }
        },

        onUserJoined: (_conn, uid) => {
          const numUid = Number(uid);
          remoteUidsRef.current = [...new Set([...remoteUidsRef.current, numUid])];
          setRemoteUids([...remoteUidsRef.current]);
          InCallManager.stopRingback();
          engineRef.current?.muteRemoteVideoStream(numUid, false);
          setCallState(prev => ({ ...prev, status: CALL_STATUS.CONNECTED })); // ← add this

          // ✅ membersMap already seeded on mount — only fill gaps for late joiners
          setRemoteUserMap(prev => {
            if (prev[numUid]) {
              console.log(`👤 user_${numUid} already mapped: ${prev[numUid].name}`);
              return prev;
            }
            console.warn(`⚠️ user_${numUid} not in membersMap — using fallback`);
            return { ...prev, [numUid]: { name: `User ${numUid}`, avatar: null } };
          });
        },

        onUserOffline: (_conn, uid) => {
          console.log('🚪 onUserOffline uid:', uid, '| remaining:', remoteUidsRef.current);
          const numUid = Number(uid);
          remoteUidsRef.current = remoteUidsRef.current.filter(id => id !== numUid);
          setRemoteUids([...remoteUidsRef.current]);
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

  /* ── VIDEO TOGGLE ── */
  const toggleVideoMode = () => {
    const engine = engineRef.current;
    if (!engine) return;

    if (!isLocalCameraOn) {
      Alert.alert(
        "Switch to Video Call",
        "Do you want to turn on your camera and switch to video?",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Yes",
            onPress: () => {
              engine.enableLocalVideo(true);
              engine.startPreview();
              engine.updateChannelMediaOptions({
                publishCameraTrack: true,
                publishMicrophoneTrack: true,
              });
              setIsLocalCameraOn(true);
              // ✅ REMOVED: setShowSelfVideoPreview(false)
              // PiP will now show RtcTextureView immediately
            },
          },
        ]
      );
    } else {
      engine.enableLocalVideo(false);
      engine.updateChannelMediaOptions({
        publishCameraTrack: false,
        publishMicrophoneTrack: true,
      });
      engine.stopPreview();
      setIsLocalFullScreen(false);
      setShowSelfVideoPreview(false);
      setIsLocalCameraOn(false);
    }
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

    // ✅ Seed remoteUserMap from contacts list directly — no AsyncStorage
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
          console.log('📤 Sending invite:', {
            hostUserId: Number(localUid),
            memberIds: [Number(userId)],
            channelName: channel,
            groupCallId,
            type
          });
          return privateAPI.post('/api/call/group/invite', {
            hostUserId: Number(localUid),
            memberIds: [Number(userId)],
            channelName: channel,
            groupCallId,
            callType: type || 'voice',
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

  /* ── REJECTION POLL — 1:1 only ── */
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

  /* ── UPGRADE 1:1 → GROUP ── */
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

      // ✅ Also seed membersMap from upgrade response
      const upgradeMembers = res.data?.data?.members ?? [];
      if (upgradeMembers.length > 0) {
        const newEntries = {};
        upgradeMembers.forEach(m => {
          const mId = Number(m.userId ?? m.id);
          const mName = m.userName ?? m.name ?? `User ${mId}`;
          const mAvatar = m.profilePicUrl ?? m.profilePic ?? m.avatar ?? null;
          if (!isNaN(mId)) newEntries[mId] = { name: mName, avatar: mAvatar };
        });
        setRemoteUserMap(prev => ({ ...prev, ...newEntries }));
      }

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

  const switchCamera = () => engineRef.current?.switchCamera();

  /* ── END CALL ── */
  const endCall = async () => {
    InCallManager.stopRingback();
    InCallManager.stop();
    engineRef.current?.leaveChannel();
    engineRef.current = null;
    destroyAgoraEngine();

    try { await cancelCallNotification(); } catch (_) { }

    try {
      if (isGroupCall) {
        const endpoint = isCaller ? '/api/call/group/end' : '/api/call/group/leave';
        await privateAPI.post(endpoint, {
          channelName: channel,
          userId: Number(localUid),
        });
      } else {
        const userName = await getUserName(); // ✅ variable name doesn't matter
        await privateAPI.post('/api/call/end', {
          userId: localUid,
          channelName: channel,
          status: isConnected ? 'ended' : isCaller ? 'missed' : 'rejected',
          userName,  
        });
      }
    } catch (e) {
      console.log('endCall API error:', e?.response?.status, JSON.stringify(e?.response?.data));
    }

    resetCall();
    navigation.goBack();
  };



  const getAvatarSource = () => {
    const av = frozenRemoteAvatarRef.current;
    return typeof av === 'string' && av.trim() ? { uri: av } : Images.profile3d;
  };

  /* ══════════════════════════════
     🎨 RENDER
  ══════════════════════════════ */


  if (isUserBusy || isBusy) {
    return (
      <ImageBackground
        source={Images.chatbgdark}
        style={{ flex: 1 }}
        resizeMode="cover"
      >
        {/* dark overlay */}
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.55)',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 32,
        }}>

          {/* Avatar with red busy ring */}
          <View style={{
            borderWidth: 3,
            borderColor: '#ef4444',
            borderRadius: 80,
            padding: 3,
            marginBottom: 20,
          }}>
            <Image
              source={getAvatarSource()}
              style={styles.avatar}
            />
          </View>

          {/* Name */}
          <Text style={styles.name}>
            {frozenRemoteNameRef.current || 'User'}
          </Text>

          {/* Busy badge */}
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: 'rgba(239,68,68,0.15)',
            borderWidth: 1,
            borderColor: '#ef4444',
            borderRadius: 20,
            paddingHorizontal: 16,
            paddingVertical: 6,
            marginTop: 12,
            gap: 8,
          }}>
            <Ionicons name="call" size={14} color="#ef4444" />
            <Text style={{ color: '#ef4444', fontSize: 14, fontWeight: '600' }}>
              On another call
            </Text>
          </View>

          {/* Subtext */}
          <Text style={{
            color: '#94a3b8',
            fontSize: 14,
            marginTop: 16,
            textAlign: 'center',
            lineHeight: 20,
          }}>
            {frozenRemoteNameRef.current || 'This user'} is currently busy.{'\n'}
            Try again in a moment.
          </Text>

          {/* End / dismiss button */}
          <TouchableOpacity
            style={[styles.endBtn, { marginTop: 48 }]}
            onPress={() => { resetCall(); navigation.goBack(); }}
          >
            <Ionicons
              name="call"
              size={30}
              color="#fff"
              style={{ transform: [{ rotate: '135deg' }] }}
            />
          </TouchableOpacity>

          {/* Auto-dismiss countdown */}
          <Text style={{ color: '#475569', fontSize: 13, marginTop: 16 }}>
            Closing in {busyCountdown}s
          </Text>

        </View>
      </ImageBackground>
    );
  }


  return (
    <View style={styles.root}>

      {/* ── GROUP VIDEO GRID ── */}
      {remoteUids.length > 1 && anyRemoteHasVideo ? (
        <View style={styles.gridContainer}>
          <View style={styles.gridTile}>
            {isLocalCameraOn ? (  // ✅ show live feed if camera is on
              <RtcTextureView
                style={StyleSheet.absoluteFill}
                canvas={{ uid: 0, renderMode: 1 }}
              />
            ) : (
              <View style={styles.pipAvatarContainer}>
                <Image
                  source={
                    callState?.localAvatar
                      ? { uri: callState.localAvatar }
                      : Images.profile3d
                  }
                  style={styles.pipAvatar}
                />
              </View>
            )}
            <Text style={styles.gridLabel}>You</Text>
            {isMuted && (
              <View style={styles.gridMutedBadge}>
                <Ionicons name="mic-off" size={11} color="#fff" />
              </View>
            )}
          </View>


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
          {remoteUids.length > 0 && (
            <RtcSurfaceView
              style={[StyleSheet.absoluteFill, { opacity: showRemoteVideo ? 1 : 0 }]}
              canvas={{ uid: Number(remoteUids[0]), renderMode: 1 }}
            />
          )}

          {isLocalCameraOn && isLocalFullScreen && (
            <RtcTextureView
              style={StyleSheet.absoluteFill}
              canvas={{ uid: 0, renderMode: 1 }}
            />
          )}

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
          {/* ✅ Show PiP only when any video is active — local or remote */}
          {isConnected && (isLocalCameraOn || anyRemoteHasVideo) && (
            <Animated.View
              style={[styles.pipWrapper, { transform: pipPosition.getTranslateTransform() }]}
              {...pipPanResponder.panHandlers}
            >
              <TouchableOpacity
                style={StyleSheet.absoluteFill}
                activeOpacity={0.9}
                onPress={() => isLocalCameraOn && setIsLocalFullScreen(p => !p)}
              >
                {isLocalCameraOn ? (
                  isLocalFullScreen ? (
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
                  )
                ) : (
                  // ✅ Camera OFF but remote has video — show own profile picture
                  <View style={styles.pipAvatarContainer}>
                    <Image
                      source={
                        callState?.localAvatar
                          ? { uri: callState.localAvatar }
                          : Images.profile3d
                      }
                      style={styles.pipAvatar}
                    />
                  </View>
                )}
              </TouchableOpacity>
            </Animated.View>
          )}



        </>
      )}

      {/* Name + timer overlay */}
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

      {/* Controls */}
      <View style={styles.controls}>
        {isConnected && (
          <TouchableOpacity style={styles.controlBtn} onPress={openAddUser}>
            <Ionicons name="person-add" size={26} color="#fff" />
          </TouchableOpacity>
        )}

        {isLocalCameraOn && (
          <TouchableOpacity style={styles.controlBtn} onPress={switchCamera}>
            <Ionicons name="camera-reverse" size={26} color="#fff" />
          </TouchableOpacity>
        )}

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
  root: { flex: 1, backgroundColor: '#000' },
  audioContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pipWrapper: {
    position: 'absolute', top: 60, right: 16,
    width: 110, height: 160, borderRadius: 14,
    overflow: 'hidden', borderWidth: 2, borderColor: '#fff',
    elevation: 20, zIndex: 20, backgroundColor: '#1e293b',
  },
  videoTopBar: { position: 'absolute', top: 50, left: 16, zIndex: 10 },
  videoName: {
    color: '#fff', fontSize: 18, fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.9)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6,
  },
  videoTimer: {
    color: '#e2e8f0', fontSize: 13, marginTop: 4,
    textShadowColor: 'rgba(0,0,0,0.9)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6,
  },
  avatar: { width: 140, height: 140, borderRadius: 70, borderWidth: 3, borderColor: '#fff', opacity: 0.9 },
  name: { color: '#fff', fontSize: 22, fontWeight: '700', marginTop: 12 },
  status: { color: '#94a3b8', fontSize: 16, marginTop: 6, marginBottom: 60 },
  timerText: { color: '#fff', fontSize: 14, fontWeight: '600', marginTop: 4, marginBottom: 60 },
  controls: {
    flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center',
    width: '100%', position: 'absolute', bottom: 60, paddingHorizontal: 10,
  },
  controlBtn: {
    width: 62, height: 62, borderRadius: 31,
    backgroundColor: 'rgba(30,41,59,0.85)',
    alignItems: 'center', justifyContent: 'center',
  },
  endBtn: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#ef4444', alignItems: 'center', justifyContent: 'center', elevation: 5,
  },
  networkBadge: {
    position: 'absolute', top: 60, right: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, zIndex: 30,
  },
  networkText: { color: '#fff', fontSize: 12 },
  avatarWaveContainer: {
    width: 240, height: 240, justifyContent: 'center', alignItems: 'center', marginBottom: 24,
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
  participantsGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'center', gap: 16, marginBottom: 24,
  },
  participantTile: {
    width: 100, alignItems: 'center', backgroundColor: '#1e293b',
    borderRadius: 16, paddingVertical: 16, position: 'relative',
  },
  tileAvatar: { width: 60, height: 60, borderRadius: 30, marginBottom: 8 },
  tileName: { color: '#e2e8f0', fontSize: 12 },
  mutedBadge: {
    position: 'absolute', bottom: 36, right: 8,
    backgroundColor: '#ef4444', borderRadius: 8, padding: 3,
  },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContainer: {
    backgroundColor: '#1e293b', borderTopLeftRadius: 24, borderTopRightRadius: 24,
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
  pipAvatarContainer: { flex: 1, backgroundColor: '#1e293b', alignItems: 'center', justifyContent: 'center' },
  pipAvatar: { width: 60, height: 60, borderRadius: 30 },
  gridContainer: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', backgroundColor: '#000' },
  gridTile: { width: '50%', height: SH / 2, backgroundColor: '#111', position: 'relative' },
  gridAvatarContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1e293b' },
  gridAvatar: { width: 80, height: 80, borderRadius: 40 },
  gridLabel: {
    position: 'absolute', bottom: 8, left: 8, color: '#fff', fontSize: 12,
    backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6,
  },
  gridMutedBadge: {
    position: 'absolute', bottom: 8, right: 8,
    backgroundColor: '#ef4444', borderRadius: 8, padding: 4,
  },
});
