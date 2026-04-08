import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp } from '@react-native-firebase/app';
import { getMessaging, getToken, onTokenRefresh, requestPermission } from '@react-native-firebase/messaging';
import { AntDesign } from '@react-native-vector-icons/ant-design';
import FontAwesome from '@react-native-vector-icons/fontawesome';
import Ionicons from '@react-native-vector-icons/ionicons';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  BackHandler,
  Dimensions,
  FlatList,
  Image,
  Modal,
  PermissionsAndroid,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  ToastAndroid
} from 'react-native';
import { Video as VideoCompressor, getVideoMetaData } from 'react-native-compressor';
import RNFS from 'react-native-fs';
import Video from 'react-native-video';
import Seperator from '../../../src/components/Seperator.jsx';
import { DEFAULT_PAGE_SIZE } from '../../../src/constants/constants.js';
import { HomescreenServices, StoryServices } from '../../../src/hooks/services.js';
import { getUserId } from '../../../src/utils/utils.js';
import privateAPI from '../../api/privateAPI.js';
import { PostSkeletonList } from '../../components/PostSkeletonLoader.jsx';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports.js';
import eventEmitter from '../../legacy/Screens/EventEmitter';
import { usePostStore } from '../../state/zustand/usePostStore.js';
import { ThemeContext } from '../../theme/ThemeProvider.jsx';
import StoryUploadCamera from './../../components/StoryUploadCamera.jsx';
import PostContainer from './PostContainer.jsx';
import StatusPost from './statusPost.jsx';


const getAvatarColor = (name = '') => {
  const colors = ['#eae4e4', '#e91e63', '#9c27b0', '#572f9c', '#6674c5', '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50', '#8bc34a', '#cddc39', '#ffc107', '#ff9800', '#ff5722'];

  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }

  return colors[sum % colors.length];
};

const getTextColor = (bgColor) => {
  const color = bgColor.replace('#', '');
  const r = parseInt(color.substring(0, 2), 16);
  const g = parseInt(color.substring(2, 4), 16);
  const b = parseInt(color.substring(4, 6), 16);

  return `rgb(${Math.max(0, r - 80)}, ${Math.max(0, g - 80)}, ${Math.max(0, b - 80)})`;
};

const getInitial = (name) => {
  if (!name || name.trim() === '') return '?';
  return name.trim().charAt(0).toUpperCase();
};

const { width, height } = Dimensions.get('window');
const SEEN_STORIES_KEY = '@seen_stories';
const app = getApp();
const messagingInstance = getMessaging(app);
const SPLIT_DURATION = 10; // seconds

const getSeenStories = async () => {
  try {
    const seenData = await AsyncStorage.getItem(SEEN_STORIES_KEY);
    return seenData ? JSON.parse(seenData) : {};
  } catch (error) {
    console.error('Error getting seen stories:', error);
    return {};
  }
};

const hasUserSeenAllStories = (stories, currentUserId) => {
  if (!stories || stories.length === 0) return true;
  if (!currentUserId) return false;

  return stories.every(story => {
    if (!story.viewedBy || story.viewedBy.length === 0) return false;
    return story.viewedBy.some(viewer => String(viewer.viewerId) === String(currentUserId));
  });
};

const createOwnerStoryItem = async () => {
  const userId = await getUserId();
  const profilePic = await AsyncStorage.getItem('profilePic');
  const userName = await AsyncStorage.getItem('username');
  return {
    userId: userId,
    username: userName || '',   // ✅ USE REAL NAME
    profileImage: profilePic,
    isOwner: true,
    isYourStory: true,              // ✅ ADD FLAG
    stories: []
  };
};

const markStoryAsSeen = async (userId, storyId) => {
  try {
    const seenStories = await getSeenStories();

    if (!seenStories[userId]) {
      seenStories[userId] = [];
    }

    if (!seenStories[userId].includes(storyId)) {
      seenStories[userId].push(storyId);
      await AsyncStorage.setItem(SEEN_STORIES_KEY, JSON.stringify(seenStories));
    }
  } catch (error) {
    console.error('Error marking story as seen:', error);
  }
};

const isStorySeen = (seenStories, userId, storyId) => {
  return seenStories[userId]?.includes(storyId) || false;
};

const StoryItem = ({ story, onPress, onAddPress, isOwner, currentUserId }) => {
  const hasUnseenStories = !hasUserSeenAllStories(story.stories, currentUserId);
  const showAddIcon = isOwner;
  const showRing = !isOwner || (isOwner && story.stories.length > 0);

  const handleAddPress = (e) => {
    e.stopPropagation();
    if (onAddPress) {
      onAddPress();
    }
  };

  const requestNotificationPermission = async () => {
    try {
      if (Platform.OS === 'android' && Platform.Version >= 33) {
        const result = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        );

        console.log('🔔 Notification permission:', result);
      }
    } catch (error) {
      console.warn('Notification permission error:', error);
    }
  };

  useEffect(() => {
    requestNotificationPermission();
    requestFCMPermission();
  }, []);

  const requestFCMPermission = async () => {
    const authStatus = await requestPermission(messagingInstance);
    console.log('FCM permission:', authStatus);
  };

  useEffect(() => {
    const initFCM = async () => {
      try {
        // 1️⃣ Get token
        const token = await getToken(messagingInstance);
        console.log('🔥 FCM TOKEN:', token);
      } catch (error) {
        console.error('❌ Error getting FCM token:', error);
      }
    };

    initFCM();

    const unsubscribe = onTokenRefresh(messagingInstance, token => {
      console.log('🔄 FCM TOKEN REFRESHED:', token);
    });


    return unsubscribe;
  }, []);

  const isValidImage =
    story?.profileImage &&
    story.profileImage.trim() !== '' &&
    story.profileImage !== 'null';

  const bgColor = getAvatarColor(story.username || 'User');

  return (
    <Pressable
      onPress={onPress}
      style={styles.storyItem}
      themed={false}
    >
      <View style={[
        styles.storyImageContainer,
        showRing ? (hasUnseenStories ? styles.unseenBorder : styles.seenBorder) : styles.noRing
      ]}>
        {isValidImage ? (
          <Image
            source={{ uri: story.profileImage }}
            style={styles.storyImage}
          />
        ) : (
          <View
            style={[
              styles.storyImage,
              {
                backgroundColor: bgColor,
                justifyContent: 'center',
                alignItems: 'center',
              },
            ]}
          >
            <Text
              style={{
                color: getTextColor(bgColor),
                fontWeight: 'bold',
                fontSize: 22,
              }}
            >
              {story.username?.charAt(0)?.toUpperCase() || '?'}
            </Text>
          </View>
        )}
        {showAddIcon && (
          <Pressable
            onPress={handleAddPress}
            style={styles.addIconContainer}
          >
            <AntDesign name="plus-circle" size={30} color="#00a2e8" />
          </Pressable>
        )}
      </View>
      <Text style={styles.storyUsername} numberOfLines={1}>
        {story.isOwner ? 'Your Story' : story.username}
      </Text>
    </Pressable>
  );
};
const ProgressBar = ({ index, currentIndex, duration, isPaused, onComplete }) => {
  const progress = useRef(new Animated.Value(0)).current;
  const animationRef = useRef(null);
  const pausedProgress = useRef(0);

  useEffect(() => {
    if (index === currentIndex) {
      if (!isPaused) {
        const remainingDuration = duration * (1 - pausedProgress.current);
        animationRef.current = Animated.timing(progress, {
          toValue: 1,
          duration: remainingDuration,
          useNativeDriver: false,
        });

        animationRef.current.start(({ finished }) => {
          if (finished) {
            pausedProgress.current = 0;
            onComplete();
          }
        });
      } else {
        if (animationRef.current) {
          animationRef.current.stop();
        }
        progress.stopAnimation((value) => {
          pausedProgress.current = value;
        });
      }
    }

    return () => {
      if (animationRef.current) {
        animationRef.current.stop();
      }
    };
  }, [currentIndex, index, isPaused, duration]);

  useEffect(() => {
    if (index < currentIndex) {
      progress.setValue(1);
      pausedProgress.current = 0;
    } else if (index > currentIndex) {
      progress.setValue(0);
      pausedProgress.current = 0;
    } else if (index === currentIndex) {
      progress.setValue(0);
      pausedProgress.current = 0;
    }
  }, [currentIndex, index]);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.progressBarContainer}>
      <Animated.View style={[styles.progressBarFill, { width: progressWidth }]} />
    </View>
  );
};


