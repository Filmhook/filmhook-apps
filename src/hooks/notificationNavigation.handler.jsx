import  Notificationservices  from "../hooks/services"
export const handleNotificationNavigation = async ({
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
}) => {
  try {
    switch (type) {
      case 'chat':
        navigate('ChatScreen', {
          data: {
            userId: senderId,
            profilePicUrl: profilePic,
            userName: senderName,
            userType,
            adminReview,
          },
        });
        break;

      case 'comment':
      case 'commentlike':
      case 'tagged':
      case 'post_comment':
      case 'comment_reply':
      case 'like':
        navigate('TaggedPost', { PostId: postId });
        break;

      case 'live': {
        const liveInfo =
          await Notificationservices.getLiveDetails(LiveChannelId);
        if (liveInfo) navigate('GoLiveAudience', { item: liveInfo });
        break;
      }

      case 'shooting_location_expiry': {
        const location =
          await Notificationservices.getShootingLocationDetails(refId);
        if (location)
          navigate('ShootingLocationCardFullView', { locationDetails: location });
        break;
      }

      case 'promotion_expiry': {
        const post = await Notificationservices.getPostDetails(postId);
        if (post) {
          navigate('Selectyourgoal', {
            promote: post.postId,
            imageUrls: post.postFiles?.[0]?.filePath || null,
            id: post.userId,
            description: post.description,
          });
        }
        break;
      }

      default:
        console.log('ℹ️ Unknown notification type:', type);
    }
  } catch (err) {
    console.error('Notification navigation failed:', err.message);
  }
};