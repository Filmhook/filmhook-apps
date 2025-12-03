import messaging from '@react-native-firebase/messaging';
import { navigate } from '../Screens/navigationService';
import privateAPI from '../../api/privateAPI';

let pendingNavigation = null;
let isNavigationReady = false;

export const setNavigationReady = () => {
  isNavigationReady = true;
  if (pendingNavigation) {
    pendingNavigation();
    pendingNavigation = null;
  }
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
  messaging().onMessage(async remoteMessage => {
    console.log('📥 Foreground notification received (not navigating):', remoteMessage);
    // Don't call handleNotification here!
  });

  messaging().onNotificationOpenedApp(async remoteMessage => {
    console.log('📥 Opened from background:', remoteMessage);
    await handleNotification(remoteMessage);
  });

  messaging()
    .getInitialNotification()
    .then(async remoteMessage => {
      if (remoteMessage) {
        console.log('📥 Opened from quit state:', remoteMessage);
        await handleNotification(remoteMessage);
      }
    });
}