const EmptyViewersComponent = () => (
  <View style={styles.emptyViewersContainer}>
    <AntDesign name="eye" size={50} color="#ccc" />
    <Text style={styles.emptyViewersText}>No views yet</Text>
  </View>
);

const StoryViewersModal = ({ visible, onClose, viewers = [], storyTitle }) => {
  const theme = useContext(ThemeContext);

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.viewersModalContainer}>
        <View style={[styles.viewersModalContent, { backgroundColor: theme.backgroundColor }]}>
          {/* Header */}
          <View style={styles.viewersHeader}>
            <Text style={styles.viewersHeaderTitle}>Viewers</Text>
            <Pressable onPress={onClose} style={styles.viewersCloseButton}>
              <AntDesign name="close" size={24} color={theme.color} />
            </Pressable>
          </View>

          {/* Viewers Count */}
          <View style={styles.viewersCountContainer}>
            <AntDesign name="eye" size={20} color={theme.color} />
            <Text style={styles.viewersCount}>
              {viewers.length} {viewers.length === 1 ? 'view' : 'views'}
            </Text>
          </View>

          {/* Viewers List */}
          <FlatList
            data={viewers}
            keyExtractor={(item, index) => `${item.viewerId}-${index}`}
            renderItem={({ item }) => {
              const isValidImage =
                item?.userProfilePic &&
                item.userProfilePic.trim() !== '' &&
                item.userProfilePic !== 'null';

              const bgColor = getAvatarColor(item.viewerName || '');
              const textColor = getTextColor(bgColor);
              return (
                <View style={styles.viewerItem}>
                  {isValidImage ? (
                    <Image
                      source={{ uri: item.userProfilePic }}
                      style={styles.viewerProfilePic}
                    />
                  ) : (
                    <View
                      style={[
                        styles.viewerProfilePic,
                        {
                          backgroundColor: bgColor,
                          justifyContent: 'center',
                          alignItems: 'center',
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: textColor,
                          fontWeight: 'bold',
                          fontSize: 18,
                        }}
                      >
                        {getInitial(item.viewerName)}
                      </Text>
                    </View>
                  )}
                  <View style={styles.viewerInfo}>
                    <Text style={styles.viewerName}>{item.viewerName}</Text>
                    <Text style={styles.viewerTime}>{item.viewedAtText}</Text>
                  </View>
                  {item.liked && (
                    <FontAwesome name="heart" size={20} color="#FF3B30" />
                  )}
                </View>
              );
            }}
            ListEmptyComponent={EmptyViewersComponent}
            contentContainerStyle={viewers.length === 0 && styles.emptyListContainer}
          />
        </View>
      </View>
    </Modal>
  );
};

