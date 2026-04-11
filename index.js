import 'react-native-get-random-values'; // ← line 1, nothing before this
import { TextDecoder, TextEncoder } from 'text-encoding';
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

import 'react-native-gesture-handler';
import 'react-native-reanimated'; // MUST BE FIRST

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

import notifee, { EventType } from '@notifee/react-native';
import { getApp } from '@react-native-firebase/app';
import { getMessaging } from '@react-native-firebase/messaging';
import { navigateToIncoming } from './src/legacy/Screens/notificationHandler';

const app = getApp();
const messagingInstance = getMessaging(app);

// ✅ Notifee background action handler (Accept / Decline button presses + Dismiss)
// notifee.onBackgroundEvent(async ({ type, detail }) => {
//   const { notification, pressAction } = detail;

//   // ── Button pressed ──────────────────────────────────────────────────────────
//   if (type === EventType.ACTION_PRESS) {

//     if (pressAction.id === 'accept') {
//       const { callerName, callerAvatar, channelName, localUid, callType } = notification.data;
//       console.log('📹 callType from notification:', callType); // ✅ Add this log

//       let resolvedToken = '';
//       try {
//         const response = await privateAPI.post('/agora/rtc-token', {
//           userId: String(localUid),
//           channelName: channelName,
//           expirationTimeInSeconds: 3600,
//         });

//         resolvedToken = response.data?.data ?? ''; // ✅ THIS was missing
//         console.log('🔑 Fetched RTC token on accept:', resolvedToken);
//       } catch (e) {
//         console.log('❌ Token fetch failed on accept:', e);
//       }
//       await cancelCallNotification(); // ✅ Stops ring + cancels notification

//       await AsyncStorage.setItem(
//         'pending_call_accept',
//         JSON.stringify({
//           callerName,
//           callerAvatar,
//           channelName,
//           localUid,
//           token: resolvedToken,        // ✅ Now has the real token
//           callType: callType === 'video' ? 'video' : 'audio', // ✅ normalize here too
//         })
//       );

//       await cancelCallNotification();
//       console.log('✅ Accepted — saved to AsyncStorage with token:', resolvedToken);
//     }

//     if (pressAction.id === 'decline') {
//       await cancelCallNotification(); // ✅ Stops ring + cancels notification

//       try {
//         const { localUid, channelName } = notification.data;
//         const userName = await getUserName();  // ✅ added
//         privateAPI.post('/api/call/end',
//           {
//             userId: localUid,
//             channelName: channelName,
//             status: 'rejected',
//             userName
//           });
//         console.log('📵 Call rejected');
//       } catch (e) {
//         console.log('Reject API error', e);
//       }

//       await cancelCallNotification();
//     }
//   }

//   // ── Notification dismissed (swiped away) = missed call ─────────────────────
//   if (type === EventType.DISMISSED) {
//     try {
//       const { localUid, channelName } = notification.data;
//       const userName = await getUserName();  // ✅ added
//       privateAPI.post('/api/call/end',
//         {
//           userId: localUid,
//           channelName: channelName,
//           status: 'rejected',
//           userName
//         });
//       console.log('📵 Call rejected');
//     } catch (e) {
//       console.log('Reject API error', e);
//     }

//     await cancelCallNotification();
//   }

// });

// setBackgroundMessageHandler(messagingInstance, async remoteMessage => {
//   const data = remoteMessage.data;
//   console.log('📥 FULL FCM DATA:', JSON.stringify(data));

//   if (data?.type === 'incoming_call') {
//     const resolvedToken = data.token ?? data.rtcToken;
//     await showIncomingCallNotification({
//       callerName: data.callerName,
//       callerAvatar: data.callerPic,
//       channelName: data.channelName,
//       localUid: data.receiverId,
//       token: resolvedToken,
//       callType: data.callType,
//     });
//   }

//   // ✅ Backend sends this when caller times out / cancels
//   if (data?.type === 'cancel_call') {
//     // 1️⃣ Cancel the ringing incoming call notification
//     await cancelCallNotification();

//     // 2️⃣ Replace it with a missed call notification
//     await notifee.displayNotification({
//       id: 'missed_call',
//       title: '📵 Missed Call',
//       body: `You missed a call from ${data.callerName || 'Unknown'}`,
//       android: {
//         channelId: 'incoming_call',   // reuse same channel
//         smallIcon: 'ic_notification',
//         importance: AndroidImportance.HIGH,
//         pressAction: { id: 'default' }, // opens app on tap
//         // ✅ No ongoing — user can dismiss this one
//         autoCancel: true,
//       },
//     });
//   }

//   if (data?.type === 'missed_call') {
//     await notifee.displayNotification({
//       id: 'missed_call',
//       title: '📵 Missed Call',
//       body: `You missed a call from ${data.callerName || 'Unknown'}`,
//       android: {
//         channelId: 'incoming_call',
//         smallIcon: 'ic_launcher',
//         importance: AndroidImportance.HIGH,
//         pressAction: { id: 'default' },
//         autoCancel: true,
//       },
//     });
//   }
// });

// 🔥 BACKGROUND CLICK HANDLER
notifee.onBackgroundEvent(async ({ type, detail }) => {
  if (type === EventType.PRESS) {
    console.log('🔴 NOTIFEE BACKGROUND CLICK', detail.notification?.data);

    const data = detail.notification?.data;

    navigateToIncoming(data); // 🔥 CRITICAL
  }
});

AppRegistry.registerComponent(appName, () => App);

if (!__DEV__) {
  console.log = () => { };
  console.warn = () => { };
  console.error = () => { };
}