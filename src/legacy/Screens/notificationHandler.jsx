// import notifee, { AndroidImportance } from '@notifee/react-native';
// import {
//   getInitialNotification,
//   getMessaging,
//   onMessage,
//   onNotificationOpenedApp,
// } from '@react-native-firebase/messaging';
// import { handleNotificationNavigation } from "../../hooks/notificationNavigation.handler";
// import { navigate } from './navigationService';


// let isNavigationReady = false;
// let pendingNavigation = null;
// let isChannelCreated = false;

// /* ------------------ Navigation Ready ------------------ */
// export const setNavigationReady = () => {
//   isNavigationReady = true;
//   if (pendingNavigation) {
//     pendingNavigation();
//     pendingNavigation = null;
//   }
// };

// /* ------------------ Notification Channel ------------------ */
// const createNotificationChannel = async () => {
//   if (isChannelCreated) return;

//   await notifee.createChannel({
//     id: 'default',
//     name: 'Default Notifications',
//     importance: AndroidImportance.HIGH,
//   });

//   isChannelCreated = true;
// };

// const handleNotification = async remoteMessage => {
//   if (!remoteMessage?.data) return;
//   let {
//     type,
//     postId,
//     LiveChannelId,
//     refId,
//     senderId,
//     profilePic,
//     senderName,
//     adminReview,
//     userType,
//   } = remoteMessage.data;
//   type = type?.toLowerCase();

//   const performNavigation = async () => {
//   await handleNotificationNavigation({
//     type,
//     navigate,
//     senderId,
//     profilePic,
//     senderName,
//     userType,
//     adminReview,
//     postId,
//     LiveChannelId,
//     refId,
//   });
// };

// if (isNavigationReady) {
//   await performNavigation();
// } else {
//   pendingNavigation = performNavigation;
// }


//   if (isNavigationReady) {
//     await performNavigation();
//   } else {
//     pendingNavigation = performNavigation;
//   }
// };

// export function setupNotificationListeners() {
//   const messagingInstance = getMessaging();

//   const unsubscribeOnMessage = onMessage(
//     messagingInstance,
//     async remoteMessage => {
//       console.log('📥 Foreground notification:', remoteMessage);

//       // ✅ Skip call notifications — IncomingCallModal banner handles them
//       const type = remoteMessage.data?.type?.toLowerCase();
//       if (type === 'incoming_call' || type === 'cancelled' || type === 'missed_call') {
//         console.log('📵 Foreground call notification suppressed:', type);
//         return;
//       }

//       await createNotificationChannel();

//       await notifee.displayNotification({
//         title: remoteMessage.notification?.title ?? 'New Notification',
//         body: remoteMessage.notification?.body ?? '',
//         android: {
//           channelId: 'default',
//           pressAction: { id: 'default' },
//         },
//         data: remoteMessage.data,
//       });
//     }
//   );

//   const unsubscribeOnOpen = onNotificationOpenedApp(
//     messagingInstance,
//     async remoteMessage => {
//       console.log('📥 Opened from background:', remoteMessage);
//       await handleNotification(remoteMessage);
//     }
//   );

//   getInitialNotification(messagingInstance)
//     .then(async remoteMessage => {
//       if (remoteMessage) {
//         console.log('📥 Opened from quit state:', remoteMessage);
//         await handleNotification(remoteMessage);
//       }
//     })
//     .catch(err => {
//       console.error('❌ getInitialNotification error:', err);
//     });

//   return () => {
//     unsubscribeOnMessage();
//     unsubscribeOnOpen();
//   };
// }
//-------------Dinesh Code----------------
import notifee, {
  AndroidImportance,
  EventType,
} from '@notifee/react-native';

import messaging from '@react-native-firebase/messaging';
import { AppState } from 'react-native';
import { setCallStateGlobal } from '../../context/CallContext';
import { navigationRef } from '../../legacy/Screens/navigationService';


// 🔥 CREATE CHANNEL
export const createCallChannel = async () => {
  await notifee.createChannel({
    id: 'incoming-call',
    name: 'Incoming Calls',
    importance: AndroidImportance.HIGH,
    sound: 'default',
    vibration: true,
    bypassDnd: true,
  });
};