const StoryOptionsMenu = ({
  visible,
  onClose,
  isMyStory,
  onSaveMedia,
  onDelete,
  storyOwnerData,
  currentStoryData,
  onPauseChange
}) => {
  const theme = useContext(ThemeContext);
  const navigation = useNavigation();
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [customComment, setCustomComment] = useState('');

  useEffect(() => {
    if (onPauseChange) {
      onPauseChange(showReportModal);
    }
  }, [showReportModal, onPauseChange]);

  const handleMessage = () => {
    if (!storyOwnerData) {
      ToastAndroid.show('Unable to open chat', ToastAndroid.SHORT);
      return;
    }

    const data = {
      userId: storyOwnerData.userId,
      profilePicUrl: storyOwnerData.profileImage,
      userName: storyOwnerData.username,
      userType: storyOwnerData.userType || 'USER',
      adminReview: storyOwnerData.adminReview || false,
    };

    onClose();
    navigation.navigate('ChatScreen', { data });
  };

  const handleReportPress = () => {
    onClose();
    setTimeout(() => {
      setShowReportModal(true);
    }, 300);
  };

  const handleCloseReportModal = () => {
    setShowReportModal(false);
    setReportReason('');
    setCustomComment('');
  };

  const handleReport = async () => {
    if (!reportReason) {
      Alert.alert("Please select a reason before submitting.");
      return;
    }

    if (!currentStoryData?.mediaFileId) {
      Alert.alert("Error", "Unable to report this story.");
      return;
    }

    try {
      const id = await getUserId();

      await privateAPI.post('/api/reports/story', {
        type: "STORY",
        referenceId: currentStoryData.mediaFileId,
        reporterUserId: id,
        reason: reportReason,
        additionalComments: reportReason === 'Other' ? customComment : '',
      });

      Alert.alert("Report submitted", "Thank you for reporting this story.");
      handleCloseReportModal();
      onClose();
    } catch (error) {
      console.error("❌ Error submitting report:", error.response?.data || error.message);
      Alert.alert("Error", "Failed to submit report. Please try again.");
    }
  };

  const menuOptions = isMyStory
    ? [
      { id: 'save', label: 'Save Media', icon: 'download', iconType: 'MaterialIcons', action: onSaveMedia },
      { id: 'delete', label: 'Delete', icon: 'delete', iconType: 'MaterialIcons', action: onDelete, color: '#FF3B30' },
    ]
    : [
      { id: 'message', label: 'Message', icon: 'message', iconType: 'MaterialIcons', action: handleMessage },
      { id: 'video-call', label: 'Video Call', icon: 'videocam', iconType: 'Ionicons', action: () => ToastAndroid.show('Video call feature coming soon', ToastAndroid.SHORT) },
      { id: 'voice-call', label: 'Voice Call', icon: 'call', iconType: 'Ionicons', action: () => ToastAndroid.show('Voice call feature coming soon', ToastAndroid.SHORT) },
      { id: 'save', label: 'Save Media', icon: 'download', iconType: 'MaterialIcons', action: onSaveMedia },
      { id: 'report', label: 'Report', icon: 'flag', iconType: 'MaterialIcons', action: handleReportPress, color: '#FF3B30' },
    ];

  const renderIcon = (iconType, iconName, size, color) => {
    switch (iconType) {
      case 'MaterialIcons':
        return <MaterialIcons name={iconName} size={size} color={color} />;
      case 'Ionicons':
        return <Ionicons name={iconName} size={size} color={color} />;
      default:
        return <MaterialIcons name={iconName} size={size} color={color} />;
    }
  };

  return (
    <>
      <Modal
        visible={visible}
        transparent={true}
        animationType="fade"
        onRequestClose={onClose}
      >
        <Pressable
          style={styles.optionsModalOverlay}
          activeOpacity={1}
          onPress={onClose}
        >
          <View style={[styles.optionsMenuContainer, { backgroundColor: theme.backgroundColor }]}>
            {menuOptions.map((option, index) => (
              <Pressable
                key={option.id}
                style={[
                  styles.optionsMenuItem,
                  index !== menuOptions.length - 1 && styles.optionsMenuItemBorder
                ]}
                onPress={() => {
                  onClose();
                  option.action();
                }}
              >
                {renderIcon(
                  option.iconType,
                  option.icon,
                  22,
                  option.color || theme.color
                )}
                <Text style={[styles.optionsMenuText, { color: option.color || theme.color }]}>
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={showReportModal}
        transparent={true}
        animationType="slide"
        onRequestClose={handleCloseReportModal}
      >
        <Pressable
          style={styles.reportModalOverlay}
          activeOpacity={1}
          onPress={handleCloseReportModal}
        >
          <Pressable
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
            style={[styles.reportModalContent, { backgroundColor: theme.backgroundColor }]}
          >
            <Text style={[styles.reportModalTitle, { color: theme.color }]}>Report Story</Text>

            {['Spam', 'Nudity', 'Violence', 'Hate Speech', 'Other'].map((reason) => (
              <Pressable
                key={reason}
                onPress={() => setReportReason(reason)}
                style={styles.reportReasonItem}
              >
                <Ionicons
                  name={reportReason === reason ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color="#00A2E8"
                  style={{ marginRight: 10 }}
                />
                <Text style={[styles.reportReasonText, { color: theme.color }]}>{reason}</Text>
              </Pressable>
            ))}

            {reportReason === 'Other' && (
              <TextInput
                placeholder="Enter your reason"
                placeholderTextColor="#999"
                value={customComment}
                onChangeText={setCustomComment}
                multiline
                style={[styles.reportCommentInput, { color: theme.color, borderColor: theme.color }]}
              />
            )}

            <Pressable
              onPress={handleReport}
              style={styles.reportSubmitButton}
            >
              <Text style={styles.reportSubmitText}>Submit Report</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
};

const StoryViewerModal = ({ visible, stories, initialStoryIndex, onClose, onStoryViewed, seenStories: initialSeenStories, onStoriesRefresh, onStoryDeleted }) => {
  const [currentUserIndex, setCurrentUserIndex] = useState(initialStoryIndex);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMediaLoading, setIsMediaLoading] = useState(true);
  const [isVideoBuffering, setIsVideoBuffering] = useState(false);
  const [localSeenStories, setLocalSeenStories] = useState(initialSeenStories);
  const [replyMessage, setReplyMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [myUserId, setMyUserId] = useState(null);
  const [showViewersModal, setShowViewersModal] = useState(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [viewTracked, setViewTracked] = useState(new Set());
  const [videoDuration, setVideoDuration] = useState(15000);

  const longPressTimer = useRef(null);
  const wasLongPress = useRef(false);
  const textInputRef = useRef(null);
  const theme = useContext(ThemeContext);

  useEffect(() => {
    if (visible && currentUserStories && currentUserStories.stories.length === 0) {
      onClose();
    }
  }, [stories, visible, currentUserStories]);

  useEffect(() => {
    const fetchUserId = async () => {
      const userId = await getUserId();
      setMyUserId(userId);
    };
    fetchUserId();
  }, []);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (visible) {
          onClose();
          return true;
        }
        return false;
      }
    );

    return () => backHandler.remove();
  }, [visible, onClose]);

  useEffect(() => {
    setLocalSeenStories(initialSeenStories);
  }, [initialSeenStories]);

  useEffect(() => {
    if (visible) {
      setCurrentUserIndex(initialStoryIndex);

      const userStories = stories[initialStoryIndex];
      if (userStories) {
        const firstUnseenIndex = userStories.stories.findIndex(story =>
          !isStorySeen(localSeenStories, userStories.userId, story.id)
        );
        setCurrentStoryIndex(firstUnseenIndex === -1 ? 0 : firstUnseenIndex);
      } else {
        setCurrentStoryIndex(0);
      }

      setIsPaused(false);
      setIsMediaLoading(true);
      setIsVideoBuffering(false);
      setReplyMessage('');
      setViewTracked(new Set());
    }
  }, [visible, initialStoryIndex]);

  useEffect(() => {
    setIsMediaLoading(true);
    setIsVideoBuffering(false);
  }, [currentStoryIndex, currentUserIndex]);

  const currentUserStories = stories[currentUserIndex];
  const currentStory = currentUserStories?.stories[currentStoryIndex];
  const isMyStory = String(currentUserStories?.userId) === String(myUserId);

  useEffect(() => {
    if (currentStory) {
      setIsLiked(currentStory.isStoryLiked || false);
      setLikeCount(currentStory.likedCount || 0);
    }
  }, [currentStory]);

  const handleViewersPress = () => {
    setIsPaused(true);
    setShowViewersModal(true);
  };

  const handleCloseViewersModal = () => {
    setShowViewersModal(false);
    setIsPaused(false);
  };

  const handleOptionsPress = () => {
    setIsPaused(true);
    setShowOptionsMenu(true);
  };

  const handleCloseOptionsMenu = () => {
    setShowOptionsMenu(false);
    setIsPaused(false);
  };

  const requestStoragePermission = async () => {
    if (Platform.OS !== 'android') {
      return true;
    }

    try {
      if (Platform.Version >= 33) {
        return true;
      }

      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: 'Storage Permission',
          message: 'This app needs access to your storage to save media',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );

      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn(err);
      return false;
    }
  };

  const handleSaveMedia = async () => {
    if (!currentStory) {
      ToastAndroid.show('No story to save', ToastAndroid.SHORT);
      return;
    }

    try {
      const hasPermission = await requestStoragePermission();
      if (!hasPermission) {
        Alert.alert('Permission Denied', 'Storage permission is required to save media');
        return;
      }

      const { url, type } = currentStory;
      const fileExtension = type === 'image' ? 'jpg' : 'mp4';
      const fileName = `story_${Date.now()}.${fileExtension}`;

      const downloadPath = Platform.select({
        android: `${RNFS.DownloadDirectoryPath}/${fileName}`,
        ios: `${RNFS.DocumentDirectoryPath}/${fileName}`,
      });

      ToastAndroid.show('Downloading...', ToastAndroid.SHORT);

      const downloadResult = await RNFS.downloadFile({
        fromUrl: url,
        toFile: downloadPath,
      }).promise;

      if (downloadResult.statusCode === 200) {
        if (Platform.OS === 'android') {
          try {
            await RNFS.scanFile(downloadPath);
          } catch (e) {
            console.error('Some error occured while saving the media.');
          }
        }

        ToastAndroid.show('Media saved successfully!', ToastAndroid.LONG);

        Alert.alert(
          'Success',
          Platform.OS === 'android'
            ? `Media saved to Downloads folder as ${fileName}`
            : `Media saved to Documents folder as ${fileName}`,
          [{ text: 'OK' }]
        );
      } else {
        throw new Error('Download failed with status: ' + downloadResult.statusCode);
      }
    } catch (error) {
      console.error('Error saving media:', error);
      ToastAndroid.show('Failed to save media', ToastAndroid.SHORT);
      Alert.alert('Error', 'Failed to save media. Please try again.');
    }
  };

  const handleDeleteStory = async () => {
    if (!currentStory || !currentUserStories) {
      ToastAndroid.show('Unable to delete story', ToastAndroid.SHORT);
      return;
    }

    setIsPaused(true);

    Alert.alert(
      'Delete Story',
      'Are you sure you want to delete this story?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => setIsPaused(false)
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const totalStories = currentUserStories.stories.length;
            const isOnlyStory = totalStories === 1;
            const isLastInList = currentStoryIndex === totalStories - 1;
            const storyIdToDelete = currentStory.storyId;
            const userIdToUpdate = currentUserStories.userId;

            if (isOnlyStory) {
              // ✅ Single story - close modal immediately
              onClose();
              ToastAndroid.show('Deleting story...', ToastAndroid.SHORT);

              try {
                const userId = await getUserId();
                await privateAPI.delete(`/user/stories/deleteStory`, {
                  params: { storyId: storyIdToDelete, userId: userId }
                });

                ToastAndroid.show('Story deleted successfully', ToastAndroid.SHORT);

                // Refresh after modal closed
                if (onStoriesRefresh) {
                  setTimeout(() => onStoriesRefresh(), 300);
                }
              } catch (error) {
                console.error('❌ Delete Story Error:', error.response?.data || error.message);
                ToastAndroid.show('Failed to delete story', ToastAndroid.SHORT);
                if (onStoriesRefresh) {
                  onStoriesRefresh();
                }
              }
            } else {
              // ✅ Multiple stories - optimistic update
              ToastAndroid.show('Deleting story...', ToastAndroid.SHORT);

              // Navigate first
              if (isLastInList) {
                setCurrentStoryIndex(prev => prev - 1);
              }

              setIsPaused(false);

              // Call the optimistic update callback
              if (onStoryDeleted) {
                onStoryDeleted(userIdToUpdate, currentStoryIndex);
              }

              // Delete in background
              try {
                const userId = await getUserId();
                const response = await privateAPI.delete(`/user/stories/deleteStory`, {
                  params: { storyId: storyIdToDelete, userId: userId }
                });

                if (response.data?.status === 1) {
                  ToastAndroid.show('Story deleted successfully', ToastAndroid.SHORT);

                  // ❌ DON'T call onStoriesRefresh here for multiple stories
                  // The optimistic update already handled the UI
                  // We'll sync with backend when the modal closes naturally
                } else {
                  throw new Error(response.data?.message || 'Could not delete the story.');
                }
              } catch (error) {
                console.error('❌ Delete Story Error:', error.response?.data || error.message);
                ToastAndroid.show('Failed to delete story', ToastAndroid.SHORT);

                // ✅ Only refresh if deletion failed (to restore the story)
                if (onStoriesRefresh) {
                  onStoriesRefresh();
                }
              }
            }
          }
        }
      ],
      {
        cancelable: true,
        onDismiss: () => setIsPaused(false)
      }
    );
  };


  useEffect(() => {
    if (visible && currentUserStories && currentStory && myUserId) {
      const trackView = async () => {
        const isMyStoryCheck = String(currentUserStories.userId) === String(myUserId);

        await markStoryAsSeen(currentUserStories.userId, currentStory.id);

        setLocalSeenStories(prev => {
          const updated = { ...prev };
          if (!updated[currentUserStories.userId]) {
            updated[currentUserStories.userId] = [];
          }
          if (!updated[currentUserStories.userId].includes(currentStory.id)) {
            updated[currentUserStories.userId] = [...updated[currentUserStories.userId], currentStory.id];
          }
          return updated;
        });

        if (!isMyStoryCheck) {
          const storyKey = `${currentStory.storyId}-${myUserId}`;

          if (!viewTracked.has(storyKey)) {
            try {
              const currentLikeState = isLiked;

              await privateAPI.post(
                `/user/stories/saveView`,
                null,
                {
                  params: {
                    storyId: currentStory.storyId,
                    mediaFileId: currentStory.mediaFileId,
                    viewerId: myUserId,
                    liked: currentLikeState
                  }
                }
              );

              setViewTracked(prev => new Set(prev).add(storyKey));
            } catch (error) {
              console.error('❌ Error tracking view:', error.response?.data || error.message);
            }
          }
        }

        if (onStoryViewed) {
          onStoryViewed();
        }
      };
      trackView();
    }
  }, [visible, currentUserIndex, currentStoryIndex, currentUserStories, currentStory, myUserId, isLiked]);

  const handleLikeStory = async () => {
    if (!currentStory || !myUserId || isMyStory) {
      return;
    }

    const previousLiked = isLiked;
    const previousCount = likeCount;
    const newLikedState = !isLiked;

    setIsLiked(newLikedState);
    setLikeCount(prev => newLikedState ? prev + 1 : Math.max(0, prev - 1));

    try {
      const response = await privateAPI.post(
        `/user/stories/saveView`,
        null,
        {
          params: {
            storyId: currentStory.storyId,
            mediaFileId: currentStory.mediaFileId,
            viewerId: myUserId,
            liked: newLikedState
          }
        }
      );

      if (response.data?.likedCount !== undefined) {
        setLikeCount(response.data.likedCount);
      }

      ToastAndroid.show(
        newLikedState ? '❤️ Story liked' : 'Like removed',
        ToastAndroid.SHORT
      );

      if (onStoryViewed) {
        setTimeout(() => onStoryViewed(), 500);
      }
    } catch (error) {
      setIsLiked(previousLiked);
      setLikeCount(previousCount);
      console.error('❌ Error toggling like:', error.response?.data || error.message);
      ToastAndroid.show('Failed to update like', ToastAndroid.SHORT);
    }
  };


  const SaveMessages = async (storyId, message, chatReceiverId) => {
    if (isSending) return;
    if (!message || message.trim() === '') {
      ToastAndroid.show('Please enter a message', ToastAndroid.SHORT);
      return;
    }

    setIsSending(true);
    setIsPaused(true);  // ← ADD THIS

    try {
      const formData = new FormData();
      if (!chatReceiverId) {
        throw new Error('Could not find story owner');
      }

      formData.append('chatReceiverId', chatReceiverId);
      formData.append('storyId', storyId);
      formData.append('message', message.trim());

      await privateAPI.post('/chat/saveMessage', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      ToastAndroid.show('Message Sent', ToastAndroid.SHORT);
      setReplyMessage('');
      if (textInputRef.current) {
        textInputRef.current.clear();
      }
    } catch (error) {
      console.error('SaveMessages Error:', error.response?.data || error.message);
      Alert.alert('Error', 'Failed to send message.');
    } finally {
      setIsSending(false);
      setIsPaused(false);  // ← ADD THIS
    }
  };



  const handleSendMessage = () => {
    if (currentStory && currentUserStories) {
      SaveMessages(currentStory.storyId, replyMessage, currentUserStories.userId);
    }
  };

  const handleNextUser = () => {
    if (currentUserIndex < stories.length - 1) {
      const nextUserIndex = currentUserIndex + 1;
      setCurrentUserIndex(nextUserIndex);

      const nextUserStories = stories[nextUserIndex];
      if (nextUserStories) {
        const firstUnseenIndex = nextUserStories.stories.findIndex(story =>
          !isStorySeen(localSeenStories, nextUserStories.userId, story.id)
        );
        setCurrentStoryIndex(firstUnseenIndex === -1 ? 0 : firstUnseenIndex);
      } else {
        setCurrentStoryIndex(0);
      }
    } else {
      onClose();
    }
  };

  const handlePreviousUser = () => {
    if (currentUserIndex > 0) {
      const prevUserIndex = currentUserIndex - 1;
      setCurrentUserIndex(prevUserIndex);

      const prevUserStories = stories[prevUserIndex];
      if (prevUserStories) {
        const firstUnseenIndex = prevUserStories.stories.findIndex(story =>
          !isStorySeen(localSeenStories, prevUserStories.userId, story.id)
        );
        setCurrentStoryIndex(firstUnseenIndex === -1 ? 0 : firstUnseenIndex);
      } else {
        setCurrentStoryIndex(0);
      }
    }
  };

  const handleNext = () => {
    if (currentStoryIndex < currentUserStories.stories.length - 1) {
      setCurrentStoryIndex(currentStoryIndex + 1);
    } else {
      handleNextUser();
    }
  };

  const handlePrevious = () => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(currentStoryIndex - 1);
    } else {
      handlePreviousUser();
    }
  };

  const handleTap = (event) => {
    if (wasLongPress.current) {
      wasLongPress.current = false;
      return;
    }

    const { locationX } = event.nativeEvent;

    if (locationX < width / 2) {
      handlePrevious();
    } else {
      handleNext();
    }
  };

  const handlePressIn = () => {
    wasLongPress.current = false;
    longPressTimer.current = setTimeout(() => {
      setIsPaused(true);
      wasLongPress.current = true;
    }, 200);
  };

  const handlePressOut = () => {
    clearTimeout(longPressTimer.current);
    setIsPaused(false);
  };

  const handleImageLoadStart = () => {
    setIsMediaLoading(true);
  };

  const handleImageLoadEnd = () => {
    setIsMediaLoading(false);
  };

  const handleVideoLoadStart = () => {
    setIsMediaLoading(true);
  };

  const handleVideoLoad = (data) => {
    setIsMediaLoading(false);
    if (data.duration) {
      setVideoDuration(data.duration * 1000);
    }
  }

  const handleVideoBuffer = ({ isBuffering }) => {
    setIsVideoBuffering(isBuffering);
  };

  const shouldPauseProgress = isPaused || isMediaLoading || isVideoBuffering;

  if (!visible || !currentUserStories) return null;

  return (
    <>
      <Modal visible={visible} transparent={false} animationType="fade" onRequestClose={onClose}>
        <View style={{ flex: 1 }}>
          {/* Media container - doesn't capture touches */}
          <View style={{ flex: 1 }} pointerEvents="none">
            {currentStory?.type === 'image' ? (
              <Image
                source={{ uri: currentStory.url }}
                style={styles.storyMedia}
                resizeMode="contain"
                onLoadStart={handleImageLoadStart}
                onLoadEnd={handleImageLoadEnd}
                onLoad={handleImageLoadEnd}
              />
            ) : (
              <Video
                source={{ uri: currentStory?.url }}
                style={styles.storyMedia}
                resizeMode="contain"
                paused={shouldPauseProgress}
                repeat={false}
                onEnd={handleNext}
                onLoadStart={handleVideoLoadStart}
                onLoad={handleVideoLoad}
                onBuffer={handleVideoBuffer}
              // pointerEvents="none" REMOVED - parent handles it now
              />
            )}
          </View>

          {/* Invisible tap overlay - captures all touches */}
          <Pressable
            activeOpacity={1}
            style={StyleSheet.absoluteFill}
            onPress={handleTap}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
          />

          {/* Loading indicator */}
          {(isMediaLoading || isVideoBuffering) && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color={theme.color} />
            </View>
          )}

          {/* All overlay elements remain the same */}
          <View style={styles.gradientOverlay} />

          <View style={styles.progressBarsContainer}>
            {currentUserStories.stories.map((_, index) => (
              <ProgressBar
                key={index}
                index={index}
                currentIndex={currentStoryIndex}
                duration={currentStory?.type === 'video' ? videoDuration : 5000}
                isPaused={shouldPauseProgress}
                onComplete={handleNext}
              />
            ))}
          </View>

          <View style={styles.storyHeader} themed={false}>
            <View style={styles.userInfo} themed={false}>
              <Image
                source={{ uri: currentUserStories.profileImage }}
                style={styles.headerProfileImage}
              />
              <Text style={styles.headerUsername}>{currentUserStories.username}</Text>
              <Text style={styles.storyTime}>
                {currentStory?.timestamp}
              </Text>
            </View>
            <Pressable onPress={handleOptionsPress} style={styles.moreButton}>
              <MaterialIcons name="more-vert" size={28} color="#fff" />
            </Pressable>
          </View>

          {currentStory?.text && (
            <View style={styles.storyTextContainer} themed={false}>
              <Text style={styles.storyText}>{currentStory.text}</Text>
            </View>
          )}
        </View>

        <View style={styles.storyFooter}>
          {isMyStory ? (
            <Pressable
              style={styles.viewersButton}
              onPress={handleViewersPress}
            >
              <AntDesign name="eye" size={28} color="#FFFFFF" />
              <Text style={styles.viewersText}>
                {currentStory?.viewCount || 0} {currentStory?.viewCount === 1 ? 'view' : 'views'}
              </Text>
            </Pressable>
          ) : (
            <>
              <View style={styles.uploadCaptionWrapper}>
                <TextInput
                  ref={textInputRef}
                  placeholder="Enter Reply..."
                  placeholderTextColor="#ffffff"
                  value={replyMessage}
                  onChangeText={setReplyMessage}
                  style={styles.uploadCaptionInput}
                  editable={!isSending}
                  onFocus={() => setIsPaused(true)}
                  onBlur={() => setIsPaused(false)}
                  themed={false}
                />
              </View>

              <Pressable
                onPress={handleSendMessage}
                disabled={isSending || !replyMessage.trim()}
                style={styles.sendButton}
              >
                {isSending ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <FontAwesome name='send' size={24} color="#FFFFFF" />
                )}
              </Pressable>

              <Pressable
                onPress={handleLikeStory}
                style={styles.sendButton}
                activeOpacity={0.7}
              >
                <FontAwesome
                  name={isLiked ? 'heart' : 'heart-o'}
                  size={26}
                  color={isLiked ? '#FF3B30' : '#FFFFFF'}
                />
              </Pressable>
            </>
          )}
        </View>
      </Modal>

      <StoryViewersModal
        visible={showViewersModal}
        onClose={handleCloseViewersModal}
        viewers={currentStory?.viewedBy || []}
        storyTitle={currentStory?.text || 'Story'}
      />

      <StoryOptionsMenu
        visible={showOptionsMenu}
        onClose={handleCloseOptionsMenu}
        isMyStory={isMyStory}
        onSaveMedia={handleSaveMedia}
        onDelete={handleDeleteStory}
        storyOwnerData={{
          userId: currentUserStories?.userId,
          username: currentUserStories?.username,
          profileImage: currentUserStories?.profileImage,
          userType: currentUserStories?.userType,
          adminReview: currentUserStories?.adminReview,
        }}
        currentStoryData={currentStory}
      />
    </>
  );
};

