
// import React, { useEffect, useRef } from 'react';
// import {
//   Image,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';

// import InCallManager from 'react-native-incall-manager';
// import privateAPI from '../../api/privateAPI';
// import { useCall } from '../../context/CallContext';
// import { navigationRef } from '../../legacy/Screens/navigationService';

// const IncomingCallScreen = () => {
//  const { callState, resetCall, setCallState } = useCall();

//   const timerRef = useRef(null);
//   const ringtoneStarted = useRef(false);


//   // 🔇 STOP RINGTONE

//   const stopRingtone = () => {
//     if (ringtoneStarted.current) {
//       InCallManager.stopRingtone();
//       ringtoneStarted.current = false;
//     }
//   };


//   // 🔥 HANDLE MISSED CALL

//   const handleMissedCall = async () => {
//     if (!callState) return;

//     console.log('⏰ Missed call');

//     clearTimeout(timerRef.current);
//     stopRingtone();

//     try {
//       await privateAPI.post('/api/call/end', {
//         userId: Number(callState.uid),
//         channelName: callState.channel,
//         status: 'missed',
//         userName: callState.remoteName || 'User',
//       });
//     } catch (e) {
//       console.log('❌ Missed call error:', e?.response?.data || e.message);
//     }

//     resetCall();

//     if (navigationRef.getCurrentRoute()?.name === 'IncomingCall') {
//       navigationRef.goBack();
//     }
//   };


//   // 🔥 START RING + TIMER

//   useEffect(() => {
//     if (!callState || callState.status !== 'INCOMING') return;

//     console.log('📲 Incoming call screen opened');

//     // 🔊 Start ringtone
//     if (!ringtoneStarted.current) {
//       InCallManager.startRingtone('_DEFAULT_');
//       ringtoneStarted.current = true;
//     }

//     // ⏱ Auto missed call (30 sec)
//     timerRef.current = setTimeout(() => {
//       handleMissedCall();
//     }, 30000);

//     return () => {
//       stopRingtone();
//       clearTimeout(timerRef.current);
//     };

//   }, [callState]); // ✅ FIXED (IMPORTANT)


//   // 🔥 AUTO CLOSE WHEN CALL ENDS FROM WS

//   useEffect(() => {
//     if (!callState) {
//       stopRingtone();
//       clearTimeout(timerRef.current);

//       if (navigationRef.getCurrentRoute()?.name === 'IncomingCall') {
//         navigationRef.goBack();
//       }
//     }
//   }, [callState]);


// const handleAccept = async () => {
//   if (!callState) return;

//   clearTimeout(timerRef.current);
//   stopRingtone();

//   try {
//     const uid = Number(callState.uid);

//     // 🔥 ACCEPT API
//     const acceptRes = await privateAPI.post('/api/call/accept/OneToOne', {
//       userId: uid,
//       channelName: callState.channel,
//     });

//     if (acceptRes.data?.status !== 1) {
//       console.log('❌ Accept failed');
//       return;
//     }

//     // 🔥 GET TOKEN
//     const tokenRes = await privateAPI.post('/agora/rtc-token', {
//       userId: String(uid),
//       channelName: callState.channel,
//       expirationTimeInSeconds: 3600,
//     });

//     const token = tokenRes?.data?.data;

//     if (!token) {
//       console.log('❌ Token missing');
//       return;
//     }

//     console.log('✅ Call accepted');

//     // 🔥 FIXED (USE CONTEXT)
//     setCallState(prev => ({
//       ...prev,
//       status: 'ACCEPTED',
//       token: token,
//     }));

//     // 🔥 NAVIGATE
//     navigationRef.navigate('VoiceCall');

//   } catch (e) {
//     console.log('❌ Accept error:', e?.response?.data || e.message);
//   }
// };

//   // ❌ REJECT CALL

//   const handleReject = async () => {
//     if (!callState) return;

//     clearTimeout(timerRef.current);
//     stopRingtone();

//     try {
//       const status = callState?.isCaller ? 'cancelled' : 'rejected';

//       await privateAPI.post('/api/call/end', {
//         userId: Number(callState.uid),
//         channelName: callState.channel,
//         status: status,
//         userName: callState.remoteName || 'User',
//       });

//       console.log(`📴 Call ${status}`);

//     } catch (e) {
//       console.log('❌ Reject error:', e?.response?.data || e.message);
//     }

//     resetCall();

    
//     if (navigationRef.getCurrentRoute()?.name === 'IncomingCall') {
//       console.log("reject api name check   ", navigationRef.getCurrentRoute()?.name)