// 🔥 MAIN LISTENER
export const setupIncomingCallListener = () => {

  messaging().onMessage(handleIncomingCall);

  messaging().setBackgroundMessageHandler(handleIncomingCall);

  messaging().onNotificationOpenedApp((remoteMessage) => {
    console.log('🟡 CLICK FROM BACKGROUND', remoteMessage?.data);
    navigateToIncoming(remoteMessage.data);
  });

  messaging()
    .getInitialNotification()
    .then((remoteMessage) => {
      if (remoteMessage) {
        console.log('🔴 CLICK FROM KILLED APP', remoteMessage?.data);
        navigateToIncoming(remoteMessage.data);
      }
    });

  notifee.onForegroundEvent(({ type, detail }) => {
    console.log("type is what  ", type, "     ", EventType.PRESS)
    if (type === EventType.PRESS) {

      console.log('🟢 NOTIFEE CLICK (FOREGROUND)', detail.notification?.data);
      const data = detail.notification?.data;
      navigateToIncoming(data);
    }
  });
};


// 🔥 HANDLE CALL
const handleIncomingCall = async (remoteMessage) => {
  const data = remoteMessage.data;

  console.log('📲 FCM DATA =>', data);

  // ✅ MISSED CALL HANDLING
  if (data?.type === 'MISSED_CALL') {
    await showMissedCallNotification(data);
    return;
  }

  // ✅ INCOMING CALL
  if (data?.type !== 'incoming_call') return;

  // 🔥 SET GLOBAL CALL STATE
  setCallStateGlobal({
    status: 'INCOMING',
    channel: data.channelName,
    token: data.rtcToken,
    uid: Number(data.receiverId),
    remoteName: data.callerName,
    remoteAvatar: data.callerPic,
    isCaller: false,
  });

  const appState = AppState.currentState;

  // 📱 APP OPEN
  if (appState === 'active') {
    console.log("check enter firebase call navigate")
    navigateToIncoming(data);
    return;
  }

  // 🔔 BACKGROUND / KILLED
  console.log('🔔 NOTIFICATION DISPLAYED', data);
  await notifee.displayNotification({
    title: data.callerName || 'Incoming Call',
    body: 'Tap to answer',

    android: {
      channelId: 'incoming-call',
      importance: AndroidImportance.HIGH,
      fullScreenAction: { id: 'default' },
      pressAction: {
        id: 'default',
        launchActivity: 'default',
      },

      sound: 'default',
      category: 'call',
      ongoing: true,
      autoCancel: false,
      vibrationPattern: [300, 500],
    },

    data,
  });
};

const showMissedCallNotification = async (data) => {
  console.log('📵 MISSED CALL');
  console.log('🔔 NOTIFICATION DISPLAYED', data);
  await notifee.displayNotification({
    title: 'Missed Call',
    body: `${data.callerName} tried to call you`,

    android: {
      channelId: 'incoming-call', // reuse channel
      importance: AndroidImportance.HIGH,

      pressAction: {
        id: 'default',
      },
    },

    data,
  });
};


// 🔥 NAVIGATE
let isNavigating = false;
export const navigateToIncoming = (data) => {
  if (!data) return;

  if (isNavigating) {
    console.log('⚠️ Already navigating');
    return;
  }

  isNavigating = true;

  console.log('📲 NAVIGATION TRIGGER');

  // 🔥 ensure state again
  setCallStateGlobal({
    status: 'INCOMING',
    channel: data.channelName,
    token: data.rtcToken,
    uid: Number(data.receiverId),
    remoteName: data.callerName,
    remoteAvatar: data.callerPic,
    isCaller: false,
    groupCallId: null,
    participants: [],
  });

  const tryNavigate = () => {
    if (navigationRef.isReady()) {

      const currentRoute = navigationRef.getCurrentRoute()?.name;

      if (currentRoute !== 'IncomingCall') {
        console.log('🚀 NAVIGATING → IncomingCall');

        navigationRef.navigate('IncomingCall');
      }

      isNavigating = false;

    } else {
      setTimeout(tryNavigate, 100);
    }
  };

  tryNavigate();
};

//---2nd try----------

// import notifee, {
//   AndroidImportance,
//   EventType,
// } from '@notifee/react-native';

// import AsyncStorage from '@react-native-async-storage/async-storage';
// import messaging from '@react-native-firebase/messaging';
// import { AppState } from 'react-native';
// import { setCallStateGlobal } from '../../context/CallContext';
// import { navigationRef } from '../../legacy/Screens/navigationService';
// import { connectSocket } from './../../../src/agora/SocketService';

// ///////////////////////////////////////////////////////////
// // 🔥 CREATE CHANNEL
// ///////////////////////////////////////////////////////////
// export const createCallChannel = async () => {
//   await notifee.createChannel({
//     id: 'incoming-call',
//     name: 'Incoming Calls',
//     importance: AndroidImportance.HIGH,
//     sound: 'default',
//     vibration: true,
//     bypassDnd: true,
//   });
// };

// ///////////////////////////////////////////////////////////
// // 🔥 MAIN LISTENER
// ///////////////////////////////////////////////////////////
// export const setupIncomingCallListener = () => {

