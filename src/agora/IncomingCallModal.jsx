import notifee from '@notifee/react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import React, { useEffect, useRef } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import InCallManager from 'react-native-incall-manager';
import privateAPI from '../api/privateAPI';
import { CALL_STATUS } from '../call/CallState';
import { Images } from '../constants/assetsImports';
import { useCall } from '../context/CallContext';
import { getUserId, getUserName } from '../utils/utils';
import { cancelCallNotification } from '../utils/callNotification';


export default function IncomingCallModal() {
  const { callState, setCallState, resetCall, waitingCall } = useCall();
  const autoRejectTimer = useRef(null);

  const isVisible =
    callState.status === CALL_STATUS.INCOMING && !waitingCall;

  useEffect(() => {
    if (!isVisible) {
      clearTimeout(autoRejectTimer.current);
      return;
    }

    // IncomingCallModal.jsx — replace the auto-reject timeout
    autoRejectTimer.current = setTimeout(async () => {
      console.log('⏱️ Auto-rejected after 30s — missed call');

      const username = await getUserName() || '';
      const userId = await getUserId()
      console.log(userId, callState.channel, username, "=========")
      const res = await privateAPI.post('/api/call/end', {
        userId: userId,
        channelName: callState.channel,
        status: 'rejected',
        username,  // ✅ added
      });
      console.log(res, "==================")
      // ✅ Show missed call notification
      await notifee.displayNotification({
        title: '📵 Missed Call',
        body: `You missed a call from ${callState.remoteName || 'Unknown'}`,
        android: {
          channelId: 'default',
          smallIcon: 'ic_launcher',  // ✅ always exists
          pressAction: { id: 'default' },
          autoCancel: true,
        },
      });

      resetCall();
    }, 30000);


    return () => clearTimeout(autoRejectTimer.current);
  }, [isVisible]);

  if (!isVisible) return null;

  const avatarSource = callState.remoteAvatar
    ? { uri: callState.remoteAvatar }
    : Images.profile3d;

  const handleAccept = async () => {
    clearTimeout(autoRejectTimer.current);
    await cancelCallNotification(); // ✅ dismiss notification immediately

    try {
      const freshUid = await getUserId();

      if (callState.token) {
        setCallState({
          ...callState,
          status: CALL_STATUS.ACCEPTED,
          localUid: Number(freshUid),
          autoStartVideo: callState.type === 'video',  // ✅ add this
        });
        return;
      }

      const res = await privateAPI.post('/agora/rtc-token', {
        userId: String(freshUid),
        channelName: callState.channel,
        expirationTimeInSeconds: 3600,
      });

      const token = res?.data?.data;
      if (!token) { Alert.alert('Error', 'Could not connect'); return; }

      setCallState({
        ...callState,
        status: CALL_STATUS.ACCEPTED,
        token,
        localUid: Number(freshUid),
        autoStartVideo: callState.type === 'video',  // ✅ add this
      });

    } catch (e) {
      console.log('❌ handleAccept error:', e?.response?.data || e.message);
    }
  };


  const handleReject = async () => {
    clearTimeout(autoRejectTimer.current);
    await cancelCallNotification(); // ✅ dismiss notification immediately
    InCallManager.stopRingback();
    InCallManager.stop();

    try {
      const userName = await getUserName() || '';
      const userId = await getUserId();
      console.log(callState, "===========callstaee=========")
      const payload = {
        userId: userId,
        channelName: callState.channel,
        status: 'rejected',
        userName,
      };
      console.log('🚫 handleReject payload:', JSON.stringify(payload)); // ✅ add this

      await privateAPI.post('/api/call/end', payload);
    } catch (e) {
      console.log('handleReject API error', e?.response?.data || e.message); // ✅ log response body too
    }

    resetCall();
  };

  return (
    <View style={styles.banner}>

      {/* Caller info */}
      <View style={styles.callerInfo}>
        <Image source={avatarSource} style={styles.avatar} />
        <View style={{ flex: 1 }}>
          <Text style={styles.callerName}>{callState.remoteName || 'Unknown'}</Text>
          <Text style={styles.callerSubtext}>
            Incoming {callState.type || 'voice'} call
          </Text>
        </View>
      </View>

      {/* Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.rejectBtn} onPress={handleReject}>
          <Ionicons
            name="call"
            size={20}
            color="#fff"
            style={{ transform: [{ rotate: '135deg' }] }}
          />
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
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(15,23,42,0.96)',
    paddingTop: 52,
    paddingBottom: 18,
    paddingHorizontal: 20,
    zIndex: 99999,
    elevation: 99999,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  callerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#1e293b',
  },
  callerName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  callerSubtext: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  rejectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ef4444',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 30,
  },
  acceptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#22c55e',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 30,
  },
  btnLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
});
