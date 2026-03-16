import { Ionicons } from '@react-native-vector-icons/ionicons';
import React, { useEffect, useRef } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import privateAPI from '../api/privateAPI';
import { CALL_STATUS } from '../call/CallState';
import { Images } from '../constants/assetsImports';
import { useCall } from '../context/CallContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function CallWaitingBanner() {
  const {
    callState,
    setCallState,
    resetCall,
    waitingCall,
    clearWaitingCall,
    isSwitchingCallRef,
  } = useCall();

  const autoDeclineTimer = useRef(null);
  const waitingCallRef = useRef(waitingCall);
  useEffect(() => {
    waitingCallRef.current = waitingCall;
  }, [waitingCall]);

  useEffect(() => {
    if (!waitingCall) return;
    autoDeclineTimer.current = setTimeout(async () => {
      console.log('⏱️ Waiting call auto-declined after 30s');
      try {
        const username = await AsyncStorage.getItem('username') || '';
        await privateAPI.post('/api/call/end', {
          userId: callState.localUid,
          channelName: waitingCall.channel,
          status: 'missed',
          username,  // ✅ added
        });
      } catch (e) {
        console.log('auto-decline API error', e);
      }
      clearWaitingCall();
    }, 30000);


    return () => clearTimeout(autoDeclineTimer.current);
  }, [waitingCall]);

  if (!waitingCall) return null;

  const avatarSource = waitingCall.remoteAvatar
    ? { uri: waitingCall.remoteAvatar }
    : Images.profile3d;

  const handleAccept = async () => {
    clearTimeout(autoDeclineTimer.current);
    const pendingCall = { ...waitingCallRef.current };

    console.log('🟡 handleAccept triggered');
    console.log('📦 pendingCall:', JSON.stringify(pendingCall));

    let token = pendingCall.token;

    console.log('🔑 Token fetching from API...');
    try {
      const res = await privateAPI.post('/agora/rtc-token', {
        userId: callState.localUid,
        channelName: pendingCall.channel,
        expirationTimeInSeconds: 3600,
      });
      token = res?.data?.data;
      console.log('✅ Token fetched:', token);
    } catch (e) {
      console.log('❌ Token fetch failed:', e?.response?.data || e.message);
      return;
    }

    if (!token) {
      console.warn('❌ Token still null after API call — aborting');
      return;
    }

    if (isSwitchingCallRef) isSwitchingCallRef.current = true;

    try {
      const username = await AsyncStorage.getItem('username') || '';
      await privateAPI.post('/api/call/end', {
        userId: callState.localUid,
        channelName: callState.channel,
        status: 'ended',
        username,  // ✅ added
      });
    } catch (e) {
      console.log('End old call error:', e);
    }

    clearWaitingCall();
    resetCall();

    setTimeout(() => {
      setCallState({
        status: CALL_STATUS.ACCEPTED,
        type: pendingCall.type || 'audio',
        channel: pendingCall.channel,
        token: token,
        localUid: callState.localUid,
        remoteUid: pendingCall.fromUserId,
        remoteName: pendingCall.remoteName,
        remoteAvatar: pendingCall.remoteAvatar,
        isCaller: false,
        isGroupCall: false,
      });
      if (isSwitchingCallRef) isSwitchingCallRef.current = false;
    }, 400);
  };

  const handleDecline = async () => {
    clearTimeout(autoDeclineTimer.current);
    try {
      const username = await AsyncStorage.getItem('username') || '';
      await privateAPI.post('/api/call/end', {
        userId: callState.localUid,
        channelName: waitingCall.channel,
        status: 'rejected',
        username,  // ✅ added
      });
    } catch (e) {
      console.log('Decline error:', e);
    }
    clearWaitingCall();
  };


  return (
    <View style={styles.banner}>
      <View style={styles.callerInfo}>
        <Image source={avatarSource} style={styles.avatar} />
        <View>
          <Text style={styles.callerName}>{waitingCall.remoteName}</Text>
          <Text style={styles.callerSubtext}>Incoming call while in call</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.declineBtn} onPress={handleDecline}>
          <Ionicons name="call" size={18} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
          <Text style={styles.btnLabel}>Decline</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.acceptBtn} onPress={handleAccept}>
          <Ionicons name="call" size={18} color="#fff" />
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
    backgroundColor: 'rgba(0,0,0,0.92)',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    zIndex: 99999,
    elevation: 99999,
  },
  callerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#333',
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
  declineBtn: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 24,
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  acceptBtn: {
    backgroundColor: '#22c55e',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 24,
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  btnLabel: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
});
