import notifee, { AndroidImportance } from '@notifee/react-native';
import {
  getInitialNotification,
  getMessaging,
  onMessage,
  onNotificationOpenedApp,
} from '@react-native-firebase/messaging';
import privateAPI from '../../api/privateAPI';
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
    switch (type) {
      case 'chat': {
        const data = {
          userId: senderId,
          profilePicUrl: profilePic,
          userName: senderName,
          userType,
          adminReview,
        };
        navigate('ChatScreen', { data });
        break;
      }
      case 'comment':
      case 'commentlike':
      case 'tagged':
      case 'post_comment':
      case 'comment_reply':
      case 'like':
        navigate('TaggedPost', { PostId: postId });
        break;
      case 'live':
        try {
          const response = await privateAPI.get(`/live/${LiveChannelId}`);
          if (response?.data?.status === 1) {
            const hostLiveInfo = response.data.data;
            navigate('GoLiveAudience', { item: hostLiveInfo });
          } else {
            console.warn('Live session not found.');
          }
        } catch (error) {
          console.error('Error fetching live details:', error);
        }
        break;
      case 'shooting_location_expiry':
        try {
          const res = await privateAPI.get(`/api/shooting-location/${refId}/property`);
          if (res?.data && Object.keys(res.data).length > 0) {
            navigate('ShootingLocationCardFullView', { locationDetails: res.data });
          } else {
            console.warn('Shooting location not found.');
          }
        } catch (err) {
          console.error('Error fetching shooting location details:', err);
        }
        break;
      case 'promotion_expiry':
        try {
          const res = await privateAPI.get(`/user/post/${postId}`);
          if (res?.data?.status === 1 && res.data.data) {
            const postData = res.data.data;
            navigate('Selectyourgoal', {
              promote: postData.postId,
              imageUrls: postData.postFiles?.[0]?.filePath || null,
              id: postData.userId,
              description: postData.description,
            });
          } else {
            console.warn('Post not found.');
          }
        } catch (err) {
          console.error('Error fetching post for promotion expiry:', err);
        }
        break;
      default:
        console.log('ℹ️ Unknown notification type:', type);
    }
  };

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
