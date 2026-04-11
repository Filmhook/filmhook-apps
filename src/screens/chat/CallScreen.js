import { useEffect, useRef, useState } from 'react';
import {
  PermissionsAndroid,
  Platform,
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
import { destroyAgoraEngine, initAgoraEngine } from '../../agora/AgoraEngine.jsx';
import { useCall } from '../../context/CallContext';

const CallScreen = ({ navigation }) => {
  const { callState, setCallState, resetCall } = useCall();

  const engineRef = useRef(null);

  const [remoteJoined, setRemoteJoined] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [status, setStatus] = useState('');

  // 🔐 PERMISSIONS
  const requestPermission = async () => {
    if (Platform.OS === 'android') {
      await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      ]);
    }
  };

  // 🔥 MAIN FLOW
  useEffect(() => {
    if (!callState?.status) return;

    console.log('📞 Call status:', callState.status);

    if (callState.status === 'OUTGOING') {
      setStatus('Calling...');
      InCallManager.start({ media: 'audio' });
      InCallManager.startRingback(); // 🔊 caller ringing
    }

    if (callState.status === 'INCOMING') {
      setStatus('Incoming...');
    }

    if (callState.status === 'ACCEPTED') {
      setStatus('Connecting...');
      startAgoraCall(); // 🔥 ONLY NOW JOIN
    }

    if (callState.status === 'REJECTED' || callState.status === 'ENDED') {
      endCall();
    }

  }, [callState?.status]);

  // 🚀 START AGORA
  const startAgoraCall = async () => {
    await requestPermission();

    const engine = initAgoraEngine();
    engineRef.current = engine;

    // 🔊 Stop ringing when connecting
    InCallManager.stopRingback();

    engine.registerEventHandler({

      onJoinChannelSuccess: () => {
        console.log('✅ Joined channel');
        setStatus('Waiting for user...');
      },

      onUserJoined: (_conn, uid) => {
        console.log('🔥 Remote joined:', uid);

        setRemoteJoined(true);
        setStatus('Connected');
      },

      onUserOffline: () => {
        console.log('❌ Remote left');
        endCall();
      },

    });

    engine.enableAudio();

    engine.joinChannel(
      callState.token,
      callState.channel,
      0,
      {
        channelProfile: ChannelProfileType.ChannelProfileCommunication,
        clientRoleType: ClientRoleType.ClientRoleBroadcaster,
        publishMicrophoneTrack: true,
        autoSubscribeAudio: true,
      }
    );
  };

  // ⏱ TIMER
  useEffect(() => {
    let timer;

    if (remoteJoined) {
      timer = setInterval(() => {
        setSeconds(prev => prev + 1);
      }, 1000);
    }

    return () => clearInterval(timer);
  }, [remoteJoined]);

  const formatTime = () => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // ❌ END CALL
  const endCall = async () => {
    try {
      InCallManager.stop();

      if (engineRef.current) {
        await engineRef.current.leaveChannel();
      }

      destroyAgoraEngine();
      resetCall();

      navigation.goBack();

    } catch (e) {
      console.log('❌ End call error:', e);
    }
  };

  return (
    <View style={styles.container}>
      {/* 👤 NAME */}
      <Text style={styles.name}>
        {callState?.remoteName || 'User'}
      </Text>

      {/* 📞 STATUS */}
      <Text style={styles.status}>
        {remoteJoined ? formatTime() : status}
      </Text>

      {/* 🎮 ACTIONS */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.endBtn} onPress={endCall}>
          <Text style={{ color: '#fff' }}>End</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default CallScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#4ecdc4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
  },
  status: {
    marginTop: 10,
    fontSize: 16,
    color: '#fff',
  },
  actions: {
    marginTop: 50,
  },
  endBtn: {
    backgroundColor: 'red',
    padding: 15,
    borderRadius: 50,
  },
});