//   // 📲 FOREGROUND MESSAGE
//   messaging().onMessage(handleIncomingCall);

//   // 📲 BACKGROUND / KILLED (HEADLESS)
//   messaging().setBackgroundMessageHandler(handleIncomingCall);

//   // 📲 APP OPEN FROM NOTIFICATION (BACKGROUND)
//   messaging().onNotificationOpenedApp((remoteMessage) => {
//     if (remoteMessage?.data?.type === 'incoming_call') {
//       handleNavigation(remoteMessage.data);
//     }
//   });

//   // 📲 APP OPEN FROM KILLED
//   messaging()
//     .getInitialNotification()
//     .then((remoteMessage) => {
//       if (remoteMessage?.data?.type === 'incoming_call') {
//         handleNavigation(remoteMessage.data);
//       }
//     });

//   // 🔔 NOTIFEE PRESS (FOREGROUND)
//   notifee.onForegroundEvent(({ type, detail }) => {
//     if (type === EventType.PRESS) {
//       const data = detail.notification?.data;
//       if (data?.type === 'incoming_call') {
//         handleNavigation(data);
//       }
//     }
//   });
// };

// ///////////////////////////////////////////////////////////
// // 🔥 HANDLE INCOMING CALL
// ///////////////////////////////////////////////////////////
// const handleIncomingCall = async (remoteMessage) => {
//   const data = remoteMessage?.data;

//   console.log('📲 FCM DATA =>', data);

//   if (!data) return;

//   // ✅ MISSED CALL
//   if (data.type === 'MISSED_CALL') {
//     await showMissedCallNotification(data);
//     return;
//   }

//   // ❌ NOT A CALL
//   if (data.type !== 'incoming_call') return;

//   ///////////////////////////////////////////////////////////
//   // 🔥 SET GLOBAL CALL STATE
//   ///////////////////////////////////////////////////////////
//   setCallStateGlobal({
//     status: 'INCOMING',
//     channel: data.channelName,
//     token: data.rtcToken,
//     uid: Number(data.callerId),
//     remoteName: data.callerName,
//     remoteAvatar: data.callerPic,
//     isCaller: false,
//   });

//   ///////////////////////////////////////////////////////////
//   // 📱 APP STATE
//   ///////////////////////////////////////////////////////////
//   const appState = AppState.currentState;

//   // ✅ FOREGROUND → DIRECT NAVIGATION
//   if (appState === 'active') {
//     handleNavigation(data);
//     return;
//   }

//   ///////////////////////////////////////////////////////////
//   // 🔔 BACKGROUND / KILLED → SHOW FULL SCREEN NOTIFICATION
//   ///////////////////////////////////////////////////////////
//   await notifee.displayNotification({
//     title: data.callerName || 'Incoming Call',
//     body: 'Tap to answer',

//     android: {
//       channelId: 'incoming-call',
//       importance: AndroidImportance.HIGH,

//       // 🔥 FULL SCREEN
//       fullScreenAction: {
//         id: 'default',
//       },

//       pressAction: {
//         id: 'default',
//         launchActivity: 'default',
//       },

//       category: 'call',
//       visibility: 1,
//       sound: 'default',
//       vibrationPattern: [300, 500],
//       ongoing: true,
//       autoCancel: false,
//     },

//     data,
//   });

//   ///////////////////////////////////////////////////////////
//   // 🔥 AUTO NAVIGATION (IMPORTANT)
//   ///////////////////////////////////////////////////////////
//   setTimeout(() => {
//     handleNavigation(data);
//   }, 800);
// };

// ///////////////////////////////////////////////////////////
// // 🔥 NAVIGATION HANDLER

// const handleNavigation = async (data) => {
//   if (!data) return;

//   const tryNavigate = async () => {
//     if (navigationRef.isReady()) {

//       const currentRoute = navigationRef.getCurrentRoute()?.name;

//       if (currentRoute === 'IncomingCall') {
//         return;
//       }

//       console.log('📲 Navigating to IncomingCall');

//       /////////////////////////////////////////////////////////
//       // 🔥 RECONNECT SOCKET (VERY IMPORTANT)
//       /////////////////////////////////////////////////////////
//       const userId = data.receiverId; // or from storage
//       const sessionToken = await AsyncStorage.getItem("fcmToken"); // 🔥 get from storage

//       connectSocket(userId, sessionToken);

//       /////////////////////////////////////////////////////////
//       navigationRef.navigate('IncomingCall');

//     } else {
//       setTimeout(tryNavigate, 300);
//     }
//   };

//   tryNavigate();
// };
// ///////////////////////////////////////////////////////////
// // 🔥 MISSED CALL NOTIFICATION
// ///////////////////////////////////////////////////////////
// const showMissedCallNotification = async (data) => {
//   console.log('📵 MISSED CALL');