//       navigationRef.goBack();
//     }
//   };


//   // ❌ DON'T RENDER IF NO CALL

//   if (!callState || callState.status !== 'INCOMING') return null;


//   // 🎨 UI

//   return (
//     <View style={styles.container}>
//       {/* 👤 Avatar */}
//       <Image
//         source={{
//           uri: callState.remoteAvatar || 'https://i.pravatar.cc/300',
//         }}
//         style={styles.avatar}
//       />

//       {/* 👤 Name */}
//       <Text style={styles.name}>
//         {callState.remoteName || 'Unknown'}
//       </Text>

//       {/* 📞 Status */}
//       <Text style={styles.status}>
//         Incoming {callState.type || 'voice'} call
//       </Text>

//       {/* 🎮 Actions */}
//       <View style={styles.actions}>
//         <TouchableOpacity
//           style={styles.rejectBtn}
//           onPress={handleReject}
//         >
//           <Text style={styles.btnText}>Decline</Text>
//         </TouchableOpacity>

//         <TouchableOpacity
//           style={styles.acceptBtn}
//           onPress={handleAccept}
//         >
//           <Text style={styles.btnText}>Accept</Text>
//         </TouchableOpacity>
//       </View>
//     </View>
//   );
// };

// export default IncomingCallScreen;

// ///////////////////////////////////////////////////////////
// // 🎨 STYLES
// ///////////////////////////////////////////////////////////
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#0f172a',
//     justifyContent: 'center',
//     alignItems: 'center',
//     paddingHorizontal: 20,
//   },

//   avatar: {
//     width: 140,
//     height: 140,
//     borderRadius: 70,
//     marginBottom: 25,
//     borderWidth: 3,
//     borderColor: '#334155',
//   },

//   name: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#fff',
//     marginBottom: 8,
//   },

//   status: {
//     fontSize: 14,
//     color: '#94a3b8',
//     marginBottom: 60,
//   },

//   actions: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     width: '80%',
//   },

//   rejectBtn: {
//     flex: 1,
//     backgroundColor: '#ef4444',
//     paddingVertical: 16,
//     borderRadius: 50,
//     alignItems: 'center',
//     marginRight: 15,
//   },

//   acceptBtn: {
//     flex: 1,
//     backgroundColor: '#22c55e',
//     paddingVertical: 16,
//     borderRadius: 50,
//     alignItems: 'center',
//     marginLeft: 15,
//   },

//   btnText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
// });

//===========Video Try============

