import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ChannelProfileType,
  ClientRoleType,
} from 'react-native-agora';
import InCallManager from 'react-native-incall-manager';
import privateAPI from '../api/privateAPI';
import { Images } from '../constants/assetsImports';
import { useCall } from '../context/CallContext';
import { destroyAgoraEngine, initAgoraEngine } from './AgoraEngine';
import { requestAgoraPermissions } from './requestPermissions';
export default function AudioCall({ route }) {
  const { callState, resetCall } = useCall();
  const {
    channel,
    token,
    isCaller,
    localUid,
    remoteName,
    remoteAvatar,
  } = callState;

  const navigation = useNavigation();
  const engineRef = useRef(null);
  const [remoteJoined, setRemoteJoined] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [remoteMuted, setRemoteMuted] = useState(false);
  const [networkQuality, setNetworkQuality] = useState(null);
  const [volumeLevel, setVolumeLevel] = useState(0);
  const wave1 = useRef(new Animated.Value(0)).current;
  const wave2 = useRef(new Animated.Value(0)).current;
  const wave3 = useRef(new Animated.Value(0)).current;
  const waveAnim = useRef(new Animated.Value(0)).current;
  const [callDuration, setCallDuration] = useState(0);
  const timerRef = useRef(null);
  useEffect(() => {
    if (isCaller && !remoteJoined) {
      InCallManager.start({ media: 'audio' });
      InCallManager.startRingback();
    }

    if (remoteJoined) {
      InCallManager.stopRingback();
    }

    return () => {
      InCallManager.stopRingback();
      InCallManager.stop();
    };
  }, [isCaller, remoteJoined]);
  useEffect(() => {
    const normalized = Math.min(volumeLevel / 200, 1); // smooth scale

    Animated.parallel([
      Animated.timing(wave1, {
        toValue: normalized,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(wave2, {
        toValue: normalized * 0.8,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(wave3, {
        toValue: normalized * 0.6,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  }, [volumeLevel, wave1, wave2, wave3]);
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!remoteJoined) {
        Alert.alert('No Answer');
        resetCall();
        InCallManager.stopRingback();
        InCallManager.stop();

        engineRef.current?.leaveChannel();
        navigation.goBack();
      }
    }, 30000);

    return () => clearTimeout(timeout);
  }, [remoteJoined, navigation, resetCall]);

  useEffect(() => {
    if (remoteJoined) {
      // Start timer
      timerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [remoteJoined]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''
      }${secs}`;
  };

  /* =============================
     🎧 AGORA SETUP
  ============================== */
  useEffect(() => {
    const startCall = async () => {
      await requestAgoraPermissions();

      const engine = initAgoraEngine();
      engineRef.current = engine;

      engine.registerEventHandler({
        onJoinChannelSuccess: () => {
          console.log('✅ Joined channel');
        },
        onUserJoined: (_connection, remoteUid) => {
          console.log('👤 Remote joined:', remoteUid);
          setRemoteJoined(true);
          InCallManager.stopRingback();
        },
        onUserMuteAudio: (_connection, uid, muted) => {
          console.log("Remote muted:", muted);
          setRemoteMuted(muted);
        },
        onNetworkQuality: (_connection, localQuality, remoteQuality) => {
          setNetworkQuality(remoteQuality);
        },
        onAudioVolumeIndication: (connection, speakers) => {
          if (!speakers || speakers.length === 0) return;

          speakers.forEach(speaker => {
            if (speaker.uid !== 0) {
              setVolumeLevel(speaker.volume);
            }
          });
        },
        onUserOffline: () => {
          InCallManager.stop();
          Alert.alert('Call ended');
          resetCall();
          navigation.goBack();
        },
      });

      engine.enableAudio();
      engine.enableAudioVolumeIndication(200, 3, false);
      engine.setEnableSpeakerphone(true);

      engine.joinChannel(
        token,
        channel,
        Number(localUid),
        {
          channelProfile: ChannelProfileType.ChannelProfileCommunication,
          clientRoleType: ClientRoleType.ClientRoleBroadcaster,
          publishMicrophoneTrack: true,
          autoSubscribeAudio: true,
        }
      );
    };

    startCall();

    return () => {
      engineRef.current?.leaveChannel();
      destroyAgoraEngine();
    };
  }, [channel, navigation, token, localUid, resetCall]);

  /* =============================
     🎛 CONTROLS
  ============================== */
  const toggleMute = () => {
    engineRef.current?.muteLocalAudioStream(!isMuted);
    setIsMuted(!isMuted);
  };

  const toggleSpeaker = () => {
    engineRef.current?.setEnableSpeakerphone(!speakerOn);
    setSpeakerOn(!speakerOn);
  };

  const endCall = () => {
    const callStatus = remoteJoined ? 'ended' : 'cancelled';
    InCallManager.stopRingback();
    InCallManager.stop();
    engineRef.current?.leaveChannel();

    resetCall();
    navigation.goBack();
    privateAPI.post('/api/call/end', {
      userId: localUid,
      channelName: channel,
      status: callStatus,
    }).catch(err => {
      console.log('End call API failed:', err);
    });
  };

  const getAvatarSource = () => {
    if (typeof remoteAvatar === 'string' && remoteAvatar.trim() !== '') {
      return { uri: remoteAvatar };
    }
    return Images.profile3d;
  };

  /* =============================
     🎨 UI
  ============================== */
  return (
    <ImageBackground
      source={Images.chat_bgdark}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={styles.container}>
        {/* Avatar */}
        <View style={styles.avatarWaveContainer}>

          {/* LEFT WAVES */}
          {[wave1, wave2, wave3].map((wave, index) => (
            <Animated.View
              key={`left-${index}`}
              style={[
                styles.waveLeft,
                {
                  opacity: wave.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.2, 1],
                  }),
                  transform: [
                    {
                      scale: wave.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.9 + index * 0.1, 1.3 + index * 0.1],
                      }),
                    },
                  ],
                },
              ]}
            />
          ))}

          {/* RIGHT WAVES */}
          {[wave1, wave2, wave3].map((wave, index) => (
            <Animated.View
              key={`right-${index}`}
              style={[
                styles.waveRight,
                {
                  opacity: wave.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.2, 1],
                  }),
                  transform: [
                    {
                      scale: wave.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.9 + index * 0.1, 1.3 + index * 0.1],
                      }),
                    },
                  ],
                },
              ]}
            />
          ))}

          {/* PROFILE IMAGE */}
          <Image
            source={getAvatarSource()}
            style={styles.avatar}
          />
        </View>

        <Text style={styles.name}>
          {remoteName || 'Unknown User'}
        </Text>

        {/* Status */}
        <Text style={styles.status}>
          {remoteJoined ? (
            <>
              <Text style={styles.status}>
                Connected
              </Text>

              <Text style={styles.timerText}>
                {formatTime(callDuration)}
              </Text>
            </>
          ) : (
            <Text style={styles.status}>
              Calling…
            </Text>
          )}
        </Text>
        {isMuted && (
          <Text style={styles.mutedText}>
            🔇 You are muted
          </Text>
        )}
        {/* Remote muted indicator */}
        {remoteMuted && (
          <Text style={styles.mutedText}>
            🔇 Muted
          </Text>
        )}
        {networkQuality && (
          <View style={styles.networkBadge}>
            <Text style={styles.networkText}>
              {networkQuality <= 2
                ? 'Excellent'
                : networkQuality <= 4
                  ? 'Good'
                  : 'Weak'}
            </Text>
          </View>
        )}
        {/* Controls */}
        <View style={styles.controls}>

          {/* Speaker */}
          <TouchableOpacity style={styles.controlBtn} onPress={toggleSpeaker}>
            <Ionicons
              name={speakerOn ? 'volume-high' : 'volume-mute'}
              size={28}
              color="#fff"
            />
          </TouchableOpacity>

          {/* End Call */}
          <TouchableOpacity style={styles.endBtn} onPress={endCall}>
            <Ionicons
              name="call"
              size={30}
              color="#fff"
              style={{ transform: [{ rotate: '135deg' }] }}
            />
          </TouchableOpacity>

          {/* Mute */}
          <TouchableOpacity style={styles.controlBtn} onPress={toggleMute}>
            <Ionicons
              name={isMuted ? 'mic-off' : 'mic'}
              size={28}
              color="#fff"
            />
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
}

/* =============================
   🎨 STYLES
============================== */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 140,
    height: 140,
    borderRadius: 70,
    marginBottom: 24,
    borderWidth: 3,
    opacity: 0.9,
    borderColor: "#ffffff"
  },
  name: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },
  status: {
    color: '#94a3b8',
    fontSize: 16,
    marginTop: 6,
    marginBottom: 60,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    width: '90%',
    position: 'absolute',
    bottom: 80,
  },

  controlBtn: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
  },

  endBtn: {
    width: 85,
    height: 85,
    borderRadius: 42.5,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
  mutedText: {
    color: '#fff',
    fontSize: 14,
    marginTop: 6,
  },
  networkBadge: {
    position: 'absolute',
    top: 60,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  networkText: {
    color: '#fff',
    fontSize: 12,
  },
  avatarWaveContainer: {
    width: 240,
    height: 240,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  waveLeft: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderLeftWidth: 4,
    borderColor: '#07a4f5',
    shadowColor: '#07a4f5',
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 15,
  },
  waveRight: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderRightWidth: 4,
    borderColor: '#07a4f5',
    shadowColor: '#07a4f5',
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 15,
  },
  backgroundImage: {
    flex: 1,
  },
  timerText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
    marginBottom: 60,
  },
});
