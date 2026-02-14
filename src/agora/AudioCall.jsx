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
} from 'react-native-agora';
import InCallManager from 'react-native-incall-manager';
import privateAPI from '../api/privateAPI';
import { initAgoraEngine } from './AgoraEngine';
import { requestAgoraPermissions } from './requestPermissions';
import { useCall } from '../context/CallContext';
export default function AudioCall({ route }) {
const { callState, resetCall } = useCall();
const { channel, token, isCaller, localUid, name, avatar } = callState;

  const navigation = useNavigation();
  const engineRef = useRef(null);
  const [remoteJoined, setRemoteJoined] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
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
    const timeout = setTimeout(() => {
      if (!remoteJoined) {
        Alert.alert('No Answer');

        InCallManager.stopRingback();
        InCallManager.stop();

        engineRef.current?.leaveChannel();
        navigation.goBack();
      }
    }, 30000);

    return () => clearTimeout(timeout);
  }, [remoteJoined, navigation]);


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
        onUserOffline: () => {
          InCallManager.stop();
          Alert.alert('Call ended');
          navigation.goBack();
        },
      });

      engine.enableAudio();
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
    };
  }, [channel, navigation, token, localUid]);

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

  const endCall = async () => {
    await privateAPI.post('/api/call/end', {
      userId: localUid,
      channelName: channel,
      status: 'ended',
    });
    InCallManager.stopRingback();
    InCallManager.stop();
    engineRef.current?.leaveChannel();
    navigation.goBack();
  };

  /* =============================
     🎨 UI
  ============================== */
  return (
    <View style={styles.container}>
      {/* Avatar */}
      <Image
        source={{
          uri: avatar
            ? avatar
            : 'https://img.freepik.com/free-photo/young-bearded-man-with-striped-shirt_273609-5677.jpg?semt=ais_hybrid&w=740&q=80',
        }}
        style={styles.avatar}
      />
      {/* Name */}
      <Text style={styles.name}>{name || 'Fetching...'}</Text>

      {/* Status */}
      <Text style={styles.status}>
        {remoteJoined ? 'Connected' : 'Calling…'}
      </Text>

      {/* Controls */}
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
  );
}

/* =============================
   🎨 STYLES
============================== */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 140,
    height: 140,
    borderRadius: 70,
    marginBottom: 24,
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

});