// FIXED: StoryViewer component with proper owner story handling
const StoryViewer = ({ stories = [], onStoriesRefresh }) => {
  const [showStoryModal, setShowStoryModal] = useState(false);
  const [selectedStoryIndex, setSelectedStoryIndex] = useState(0);
  const [seenStories, setSeenStories] = useState({});
  const [refreshKey, setRefreshKey] = useState(0);
  const [allStories, setAllStories] = useState([]);
  const [selectedMedia, setSelectedMedia] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const theme = useContext(ThemeContext);
  const [isValidatingVideo, setIsValidatingVideo] = useState(false);
  const [videoError, setVideoError] = useState(null);
  const MAX_VIDEO_DURATION = 20;
  const [currentUserId, setCurrentUserId] = useState(null);
  const [showCameraModal, setShowCameraModal] = useState(false); // ✅ ADD THIS

  useEffect(() => {
    const fetchCurrentUserId = async () => {
      const userId = await getUserId();
      setCurrentUserId(userId);
    };
    fetchCurrentUserId();
  }, []);

  const handleStoryDeleted = (userId, storyIndex) => {
    // Optimistically remove the story from allStories
    setAllStories(prevStories => {
      return prevStories.map(user => {
        if (user.userId === userId) {
          return {
            ...user,
            stories: user.stories.filter((_, idx) => idx !== storyIndex)
          };
        }
        return user;
      });
    });
  };

  const handleVideoValidation = (data) => {
    if (data.duration) {
      if (data.duration > 500) {
        setModalVisible(false);
        setSelectedMedia([]);
        setIsValidatingVideo(false);

        ToastAndroid.show(
          `Video is ${Math.round(data.duration)}s long. Maximum ${MAX_VIDEO_DURATION}s allowed.`,
          ToastAndroid.LONG
        );

      } else {
        setIsValidatingVideo(false);
      }
    }
  };

  useEffect(() => {
    const prepareStories = async () => {
      const seen = await getSeenStories();
      setSeenStories(seen);

      const userId = await getUserId();
      const ownerStoryIndex = stories.findIndex(s => s.userId === userId.toString());

      if (ownerStoryIndex === -1) {
        const ownerItem = await createOwnerStoryItem();
        setAllStories([ownerItem, ...stories]);
      } else {
        const ownerStory = stories[ownerStoryIndex];
        const otherStories = stories.filter((_, index) => index !== ownerStoryIndex);
        setAllStories([{ ...ownerStory, isOwner: true }, ...otherStories]);
      }
    };

    prepareStories();
  }, [stories]);

  const handleStoryViewed = async () => {
    const seen = await getSeenStories();
    setSeenStories(seen);
    setRefreshKey(prev => prev + 1);
  };

  const splitAndCompressVideo = async (videoUri, totalDuration, onPartProgress) => {
    const parts = Math.ceil(totalDuration / SPLIT_DURATION);
    const compressedParts = [];

    for (let i = 0; i < parts; i++) {
      const startTime = i * SPLIT_DURATION;
      const endTime = Math.min(startTime + SPLIT_DURATION, totalDuration);

      const outputUri = await VideoCompressor.compress(
        videoUri,
        {
          compressionMethod: 'auto',
          startTime,   // in seconds
          endTime,     // in seconds
        },
        (progress) => {
          // Progress for the current part (0 to 1)
          onPartProgress?.(i, parts, progress);
        }
      );

      compressedParts.push({
        uri: outputUri,
        type: 'video/mp4',
        name: `story_part_${i}_${Date.now()}.mp4`,
      });
    }

    return compressedParts;
  };

  const uploadStory = async (media, description) => {
    if (!media || media.length === 0) {
      Alert.alert('Error', 'Please select media to upload');
      return;
    }

    setModalVisible(false);
    setIsUploading(true);
    setUploadProgress(0);

    try {
      const id = await getUserId();
      const jwt = await AsyncStorage.getItem('jwt');
      if (!jwt) throw new Error('Authentication required');

      const mediaType = media[0]?.type.startsWith('image') ? 'image' : 'video';
      let filesToUpload = [...media];

      // ─── Split + compress if video > 30s ────────────────────────────────────
      if (mediaType === 'video') {
        const metadata = await getVideoMetaData(media[0].uri);
        const durationInSeconds = metadata.duration;

        if (durationInSeconds > SPLIT_DURATION) {
          ToastAndroid.show(
            `Video is ${Math.round(durationInSeconds)}s — splitting into ${Math.ceil(durationInSeconds / SPLIT_DURATION)} parts...`,
            ToastAndroid.LONG
          );

          filesToUpload = await splitAndCompressVideo(
            media[0].uri,
            durationInSeconds,
            (partIndex, totalParts, partProgress) => {
              // Show compression progress per part
              const overall = Math.round(
                ((partIndex / totalParts) * 100) + ((partProgress / totalParts) * 100)
              );
              setUploadProgress(Math.min(overall, 99)); // reserve 100% for final done
            }
          );
        }
      }
      // ─────────────────────────────────────────────────────────────────────────

      const totalParts = filesToUpload.length;

      for (let i = 0; i < totalParts; i++) {
        const file = filesToUpload[i];

        const formData = new FormData();
        formData.append('userId', id);
        formData.append('type', mediaType);
        formData.append('fileInputWebModel.description', description);
        formData.append('fileInputWebModel.files[0]', {
          uri: file.uri,
          type: file.type,
          name: file.name,
        });

        const response = await axios.post(
          'https://filmhookapps.com/user/stories/uploadStory',
          formData,
          {
            headers: {
              Authorization: `Bearer ${jwt}`,
              'Content-Type': 'multipart/form-data',
            },
            timeout: 60000,
            onUploadProgress: (event) => {
              if (event.lengthComputable && event.total > 0) {
                const partProgress = event.loaded / event.total;
                const overall = Math.round(
                  ((i / totalParts) + (partProgress / totalParts)) * 100
                );
                setUploadProgress(Math.min(overall, 100));
              }
            },
          }
        );

        const data = response.data;

        if (data.status !== 1) {
          const errorMessage = data.message || 'Something went wrong. Please try again.';
          Alert.alert(`Upload Failed (Part ${i + 1})`, errorMessage);
          throw new Error(errorMessage);
        }

        if (totalParts > 1) {
          ToastAndroid.show(`Part ${i + 1}/${totalParts} uploaded ✓`, ToastAndroid.SHORT);
        }
      }

      setIsUploading(false);
      setUploadProgress(0);
      setSelectedMedia([]);
      setDescription('');

      ToastAndroid.show(
        totalParts > 1
          ? `Story uploaded in ${totalParts} parts successfully!`
          : 'Story uploaded successfully!',
        ToastAndroid.LONG
      );

      await onStoriesRefresh();

    } catch (error) {
      setIsUploading(false);
      setUploadProgress(0);

      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED') {
          Alert.alert('Upload failed', 'Request timed out. Please try again.');
        } else if (!error.response) {
          Alert.alert('Upload failed', 'Network error. Please check your connection and try again.');
        } else {
          Alert.alert('Upload Failed', error.response?.data?.message || 'Something went wrong.');
        }
      } else {
        console.error('Upload story error:', error);
        Alert.alert('Error', error.message || 'Failed to upload story');
      }
    }
  };

  const handleStoryPress = async (index) => {
    const selectedStory = allStories[index];

    if (selectedStory.isOwner && selectedStory.stories.length === 0) {
      handleAddStory(); // ✅ USE THIS INSTEAD
      return;
    }

    const storiesWithContent = allStories.filter(s => s.stories.length > 0);
    const modalIndex = storiesWithContent.findIndex(s => s.userId === selectedStory.userId);

    setSelectedStoryIndex(modalIndex);
    setShowStoryModal(true);
  };

  const handleAddStory = () => {
    setShowCameraModal(true); // ✅ USE THIS
  };

  const handleMediaSelected = async (mediaArray) => {
    console.log('📸 Media selected:', mediaArray); // Debug log

    setShowCameraModal(false);

    // Format the media properly for upload
    const formattedMedia = mediaArray.map(media => ({
      uri: media.uri,
      type: media.type,
      name: media.name || `story_${Date.now()}.${media.type.includes('video') ? 'mp4' : 'jpg'}`
    }));

    console.log('📦 Formatted media:', formattedMedia); // Debug log

    setSelectedMedia(formattedMedia);
    setModalVisible(true);
  };



  if (allStories.length === 0) {
    return null;
  }

  return (
    <View style={styles.storiesContainer}>
      {isUploading && (
        <View style={styles.uploadProgressBanner}>
          <View style={styles.uploadProgressContent}>
            <ActivityIndicator size="small" color="#00a2e8" />
            <Text style={[styles.uploadProgressText, { color: theme.color }]}>
              Uploading story... {uploadProgress.toFixed(0)}%
            </Text>
          </View>
          <View style={styles.uploadProgressBarOuter}>
            <View style={[styles.uploadProgressBarInner, { width: `${uploadProgress}%` }]} />
          </View>
        </View>
      )}
      <FlatList
        key={refreshKey}
        data={allStories}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.userId}
        renderItem={({ item, index }) => (
          <StoryItem
            story={item}
            onPress={() => handleStoryPress(index)}
            onAddPress={item.isOwner ? handleAddStory : undefined}
            seenStories={seenStories}
            isOwner={item.isOwner}
            currentUserId={currentUserId}
          />
        )}
        contentContainerStyle={styles.storiesListContainer}
      />
      <StoryViewerModal
        visible={showStoryModal}
        stories={allStories.filter(s => s.stories.length > 0)}
        initialStoryIndex={selectedStoryIndex}
        onClose={() => {
          setShowStoryModal(false);
          // ✅ Use the prop instead
          onStoriesRefresh();
        }}
        onStoryViewed={handleStoryViewed}
        seenStories={seenStories}
        onStoriesRefresh={onStoriesRefresh}  // ✅ Use the prop
        onStoryDeleted={handleStoryDeleted} // ✅ NEW PROP
      />

      <StoryUploadCamera
        visible={showCameraModal}
        onClose={() => setShowCameraModal(false)}
        onMediaSelected={handleMediaSelected}
        headerTitle="Add Story"
      />
      <Modal
        visible={modalVisible}
        transparent={false}
        animationType="slide"
        onRequestClose={() => {
          if (!isUploading) {
            setModalVisible(false);
            setSelectedMedia([]);
            setDescription('');
            setVideoError(null);
            setIsValidatingVideo(false);
          }
        }}
      >
        <View style={styles.uploadModalContainer}>
          <View style={styles.uploadTopBar}>
            <TouchableOpacity
              onPress={() => {
                if (!isUploading) {
                  setModalVisible(false);
                  setSelectedMedia([]);
                  setDescription('');
                  setVideoError(null);
                  setIsValidatingVideo(false);
                }
              }}
              disabled={isUploading}
              style={[styles.topIconButton]}
            >
              <AntDesign name="close" size={28} color={theme.color} />
            </TouchableOpacity>
          </View>

          <View style={styles.uploadImageContainer}>
            {selectedMedia.length > 0 && (
              <>
                {selectedMedia[0].type?.startsWith('video/') ? (
                  <>
                    <Video
                      source={{ uri: selectedMedia[0].uri }}
                      style={{ width: 0, height: 0, opacity: 0 }}
                      paused={true}
                      onLoad={handleVideoValidation}
                      onError={(error) => {
                        console.error('Video load error:', error);
                        setIsValidatingVideo(false);
                        setVideoError('Failed to load video');
                      }}
                    />

                    {!videoError && !isValidatingVideo && (
                      <Video
                        source={{ uri: selectedMedia[0].uri }}
                        style={styles.uploadFullImage}
                        resizeMode="contain"
                        paused={false}
                        repeat={true}
                      />
                    )}

                    {isValidatingVideo && (
                      <View style={styles.validatingOverlay}>
                        <ActivityIndicator size="large" color="#00a2e8" />
                        <Text style={styles.validatingText}>Checking video duration...</Text>
                      </View>
                    )}

                    {videoError && (
                      <View style={styles.videoErrorFullScreen}>
                        <MaterialIcons name="error-outline" size={80} color="#FF3B30" />
                        <Text style={styles.videoErrorTitle}>Video Too Long</Text>
                        <Text style={styles.videoErrorMessage}>{videoError}</Text>
                      </View>
                    )}
                  </>
                ) : (
                  <Image
                    source={{ uri: selectedMedia[0].uri }}
                    style={styles.uploadFullImage}
                    resizeMode="contain"
                  />
                )}
              </>
            )}
          </View>

          {videoError && (
            <View style={styles.videoErrorContainer}>
              <MaterialIcons name="error" size={24} color="#FF3B30" />
              <Text style={styles.videoErrorText}>{videoError}</Text>
            </View>
          )}

          {isUploading && (
            <View style={styles.uploadProgressOverlay}>
              <View style={styles.uploadProgressCard}>
                <ActivityIndicator size="large" color="#00a2e8" />
                <Text style={styles.uploadProgressText}>
                  Uploading... {(uploadProgress / 2).toFixed(0)}%
                </Text>
                <View style={styles.uploadProgressBarContainer}>
                  <View style={[styles.uploadProgressBarFill, { width: `${uploadProgress}%` }]} />
                </View>
              </View>
            </View>
          )}

          <View style={styles.uploadBottomBar}>
            <View style={styles.uploadCaptionWrapper}>
              <TextInput
                style={styles.uploadCaptionInput}
                placeholder="Add a caption..."
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                value={description}
                onChangeText={setDescription}
                multiline={false}
                editable={!isUploading && !videoError}
                themed={false}
              />
            </View>
            <TouchableOpacity
              style={[
                styles.uploadSendButton,
                (isUploading || videoError || isValidatingVideo) && styles.uploadSendButtonDisabled
              ]}
              onPress={() => uploadStory(selectedMedia, description)}
              disabled={isUploading || videoError || isValidatingVideo}
              activeOpacity={0.8}
            >
              <FontAwesome name="send" size={28} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default function Postfeedcontainor() {
  const { userPost, setUserPost, isUploading, setIsUploading } = usePostStore();
  const [pageNo, setPageNo] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingStory, setLoadingStory] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(null);
  const [stories, setStories] = useState([]);

  const handlePostDeleted = useCallback((deletedPostId) => {
    setUserPost(prevPosts => prevPosts.filter(post => post.id !== deletedPostId));
  }, [setUserPost]);

  const fetchStories = useCallback(async () => {
    setLoadingStory(true);        // optional loading state
    setError(null);          // optional error state reset

    try {
      const userId = await getUserId();

      if (!userId) {
        throw new Error("User ID not found");
      }

      const response = await StoryServices.getUserStories(userId);

      // Validate response
      if (!Array.isArray(response)) {
        throw new Error("Invalid stories response format");
      }

      const transformedStories = response.map(user => ({
        userId: String(user?.userId ?? ""),
        username: user?.userName ?? "",
        profileImage: user?.profileUrl ?? "",
        stories: Array.isArray(user?.fileOutputWebModel)
          ? user.fileOutputWebModel.map(file => ({
            id: file?.storyId || file?.fileId || "",
            storyId: file?.storyId ?? null,
            mediaFileId: file?.id ?? null,
            fileId: file?.fileId ?? null,
            url: file?.filePath ?? "",
            type: file?.type ?? "image",
            timestamp: file?.elapsedTime ?? null,
            text: file?.description ?? null,
            isSeen: Boolean(file?.isSeen),
            viewCount: file?.viewCount ?? 0,
            likedCount: file?.likedCount ?? 0,
            isStoryLiked: Boolean(file?.isStoryLiked),
            viewedBy: Array.isArray(file?.viewedBy) ? file.viewedBy : [],
          }))
          : [],
      }));

      setStories(transformedStories);

    } catch (err) {
      console.error("❌ Error fetching stories:", err);

      // Axios specific handling (if you're using axios inside StoryServices)
      if (err.response) {
        console.error("Server Error:", err.response.data);
        setError(err.response.data?.message || "Server error occurred");
      } else if (err.request) {
        console.error("Network Error:", err.request);
        setError("Network error. Please check your internet connection.");
      } else {
        setError(err.message || "Something went wrong");
      }

      // Optional fallback
      setStories([]);

    } finally {
      setLoadingStory(false);
    }
  }, []);
  const fetchPosts = useCallback(async (page = 1, append = false) => {
    const userId = await getUserId();
    try {
      if (page === 1) {
        setLoading(true);
        setError(null);
      } else {
        setIsFetchingMore(true);
      }

      const response = await HomescreenServices.getAllUsersPosts(page, DEFAULT_PAGE_SIZE, userId);

      if (response?.status === 1) {
        const validPosts = response.data.filter(post => post && (post.id || post.postId));
        setUserPost(validPosts, append);
        setPageNo(append ? page + 1 : page + 1);
      } else if (response?.status === -1) {
        setPageNo(1);
      } else {
        setError(response?.message || 'Error fetching posts');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setIsFetchingMore(false);
    }
  }, [setUserPost, setLoading, setIsFetchingMore, setPageNo, setError]);

  useFocusEffect(
    useCallback(() => {
      setPageNo(1);
      fetchPosts(1, false);
      fetchStories();
    }, [fetchPosts, fetchStories])
  );

  useEffect(() => {
    eventEmitter.addListener('refreshPostfeedContainer', () => {
      fetchPosts(1, false);
    });
    eventEmitter.addListener('uploadFinished', () => {
      setIsUploading(false);
    });
  }, [fetchPosts, setIsUploading]);

  const handleLoadMore = useCallback(() => {
    if (!isFetchingMore && !loading) {
      fetchPosts(pageNo, true);
    }
  }, [pageNo, isFetchingMore, loading, fetchPosts]);

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setPageNo(1);
    await fetchPosts(1, false);
    await fetchStories();
    setIsRefreshing(false);
  }, [fetchPosts, fetchStories]);

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }, []);

  const renderFooter = useCallback(() => {
    if (isFetchingMore) {
      return <ActivityIndicator size="large" color="red" style={styles.activityIndicator} />;
    }
    return null;
  }, [isFetchingMore]);

  const HeaderComponent = useCallback(
    () => (
      <View>
        {isUploading && (
          <View style={styles.uploadPostContainer}>
            <ActivityIndicator size="small" color="#fff" style={styles.activityIndicator} />
            <Text style={styles.text}>Uploading post...</Text>
          </View>
        )}
        <StatusPost />
        <Seperator />
        <StoryViewer
          stories={stories}
          onStoriesRefresh={fetchStories}
        />
        <Seperator />
      </View>
    ),
    [isUploading, stories, fetchStories]
  );

  const viewabilityConfig = { itemVisiblePercentThreshold: 50 };

  // if (loading && pageNo === 1 && userPost.length === 0) {
  //   // return <ActivityIndicator size="large" color="#0000ff" style={{ flex: 1, backgroundColor: "red" }} />;
  //   return <PostSkeletonList count={6} />
  // }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <AntDesign name="close-circle" size={50} color="#FF0000" />
        <Text style={styles.text1}>404</Text>
        <Text style={styles.text2}>Content Unavailable</Text>
        <Text style={styles.text3}>
          We couldn't find the page or resource you requested. It might have been moved or doesn't exist.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {loading ? (
        <PostSkeletonList count={6} />  // shows pulsing skeleton rows while data loads
      ) : (
        <FlatList
          data={userPost.filter(item => item != null)}
          renderItem={({ item, index }) => {
            if (!item) return null;
            return (
              <PostContainer
                isVisible={currentIndex === index}
                item={item}
                onPostDeleted={handlePostDeleted}

              />
            );
          }}
          extraData={isUploading}
          keyExtractor={(item, index) => item?.id?.toString() || item?.postId?.toString() || `post-${index}`}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          onEndReached={handleLoadMore}
          ListFooterComponent={renderFooter}
          onEndReachedThreshold={0.7}
          ListHeaderComponent={HeaderComponent}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={10}
          removeClippedSubviews={true}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  text3: { fontSize: 15, padding: 10, textAlign: 'center' },
  text2: { marginBottom: 20, fontSize: 15, textAlign: 'center' },
  text1: { fontSize: 50 },
  errorContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    fontWeight: 'bold',
  },
  container: { flex: 1 },
  activityIndicator: { marginRight: 10 },
  text: { fontSize: 16, fontWeight: '600' },
  uploadPostContainer: {
    backgroundColor: '#00A2E8',
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  storiesContainer: {
    paddingVertical: 10,
  },
  storiesListContainer: {
    paddingHorizontal: 10,
  },
  storyItem: {
    marginRight: 15,
    alignItems: 'center',
    width: 70,
  },
  storyImageContainer: {
    padding: 3,
    borderRadius: 35,
    marginBottom: 5,
  },
  unseenBorder: {
    borderWidth: 2,
    borderColor: '#00A2E8',
  },
  seenBorder: {
    borderWidth: 2,
    borderColor: '#ddd',
  },
  // FIXED: Add noRing style for owner with no stories
  noRing: {
    borderWidth: 0,
  },
  storyImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  storyUsername: {
    fontSize: 12,
    textAlign: 'center',
    maxWidth: 70,
  },
  storyViewerContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  storyMedia: {
    width: width,
    height: height,
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  progressBarsContainer: {
    position: 'absolute',
    top: 40,
    left: 10,
    right: 10,
    flexDirection: 'row',
    gap: 5,
    backgroundColor: '#000'
  },
  progressBarContainer: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 1,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#00a2e8',
  },
  storyHeader: {
    position: 'absolute',
    top: 50,
    left: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerProfileImage: {
    width: 35,
    height: 35,
    borderRadius: 17.5,
    borderWidth: 2,
    borderColor: '#fff',
  },
  headerUsername: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  storyTime: {
    fontSize: 14,
    marginLeft: 10,
    color: '#fff',
  },
  moreButton: {
    padding: 5,
    marginRight: 10,
  },
  storyTextContainer: {
    position: 'absolute',
    bottom: 0,
    height: 50,
    width: "100%",
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  storyText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    zIndex: 1,
  },
  storyFooter: {
    flexDirection: "row",
    backgroundColor: "black",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16
  },
  addIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: "#fff",
    borderRadius: 999
  },
  uploadModalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: 14,
    color: '#00a2e8',
  },
  sendButton: {
    padding: 5,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 40,
  },
  viewersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    flex: 1,
    justifyContent: 'center',
  },
  viewersText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  uploadTopBar: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
    borderRadius: 99
  },
  topIconButton: {
    width: 50,
    height: 50,
    borderRadius: 99,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadImageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  uploadFullImage: {
    width: width,
    height: height,
  },
  uploadProgressOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  uploadProgressCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 30,
    borderRadius: 20,
    alignItems: 'center',
    minWidth: 200,
  },
  uploadProgressBarContainer: {
    width: 180,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  uploadProgressBarFill: {
    height: '100%',
    backgroundColor: '#00a2e8',
    borderRadius: 2,
  },
  uploadBottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingBottom: 30,
    paddingTop: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  uploadCaptionWrapper: {
    flex: 1,
    backgroundColor: 'rgba(60, 60, 60, 0.9)',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginRight: 10,
  },
  uploadCaptionInput: {
    color: '#fff',
    fontSize: 16,
    maxHeight: 100,
  },
  uploadSendButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#00a2e8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewersModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  viewersModalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.7,
    paddingBottom: 20,
  },
  viewersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  viewersHeaderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  viewersCloseButton: {
    padding: 5,
  },
  viewersCountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  viewersCount: {
    fontSize: 14,
    fontWeight: '600',
  },
  viewerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  viewerProfilePic: {
    width: 45,
    height: 45,
    borderRadius: 5,
    marginRight: 12,
    borderColor: '#ccc',
    borderWidth: 1,
  },
  viewerInfo: {
    flex: 1,
  },
  viewerName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  viewerTime: {
    fontSize: 13,
  },
  emptyViewersContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
  },
  emptyViewersText: {
    fontSize: 16,
    color: '#999',
    marginTop: 10,
  },
  emptyListContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  optionsModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    position: "relative"
  },
  optionsMenuContainer: {
    width: '50%',
    borderRadius: 15,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    position: "absolute",
    right: 0,
    top: 80
  },
  optionsMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  optionsMenuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  optionsMenuText: {
    fontSize: 16,
    marginLeft: 15,
    fontWeight: '500',
  },
  reportModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  reportModalContent: {
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  reportModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  reportReasonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  reportReasonText: {
    fontSize: 16,
  },
  reportCommentInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
    marginBottom: 10,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  reportSubmitButton: {
    backgroundColor: '#00A2E8',
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
    alignItems: 'center',
  },
  reportSubmitText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  videoErrorContainer: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 59, 48, 0.9)',
    padding: 15,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 15,
  },
  videoErrorText: {
    color: '#fff',
    fontSize: 14,
    marginLeft: 10,
    flex: 1,
  },
  validatingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  validatingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 10,
  },
  videoErrorFullScreen: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  videoErrorTitle: {
    color: '#FF3B30',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  videoErrorMessage: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  uploadSendButtonDisabled: {
    opacity: 0.5,
  },
  uploadProgressBanner: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginHorizontal: 10,
    marginBottom: 10,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  uploadProgressContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  uploadProgressText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 10,
    color: '#fff',
    marginTop: 15,
    marginBottom: 10,
    textAlign: 'center',
  },
  uploadProgressBarOuter: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  uploadProgressBarInner: {
    height: '100%',
    backgroundColor: '#00a2e8',
    borderRadius: 2,
  },
});