import React, { useEffect, useRef } from 'react';
import {
  BackHandler,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import InCallManager from 'react-native-incall-manager';
import privateAPI from '../../api/privateAPI';
import { useCall } from '../../context/CallContext';
import { navigationRef } from '../../legacy/Screens/navigationService';

const IncomingCallScreen = ({navigation}) => {
  const { callState, resetCall, setCallState , setIsMinimized} = useCall();

  const timerRef = useRef(null);
  const ringtoneStarted = useRef(false);

  ///////////////////////////////////////////////////////////
  // 🔇 STOP RINGTONE
  ///////////////////////////////////////////////////////////
  const stopRingtone = () => {
    if (ringtoneStarted.current) {
      InCallManager.stopRingtone();
      ringtoneStarted.current = false;
    }
  };

  ///////////////////////////////////////////////////////////
  // ⏰ MISSED CALL
  ///////////////////////////////////////////////////////////
  const handleMissedCall = async () => {
    if (!callState) return;

    clearTimeout(timerRef.current);
    stopRingtone();

    try {
      await privateAPI.post('/api/call/end', {
        userId: Number(callState.uid),
        channelName: callState.channel,
        status: 'missed',
        userName: callState.remoteName || 'User',
      });
    } catch (e) {}

    resetCall();

    if (navigationRef.getCurrentRoute()?.name === 'IncomingCall') {
      navigationRef.goBack();
    }
  };

  ///////////////////////////////////////////////////////////
  // 🔔 START RING
  ///////////////////////////////////////////////////////////
  useEffect(() => {
    console.log("call state and status     ", callState ,"      ", callState)
    if (!callState || callState.status !== 'INCOMING') return;

    if (!ringtoneStarted.current) {
      InCallManager.startRingtone('_DEFAULT_');
      ringtoneStarted.current = true;
    }

    timerRef.current = setTimeout(handleMissedCall, 30000);

    return () => {
      stopRingtone();
      clearTimeout(timerRef.current);
    };
  }, [callState]);

  ///////////////////////////////////////////////////////////
  // 🔄 AUTO CLOSE FROM WS
  ///////////////////////////////////////////////////////////
  useEffect(() => {
    if (!callState) {
      stopRingtone();
      clearTimeout(timerRef.current);

      if (navigationRef.getCurrentRoute()?.name === 'IncomingCall') {
        navigationRef.goBack();
      }
    }
  }, [callState]);

  ///////////////////////////////////////////////////////////
  // ✅ ACCEPT
  ///////////////////////////////////////////////////////////
  const handleAccept = async () => {
    if (!callState) return;

    clearTimeout(timerRef.current);
    stopRingtone();

    try {
      const uid = Number(callState.uid);

      await privateAPI.post('/api/call/accept/OneToOne', {
        userId: uid,
        channelName: callState.channel,
      });

      const tokenRes = await privateAPI.post('/agora/rtc-token', {
        userId: String(uid),
        channelName: callState.channel,
        expirationTimeInSeconds: 3600,
      });

      const token = tokenRes?.data?.data;

      setCallState(prev => ({
        ...prev,
        status: 'ACCEPTED',
        token: token,
      }));

      navigationRef.navigate('VoiceCall');

    } catch (e) {
      console.log('❌ Accept error');
    }
  };

  useEffect(() => {
      const backAction = () => {
        if (callState) {
          setIsMinimized(true);
          navigation.goBack();
          return true; // prevent default
        }
        return false;
      };
  
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction
      );
          return () => backHandler.remove();
  }, [callState]);

  ///////////////////////////////////////////////////////////
  // ❌ REJECT
  ///////////////////////////////////////////////////////////
  const handleReject = async () => {
    if (!callState) return;

    clearTimeout(timerRef.current);
    stopRingtone();

    try {
      await privateAPI.post('/api/call/end', {
        userId: Number(callState.uid),
        channelName: callState.channel,
        status: 'rejected',
        userName: callState.remoteName || 'User',
      });
    } catch (e) {}

    resetCall();

    if (navigationRef.getCurrentRoute()?.name === 'IncomingCall') {
      navigationRef.goBack();
    }
  };

  ///////////////////////////////////////////////////////////
  if (!callState || callState.status !== 'INCOMING') return null;

  ///////////////////////////////////////////////////////////
  // 🎨 UI (VIDEO STYLE)
  ///////////////////////////////////////////////////////////
  return (
    <View style={styles.container}>

      {/* 🔥 BLUR BACKGROUND */}
      <Image
        source={{ uri: callState.remoteAvatar || 'https://i.pravatar.cc/300' }}
        style={styles.bgImage}
        blurRadius={10}
      />

      {/* 👤 CONTENT */}
      <View style={styles.content}>
        <Text style={styles.name}>
          {callState.remoteName || 'Unknown'}
        </Text>

        <Text style={styles.status}>
          Incoming {callState.type || 'voice'} call
        </Text>

        <Image
          source={{ uri: callState.remoteAvatar || 'https://i.pravatar.cc/300' }}
          style={styles.avatar}
        />

        {callState.type === 'video' && (
          <View style={styles.videoLabel}>
            <Text style={styles.videoText}>
              Turn off your video
            </Text>
          </View>
        )}
      </View>

      {/* 🎮 ACTIONS */}
      <View style={styles.actions}>

        <TouchableOpacity style={styles.declineBtn} onPress={handleReject}>
          <Text style={styles.btnText}>Decline</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.acceptBtn} onPress={handleAccept}>
          <Text style={styles.btnText}>
            {callState.type === 'video' ? 'Video' : 'Accept'}
          </Text>
        </TouchableOpacity>

      </View>

    </View>
  );
};

export default IncomingCallScreen;

///////////////////////////////////////////////////////////
// 🎨 STYLES
///////////////////////////////////////////////////////////
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'space-between',
  },

  bgImage: {
    ...StyleSheet.absoluteFillObject,
  },

  content: {
    alignItems: 'center',
    marginTop: 120,
  },

  name: {
    fontSize: 28,
    color: '#fff',
    fontWeight: 'bold',
  },

  status: {
    color: '#ddd',
    marginTop: 8,
  },

  avatar: {
    width: 130,
    height: 130,
    borderRadius: 65,
    marginTop: 20,
  },

  videoLabel: {
    marginTop: 20,
    backgroundColor: '#333',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },

  videoText: {
    color: '#fff',
  },

  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 50,
  },

  declineBtn: {
    backgroundColor: '#ef4444',
    padding: 20,
    borderRadius: 60,
  },

  acceptBtn: {
    backgroundColor: '#22c55e',
    padding: 20,
    borderRadius: 60,
  },

  btnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});