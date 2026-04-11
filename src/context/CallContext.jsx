// import AsyncStorage from '@react-native-async-storage/async-storage';
// import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
// import { AppState } from 'react-native';
// import InCallManager from 'react-native-incall-manager';
// import RNFS from 'react-native-fs';
// import Sound from 'react-native-nitro-sound';
// import { CALL_STATUS } from '../call/CallState';
// import { cancelCallNotification } from '../utils/callNotification';


// const CallContext = createContext(null);


// const initialCallState = {
//   status: CALL_STATUS.IDLE,
//   type: null,
//   channel: null,
//   token: null,
//   localUid: null,
//   remoteUid: null,
//   remoteName: null,
//   remoteAvatar: null,
//   localName: null,
//   localAvatar: null,
//   isCaller: false,
//   isGroupCall: false,
//   groupCallId: null,
//   groupName: null,
//   memberIds: [],
//   autoStartVideo: false,
// };


// export const CallProvider = ({ children }) => {
//   const [callState, setCallState] = useState(initialCallState);
//   const [waitingCall, setWaitingCallState] = useState(null);
//   const [isBusy, setIsBusy] = useState(false);

//   const isSwitchingCallRef = useRef(false);
//   const waitingCallRef = useRef(null);
//   const isRingbackPlaying = useRef(false);
//   const ringbackPathRef = useRef(null); // cache resolved path after first copy


//   // ── Copy res/raw asset to cache and return absolute path ──────────────────
//   const resolveRingbackPath = async () => {
//     if (ringbackPathRef.current) return ringbackPathRef.current;
//     const dest = `${RNFS.CachesDirectoryPath}/call_outgoing.mp3`;
//     const exists = await RNFS.exists(dest);
//     if (!exists) {
//       await RNFS.copyFileRes('call_outgoing.mp3', dest);
//     }
//     ringbackPathRef.current = dest;
//     return dest;
//   };


//   // ── Stop ringback ──────────────────────────────────────────────────────────
//   const stopRingback = useCallback(async () => {
//     if (!isRingbackPlaying.current) return;
//     try {
//       Sound.removePlaybackEndListener();
//       await Sound.stopPlayer();
//       isRingbackPlaying.current = false;
//       console.log('🛑 [CallContext] Ringback stopped');
//     } catch (e) {
//       console.log('⚠️ [CallContext] stopRingback error (safe to ignore):', e?.message);
//     }
//   }, []);


//   // ── Start ringback with looping ────────────────────────────────────────────
//   const startRingback = useCallback(async () => {
//     if (isRingbackPlaying.current) return;
//     try {
//       isRingbackPlaying.current = true;
//       const path = await resolveRingbackPath();

//       const playOnce = async () => {
//         await Sound.startPlayer(path);
//         await Sound.setVolume(1.0);
//       };

//       Sound.addPlaybackEndListener(async () => {
//         if (!isRingbackPlaying.current) return;
//         try {
//           await playOnce();
//         } catch (e) {
//           console.log('⚠️ [CallContext] Ringback loop error:', e?.message);
//         }
//       });

//       await playOnce();
//       console.log('🔔 [CallContext] Ringback started');
//     } catch (e) {
//       isRingbackPlaying.current = false;
//       console.log('❌ [CallContext] Failed to start ringback:', e?.message);
//     }
//   }, []);


//   // ── React to call status changes ───────────────────────────────────────────
//   useEffect(() => {
//     const handleStatusChange = async () => {
//       const { status, isCaller } = callState;
//       console.log('📞 [CallContext] status changed:', status, '| isCaller:', isCaller);

//       if (status === CALL_STATUS.OUTGOING && isCaller) {
//         console.log('🔔 [CallContext] Starting ringback...');
//         InCallManager.start({ media: 'audio' });
//         await startRingback();
//       }

//       if (status === CALL_STATUS.INCOMING) {
//         console.log('📞 [CallContext] INCOMING — ringtone managed by callNotification.js');
//       }

//       if (status === CALL_STATUS.CONNECTED) {
//         console.log('✅ [CallContext] CONNECTED — stopping all ringing');
//         await stopRingback();
//         InCallManager.stopRingtone();
//         InCallManager.stop();
//         setTimeout(() => {
//           InCallManager.start({ media: 'audio' });
//           InCallManager.setKeepScreenOn(true);
//         }, 300);
//       }

//       if (status === CALL_STATUS.REJECTED) {
//         console.log('📵 [CallContext] REJECTED — stopping all audio');
//         await stopRingback();
//         InCallManager.stopRingback();
//         InCallManager.stop();
//       }

