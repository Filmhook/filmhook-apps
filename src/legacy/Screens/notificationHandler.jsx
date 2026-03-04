import notifee, { AndroidImportance } from '@notifee/react-native';
import {
  getInitialNotification,
  getMessaging,
  onMessage,
  onNotificationOpenedApp,
} from '@react-native-firebase/messaging';
import { handleNotificationNavigation } from "../../hooks/notificationNavigation.handler"
import { navigate } from './navigationService';


let isNavigationReady = false;
let pendingNavigation = null;
let isChannelCreated = false;

/* ------------------ Navigation Ready ------------------ */
export const setNavigationReady = () => {
  isNavigationReady = true;
  if (pendingNavigation) {
    pendingNavigation();
    pendingNavigation = null;
  }
};

/* ------------------ Notification Channel ------------------ */
const createNotificationChannel = async () => {
  if (isChannelCreated) return;

  await notifee.createChannel({
    id: 'default',
    name: 'Default Notifications',
    importance: AndroidImportance.HIGH,
  });

  isChannelCreated = true;
};

const handleNotification = async remoteMessage => {
  if (!remoteMessage?.data) return;
  let {
    type,
    postId,
    LiveChannelId,
    refId,
    senderId,
    profilePic,
    senderName,
    adminReview,
    userType,
  } = remoteMessage.data;
  type = type?.toLowerCase();

  const performNavigation = async () => {
  await handleNotificationNavigation({
    type,
    navigate,
    senderId,
    profilePic,
    senderName,
    userType,
    adminReview,
    postId,
    LiveChannelId,
    refId,
  });
};

if (isNavigationReady) {
  await performNavigation();
} else {
  pendingNavigation = performNavigation;
}


  if (isNavigationReady) {
    await performNavigation();
  } else {
    pendingNavigation = performNavigation;
  }
};

export function setupNotificationListeners() {
  const messagingInstance = getMessaging();

  const unsubscribeOnMessage = onMessage(
    messagingInstance,
    async remoteMessage => {
      console.log('📥 Foreground notification:', remoteMessage);

      // ✅ Skip call notifications — IncomingCallModal banner handles them
      const type = remoteMessage.data?.type?.toLowerCase();
      if (type === 'incoming_call' || type === 'cancel_call' || type === 'missed_call') {
        console.log('📵 Foreground call notification suppressed:', type);
        return;
      }

      await createNotificationChannel();

      await notifee.displayNotification({
        title: remoteMessage.notification?.title ?? 'New Notification',
        body: remoteMessage.notification?.body ?? '',
        android: {
          channelId: 'default',
          pressAction: { id: 'default' },
        },
        data: remoteMessage.data,
      });
    }
  );

  const unsubscribeOnOpen = onNotificationOpenedApp(
    messagingInstance,
    async remoteMessage => {
      console.log('📥 Opened from background:', remoteMessage);
      await handleNotification(remoteMessage);
    }
  );

  getInitialNotification(messagingInstance)
    .then(async remoteMessage => {
      if (remoteMessage) {
        console.log('📥 Opened from quit state:', remoteMessage);
        await handleNotification(remoteMessage);
      }
    })
    .catch(err => {
      console.error('❌ getInitialNotification error:', err);
    });

  return () => {
    unsubscribeOnMessage();
    unsubscribeOnOpen();
  };
}
