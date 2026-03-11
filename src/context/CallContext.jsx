import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import InCallManager from 'react-native-incall-manager';
import Sound from 'react-native-sound';
import { CALL_STATUS } from '../call/CallState';
import { cancelCallNotification } from '../utils/callNotification';

// Required for react-native-sound to find files in the bundle
Sound.setCategory('Playback');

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
  isGroupCall: false,
  groupCallId: null,
  groupName: null,
  memberIds: [],
  autoStartVideo: false,
};


export const CallProvider = ({ children }) => {
  const [callState, setCallState] = useState(initialCallState);
  const [waitingCall, setWaitingCallState] = useState(null);

  const isSwitchingCallRef = useRef(false);
  const waitingCallRef = useRef(null);
  const ringbackSoundRef = useRef(null); // holds the custom mp3 instance

  const stopRingback = useCallback(() => {
    if (ringbackSoundRef.current) {
      ringbackSoundRef.current.stop();
      ringbackSoundRef.current.release();
      ringbackSoundRef.current = null;
      console.log('🛑 [CallContext] Custom ringback stopped');
    }
  }, []);

  // ── INCALL MANAGER — lives here so it's immune to Navigator re-renders ──
  useEffect(() => {
    const handleStatusChange = async () => {
      const { status, isCaller } = callState;
      console.log('📞 [CallContext] status changed:', status, '| isCaller:', isCaller);

      if (status === CALL_STATUS.OUTGOING && isCaller) {
        console.log('🔔 [CallContext] Loading custom ringback mp3...');
        InCallManager.start({ media: 'audio' });

        const sound = new Sound('zego_outgoing', Sound.MAIN_BUNDLE, (err) => {
          if (err) {
            console.log('❌ [CallContext] Failed to load ringback.mp3:', err);
            return;
          }
          console.log('✅ [CallContext] ringback.mp3 loaded — playing on loop');
          sound.setNumberOfLoops(-1);
          sound.setVolume(1.0);
          sound.play((success) => {
            if (!success) console.log('❌ [CallContext] Ringback playback failed');
          });
          ringbackSoundRef.current = sound;
        });
      }

      if (status === CALL_STATUS.INCOMING && !isCaller) {
        console.log('🔔 [CallContext] Starting ringtone');
        InCallManager.start({ media: 'audio' });
        InCallManager.startRingtone('_DEFAULT_');
      }

      if (status === CALL_STATUS.CONNECTED) {
        console.log('✅ [CallContext] Call connected — stopping ring');
        stopRingback();
        InCallManager.stopRingtone();
        InCallManager.setKeepScreenOn(true);
      }

      if (status === CALL_STATUS.REJECTED) {
        console.log('📵 [CallContext] REJECTED — stopping ringback');
        stopRingback();
        InCallManager.stopRingback();
        InCallManager.stop();
      }

      if (status === CALL_STATUS.CANCELLED) {
        await cancelCallNotification(); // ✅ async — needs inner async function
        console.log('📵 [CallContext] CANCELLED — stopping ringtone');
        InCallManager.stopRingtone();
        InCallManager.stop();
      }

      if (status === CALL_STATUS.USER_BUSY) {
        console.log('📵 [CallContext] USER_BUSY — stopping ringback');
        stopRingback();
        InCallManager.stopRingback();
        InCallManager.stop();
      }

      if (status === CALL_STATUS.IDLE) {
        console.log('🛑 [CallContext] IDLE — stopping InCallManager');
        stopRingback();
        InCallManager.stopRingtone();
        InCallManager.setKeepScreenOn(false);
        InCallManager.stop();
      }
    };

    handleStatusChange();
  }, [callState.status]); // ✅ no return needed — nothing to clean up here


  // ─────────────────────────────────────────────────────────────────────────

  // Keep waitingCallRef in sync
  useEffect(() => {
    waitingCallRef.current = waitingCall;
  }, [waitingCall]);

  const setWaitingCall = useCallback((callOrUpdater) => {
    if (typeof callOrUpdater === 'function') {
      setWaitingCallState(prev => callOrUpdater(prev));
    } else {
      setWaitingCallState(callOrUpdater);
    }
  }, []);

  const clearWaitingCall = useCallback(() => setWaitingCallState(null), []);

  const resetCall = useCallback(() => {
    setCallState(initialCallState);  // status → IDLE triggers InCallManager cleanup above
  }, []);

  const checkPendingAcceptedCall = async () => {
    try {
      const raw = await AsyncStorage.getItem('pending_call_accept');
      if (!raw) return false;

      await AsyncStorage.removeItem('pending_call_accept');
      const parsed = JSON.parse(raw);

      console.log('📲 pending_call_accept:', JSON.stringify(parsed));

      if (!parsed.token || !parsed.channelName) {
        console.warn('⚠️ Missing token or channelName');
        return false;
      }

      setCallState({
        status: CALL_STATUS.ACCEPTED,
        type: parsed.callType === 'video' ? 'video' : 'audio',
        channel: parsed.channelName,
        token: parsed.token,
        localUid: parsed.localUid,
        remoteUid: null,
        remoteName: parsed.callerName,
        remoteAvatar: parsed.callerAvatar,
        localName: null,
        localAvatar: null,
        isCaller: false,
        isGroupCall: parsed.isGroup === true,
        groupCallId: null,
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
      if (state === 'active') pollForPendingCall();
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
        waitingCall,
        waitingCallRef,
        setWaitingCall,
        clearWaitingCall,
        isSwitchingCallRef,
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