//       if (status === CALL_STATUS.CANCELLED) {
//         console.log('📵 [CallContext] CANCELLED');
//         await stopRingback();
//         await cancelCallNotification();
//       }

//       if (status === CALL_STATUS.USER_BUSY) {
//         console.log('📵 [CallContext] USER_BUSY');
//         setIsBusy(true);
//         await stopRingback();
//         InCallManager.stopRingback();
//         InCallManager.stop();
//       }

//       if (status === CALL_STATUS.MISSED) {
//         console.log('📵 [CallContext] MISSED');
//         await stopRingback();
//         await cancelCallNotification();
//       }

//       if (status === CALL_STATUS.IDLE) {
//         console.log('💤 [CallContext] IDLE — full cleanup');
//         setIsBusy(false);
//         await stopRingback();
//         InCallManager.stopRingtone();
//         InCallManager.setKeepScreenOn(false);
//         InCallManager.stop();
//       }
//     };

//     handleStatusChange();
//   }, [callState.status]);


//   useEffect(() => {
//     waitingCallRef.current = waitingCall;
//   }, [waitingCall]);


//   const setWaitingCall = useCallback((callOrUpdater) => {
//     if (typeof callOrUpdater === 'function') {
//       setWaitingCallState(prev => callOrUpdater(prev));
//     } else {
//       setWaitingCallState(callOrUpdater);
//     }
//   }, []);

//   const clearWaitingCall = useCallback(() => setWaitingCallState(null), []);

//   const resetCall = useCallback(() => {
//     setCallState(initialCallState);
//   }, []);


//   const checkPendingAcceptedCall = async () => {
//     try {
//       const raw = await AsyncStorage.getItem('pending_call_accept');
//       if (!raw) return false;

//       await AsyncStorage.removeItem('pending_call_accept');
//       const parsed = JSON.parse(raw);

//       console.log('📲 pending_call_accept:', JSON.stringify(parsed));

//       if (!parsed.token || !parsed.channelName) {
//         console.warn('⚠️ Missing token or channelName');
//         return false;
//       }

//       setCallState({
//         status: CALL_STATUS.ACCEPTED,
//         type: parsed.callType === 'video' ? 'video' : 'audio',
//         channel: parsed.channelName,
//         token: parsed.token,
//         localUid: parsed.localUid,
//         remoteUid: null,
//         remoteName: parsed.callerName,
//         remoteAvatar: parsed.callerAvatar,
//         localName: null,
//         localAvatar: null,
//         isCaller: false,
//         isGroupCall: parsed.isGroup === true,
//         groupCallId: null,
//       });

//       return true;
//     } catch (e) {
//       console.log('checkPendingAcceptedCall error:', e);
//       return false;
//     }
//   };


//   const pollForPendingCall = async () => {
//     const maxAttempts = 10;
//     for (let i = 0; i < maxAttempts; i++) {
//       const found = await checkPendingAcceptedCall();
//       if (found) return;
//       await new Promise(resolve => setTimeout(resolve, 500));
//     }
//     console.log('⏱️ No pending call found after polling');
//   };


//   useEffect(() => {
//     pollForPendingCall();
//     const subscription = AppState.addEventListener('change', state => {
//       if (state === 'active') pollForPendingCall();
//     });
//     return () => subscription.remove();
//   }, []);


//   return (
//     <CallContext.Provider
//       value={{
//         callState,
//         setCallState,
//         resetCall,
//         checkPendingAcceptedCall,
//         pollForPendingCall,
//         waitingCall,
//         waitingCallRef,
//         setWaitingCall,
//         clearWaitingCall,
//         isSwitchingCallRef,
//         isBusy,
//       }}
//     >
//       {children}
//     </CallContext.Provider>
//   );
// };


// export const useCall = () => {
//   const context = useContext(CallContext);
//   if (!context) throw new Error('useCall must be used inside CallProvider');
//   return context;
// };
//----------------------------------------------

import React, { createContext, useContext, useState } from 'react';
import { NativeModules } from 'react-native';
import InCallManager from 'react-native-incall-manager';
import privateAPI from '../api/privateAPI';
const CallContext = createContext();

// 🔥 GLOBAL REF (used by WebSocket, notifications, etc.)
let setCallStateRef = null;

