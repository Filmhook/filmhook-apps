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
  const [remoteVideoOn, setRemoteVideoOn] = useState(true);
  const [remoteUid, setRemoteUid] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [callTime, setCallTime] = useState(0);
  const [isLocalFullScreen, setIsLocalFullScreen] = useState(false);
  const [remoteMuted, setRemoteMuted] = useState(false);
  const [networkQuality, setNetworkQuality] = useState(null);
  const [isRemoteSpeaking, setIsRemoteSpeaking] = useState(false);
  const [isLocalSpeaking, setIsLocalSpeaking] = useState(false);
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
  useEffect(() => {
    let interval;
    if (remoteUid) {
      interval = setInterval(() => {
        setCallTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [remoteUid]);

  const formatTime = seconds => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  /* ==============================
     🔔 RINGING + SPEAKER
  ============================== */
  useEffect(() => {
    if (isCaller && !remoteUid) {
      InCallManager.start({ media: 'video' });
      InCallManager.startRingback();
    }
    if (remoteUid) {
      InCallManager.stopRingback();
      InCallManager.setSpeakerphoneOn(true);
    }
    return () => {
      InCallManager.stopRingback();
      InCallManager.stop();
    };
  }, [isCaller, remoteUid]);

  useEffect(() => {
    let mounted = true;

    const startVideo = async () => {
      await requestAgoraPermissions();

      const engine = initAgoraEngine();
      engineRef.current = engine;

      engine.enableVideo();
      engine.enableAudioVolumeIndication(200, 3, false);
      engine.setCameraCapturerConfiguration({
        cameraDirection: 1,
      });
      engine.startPreview();

      engine.registerEventHandler({
        onJoinChannelSuccess: () => {
          console.log('Joined channel');
        },
        onAudioVolumeIndication: (connection, speakers) => {
          if (!speakers || speakers.length === 0) return;

          speakers.forEach(speaker => {
            if (speaker.uid === 0) {
              setIsLocalSpeaking(speaker.volume > 50);
            } else {
              setIsRemoteSpeaking(speaker.volume > 50);
            }
          });
        },
        onNetworkQuality: (_connection, localQuality, remoteQuality) => {
          setNetworkQuality(remoteQuality);
        },
        onUserMuteAudio: (_connection, uid, muted) => {
          console.log("Remote muted:", muted);
          setRemoteMuted(muted);
        },
        onUserJoined: (_, uid) => {
          setRemoteUid(uid);
          setRemoteVideoOn(true);
          InCallManager.stopRingback();
        },

        onRemoteVideoStateChanged: (_connection, uid, state) => {
          if (state === 2) {
            setRemoteVideoOn(true);
          } else if (state === 0 || state === 3) {
            setRemoteVideoOn(false);
          }
        },

        onUserOffline: () => {
          setRemoteUid(null);
          resetCall();
          navigation.goBack();
        },
      });

      await engine.joinChannel(
        token,
        channel,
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
  }, [channel, token, localUid, navigation, resetCall]);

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
    const callStatus = remoteUid ? 'ended' : 'cancelled';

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

      {/* FULLSCREEN AREA */}
      {remoteUid && (
        <>
          {isLocalFullScreen ? (
            // 🔵 LOCAL FULLSCREEN
            cameraOn ? (
              <RtcTextureView
                style={StyleSheet.absoluteFill}
                canvas={{ uid: 0, renderMode: 1 }}
              />
            ) : (
              <View style={styles.waitingContainer}>
                <Animated.View
                  style={[
                    styles.speakingCircle,
                    {
                      opacity: remoteSpeakAnim,
                      transform: [
                        {
                          scale: remoteSpeakAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [1, 1.15],
                          }),
                        },
                      ],
                    },
                  ]}
                />
                <Image source={getLocalAvatar()} style={styles.avatarLarge} />
                {/* <Text style={styles.name}>{localName}</Text> */}
              </View>
            )
          ) : (
            // 🟢 REMOTE FULLSCREEN
            remoteVideoOn ? (
              <RtcSurfaceView
                style={StyleSheet.absoluteFill}
                canvas={{ uid: remoteUid, renderMode: 1 }}
              />
            ) : (
              <View style={styles.waitingContainer}>
                <Animated.View
                  style={[
                    styles.speakingCircle,
                    {
                      opacity: remoteSpeakAnim,
                      transform: [
                        {
                          scale: remoteSpeakAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [1, 1.15],
                          }),
                        },
                      ],
                    },
                  ]}
                />

                <Image source={getRemoteAvatar()}
                  style={styles.avatarLarge}
                />
                {/* <Text style={styles.name}>{remoteName}</Text> */}
              </View>
            )
          )}
        </>
      )}

      {networkQuality && (
        <View style={styles.networkBadge}>
          <Text style={styles.networkText}>
            {networkQuality <= 2 ? "Good" : "Weak"}
          </Text>
        </View>
      )}

      {/* 2️⃣ CALLER DIALING — show my preview */}
      {isCaller && !remoteUid && (
        <RtcTextureView
          style={StyleSheet.absoluteFill}
          canvas={{ uid: 0 }}
        />
      )}

      {/* 3️⃣ RECEIVER WAITING — show avatar */}
      {!isCaller && !remoteUid && (
        <View style={styles.waitingContainer}>
          <Image
            source={getRemoteAvatar()}
            style={styles.avatarLarge}
          />
          <Text style={styles.name}>{remoteName}</Text>
          <Text style={styles.callingText}>Connecting…</Text>
        </View>
      )}

      {/* Top Info */}
      <View style={styles.topContainer}>
        <Text style={styles.name}>{remoteName}</Text>

        <Text style={styles.timer}>
          {remoteUid ? (
            <Text style={styles.timer}>
              {formatTime(callTime)}
            </Text>
          ) : (
            <Animated.Text
              style={[
                styles.timer,
                { opacity: fadeAnim }
              ]}
            >
              Ringing...
            </Animated.Text>
          )}
        </Text>
        {isMuted && (
          <View style={styles.mutedContainer}>
            <Ionicons name="mic-off" size={14} color="#fff" />
            <Text style={styles.mutedText}>you are Muted</Text>
          </View>
        )}
        {remoteMuted && (
          <View style={styles.mutedContainer}>
            <Ionicons name="mic-off" size={14} color="#fff" />
            <Text style={styles.mutedText}>Muted</Text>
          </View>
        )}
      </View>
      {/* FLOATING PREVIEW */}
      {remoteUid && (
        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.localWrapper}
          onPress={() => setIsLocalFullScreen(prev => !prev)}
        >
          {isLocalFullScreen ? (
            // REMOTE SMALL
            remoteVideoOn ? (
              <RtcSurfaceView
                style={styles.localVideo}
                canvas={{ uid: remoteUid, renderMode: 1 }}
              />
            ) : (
              <View style={styles.cameraOffContainer}>
                <Image source={{ uri: remoteAvatar }} style={styles.avatarSmall} />
              </View>
            )
          ) : (
            // LOCAL SMALL
            cameraOn ? (
              <RtcTextureView
                style={styles.localVideo}
                canvas={{ uid: 0, renderMode: 1 }}
              />
            ) : (
              <View style={styles.cameraOffContainer}>
                <View style={styles.centerContainer}>
                  <Animated.View
                    style={[
                      styles.speakingSmallCircle,
                      {
                        opacity: localSpeakAnim,
                        transform: [
                          {
                            scale: localSpeakAnim.interpolate({
                              inputRange: [0, 1],
                              outputRange: [1, 1.2],
                            }),
                          },
                        ],
                      },
                    ]}
                  />
                 <Image source={getLocalAvatar()} style={styles.avatarSmall} />
                </View>
              </View>
            )
          )}
        </TouchableOpacity>
      )}

      {/* Bottom Controls */}
      <View style={styles.controls}>

        {/* Mute */}
        <TouchableOpacity onPress={toggleMute} style={styles.roundBtn}>
          <Ionicons
            name={isMuted ? 'mic-off' : 'mic'}
            size={26}
            color="#fff"
          />
        </TouchableOpacity>

        {/* Speaker */}
        <TouchableOpacity onPress={toggleSpeaker} style={styles.roundBtn}>
          <Ionicons
            name={speakerOn ? 'volume-high' : 'volume-mute'}
            size={26}
            color="#fff"
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={endCall} style={styles.endCallBtn}>
          <Ionicons
            name="call"
            size={28}
            color="#fff"
            style={{ transform: [{ rotate: '135deg' }] }}
          />
        </TouchableOpacity>
        {/* Switch Camera */}
        <TouchableOpacity onPress={switchCamera} style={styles.roundBtn}>
          <Ionicons
            name="camera-reverse"
            size={26}
            color="#fff"
          />
        </TouchableOpacity>

        {/* Toggle Camera */}
        <TouchableOpacity onPress={toggleCamera} style={styles.roundBtn}>
          <Ionicons
            name={cameraOn ? 'videocam' : 'videocam-off'}
            size={26}
            color="#fff"
          />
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
});