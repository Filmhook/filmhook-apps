import 'fast-text-encoding';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp } from '@react-native-firebase/app';
import { getMessaging, setBackgroundMessageHandler } from '@react-native-firebase/messaging';
import privateAPI from './src/api/privateAPI';
import { cancelCallNotification, showIncomingCallNotification } from './src/utils/callNotification';

const app = getApp();
const messagingInstance = getMessaging(app);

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
          isGroup: isGroup === 'true' || isGroup === true,   // ✅ FCM sends strings
          fromUserId: fromUserId ?? null,
        })
      );

      console.log('✅ Accepted — saved to AsyncStorage with token:', resolvedToken);
    }

    if (pressAction.id === 'decline') {
      await cancelCallNotification();
      try {
        const { localUid, channelName, isGroup, fromUserId } = notification.data;

        // ── Group decline ─────────────────────────────────────────────
        if (isGroup === 'true' || isGroup === true) {
          await privateAPI.post('/api/call/group/decline', {
            userId: Number(localUid),
            channelName,
            fromUserId: Number(fromUserId),
          });
        } else {
          // ── 1:1 decline ───────────────────────────────────────────
          await privateAPI.post('/api/call/end', {
            userId: localUid,
            channelName,
            status: 'rejected',
          });
        }
        console.log('📵 Call declined');
      } catch (e) {
        console.log('Decline API error', e);
      }
    }
  }

  if (type === EventType.DISMISSED) {
    try {
      const { localUid, channelName } = notification.data;
      await privateAPI.post('/api/call/end', {
        userId: localUid,
        channelName,
        status: 'rejected',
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

  // ── 1:1 incoming call ─────────────────────────────────────────────────────
  if (data?.type === 'incoming_call') {
    const resolvedToken = data.token ?? data.rtcToken;
    await showIncomingCallNotification({
      callerName: data.callerName,
      callerAvatar: data.callerPic,
      channelName: data.channelName,
      localUid: data.receiverId,
      token: resolvedToken,
      callType: data.callType,
    });
  }

  // ── Group incoming call ───────────────────────────────────────────────────
  if (data?.type === 'incoming_group_call') {
    await showIncomingCallNotification({
      callerName: data.callerName,
      callerAvatar: data.callerPic,
      channelName: data.channelName,
      localUid: data.receiverId,
      token: data.token ?? data.rtcToken ?? '',   // may be empty — fetched on accept
      callType: data.callType ?? 'voice',
      isGroup: true,                              // ✅ flag for notification UI
      fromUserId: data.fromUserId,
    });
  }

  // ── Cancel call ───────────────────────────────────────────────────────────
  if (data?.type === 'cancel_call') {
    await cancelCallNotification();
    await notifee.displayNotification({
      id: 'missed_call',
      title: '📵 Missed Call',
      body: `You missed a call from ${data.callerName || 'Unknown'}`,
      android: {
        channelId: 'incoming_call',
        smallIcon: 'ic_notification',
        importance: AndroidImportance.HIGH,
        pressAction: { id: 'default' },
        autoCancel: true,
      },
    });
  }

  // ── Missed call ───────────────────────────────────────────────────────────
  if (data?.type === 'missed_call') {
    await notifee.displayNotification({
      id: 'missed_call',
      title: '📵 Missed Call',
      body: `You missed a call from ${data.callerName || 'Unknown'}`,
      android: {
        channelId: 'incoming_call',
        smallIcon: 'ic_launcher',
        importance: AndroidImportance.HIGH,
        pressAction: { id: 'default' },
        autoCancel: true,
      },
    });
  }
});

AppRegistry.registerComponent(appName, () => App);