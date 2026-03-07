import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import {
  ChannelProfileType,
  ClientRoleType,
  RtcSurfaceView, RtcTextureView,
} from 'react-native-agora';
import InCallManager from 'react-native-incall-manager';
import privateAPI from '../api/privateAPI';
import { Images } from '../constants/assetsImports';
import { useCall } from '../context/CallContext';
import { initAgoraEngine } from './AgoraEngine';
import { requestAgoraPermissions } from './requestPermissions';
export default function VideoCall({ route }) {
  const { callState, resetCall } = useCall();
  const {
    channel,
    token,
    isCaller,
    localUid,
    remoteName,
    remoteAvatar,
    localName,
    localAvatar,
  } = callState;

  const navigation = useNavigation();
  const engineRef = useRef(null);
  const [remoteUids, setRemoteUids] = useState([]);
  const remoteUidsRef = useRef([]);
  const [isMuted, setIsMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [callTime, setCallTime] = useState(0);
  const [isLocalFullScreen, setIsLocalFullScreen] = useState(false);
  const [networkQuality, setNetworkQuality] = useState(null);
  const [remoteMutedMap, setRemoteMutedMap] = useState({});
  const [isRemoteSpeaking, setIsRemoteSpeaking] = useState(false);
  const [isLocalSpeaking, setIsLocalSpeaking] = useState(false);
  const [remoteVideoStateMap, setRemoteVideoStateMap] = useState({});

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const remoteSpeakAnim = useRef(new Animated.Value(0)).current;
  const localSpeakAnim = useRef(new Animated.Value(0)).current;
  Animated.sequence([
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }),
    Animated.timing(fadeAnim, {
      toValue: 0.3,
      duration: 800,
      useNativeDriver: true,
    }),
  ])

  useEffect(() => {
    if (isRemoteSpeaking) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(remoteSpeakAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(remoteSpeakAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      remoteSpeakAnim.setValue(0);
    }
  }, [isRemoteSpeaking, remoteSpeakAnim]);

  useEffect(() => {
    if (isLocalSpeaking) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(localSpeakAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(localSpeakAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      localSpeakAnim.setValue(0);
    }
  }, [isLocalSpeaking, localSpeakAnim]);
  /* ==============================
     ⏱ CALL TIMER
  ============================== */
  // ✅ Fix — declare it with let
  useEffect(() => {
    let interval;
    if (remoteUids.length > 0) {
      interval = setInterval(() => setCallTime(prev => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [remoteUids.length]);

  const formatTime = seconds => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  /* ==============================
     🔔 RINGING + SPEAKER
  ============================== */
  useEffect(() => {
    if (isCaller && remoteUids.length === 0) {
      InCallManager.start({ media: 'video' });
      console.log('🔔 [CallContext] Starting ringback 4');
      InCallManager.startRingback('zego_outgoing_old'); // no extension, just filename
    }
    if (remoteUids.length > 0) {
      InCallManager.stopRingback();
      InCallManager.setSpeakerphoneOn(true);
    }
    return () => {
      InCallManager.stopRingback();
      InCallManager.stop();
    };
  }, [isCaller, remoteUids.length]);

  useEffect(() => {
    let mounted = true;

    const startVideo = async () => {
      await requestAgoraPermissions();

      const engine = initAgoraEngine();
      engineRef.current = engine;

      engine.enableVideo();
      engine.enableAudioVolumeIndication(200, 3, false);
      engine.setCameraCapturerConfiguration({ cameraDirection: 1 });
      engine.startPreview();

      engine.registerEventHandler({
        onJoinChannelSuccess: () => {
          console.log('Joined channel');
          engineRef.current?.muteLocalVideoStream(false);
          engineRef.current?.muteLocalAudioStream(false);
        },
        onAudioVolumeIndication: (connection, speakers) => {
          if (!speakers || speakers.length === 0) return;
          speakers.forEach(speaker => {
            if (speaker.uid === 0) setIsLocalSpeaking(speaker.volume > 50);
            else setIsRemoteSpeaking(speaker.volume > 50);
          });
        },
        onNetworkQuality: (_connection, _localQ, remoteQuality) => {
          setNetworkQuality(remoteQuality);
        },
        onUserMuteAudio: (_connection, uid, muted) => {
          setRemoteMutedMap(prev => ({ ...prev, [uid]: muted }));
        },
        // ✅ Fix — update the map per uid
        onRemoteVideoStateChanged: (_connection, uid, state) => {
          setRemoteVideoStateMap(prev => ({
            ...prev,
            [uid]: state === 2,
          }));
        },
        onUserJoined: (_, uid) => {
          remoteUidsRef.current = [...new Set([...remoteUidsRef.current, uid])];
          setRemoteUids([...remoteUidsRef.current]);
          InCallManager.stopRingback();
        },

        onUserOffline: (_, uid) => {
          remoteUidsRef.current = remoteUidsRef.current.filter(id => id !== uid);
          setRemoteUids([...remoteUidsRef.current]);

          if (remoteUidsRef.current.length === 0) {
            resetCall();
            navigation.goBack();
          }
        },
      });

      // ✅ TEMP TEST — fetch token for hardcoded test channel
      const TEST_CHANNEL = 'test_group_video_channel_123';
      let testToken = token;
      try {
        const tokenRes = await privateAPI.post('/agora/rtc-token', {
          userId: String(localUid),
          channelName: TEST_CHANNEL,
          expirationTimeInSeconds: 3600,
        });
        testToken = tokenRes.data?.data;
        console.log('🔑 Test video token:', testToken);
      } catch (e) {
        console.log('Token fetch error:', e);
        testToken = token; // fallback to existing token
      }

      await engine.joinChannel(
        testToken,
        TEST_CHANNEL,          // ✅ hardcoded test channel
        Number(localUid),
        {
          channelProfile: ChannelProfileType.ChannelProfileCommunication,
          clientRoleType: ClientRoleType.ClientRoleBroadcaster,
          publishCameraTrack: true,
          publishMicrophoneTrack: true,
          autoSubscribeVideo: true,
          autoSubscribeAudio: true,
        }
      );
    };

    startVideo();

    return () => {
      mounted = false;
      engineRef.current?.stopPreview();
      engineRef.current?.leaveChannel();
      engineRef.current?.removeAllListeners();
    };
  }, []); // ✅ empty deps for test

  /* ==============================
     🎛 CONTROLS
  ============================== */
  const toggleMute = () => {
    engineRef.current?.muteLocalAudioStream(!isMuted);
    setIsMuted(!isMuted);
  };

  const toggleCamera = async () => {
    if (cameraOn) {
      await engineRef.current?.muteLocalVideoStream(true);
    } else {
      await engineRef.current?.muteLocalVideoStream(false);
    }

    setCameraOn(!cameraOn);
  };

  const switchCamera = () => {
    engineRef.current?.switchCamera();
  };

  const toggleSpeaker = () => {
    engineRef.current?.setEnableSpeakerphone(!speakerOn);
    setSpeakerOn(!speakerOn);
  };

  const endCall = () => {
    const callStatus = remoteUids.length > 0 ? 'ended' : 'rejected';
    engineRef.current?.stopPreview();
    engineRef.current?.leaveChannel();
    engineRef.current?.removeAllListeners();
    resetCall();
    navigation.goBack();
    privateAPI.post('/api/call/end', {
      userId: localUid,
      channelName: channel,
      status: callStatus,
    }).catch(err => console.log(err));
  };

  const getRemoteAvatar = () => {
    if (typeof remoteAvatar === 'string' && remoteAvatar.trim() !== '') {
      return { uri: remoteAvatar };
    }
    return Images.profile3d;
  };

  const getLocalAvatar = () => {
    if (typeof localAvatar === 'string' && localAvatar.trim() !== '') {
      return { uri: localAvatar };
    }
    return Images.profile3d;
  };


  /* ==============================
     🎨 UI
  ============================== */
  return (
    <View style={styles.container}>

      {/* ✅ 1 remote — fullscreen like before */}
      {remoteUids.length === 1 && (
        <>
          {isLocalFullScreen ? (
            cameraOn ? (
              <RtcTextureView
                style={StyleSheet.absoluteFill}
                canvas={{ uid: 0, renderMode: 1 }}
              />
            ) : (
              <View style={styles.waitingContainer}>
                <Image source={getLocalAvatar()} style={styles.avatarLarge} />
              </View>
            )
          ) : (
            remoteVideoStateMap[remoteUids[0]] !== false ? (
              <RtcSurfaceView
                style={StyleSheet.absoluteFill}
                canvas={{ uid: remoteUids[0], renderMode: 1 }}
              />
            ) : (
              <View style={styles.waitingContainer}>
                <Image source={getRemoteAvatar()} style={styles.avatarLarge} />
              </View>
            )
          )}
        </>
      )}

      {/* ✅ 2+ remotes — grid layout */}
      {remoteUids.length > 1 && (
        <View style={styles.gridContainer}>
          {/* Local tile */}
          <View style={styles.gridTile}>
            {cameraOn ? (
              <RtcTextureView
                style={StyleSheet.absoluteFill}
                canvas={{ uid: 0, renderMode: 1 }}
              />
            ) : (
              <View style={styles.gridAvatarContainer}>
                <Image source={getLocalAvatar()} style={styles.gridAvatar} />
              </View>
            )}
            <Text style={styles.gridLabel}>You</Text>
          </View>

          {/* Remote tiles */}
          {remoteUids.map((uid, index) => (
            <View key={uid} style={styles.gridTile}>
              {remoteVideoStateMap[uid] !== false ? (
                <RtcSurfaceView
                  style={StyleSheet.absoluteFill}
                  canvas={{ uid, renderMode: 1 }}
                />
              ) : (
                <View style={styles.gridAvatarContainer}>
                  <Image source={getRemoteAvatar()} style={styles.gridAvatar} />
                </View>
              )}
              <Text style={styles.gridLabel}>User {index + 1}</Text>
            </View>
          ))}
        </View>
      )}

      {/* No one joined yet */}
      {remoteUids.length === 0 && (
        <RtcTextureView style={StyleSheet.absoluteFill} canvas={{ uid: 0 }} />
      )}

      {/* Top info */}
      <View style={styles.topContainer}>
        <Text style={styles.name}>
          {remoteUids.length > 1
            ? `${remoteUids.length + 1} participants`
            : remoteName}
        </Text>
        <Text style={styles.timer}>
          {remoteUids.length > 0 ? formatTime(callTime) : 'Ringing...'}
        </Text>
      </View>

      {/* Floating local preview — only for 1v1 */}
      {remoteUids.length === 1 && (
        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.localWrapper}
          onPress={() => setIsLocalFullScreen(prev => !prev)}
        >
          {cameraOn ? (
            <RtcTextureView
              style={styles.localVideo}
              canvas={{ uid: 0, renderMode: 1 }}
            />
          ) : (
            <View style={styles.cameraOffContainer}>
              <Image source={getLocalAvatar()} style={styles.avatarSmall} />
            </View>
          )}
        </TouchableOpacity>
      )}

      {/* Controls — same as before */}
      <View style={styles.controls}>
        <TouchableOpacity onPress={toggleMute} style={styles.roundBtn}>
          <Ionicons name={isMuted ? 'mic-off' : 'mic'} size={26} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity onPress={toggleSpeaker} style={styles.roundBtn}>
          <Ionicons name={speakerOn ? 'volume-high' : 'volume-mute'} size={26} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity onPress={endCall} style={styles.endCallBtn}>
          <Ionicons name="call" size={28} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
        </TouchableOpacity>
        <TouchableOpacity onPress={switchCamera} style={styles.roundBtn}>
          <Ionicons name="camera-reverse" size={26} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity onPress={toggleCamera} style={styles.roundBtn}>
          <Ionicons name={cameraOn ? 'videocam' : 'videocam-off'} size={26} color="#fff" />
        </TouchableOpacity>
      </View>

    </View>
  );

}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },

  waitingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#111',
  },
  topContainer: {
    position: 'absolute',
    top: 70,
    width: '100%',
    alignItems: 'center',
  },
  name: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '600',
  },
  timer: {
    color: '#ccc',
    marginTop: 5,
    fontSize: 14,
  },
  mutedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },

  mutedText: {
    color: '#fff',
    fontSize: 12,
    marginLeft: 5,
  },
  localWrapper: {
    position: 'absolute',
    bottom: 180,
    right: 20,
    width: 110,
    height: 160,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#000',
    elevation: 10,
  },
  localVideo: {
    width: '100%',
    height: '100%',
  },
  cameraOffContainer: {
    flex: 1,
    backgroundColor: '#1f2937',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  controls: {
    position: 'absolute',
    bottom: 50,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  roundBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  endCallBtn: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  avatarLarge: {
    width: 140,
    height: 140,
    borderRadius: 70,
    marginBottom: 20,
  },
  avatarSmall: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  callingText: {
    color: '#aaa',
    fontSize: 16,
    marginTop: 6,
  },
  networkBadge: {
    position: 'absolute',
    top: 70,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  networkText: {
    color: '#fff',
    fontSize: 12,
  },
  speakingCircle: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(0,255,106,0.3)',
  },

  speakingSmallCircle: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(0,255,106,0.4)',
  },
  waitingOverlay: {
    position: 'absolute',
    top: 70,
    width: '100%',
    alignItems: 'center',
  },
  gridContainer: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#000',
  },
  gridTile: {
    width: '50%',
    height: '50%',
    backgroundColor: '#111',
    position: 'relative',
  },
  gridAvatarContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1f2937',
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

});