//   await notifee.displayNotification({
//     title: 'Missed Call',
//     body: `${data.callerName} tried to call you`,

//     android: {
//       channelId: 'incoming-call',
//       importance: AndroidImportance.HIGH,
//       pressAction: { id: 'default' },
//     },

//     data,
//   });
// };

//========2nd try========

// import notifee, {
//   AndroidImportance,
//   EventType,
// } from '@notifee/react-native';

// import messaging from '@react-native-firebase/messaging';
// import { AppState } from 'react-native';
// import { setCallStateGlobal } from '../../context/CallContext';

// ///////////////////////////////////////////////////////////
// // 🔥 CREATE CHANNEL
// ///////////////////////////////////////////////////////////
// export const createCallChannel = async () => {
//   await notifee.createChannel({
//     id: 'incoming-call',
//     name: 'Incoming Calls',
//     importance: AndroidImportance.HIGH,
//     sound: 'default',
//     vibration: true,
//     bypassDnd: true,
//   });
// };

// ///////////////////////////////////////////////////////////
// // 🔥 MAIN LISTENER
// ///////////////////////////////////////////////////////////
// export const setupIncomingCallListener = () => {

//   // 📲 FOREGROUND
//   messaging().onMessage(handleIncomingCall);

//   // 📲 BACKGROUND / KILLED
//   messaging().setBackgroundMessageHandler(handleIncomingCall);

//   // 📲 CLICK FROM BACKGROUND
//   messaging().onNotificationOpenedApp((remoteMessage) => {
//     handleIncomingCall(remoteMessage);
//   });

//   // 📲 CLICK FROM KILLED
//   messaging()
//     .getInitialNotification()
//     .then((remoteMessage) => {
//       if (remoteMessage) {
//         handleIncomingCall(remoteMessage);
//       }
//     });

//   // 🔔 NOTIFEE CLICK (FOREGROUND)
//   notifee.onForegroundEvent(({ type, detail }) => {
//     if (type === EventType.PRESS) {
//       const data = detail.notification?.data;
//       handleIncomingCall({ data });
//     }
//   });
// };

// ///////////////////////////////////////////////////////////
// // 🔥 HANDLE INCOMING CALL
// ///////////////////////////////////////////////////////////
// const handleIncomingCall = async (remoteMessage) => {
//   const data = remoteMessage?.data;

//   console.log('📲 FCM DATA =>', data);

//   if (!data) return;

//   ///////////////////////////////////////////////////////////
//   // MISSED CALL
//   ///////////////////////////////////////////////////////////
//   if (data.type === 'MISSED_CALL') {
//     await notifee.displayNotification({
//       title: 'Missed Call',
//       body: `${data.callerName} tried to call you`,
//       android: {
//         channelId: 'incoming-call',
//         importance: AndroidImportance.HIGH,
//       },
//     });
//     return;
//   }

//   if (data.type !== 'incoming_call') return;

//   ///////////////////////////////////////////////////////////
//   // 🔥 SET GLOBAL STATE (DRIVES BANNER)
//   ///////////////////////////////////////////////////////////
//   setCallStateGlobal({
//     status: 'INCOMING',
//     channel: data.channelName,
//     token: data.rtcToken, // temp
//     uid: Number(data.callerId),
//     remoteName: data.callerName,
//     remoteAvatar: data.callerPic,
//     isCaller: false,
//   });

//   ///////////////////////////////////////////////////////////
//   // 🔔 SHOW NOTIFICATION IF BACKGROUND
//   ///////////////////////////////////////////////////////////
//   if (AppState.currentState !== 'active') {
//     await notifee.displayNotification({
//       title: data.callerName || 'Incoming Call',
//       body: 'Tap to answer',
//       android: {
//         channelId: 'incoming-call',
//         importance: AndroidImportance.HIGH,
//         pressAction: { id: 'default' },
//         category: 'call',
//         ongoing: true,
//         autoCancel: false,
//       },
//       data,
//     });
//   }
// };

//=============Call keep code =======

// import notifee, {
//   AndroidImportance,
//   EventType,
// } from '@notifee/react-native';

// import AsyncStorage from '@react-native-async-storage/async-storage';
// import messaging from '@react-native-firebase/messaging';
// import { AppState } from 'react-native';
// import RNCallKeep from 'react-native-callkeep';
// import { v4 as uuidv4 } from 'uuid';

// import { connectSocket } from '../../agora/SocketService';
// import { setCallStateGlobal } from '../../context/CallContext';
// import { navigationRef } from '../../legacy/Screens/navigationService';

