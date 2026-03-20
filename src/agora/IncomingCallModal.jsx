import notifee from '@notifee/react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import React, { useEffect, useRef } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import InCallManager from 'react-native-incall-manager';
import privateAPI from '../api/privateAPI';
import { CALL_STATUS } from '../call/CallState';
import { Images } from '../constants/assetsImports';
import { useCall } from '../context/CallContext';
import { cancelCallNotification } from '../utils/callNotification';
import { getUserId, getUserName } from '../utils/utils';

export default function IncomingCallModal() {
  const { callState, setCallState, resetCall, waitingCall } = useCall();
  const autoRejectTimer = useRef(null);
  const ringtoneActive = useRef(false); // ✅ guard against double-start

  const isVisible = callState.status === CALL_STATUS.INCOMING && !waitingCall;
console.log("call status    =====", callState)
  useEffect(() => {
    if (!isVisible) {
      // ✅ Stop ringtone and cleanup when modal hides
      if (ringtoneActive.current) {
        InCallManager.stopRingtone();
        ringtoneActive.current = false;
      }
      clearTimeout(autoRejectTimer.current);
      return;
    }

    // ✅ Start ringtone only when app is in foreground (modal visible)
    if (!ringtoneActive.current) {
      InCallManager.startRingtone('_DEFAULT_'); // swap '_BUNDLE_' for custom ringtone.mp3
      ringtoneActive.current = true;
    }

    autoRejectTimer.current = setTimeout(async () => {
      console.log('⏱️ Auto-rejected after 30s — missed call');

      // ✅ Stop ringtone before anything else
      if (ringtoneActive.current) {
        InCallManager.stopRingtone();
        ringtoneActive.current = false;
      }

      await cancelCallNotification(); // stops background notification sound if any

      try {
        const username = await getUserName() || '';
        const userId = await getUserId();
        await privateAPI.post('/api/call/end', {
          userId,
          channelName: callState.channel,
          status: 'rejected',
          username,
        });
      } catch (e) {
        console.log('auto-reject API error:', e?.response?.data || e.message);
      }

      await notifee.displayNotification({
        title: '📵 Missed Call',
        body: `You missed a call from ${callState.remoteName || 'Unknown'}`,
        android: {
          channelId: 'default',
          smallIcon: 'ic_notification',
          pressAction: { id: 'default' },
          autoCancel: true,
        },
      });

      resetCall(); // → IDLE → CallContext stops everything
    }, 30000);

    return () => {
      // ✅ Cleanup on unmount or isVisible flip
      if (ringtoneActive.current) {
        InCallManager.stopRingtone();
        ringtoneActive.current = false;
      }
      clearTimeout(autoRejectTimer.current);
    };
  }, [isVisible]);

  if (!isVisible) return null;

  const avatarSource = callState.remoteAvatar
    ? { uri: callState.remoteAvatar }
    : Images.profile3d;

  const handleAccept = async () => {
    console.log("call picked up!")
    console.log("call status  after accept  =====", callState)
    clearTimeout(autoRejectTimer.current);

    // ✅ Stop ringtone first, then cancel notification sound
    if (ringtoneActive.current) {
      InCallManager.stopRingtone();
      ringtoneActive.current = false;
    }
    await cancelCallNotification();

    try {
      const freshUid = await getUserId();

      if (callState.token) {
        console.log("Token     true")
        setCallState({
          ...callState,
          status: CALL_STATUS.ACCEPTED,
          
          localUid: Number(freshUid),
          autoStartVideo: callState.type === 'video',
        });
        return;
      }

      const respose = await privateAPI.post('/api/call/accept/OneToOne', {
        channelName: callState.channel
      })
      console.log(respose, "++++++++++++++response+++++++++++++++++")
      if (respose.status === 200) {
        const res = await privateAPI.post('/agora/rtc-token', {
          userId: String(freshUid),
          channelName: callState.channel,
          expirationTimeInSeconds: 3600,
        });
        const token = res?.data?.data;
        if (!token) { Alert.alert('Error', 'Could not connect'); return; }
        console.log("Calllll   trigger true", callState)
        setCallState({
          ...callState,
          status: CALL_STATUS.ACCEPTED,
          token,
          localUid: Number(freshUid),
          autoStartVideo: callState.type === 'video',
        });
      }
    } catch (e) {
      console.log('❌ handleAccept error:', e?.response?.data || e.message);
    }
  };

  const handleReject = async () => {
    clearTimeout(autoRejectTimer.current);

    // ✅ Stop ringtone first, then cancel notification sound
    if (ringtoneActive.current) {
      InCallManager.stopRingtone();
      ringtoneActive.current = false;
    }
    await cancelCallNotification();

    try {
      const userName = await getUserName() || '';
      const userId = await getUserId();
      const payload = {
        userId,
        channelName: callState.channel,
        status: 'rejected',
        userName,
      };
      console.log('🚫 handleReject payload:', JSON.stringify(payload));
      await privateAPI.post('/api/call/end', payload);
    } catch (e) {
      console.log('handleReject API error', e?.response?.data || e.message);
    }

    resetCall(); // → IDLE → CallContext also cleans up
  };

  return (
    <View style={styles.banner}>
      <View style={styles.callerInfo}>
        <Image source={avatarSource} style={styles.avatar} />
        <View style={{ flex: 1 }}>
          <Text style={styles.callerName}>{callState.remoteName || 'Unknown'}</Text>
          <Text style={styles.callerSubtext}>
            Incoming {callState.type || 'voice'} call
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.rejectBtn} onPress={handleReject}>
          <Ionicons name="call" size={20} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
          <Text style={styles.btnLabel}>Decline</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.acceptBtn} onPress={handleAccept}>
          <Ionicons name="call" size={20} color="#fff" />
          <Text style={styles.btnLabel}>Accept</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute', top: 0, left: 0, right: 0,
    backgroundColor: 'rgba(15,23,42,0.96)',
    paddingTop: 52, paddingBottom: 18, paddingHorizontal: 20,
    zIndex: 99999, elevation: 99999,
    borderBottomWidth: 1, borderBottomColor: '#334155',
  },
  callerInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#1e293b' },
  callerName: { color: '#fff', fontSize: 16, fontWeight: '700' },
  callerSubtext: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
  actions: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  rejectBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#ef4444', paddingHorizontal: 32, paddingVertical: 12, borderRadius: 30,
  },
  acceptBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#22c55e', paddingHorizontal: 32, paddingVertical: 12, borderRadius: 30,
  },
  btnLabel: { color: '#fff', fontSize: 14, fontWeight: '700' },
});