///////////////////////////////////////////////////////////
// 🚀 PROVIDER
///////////////////////////////////////////////////////////
export const CallProvider = ({ children }) => {
  // ✅ null = no active call
  const [callState, setCallState] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [isMinimized, setIsMinimized] = useState(false);
  const [callStartTime, setCallStartTime] = useState(null);
  const [isJoined, setIsJoined] = useState(false);
  const [remoteUid, setRemoteUid] = useState(null);


  // 🔥 expose setter globally
  setCallStateRef = setCallState;


  const endCallGlobal = async () => {
    try {
      if (!callState) return;

      console.log('📴 GLOBAL END CALL START');

      await privateAPI.post('/api/call/end', {
        userId: Number(callState.uid),
        channelName: callState.channel,
        status: 'ended',
        userName: callState.remoteName || 'User',
      });

      /////////////////////////////////////////////////////////
      // 🔥 1. STOP AUDIO SESSION (MOST IMPORTANT)
      /////////////////////////////////////////////////////////
      InCallManager.stopRingback();
      InCallManager.stopRingtone();
      InCallManager.setSpeakerphoneOn(false);
      InCallManager.stop(); // 🔥 THIS FIXES YOUR ISSUE

      // 🔥 HARD RESET (ANDROID)
      try {
        NativeModules.InCallManager?.stop();
      } catch (e) { }

      /////////////////////////////////////////////////////////
      // 🔥 2. AGORA CLEANUP
      /////////////////////////////////////////////////////////
      if (global.agoraEngineRef?.current) {
        global.agoraEngineRef.current.stopPreview();
        global.agoraEngineRef.current.muteLocalAudioStream(true);
        global.agoraEngineRef.current.muteLocalVideoStream(true);
        await global.agoraEngineRef.current.leaveChannel();
      }

      global.agoraEngineRef = null;
      global.agoraEngine = null;

      /////////////////////////////////////////////////////////
      // 🔥 3. RESET STATE
      /////////////////////////////////////////////////////////
      setCallState(null);
      setIsMinimized(false);
      setIsJoined(false);
      setRemoteUid(null);
      setCallStartTime(null);
      setParticipants([]);

      console.log('✅ GLOBAL END CALL DONE');

    } catch (e) {
      console.log('❌ End call error', e);
    }
  };

  ///////////////////////////////////////////////////////////
  // 🔄 RESET CALL (END / CANCEL / REJECT)
  ///////////////////////////////////////////////////////////
  const resetCall = () => {
    console.log('📴 Resetting call state');
    setCallState(null);
    setIsMinimized(false);
    setIsJoined(false);
  };

  ///////////////////////////////////////////////////////////
  // 🎯 UPDATE CALL STATE (SAFE MERGE)
  ///////////////////////////////////////////////////////////
  const updateCallState = (dataOrUpdater) => {
    if (typeof dataOrUpdater === 'function') {
      setCallState(prev => dataOrUpdater(prev));
    } else {
      setCallState(prev => ({
        ...prev,
        ...dataOrUpdater,
      }));
    }
  };

  return (
    <CallContext.Provider
      value={{
        callState,
        setCallState,
        updateCallState,
        resetCall,
        isMinimized,
        setIsMinimized,
        callStartTime,
        setCallStartTime,
        isJoined,
        setIsJoined,
        remoteUid,
        setRemoteUid,
        endCallGlobal,
        participants,
        setParticipants,
      }}
    >
      {children}
    </CallContext.Provider>
  );
};

///////////////////////////////////////////////////////////
// 🌍 GLOBAL SETTER (USED IN SOCKET / PUSH NOTIFICATIONS)
///////////////////////////////////////////////////////////
export const setCallStateGlobal = (dataOrUpdater) => {
  if (!setCallStateRef) {
    console.log('❌ CallContext not ready yet');
    return;
  }

  // 🔥 FUNCTION SUPPORT (prev => newState)
  if (typeof dataOrUpdater === 'function') {
    setCallStateRef(prev => dataOrUpdater(prev));
    return;
  }

  // 🔥 FULL RESET SUPPORT
  if (dataOrUpdater === null) {
    console.log('📴 Global reset call');
    setCallStateRef(null);
    return;
  }

  // 🔥 NORMAL MERGE UPDATE
  setCallStateRef(prev => ({
    ...prev,
    ...dataOrUpdater,
  }));
};

///////////////////////////////////////////////////////////
// 🎯 HOOK
///////////////////////////////////////////////////////////
export const useCall = () => {
  const context = useContext(CallContext);

  if (!context) {
    throw new Error('useCall must be used inside CallProvider');
  }

  return context;
};