// ///////////////////////////////////////////////////////////
// // 🔥 CREATE CHANNEL
// ///////////////////////////////////////////////////////////
// export const createCallChannel = async () => {
//   await notifee.createChannel({
//     id: 'incoming-call',
//     name: 'Incoming Calls',
//     importance: AndroidImportance.HIGH,
//     sound: 'default',
//     vibration: true,
//     bypassDnd: true,
//   });
// };

// ///////////////////////////////////////////////////////////
// // 🔥 SETUP CALLKEEP
// ///////////////////////////////////////////////////////////
// export const setupCallKeep = () => {
//   RNCallKeep.setup({
//     android: {
//       alertTitle: 'Permissions required',
//       alertDescription: 'This app needs phone permissions',
//       cancelButton: 'Cancel',
//       okButton: 'OK',
//       imageName: 'ic_launcher',
//     },
//   });

//   RNCallKeep.setAvailable(true);
// };

// ///////////////////////////////////////////////////////////
// // 🔥 MAIN LISTENER
// ///////////////////////////////////////////////////////////
// export const setupIncomingCallListener = () => {

//   // 🔹 FOREGROUND
//   messaging().onMessage(handleIncomingCall);

//   // 🔹 BACKGROUND / KILLED
//   messaging().setBackgroundMessageHandler(handleIncomingCall);

//   // 🔹 CLICK FROM BACKGROUND
//   messaging().onNotificationOpenedApp((remoteMessage) => {
//     navigateToIncoming(remoteMessage?.data);
//   });

//   // 🔹 CLICK FROM KILLED
//   messaging()
//     .getInitialNotification()
//     .then((remoteMessage) => {
//       if (remoteMessage) {
//         navigateToIncoming(remoteMessage.data);
//       }
//     });

//   // 🔹 NOTIFEE CLICK
//   notifee.onForegroundEvent(({ type, detail }) => {
//     if (type === EventType.PRESS) {
//       navigateToIncoming(detail.notification?.data);
//     }
//   });

//   ///////////////////////////////////////////////////////////
//   // 🔥 CALLKEEP EVENTS
//   ///////////////////////////////////////////////////////////

//   // ✅ ACCEPT
//   RNCallKeep.addEventListener('answerCall', async () => {
//     console.log('✅ Call Accepted');

//     setCallStateGlobal(prev => ({
//       ...prev,
//       status: 'ACCEPTED',
//     }));

//     navigationRef.navigate('VoiceCall');
//   });

//   // ❌ REJECT
//   RNCallKeep.addEventListener('endCall', async () => {
//     console.log('❌ Call Rejected');

//     setCallStateGlobal(null);
//   });
// };

// ///////////////////////////////////////////////////////////
// // 🔥 HANDLE INCOMING CALL
// ///////////////////////////////////////////////////////////
// const handleIncomingCall = async (remoteMessage) => {
//   const data = remoteMessage?.data;

//   console.log('📲 FCM DATA =>', data);

//   if (!data) return;

//   ///////////////////////////////////////////////////////////
//   // ❌ MISSED CALL
//   ///////////////////////////////////////////////////////////
//   if (data.type === 'MISSED_CALL') {
//     await showMissedCallNotification(data);
//     return;
//   }

//   ///////////////////////////////////////////////////////////
//   // 📞 INCOMING CALL
//   ///////////////////////////////////////////////////////////
//   if (data.type !== 'incoming_call') return;

//   // 🔥 SET GLOBAL STATE
//   setCallStateGlobal({
//     status: 'INCOMING',
//     channel: data.channelName,
//     token: data.rtcToken,
//     uid: Number(data.receiverId),
//     remoteUserId: data.callerId,
//     remoteName: data.callerName,
//     remoteAvatar: data.callerPic,
//     type: data.callType,
//     isCaller: false,
//   });

//   ///////////////////////////////////////////////////////////
//   // 🔥 SHOW CALLKEEP UI (LIKE WHATSAPP)
//   ///////////////////////////////////////////////////////////
//   const callUUID = uuidv4();

//   RNCallKeep.displayIncomingCall(
//     callUUID,
//     data.callerName || 'Unknown',
//     data.callerName,
//     'number',
//     true
//   );

//   ///////////////////////////////////////////////////////////
//   // 📱 FOREGROUND → OPEN SCREEN
//   ///////////////////////////////////////////////////////////
//   if (AppState.currentState === 'active') {
//     navigateToIncoming(data);
//     return;
//   }

//   ///////////////////////////////////////////////////////////
//   // 🔔 BACKGROUND → SHOW NOTIFICATION
//   ///////////////////////////////////////////////////////////
//   await notifee.displayNotification({
//     title: data.callerName || 'Incoming Call',
//     body: 'Tap to answer',

