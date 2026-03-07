import { Ionicons } from '@react-native-vector-icons/ionicons';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import privateAPI from '../api/privateAPI';
import { Images } from '../constants/assetsImports';
import { CALL_STATUS } from '../call/CallState';
import { useCall } from '../context/CallContext';

export default function CallWaitingBanner() {
  const {
    callState,
    setCallState,
    resetCall,
    waitingCall,
    clearWaitingCall,
  } = useCall();

  // ✅ Don't render if no waiting call
  if (!waitingCall) return null;

  const avatarSource =
    waitingCall.callerAvatar
      ? { uri: waitingCall.callerAvatar }
      : Images.profile3d;

  /* ==============================
     CASE 1: Hold current, accept C
  ============================== */
  const holdAndAccept = () => {
    setCallState({
      status: CALL_STATUS.ACCEPTED,
      type: waitingCall.callType || 'audio',
      channel: waitingCall.channelName,
      token: waitingCall.token,
      localUid: callState.localUid,
      remoteUid: waitingCall.callerId,
      remoteName: waitingCall.callerName,
      remoteAvatar: waitingCall.callerAvatar,
      localName: callState.localName,
      localAvatar: callState.localAvatar,
      isCaller: false,
    });
    clearWaitingCall();
  };

  /* ==============================
     CASE 2: End current, accept C
  ============================== */
  const endAndAccept = () => {
    // ✅ End current call on backend
    privateAPI.post('/api/call/end', {
      userId: callState.localUid,
      channelName: callState.channel,
      status: 'ended',
    }).catch(e => console.log('End call error:', e));

    // ✅ Switch to new caller
    setCallState({
      status: CALL_STATUS.ACCEPTED,
      type: waitingCall.callType || 'audio',
      channel: waitingCall.channelName,
      token: waitingCall.token,
      localUid: callState.localUid,
      remoteUid: waitingCall.callerId,
      remoteName: waitingCall.callerName,
      remoteAvatar: waitingCall.callerAvatar,
      localName: callState.localName,
      localAvatar: callState.localAvatar,
      isCaller: false,
    });
    clearWaitingCall();
  };

  /* ==============================
     CASE 3: Merge — C joins A+B channel
  ============================== */
  const mergeToGroup = () => {
    // ✅ Tell backend to send C an FCM with A's existing channelName
    privateAPI.post('/api/call/invite', {
      callerId: callState.localUid,
      receiverId: waitingCall.callerId,
      channelName: callState.channel,   // ✅ A's existing channel
      callType: callState.type,
    }).catch(e => console.log('Merge invite error:', e));

    // ✅ A stays in current call — no navigation needed
    clearWaitingCall();
  };

  /* ==============================
     Decline — reject C
  ============================== */
  const declineWaiting = () => {
    privateAPI.post('/api/call/end', {
      userId: callState.localUid,
      channelName: waitingCall.channelName,
      status: 'rejected',
    }).catch(e => console.log('Decline error:', e));
    clearWaitingCall();
  };

  return (
    <View style={styles.banner}>

      {/* Caller info */}
      <View style={styles.callerInfo}>
        <Image source={avatarSource} style={styles.avatar} />
        <View>
          <Text style={styles.callerName}>{waitingCall.callerName}</Text>
          <Text style={styles.callerSubtext}>Incoming call while in call</Text>
        </View>
      </View>

      {/* Action buttons */}
      <View style={styles.actions}>

        {/* Decline */}
        <TouchableOpacity style={styles.declineBtn} onPress={declineWaiting}>
          <Ionicons
            name="call"
            size={18}
            color="#fff"
            style={{ transform: [{ rotate: '135deg' }] }}
          />
          <Text style={styles.btnLabel}>Decline</Text>
        </TouchableOpacity>

        {/* Case 1: Hold & Accept */}
        <TouchableOpacity style={styles.holdBtn} onPress={holdAndAccept}>
          <Ionicons name="pause" size={18} color="#fff" />
          <Text style={styles.btnLabel}>Hold</Text>
        </TouchableOpacity>

        {/* Case 2: End & Accept */}
        <TouchableOpacity style={styles.endBtn} onPress={endAndAccept}>
          <Ionicons name="call" size={18} color="#fff" />
          <Text style={styles.btnLabel}>End & Accept</Text>
        </TouchableOpacity>

        {/* Case 3: Merge */}
        <TouchableOpacity style={styles.mergeBtn} onPress={mergeToGroup}>
          <Ionicons name="people" size={18} color="#fff" />
          <Text style={styles.btnLabel}>Merge</Text>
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
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  declineBtn: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: 'center',
    gap: 4,
  },
  holdBtn: {
    backgroundColor: '#f97316',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: 'center',
    gap: 4,
  },
  endBtn: {
    backgroundColor: '#7c3aed',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: 'center',
    gap: 4,
  },
  mergeBtn: {
    backgroundColor: '#16a34a',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: 'center',
    gap: 4,
  },
  btnLabel: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
});
