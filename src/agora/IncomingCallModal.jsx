import React, { useEffect } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import InCallManager from 'react-native-incall-manager';
import privateAPI from '../api/privateAPI';
import { CALL_STATUS } from '../call/CallState';
import { useCall } from '../context/CallContext';

export default function IncomingCallModal() {
  const { callState, setCallState, resetCall } = useCall();

  const {
    status,
    type,
    channel,
    remoteUid,
    localUid,
    name,
    avatar,
  } = callState;

  const isIncoming = status === CALL_STATUS.INCOMING;

  // 🔔 Start ringtone when incoming
  useEffect(() => {
    if (isIncoming) {
      InCallManager.start({ media: 'audio' });
      InCallManager.startRingtone();
    }

    return () => {
      InCallManager.stopRingtone();
      InCallManager.stop();
    };
  }, [isIncoming]);

  if (!isIncoming) return null;

  const acceptCall = async () => {
  if (!channel || !localUid) {
    console.log("❌ Missing call data:", callState);
    return;
  }

  InCallManager.stopRingtone();

  try {
    const res = await privateAPI.post('/agora/rtc-token', {
      userId: String(localUid),
      channelName: channel,
      expirationTimeInSeconds: 3600,
    });

    if (!res?.data?.data) {
      Alert.alert('Error', 'RTC token not available');
      return;
    }

    const rtcToken = res.data.data;

    setCallState(prev => ({
      ...prev,
      status: CALL_STATUS.CONNECTED,
      token: rtcToken,
      isCaller: false,
    }));

  } catch (err) {
    console.log('Accept call error:', err);
  }
};


  // ❌ REJECT CALL
  const rejectCall = async () => {
    InCallManager.stopRingtone();

    try {
      await privateAPI.post('/api/call/end', {
        userId: localUid,
        channelName: channel,
        status: 'rejected',
      });
    } catch (e) {
      console.log('Reject API error', e);
    }

    resetCall();
  };

  return (
    <View style={styles.overlay}>
      <View style={styles.modal}>
        <Text style={styles.title}>
          Incoming {type} call
        </Text>

        <Text style={styles.subtitle}>
          {name}
        </Text>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.rejectButton} onPress={rejectCall}>
            <Text style={styles.rejectText}>Reject</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.acceptButton} onPress={acceptCall}>
            <Text style={styles.acceptText}>Accept</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  modal: {
    width: '80%',
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 18,
    marginBottom: 24,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  rejectButton: {
    flex: 1,
    backgroundColor: '#c0392b',
    paddingVertical: 12,
    borderRadius: 8,
    marginRight: 10,
    alignItems: 'center',
  },
  acceptButton: {
    flex: 1,
    backgroundColor: '#27ae60',
    paddingVertical: 12,
    borderRadius: 8,
    marginLeft: 10,
    alignItems: 'center',
  },
  rejectText: {
    color: '#fff',
    fontSize: 16,
  },
  acceptText: {
    color: '#fff',
    fontSize: 16,
  },
});