//     android: {
//       channelId: 'incoming-call',
//       importance: AndroidImportance.HIGH,
//       fullScreenAction: { id: 'default' },
//       pressAction: {
//         id: 'default',
//         launchActivity: 'default',
//       },
//       sound: 'default',
//       category: 'call',
//       ongoing: true,
//       autoCancel: false,
//       vibrationPattern: [300, 500],
//     },

//     data,
//   });
// };

// ///////////////////////////////////////////////////////////
// // 🔔 MISSED CALL
// ///////////////////////////////////////////////////////////
// const showMissedCallNotification = async (data) => {
//   await notifee.displayNotification({
//     title: 'Missed Call',
//     body: `${data.callerName} tried to call you`,
//     android: {
//       channelId: 'incoming-call',
//       importance: AndroidImportance.HIGH,
//       pressAction: { id: 'default' },
//     },
//   });
// };

// ///////////////////////////////////////////////////////////
// // 🚀 NAVIGATION
// ///////////////////////////////////////////////////////////
// const navigateToIncoming = async (data) => {
//   if (!data) return;

//   const tryNavigate = async () => {
//     if (navigationRef.isReady()) {

//       /////////////////////////////////////////////////////////
//       // 🔥 CONNECT SOCKET FIRST
//       /////////////////////////////////////////////////////////
//       const sessionToken = await AsyncStorage.getItem('sessionToken');
//       await connectSocket(data.receiverId, sessionToken);

//       setTimeout(() => {
//         const currentRoute = navigationRef.getCurrentRoute()?.name;

//         if (currentRoute === 'IncomingCall') return;

//         navigationRef.navigate('IncomingCall');

//       }, 800);

//     } else {
//       setTimeout(tryNavigate, 300);
//     }
//   };

//   tryNavigate();
// };

//=========Notification Outside=============
// import notifee, {
//   AndroidImportance,
//   AndroidStyle,
//   EventType,
// } from '@notifee/react-native';

// import AsyncStorage from '@react-native-async-storage/async-storage';
// import messaging from '@react-native-firebase/messaging';
// import { AppState, NativeEventEmitter, NativeModules } from 'react-native';

// import InCallManager from 'react-native-incall-manager';

// import { downloadImage } from '../../../src/agora/imageHelper';
// import { connectSocket } from '../../../src/agora/SocketService';
// import { setCallStateGlobal } from '../../context/CallContext';
// import { navigationRef } from '../../legacy/Screens/navigationService';

// ///////////////////////////////////////////////////////////
// // 🔥 GLOBALS
// ///////////////////////////////////////////////////////////
// let callTimeout = null;
// let volumeListener = null;
// let isNavigating = false;

// ///////////////////////////////////////////////////////////
// // 🔔 START RINGTONE
// ///////////////////////////////////////////////////////////
// const startRingtone = () => {
//   InCallManager.start({ media: 'audio' });
//   InCallManager.startRingtone('_DEFAULT_');

//   if (volumeListener) {
//     volumeListener.remove();
//     volumeListener = null;
//   }

//   const emitter = new NativeEventEmitter(NativeModules.InCallManager);

//   volumeListener = emitter.addListener('onEndCallAction', () => {
//     stopRingtone();
//   });
// };

// ///////////////////////////////////////////////////////////
// // 🔕 STOP RINGTONE
// ///////////////////////////////////////////////////////////
// export const stopRingtone = () => {
//   InCallManager.stopRingtone();
//   InCallManager.stop();

//   if (volumeListener) {
//     volumeListener.remove();
//     volumeListener = null;
//   }
// };

// ///////////////////////////////////////////////////////////
// // ⏱ CLEAR TIMEOUT
// ///////////////////////////////////////////////////////////
// export const clearIncomingCallTimeout = () => {
//   if (callTimeout) {
//     clearTimeout(callTimeout);
//     callTimeout = null;
//   }
// };

// ///////////////////////////////////////////////////////////
// // 🔥 CREATE CHANNEL
// ///////////////////////////////////////////////////////////
// export const createCallChannel = async () => {
//   await notifee.createChannel({
//     id: 'incoming-call',
//     name: 'Incoming Calls',
//     importance: AndroidImportance.HIGH,
//     vibration: true,
//     bypassDnd: true,
//   });
// };

// ///////////////////////////////////////////////////////////
// // 🔥 MAIN LISTENER
// ///////////////////////////////////////////////////////////
// export const setupIncomingCallListener = () => {

//   messaging().onMessage(handleIncomingCall);
//   messaging().setBackgroundMessageHandler(handleIncomingCall);

//   messaging().onNotificationOpenedApp((remoteMessage) => {
//     console.log('🟡 BACKGROUND CLICK');
//     navigateToIncoming(remoteMessage?.data);
//   });

