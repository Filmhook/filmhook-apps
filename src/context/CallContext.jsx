import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { CALL_STATUS } from '../call/CallState';

const CallContext = createContext(null);

const initialCallState = {
  status: CALL_STATUS.IDLE,
  type: null,
  channel: null,
  token: null,
  localUid: null,
  remoteUid: null,
  remoteName: null,
  remoteAvatar: null,
  localName: null,
  localAvatar: null,
  isCaller: false,
};

export const CallProvider = ({ children }) => {
  const [callState, setCallState] = useState(initialCallState);

  // ✅ Call waiting state
  const [waitingCall, setWaitingCall] = useState(null);
  const clearWaitingCall = () => setWaitingCall(null);

  // ✅ Update resetCall to also clear waitingCall
  const resetCall = () => {
    setCallState(initialCallState);
    setWaitingCall(null); // ✅ clear waiting call too
  };

  const checkPendingAcceptedCall = async () => {
    try {
      const raw = await AsyncStorage.getItem('pending_call_accept');
      if (!raw) return false;

      await AsyncStorage.removeItem('pending_call_accept');
      const parsed = JSON.parse(raw);

      console.log('📲 pending_call_accept:', JSON.stringify(parsed));
      console.log('🔑 Token:', parsed.token);
      console.log('📡 Channel:', parsed.channelName);

      if (!parsed.token || !parsed.channelName) {
        console.warn('⚠️ Missing token or channelName');
        return false;
      }

      const resolvedType = parsed.callType === 'video' ? 'video' : 'audio';

      setCallState({
        status: CALL_STATUS.ACCEPTED,
        type: resolvedType,
        channel: parsed.channelName,
        token: parsed.token,
        localUid: parsed.localUid,
        remoteUid: null,
        remoteName: parsed.callerName,
        remoteAvatar: parsed.callerAvatar,
        localName: null,
        localAvatar: null,
        isCaller: false,
      });

      return true;
    } catch (e) {
      console.log('checkPendingAcceptedCall error:', e);
      return false;
    }
  };

  const pollForPendingCall = async () => {
    const maxAttempts = 10;
    for (let i = 0; i < maxAttempts; i++) {
      const found = await checkPendingAcceptedCall();
      if (found) return;
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    console.log('⏱️ No pending call found after polling');
  };

  useEffect(() => {
    pollForPendingCall();

    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        pollForPendingCall();
      }
    });

    return () => subscription.remove();
  }, []);

  return (
    <CallContext.Provider
      value={{
        callState,
        setCallState,
        resetCall,
        checkPendingAcceptedCall,
        pollForPendingCall,
        waitingCall,        // ✅ expose waitingCall
        setWaitingCall,     // ✅ expose setter
        clearWaitingCall,   // ✅ expose clear helper
      }}
    >
      {children}
    </CallContext.Provider>
  );
};

export const useCall = () => {
  const context = useContext(CallContext);
  if (!context) throw new Error('useCall must be used inside CallProvider');
  return context;
};
