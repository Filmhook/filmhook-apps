import 'react-native-gesture-handler';
import 'react-native-reanimated'; // MUST BE FIRST

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

import notifee, { AndroidImportance, EventType } from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp } from '@react-native-firebase/app';
import { getMessaging, setBackgroundMessageHandler } from '@react-native-firebase/messaging';
import 'fast-text-encoding';
import privateAPI from './src/api/privateAPI';
import { cancelCallNotification, showIncomingCallNotification } from './src/utils/callNotification';

const app = getApp();
const messagingInstance = getMessaging(app);

// ✅ MUST be registered before AppRegistry
// Keeps the incoming call notification alive when app is killed
notifee.registerForegroundService((notification) => {
  return new Promise((resolve) => {
    notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.ACTION_PRESS) {
        if (
          detail.pressAction.id === 'accept' ||
          detail.pressAction.id === 'decline'
        ) {
          resolve(); // ✅ kills the foreground service after user acts
        }
      }
      if (type === EventType.DISMISSED) {
        resolve();
      }
    });
  });
});

notifee.onBackgroundEvent(async ({ type, detail }) => {
  const { notification, pressAction } = detail;

  if (type === EventType.ACTION_PRESS) {

    if (pressAction.id === 'accept') {
      const {
        callerName, callerAvatar, channelName,
        localUid, callType, isGroup, fromUserId,
      } = notification.data;

      console.log('📹 callType from notification:', callType);
      console.log('👥 isGroup:', isGroup, '| fromUserId:', fromUserId);

      let resolvedToken = '';
      try {
        const response = await privateAPI.post('/agora/rtc-token', {
          userId: String(localUid),
          channelName: channelName,
          expirationTimeInSeconds: 3600,
        });
        resolvedToken = response.data?.data ?? '';
        console.log('🔑 Fetched RTC token on accept:', resolvedToken);
      } catch (e) {
        console.log('❌ Token fetch failed on accept:', e);
      }

      await cancelCallNotification();

      await AsyncStorage.setItem(
        'pending_call_accept',
        JSON.stringify({
          callerName,
          callerAvatar,
          channelName,
          localUid,
          token: resolvedToken,
          callType: callType === 'video' ? 'video' : 'audio',
          isGroup: isGroup === 'true' || isGroup === true,
          fromUserId: fromUserId ?? null,
        })
      );

      console.log('✅ Accepted — saved to AsyncStorage with token:', resolvedToken);
    }

    if (pressAction.id === 'decline') {
      await cancelCallNotification();
      try {
        const { localUid, channelName, isGroup, fromUserId } = notification.data;

        if (isGroup === 'true' || isGroup === true) {
          await privateAPI.post('/api/call/group/decline', {
            userId: Number(localUid),
            channelName,
            fromUserId: Number(fromUserId),
          });
        } else {
          const username = await AsyncStorage.getItem('username') || '';
          await privateAPI.post('/api/call/end', {
            userId: localUid,
            channelName,
            status: 'rejected',
            userName: username,
          });
        }
        console.log('📵 Call declined');
      } catch (e) {
        console.log('Decline API error', e);
      }
      // ✅ NO resetCall() here — no React context in background/killed state
      // CallContext's checkPendingAcceptedCall handles UI reset on app open
    }

  }

  if (type === EventType.DISMISSED) {
    try {
      const { localUid, channelName } = notification.data;
      const username = await AsyncStorage.getItem('username') || '';
      await privateAPI.post('/api/call/end', {
        userId: localUid,
        channelName,
        status: 'rejected',
        userName: username,
      });
    } catch (e) {
      console.log('Reject API error', e);
    }
    await cancelCallNotification();
  }

});

setBackgroundMessageHandler(messagingInstance, async remoteMessage => {
  const data = remoteMessage.data;
  console.log('📥 FULL FCM DATA:', JSON.stringify(data));

  // ── 1:1 incoming call ──────────────────────────────────────────────────
  if (data?.type === 'incoming_call') {
    await showIncomingCallNotification({
      callerName: data.callerName,
      callerAvatar: data.callerPic,
      channelName: data.channelName,
      localUid: data.receiverId,
      token: data.token ?? data.rtcToken ?? '',
      callType: data.callType ?? 'audio',
    });
  }

  // ── Group incoming call ────────────────────────────────────────────────
  if (data?.type === 'incoming_group_call') {
    await showIncomingCallNotification({
      callerName: data.callerName,
      callerAvatar: data.callerPic,
      channelName: data.channelName,
      localUid: data.receiverId,
      token: data.token ?? data.rtcToken ?? '',
      callType: data.callType ?? 'voice',
      isGroup: true,
      fromUserId: data.fromUserId,
    });
  }

  // ── Cancel call ────────────────────────────────────────────────────────
  if (data?.type === 'cancelled') {
    await cancelCallNotification();

    await AsyncStorage.setItem('call_cancelled', JSON.stringify({
      callerName: data.callerName,
      channelName: data.channelName,
    }));

    await notifee.displayNotification({
      id: 'missed_call',
      title: '📵 Missed Call',
      body: `You missed a call from ${data.callerName || 'Unknown'}`,
      android: {
        channelId: 'incoming_call',
        smallIcon: 'ic_launcher',  // ✅ same as showIncomingCallNotification
        importance: AndroidImportance.HIGH,
        pressAction: { id: 'default' },
        autoCancel: true,
      },
    });
  }

  // ── Missed call ────────────────────────────────────────────────────────
  if (data?.type === 'missed_call' || data?.type === 'call_missed') {
    await notifee.displayNotification({
      id: 'missed_call',
      title: '📵 Missed Call',
      body: `You missed a call from ${data.callerName || 'Unknown'}`,
      android: {
        channelId: 'incoming_call',
        smallIcon: 'ic_launcher',  // ✅ same as showIncomingCallNotification
        importance: AndroidImportance.HIGH,
        pressAction: { id: 'default' },
        autoCancel: true,
      },
    });
  }
});

AppRegistry.registerComponent(appName, () => App);

if (!__DEV__) {
  console.log = () => {};
  console.warn = () => {};
  console.error = () => {};
}