//   messaging().getInitialNotification().then((remoteMessage) => {
//     if (remoteMessage) {
//       console.log('🔴 KILLED CLICK');
//       navigateToIncoming(remoteMessage.data);
//     }
//   });

//   ///////////////////////////////////////////////////////////
//   // 🔥 FOREGROUND CLICK
//   ///////////////////////////////////////////////////////////
//   notifee.onForegroundEvent(({ type, detail }) => {
//     if (type === EventType.PRESS) {
//       console.log('🟢 NOTIFICATION CLICK');
//       navigateToIncoming(detail.notification?.data);
//     }
//   });
// };

// ///////////////////////////////////////////////////////////
// // 📞 HANDLE INCOMING CALL
// ///////////////////////////////////////////////////////////
// const handleIncomingCall = async (remoteMessage) => {
//   const data = remoteMessage?.data;

//   if (!data) return;

//   if (data.type === 'MISSED_CALL') {
//     await showMissedCallNotification(data);
//     return;
//   }

//   if (data.type !== 'incoming_call') return;

//   ///////////////////////////////////////////////////////////
//   // 🔥 SET GLOBAL STATE
//   ///////////////////////////////////////////////////////////
//   setCallStateGlobal({
//     status: 'INCOMING',
//     channel: data.channelName,
//     token: data.rtcToken,
//     uid: Number(data.receiverId),
//     remoteUserId: data.callerId,
//     remoteName: data.callerName,
//     remoteAvatar: data.callerPic,
//     type: data.callType,
//     isCaller: false,
//   });

//   ///////////////////////////////////////////////////////////
//   // 🔔 START RINGTONE
//   ///////////////////////////////////////////////////////////
//   startRingtone();

//   ///////////////////////////////////////////////////////////
//   // ⏱ TIMEOUT
//   ///////////////////////////////////////////////////////////
//   clearIncomingCallTimeout();

//   callTimeout = setTimeout(async () => {
//     console.log('⏱ MISSED CALL');

//     stopRingtone();
//     setCallStateGlobal(null);

//     await notifee.cancelAllNotifications();
//     await showMissedCallNotification(data);
//   }, 15000);

//   ///////////////////////////////////////////////////////////
//   // 📱 FOREGROUND
//   ///////////////////////////////////////////////////////////
//   if (AppState.currentState === 'active') {
//     navigateToIncoming(data);
//     return;
//   }

//   ///////////////////////////////////////////////////////////
//   // 🔔 NOTIFICATION
//   ///////////////////////////////////////////////////////////
//   const imagePath = await downloadImage(data.callerPic);

//   await notifee.displayNotification({
//     title: data.callerName || 'Incoming Call',
//     body: 'Tap to answer',

//     android: {
//       channelId: 'incoming-call',
//       importance: AndroidImportance.HIGH,

//       fullScreenAction: { id: 'default' },

//       pressAction: {
//         id: 'default',
//         launchActivity: 'default',
//       },

//       category: 'call',
//       ongoing: true,
//       autoCancel: false,

//       vibrationPattern: [300, 500],

//       largeIcon: imagePath || undefined,

//       style: imagePath
//         ? {
//             type: AndroidStyle.BIGPICTURE,
//             picture: imagePath,
//           }
//         : undefined,
//     },

//     data,
//   });
// };

// ///////////////////////////////////////////////////////////
// // 🔔 MISSED CALL
// ///////////////////////////////////////////////////////////
// const showMissedCallNotification = async (data) => {
//   await notifee.displayNotification({
//     title: 'Missed Call',
//     body: `${data.callerName} tried to call you`,
//     android: {
//       channelId: 'incoming-call',
//       importance: AndroidImportance.HIGH,
//       pressAction: { id: 'default' },
//     },
//   });
// };

// ///////////////////////////////////////////////////////////
// // 🚀 NAVIGATION FIXED
// ///////////////////////////////////////////////////////////
// const navigateToIncoming = async (data) => {
//   if (!data) return;

//   const tryNavigate = async () => {
//     if (navigationRef.isReady()) {

//       if (isNavigating) return;
//       isNavigating = true;

//       console.log('🚀 Navigating IncomingCall');

//       const sessionToken = await AsyncStorage.getItem('sessionToken');
//       await connectSocket(data.receiverId, sessionToken);

//       navigationRef.navigate('IncomingCall');

//       setTimeout(() => {
//         isNavigating = false;
//       }, 1000);

//     } else {
//       setTimeout(tryNavigate, 300);
//     }
//   };

//   tryNavigate();
// };
//=========================================
// import notifee, {
//   AndroidImportance,
//   EventType,
// } from '@notifee/react-native';

