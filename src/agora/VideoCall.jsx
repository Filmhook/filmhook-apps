import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ChannelProfileType,
  ClientRoleType,
  RtcSurfaceView,
} from 'react-native-agora';
import InCallManager from 'react-native-incall-manager';
import privateAPI from '../api/privateAPI';
import { Images } from '../constants/assetsImports';
import { useCall } from '../context/CallContext';
import { initAgoraEngine } from './AgoraEngine';
import { requestAgoraPermissions } from './requestPermissions';
export default function VideoCall({ route }) {
  const { callState, resetCall } = useCall();
  const { channel, token, isCaller, localUid, name, avatar } = callState;

  const navigation = useNavigation();
  const engineRef = useRef(null);

  const [remoteUid, setRemoteUid] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [callTime, setCallTime] = useState(0);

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

  /* ==============================
     🎥 AGORA SETUP
  ============================== */
  useEffect(() => {
    const startVideo = async () => {
      await requestAgoraPermissions();

      const engine = initAgoraEngine();
      engineRef.current = engine;

      engine.registerEventHandler({
        onJoinChannelSuccess: () => {
          console.log("✅ Joined channel");

          // 🔥 START PREVIEW HERE (IMPORTANT)
          engine.enableLocalVideo(true);
          engine.startPreview();
        },

        onUserJoined: (_, remoteUid) => {
          setRemoteUid(remoteUid);
          InCallManager.stopRingback();
        },

        onUserOffline: () => {
          Alert.alert("Call Ended");
          navigation.goBack();
        },
      });

      engine.setChannelProfile(
        ChannelProfileType.ChannelProfileCommunication
      );

      engine.enableVideo();
      engine.enableAudio();

      engine.joinChannel(
        token,
        channel,
        Number(localUid),
        {
          channelProfile:
            ChannelProfileType.ChannelProfileCommunication,
          clientRoleType:
            ClientRoleType.ClientRoleBroadcaster,
          publishCameraTrack: true,
          publishMicrophoneTrack: true,
          autoSubscribeVideo: true,
          autoSubscribeAudio: true,
        }
      );
    };

    startVideo();

    return () => {
      engineRef.current?.leaveChannel();
      engineRef.current?.stopPreview();
    };
  }, [channel, token, localUid, navigation]);

  /* ==============================
     🎛 CONTROLS
  ============================== */
  const toggleMute = () => {
    engineRef.current?.muteLocalAudioStream(!isMuted);
    setIsMuted(!isMuted);
  };

  const toggleCamera = () => {
    if (cameraOn) {
      engineRef.current?.enableLocalVideo(false);
    } else {
      engineRef.current?.enableLocalVideo(true);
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

  const endCall = async () => {
    try {
      await privateAPI.post('/api/call/end', {
        userId: localUid,
        channelName: channel,
        status: 'ended',
      });
    } catch (e) { }

    engineRef.current?.leaveChannel();
    navigation.goBack();
  };

  /* ==============================
     🎨 UI
  ============================== */
  return (
    <View style={styles.container}>

      {/* Remote Video */}
      {/* ================= CALL STATE UI ================= */}

      {/* 1️⃣ CONNECTED — show remote full screen */}
      {remoteUid && (
        <RtcSurfaceView
          style={StyleSheet.absoluteFill}
          canvas={{ uid: remoteUid }}
        />
      )}

      {/* 2️⃣ CALLER DIALING — show my preview */}
      {isCaller && !remoteUid && (
        <RtcSurfaceView
          style={StyleSheet.absoluteFill}
          canvas={{
            uid: 0,
            renderMode: 1, // fit
          }}
        />
      )}

      {/* 3️⃣ RECEIVER WAITING — show avatar */}
      {!isCaller && !remoteUid && (
        <View style={styles.waitingContainer}>
          <Image
            source={{ uri: avatar || Images.profile3d }}
            style={styles.avatarLarge}
          />
          <Text style={styles.callingName}>{name}</Text>
          <Text style={styles.callingText}>Connecting…</Text>
        </View>
      )}


      {/* Top Info */}
      <View style={styles.topContainer}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.timer}>
          {remoteUid ? formatTime(callTime) : 'Ringing...'}
        </Text>
      </View>
      {remoteUid && (
        <View style={styles.localWrapper}>
          {cameraOn ? (
            <RtcSurfaceView
              style={styles.localVideo}
              canvas={{
                uid: 0,
                renderMode: 1,
              }}
            />
          ) : (
            <View style={styles.cameraOffContainer}>
              <Image
                source={{
                  uri:
                    avatar ||
                    Images.profile3d,
                }}
                style={styles.avatarSmall}
              />
              <Text style={styles.cameraOffText}>You</Text>
            </View>

          )}
        </View>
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

  cameraOffText: {
    color: '#fff',
    marginTop: 8,
    fontSize: 14,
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
  callingName: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '600',
    marginTop: 10,
  },
  callingText: {
    color: '#aaa',
    fontSize: 16,
    marginTop: 6,
  },
});