// import messaging from '@react-native-firebase/messaging';
// import { AppState } from 'react-native';
// import { setCallStateGlobal } from '../../context/CallContext';
// import { navigationRef } from '../../legacy/Screens/navigationService';

// // 🔥 CREATE CHANNEL
// export const createCallChannel = async () => {
//   await notifee.createChannel({
//     id: 'incoming-call',
//     name: 'Incoming Calls',
//     importance: AndroidImportance.HIGH,
//   });
// };

// // 🔥 MAIN LISTENER
// export const setupIncomingCallListener = () => {

//   // 🟢 FOREGROUND MESSAGE
//   messaging().onMessage(handleIncomingCall);

//   // 🟡 BACKGROUND / 🔴 KILLED RECEIVE
//   messaging().setBackgroundMessageHandler(handleIncomingCall);

//   // 🟡 BACKGROUND CLICK (FCM)
//   messaging().onNotificationOpenedApp((remoteMessage) => {
//     console.log('🟡 FCM BACKGROUND CLICK', remoteMessage?.data);
//     navigateToIncoming(remoteMessage.data);
//   });

//   // 🔴 KILLED CLICK (FCM)
//   messaging()
//     .getInitialNotification()
//     .then((remoteMessage) => {
//       if (remoteMessage) {
//         console.log('🔴 FCM KILLED CLICK', remoteMessage?.data);
//         navigateToIncoming(remoteMessage.data);
//       }
//     });

//   // 🟢 FOREGROUND CLICK (NOTIFEE)
//   notifee.onForegroundEvent(({ type, detail }) => {
//     if (type === EventType.PRESS) {
//       console.log('🟢 NOTIFEE CLICK', detail.notification?.data);

//       const data = detail.notification?.data;
//       navigateToIncoming(data);
//     }
//   });
// };

// // 🔥 HANDLE INCOMING CALL
// const handleIncomingCall = async (remoteMessage) => {
//   const data = remoteMessage.data;

//   console.log('📲 FCM DATA =>', data);

//   if (data?.type !== 'incoming_call') return;

//   // 🔥 SET GLOBAL STATE
//   setCallStateGlobal({
//     status: 'INCOMING',
//     channel: data.channelName,
//     token: data.rtcToken,
//     uid: Number(data.receiverId),
//     remoteName: data.callerName,
//     remoteAvatar: data.callerPic,
//     isCaller: false,
//   });

//   const appState = AppState.currentState;

//   console.log('📱 APP STATE:', appState);

//   // 🟢 FOREGROUND (ACTIVE / INACTIVE) → DIRECT NAVIGATE
//   if (appState === 'active' || appState === 'inactive') {
//     console.log('🚀 FOREGROUND → DIRECT NAVIGATE');

//     // 🔥 small delay (fix timing issue)
//     setTimeout(() => {
//       navigateToIncoming(data);
//     }, 300);

//     return;
//   }

//   // 🟡 BACKGROUND / 🔴 KILLED → SHOW NOTIFICATION
//   console.log('🔔 SHOW NOTIFICATION');

//   await notifee.displayNotification({
//     title: data.callerName || 'Incoming Call',
//     body: 'Tap to answer',

//     android: {
//       channelId: 'incoming-call',
//       importance: AndroidImportance.HIGH,

//       pressAction: {
//         id: 'default',
//         launchActivity: 'default',
//       },

//       fullScreenAction: { id: 'default' },
//       category: 'call',
//       sound: 'default',
//       ongoing: true,
//     },

//     data,
//   });
// };

// // 🔥 NAVIGATION CONTROL (ANTI DUPLICATE)
// let isNavigating = false;

// export const navigateToIncoming = (data) => {
//   if (!data) return;

//   if (isNavigating) {
//     console.log('⚠️ Already navigating');
//     return;
//   }

//   isNavigating = true;

//   console.log('📲 NAVIGATION TRIGGER');

//   // 🔥 ensure state again
//   setCallStateGlobal({
//     status: 'INCOMING',
//     channel: data.channelName,
//     token: data.rtcToken,
//     uid: Number(data.receiverId),
//     remoteName: data.callerName,
//     remoteAvatar: data.callerPic,
//     isCaller: false,
//   });

//   const tryNavigate = () => {
//     if (navigationRef.isReady()) {

//       const currentRoute = navigationRef.getCurrentRoute()?.name;

//       if (currentRoute !== 'IncomingCall') {
//         console.log('🚀 NAVIGATING → IncomingCall');

//         navigationRef.navigate('IncomingCall');
//       }

//       isNavigating = false;

//     } else {
//       setTimeout(tryNavigate, 100);
//     }
//   };

//   tryNavigate();
// };