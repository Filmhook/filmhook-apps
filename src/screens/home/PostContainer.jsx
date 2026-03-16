import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { memo, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import FastImage from '@d11/react-native-fast-image';
import {
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from '../../components/themed';

import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Linking,
  LogBox,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  ToastAndroid
} from 'react-native';

import Feather from '@react-native-vector-icons/feather';
import Ionicons from '@react-native-vector-icons/ionicons';
import Sound from 'react-native-nitro-sound';
import { TextInput } from 'react-native-paper';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import Share from 'react-native-share';
import Toast from 'react-native-toast-message';
import MediaViewer from '../../../src/legacy/Screens/MediaViewer';
import privateAPI from '../../api/privateAPI';
import TruncateText from '../../components/TruncateText';
import { Images } from '../../constants/assetsImports';
import { MULTI_MEDIA_ASPECT_RATIO, SINGLE_MEDIA_ASPECT_RATIO } from '../../constants/constants';
import RenderVideo from '../../legacy/Screens/RenderVideo';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';

import { CommentServices, PostManagementServices, ReactServices, ShareServices } from '../../hooks/services';
import LongTextComponent from './../../components/LongTextComponent';
import './../../legacy/Screens/i18n';
import PostActions from './../home/PostActions';
const { width, } = Dimensions.get('window');

LogBox.ignoreLogs(["Failed to get size for image"]);


// ✅ NEW — nitro-sound version
const useLikeSound = () => {
  const isPlayingRef = useRef(false);

  const playLikeSound = useCallback(async () => {
    if (isPlayingRef.current) {
      // Stop current playback and restart
      try {
        await Sound.stopPlayer();
      } catch (_) { }
    }
    try {
      isPlayingRef.current = true;
      // Put like_sound.mp3 in android/app/src/main/res/raw/like_sound.mp3
      await Sound.startPlayer('like_sound');
      await Sound.setVolume(1.0);
      Sound.addPlaybackEndListener(() => {
        isPlayingRef.current = false;
        Sound.removePlaybackEndListener();
      });
    } catch (e) {
      isPlayingRef.current = false;
      console.log('Failed to play like sound:', e?.message);
    }
  }, []);

  return playLikeSound;
};

const PostContainer = memo(({ item, onPostDeleted, onPostUnpinned, onlyExternalShare = false, showSaveToWatchlist, onSaveToWatchlist, isInWatchlist,  isVisible = false}) => {
  const { isUploading } = item;

  const navigation = useNavigation();
  const [likeCount, setLikeCount] = useState(item.likeCount);
  const [likeStatus, setLikeStatus] = useState(item.likeStatus);
  const [shareCount, setShareCount] = useState(item.shareCount);
  const [commentCount, setCommentCount] = useState(item.commentCount);
  const [pinStatus, setPinStatus] = useState(item.pinMediaStatus);
  const [isCommentVisible, setCommentVisible] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([]);
  const [activeCommentId, setActiveCommentId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [replyToCommentId, setReplyToCommentId] = useState(null);
  const [childCommentsVisibility, setChildCommentsVisibility] = useState({});
  const [postId, setPostId] = useState(null);
  const [postIdUd, setpostIdUd] = useState(null);
  const [userId, setUserId] = useState(null);
  const [visible, setVisible] = useState(false);
  const [loginUserId, setLoginUserId] = useState();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');
  const [selectedFileType, setSelectedFileType] = useState('');
  const [carouselHeight, setCarouselHeight] = useState(responsiveWidth(100) * SINGLE_MEDIA_ASPECT_RATIO);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [taggedUsernames, setTaggedUsernames] = useState([]);
  const [selectedReaction, setSelectedReaction] = useState(likeStatus ? "like" : null);
  const [selectedCommentId, setSelectedCommentId] = useState(null);
  const [ownPost, setOwnPost] = useState(false);
  const [reportError, setReportError] = useState(false);
  const [loading, setLoading] = useState(false)
  const [postFileId, setPostFileId] = useState([]);
  const [PostFile, setPostFile] = useState([])
  const [commentActionButton, setCommentActionButton] = useState(false)
  const theme = useContext(ThemeContext);
  const [activePostIndex, setActivePostIndex] = useState(null);
  const view = item.viewsCount
  const usertype = item.userType;
  const privateOrPublic = item.privateOrPublic;
  const description = item.description;

  const commentInputRef = useRef(null);
  const flatListRef = useRef(null);

  (prevProps, nextProps) => {
    return prevProps.item === nextProps.item;
  }

  useEffect(() => {
    if (item.postFiles && item.postFiles.length > 0) {
      const formattedFiles = item.postFiles.map(file => {
        const isVideo =
          file.fileType?.includes("mp4") ||
          file.fileType?.includes("webm") ||
          file.filePath?.endsWith(".mp4") ||
          file.filePath?.endsWith(".webm");

        return {
          type: isVideo ? "video" : "image",
          uri: file.filePath,
        };
      });
      const allFileIds = item.postFiles.map(file => file.id);
      setPostFile(formattedFiles)
      setPostFileId(allFileIds);

    }
    setPostId(item.id);
    setUserId(item.userId);
    setpostIdUd(item.postId);
    const fetchInitialData = async () => {
      try {
        const id = await getUserId();
        setLoginUserId(id);
        if (item.userId === id) {
          setOwnPost(true)
        } else setOwnPost(false)
      } catch (error) {
        console.log('Error in initial data fetch:', error.message);
      }
    };
    fetchInitialData();
  }, [item.id, item.postFiles, item.postId, item.userId]);

  const playLikeSound = useLikeSound();
  const handleLikePress = async (id, likeIds, reactionType = 'like') => {
    try {
      const response = await ReactServices.addLike("Post", postId, likeIds, loginUserId, reactionType);
      const isLiked = response.data.status;
      setLikeStatus(isLiked);
      setLikeCount(response.data.totalLikesCount);
      playLikeSound();
    } catch (error) {
      console.log('Error handling like:', error.message);
    }
  };

  const onSharePress = async (id, loginUserId, postId) => {
    const deepLink = `https://filmhookapps.com/media/${postId}`;
    const shareOptions = {
      title: 'Check out this post!',
      message: `Check out this post on Filmhook:\n${deepLink}`,
      failOnCancel: false,
    };

    try {
      const result = await Share.open(shareOptions);
      console.log('✅ Shared Result:', result);
      if (result.success) {
        const response = await ShareServices.addShare(loginUserId, id);
        if (response?.status === 1) {
          setTimeout(() => {
            Toast.show({
              type: 'success',
              text1: 'Post shared successfully!',
              visibilityTime: 2000,
            });
          }, 500);
          setShareCount(response.data.totalSharesCount);
        }
      } else {
        console.log('❎ Share canceled');
      }
    } catch (err) {
      console.log('❌ Share Error:', err);
      Toast.show({
        type: 'error',
        text1: 'Something went wrong while sharing.',
      });
    }
  };

  const handleShareOption = (item) => {
    const deepLink = `https://filmhookapps.com/media/${item.postId}`;

    if (onlyExternalShare) {
      onSharePress(item.id, item.userId, item.postId);
      return;
    }

    const mediaArray = item?.postFiles?.map(file => ({
      uri: file.filePath,
      type: file.fileType?.includes('webm') || file.fileType?.includes('mp4') ? 'video' : 'image',
    })) || [];

    const isOnlyImages = mediaArray.every(file => file.type === 'image');

    if (isOnlyImages) {
      onSharePress(item.id, item.userId, item.postId);
      return;
    }

    Alert.alert(
      'Share Post',
      'Where do you want to share?',
      [
        {
          text: 'Your Feed',
          onPress: () => {
            navigation.navigate('Postcontainer', {
              sharedPostId: item.postId,
              userId: item.userId,
              media: mediaArray,
              linkStory: deepLink,
            });
          },
        },
        {
          text: 'Other App',
          onPress: () => onSharePress(item.id, item.userId, item.postId),
        },
        { text: 'Cancel', style: 'cancel' },
      ],
      { cancelable: true }
    );
  };

  const handle_seemoreicon = () => {
    setVisible(!visible);
  };

  const closeDropdown = () => {
    if (visible) setVisible(false);
  };

  const pinPost = async (postId) => {
    try {
      await PostManagementServices.pinPost(postId);
      setPinStatus(!pinStatus);
      ToastAndroid.show(`Post ${!pinStatus ? "pinned" : "unpinned"} successfully`, ToastAndroid.LONG);

    } catch (error) {
      console.log('Error pinning post:', error.message);
    }
  };

  const reportPost = async (postId) => {
    try {
      await PostManagementServices.reportPost(postId.postId, postId.reason, postId.subject, postId.description);
      console.log(postId, "-------debug log-------")
      ToastAndroid.show("Post reported successfully", ToastAndroid.LONG);
      setReportError(true);
    } catch (error) {
      ToastAndroid.show("Error posting report. Please try again!", ToastAndroid.SHORT);
    }
  };

  const handlePress = () => {
    const url = item.postLinkUrl;
    Linking.openURL(url)
      .then(() => console.log(`Opened URL: ${url}`))
      .catch((err) => console.log('Failed to open URL', err));
  };

  const onCommentPress = async () => {
    setCommentVisible(!isCommentVisible);
    if (postId) {
      await fetchComment(postId);
    } else {
      console.log('PostId is null');
    }
  };

  const closeCommentModal = () => {
    setCommentVisible(!isCommentVisible);
  };

  const handleCommentSubmit = async () => {
    try {
      const trimmedComment = commentText.trim();
      const userId = await getUserId();

      if (!trimmedComment) {
        ToastAndroid.show("Comment section should not be empty", ToastAndroid.LONG)
        return;
      }

      const response = await CommentServices.addComment(
        postId,
        userId,
        trimmedComment
      );

      await fetchComment(postId);
      setCommentText('');
      setCommentCount(response.data.totalCommentCount);
    } catch (error) {
      console.log('Error posting comment:', error.message);
    }
  }

  const handleCommentUpdate = async (commentId) => {
    try {
      const userId = await getUserId();

      await CommentServices.updateComment(
        commentId,
        postId,
        userId,
        commentText
      );
      fetchComment(postId);
      setIsEditing(false);
      setActiveCommentId(null);
      setCommentText('');
    } catch (error) {
      console.log('Error updating comment:', error.message);
    }
  };

  const fetchComment = async (postId) => {
    try {
      setLoading(true);
      const response = await CommentServices.getComments(postId);
      const commentsData = Array.isArray(response.data) ? response.data.map(comment => ({
        ...comment,
        childComments: comment.childComments || [],
      })) : [];
      setComments(commentsData);

      const newLikedComments = {};
      commentsData.forEach(comment => {
        if (comment.commentHitLike && comment.commentLikeId) {
          newLikedComments[comment.commentId] = comment.commentLikeId;
        }
        if (comment.childComments) {
          comment.childComments.forEach(child => {
            if (child.commentHitLike && child.commentLikeId) {
              newLikedComments[child.commentId] = child.commentLikeId;
            }
          });
        }
      });
      await AsyncStorage.setItem('likedComments', JSON.stringify(newLikedComments));
    } catch (error) {
      setComments([]);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleReplyPress = async commentId => {
    try {
      const userId = await getUserId();
      const requestData = {
        category: 'Comment',
        postId: postId,
        userId: userId,
        parentCommentId: commentId,
        content: commentText,
      };

      const response = await privateAPI.post(
        'user/post/addComment',
        requestData,
      );
      const data = response.data;

      if (data.status === 1) {
        console.log('Reply sent successfully:', data);
        setCommentText('');
        setReplyToCommentId(null);
        fetchComment(postId);
      } else {
        console.log('Failed to send reply:', data.message);
      }
    } catch (error) {
      console.log('Error sending reply:', error);
    }
  };

  const findComment = (commentsArray, commentId) => {
    for (let i = 0; i < commentsArray.length; i++) {
      if (commentsArray[i].commentId === commentId) {
        return {
          comment: commentsArray[i],
          parentIndex: -1,
          index: i,
          isChildComment: false,
        };
      }
      if (commentsArray[i].childComments && commentsArray[i].childComments.length > 0) {
        const childResult = findComment(commentsArray[i].childComments, commentId);
        if (childResult.comment) {
          return { ...childResult, parentIndex: i, isChildComment: true };
        }
      }
    }
    return { comment: null };
  };

  const handleLikeComment = async (commentId) => {
    try {
      const userId = await getUserId();
      if (!userId) return;

      const { comment: targetComment } = findComment(comments, commentId);
      if (!targetComment) return;

      const isCurrentlyLiked = targetComment.likeStatus;

      const optimisticLikeCount = isCurrentlyLiked
        ? (targetComment.totalLikesCount < 0 ? targetComment.totalLikesCount : targetComment.totalLikesCount)
        : (targetComment.totalLikesCount + 1);

      setComments(prevComments => {
        const updateCommentInArray = (commentsArray) => {
          return commentsArray.map(comment => {
            if (comment.commentId === commentId) {
              return {
                ...comment,
                likeStatus: !isCurrentlyLiked,
                totalLikesCount: optimisticLikeCount
              };
            }
            if (comment.childComments?.length > 0) {
              return {
                ...comment,
                childComments: updateCommentInArray(comment.childComments)
              };
            }
            return comment;
          });
        };
        return updateCommentInArray(prevComments);
      });

      const requestBody = {
        category: 'Comment',
        userId: userId,
        commentId: commentId,
        postId: targetComment.postId,
        likeId: targetComment.likeId,
        reactionType: isCurrentlyLiked ? "unlike" : "like"
      };
      await privateAPI.post('/user/post/addLike', requestBody);
      await fetchComment(targetComment.postId);

    } catch (error) {
      console.error('Error liking/unliking comment:', error);
      await fetchComment(postId);
    }
  };

  const handleDeleteComment = async (commentId) => {
    Alert.alert(
      "Delete Comment",
      "Are you sure you want to delete this comment?",
      [
        { text: "Cancel", style: 'cancel' },
        {
          text: "Delete",
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await CommentServices.deleteComment(postId, commentId);
              if (response.status === 1) {
                const updatedComments = comments.filter(
                  comment => comment.commentId !== commentId
                );
                setComments(updatedComments);
                setCommentCount(response.data.totalCommentCount);
              }
            } catch (error) {
              console.log('Error deleting comment:', error.message);
            }
          }
        }
      ]
    )

  };

  const toggleChildComments = commentId => {
    setChildCommentsVisibility(prev => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  };

  const renderComments = comments => {
    if (!comments || !Array.isArray(comments)) {
      return null;
    }
    return comments.map((comment, index) => (
      <View
        key={`${comment.commentId}-${index}`}
        style={[
          styles.commentItem,
          comment.parentCommentId ? globals.ml_20 : globals.ml_0
        ]}
      >
        <View style={styles.postCommentHeader}>
          <View style={[globals.fdRow, globals.align_flex_start]}>
            <TouchableOpacity style={styles.profileContainer}>
              <FastImage
                source={
                  comment?.userProfilePic
                    ? { uri: comment.userProfilePic }
                    : Images.profile3d
                }
                style={styles.roundProImg}
                resizeMode="cover"
              />
            </TouchableOpacity>
            <View style={globals.flex_1}>
              <TouchableOpacity style={[globals.fdRow, globals.align_center]}>
                <Text style={styles.userName}>{comment.userName}</Text>
                <Text style={styles.smallElapsedTime}>{comment.time.split(" ")}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onLongPress={() => {
                  setSelectedCommentId(comment.commentId);
                  setCommentActionButton(loginUserId === comment.createdBy);
                }}
                delayLongPress={500}
              >
                <Text style={styles.commentContent}>{comment.content}</Text>
              </TouchableOpacity>

              <View style={styles.commentActions}>
                <TouchableOpacity
                  key={comment.commentId}
                  onPress={() => handleLikeComment(comment.commentId)}
                >
                  <Text style={styles.commentActionText}>
                    {comment.totalLikesCount} {comment.likeStatus ? "Liked" : "Like"}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setReplyToCommentId(comment.commentId);
                    commentInputRef?.current?.focus();
                  }}
                  style={[
                    styles.commentActionButton,
                    { marginLeft: responsiveWidth(4), bottom: responsiveHeight(0.5) },
                  ]}
                >
                  <Text style={styles.commentActionText}>Reply</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {comment.childComments && comment.childComments.length > 0 && (
          <TouchableOpacity
            style={styles.viewRepliesButton}
            onPress={() => toggleChildComments(comment.commentId)}
          >
            <Text style={styles.viewRepliesText}>
              {childCommentsVisibility[comment.commentId]
                ? 'Hide replies'
                : `View ${comment.childComments.length} replies`}
            </Text>
          </TouchableOpacity>
        )}

        {childCommentsVisibility[comment.commentId] &&
          renderComments(comment.childComments || [])}
      </View>
    ));
  };

  const openModal = (filePath) => {
    const fileType = filePath.endsWith('webm') || filePath.endsWith('.mov') ? 'video' : 'image';
    setSelectedFileType(fileType);
    setSelectedImage(filePath);
    setModalVisible(true);
  };

  useEffect(() => {
    if (!item?.postFiles) return;

    if (item.postFiles.length === 1) {
      const singleFile = item.postFiles[0];
      if (singleFile.filePath.endsWith("webm") || singleFile.filePath.endsWith(".mov")) {
        setCarouselHeight(width * SINGLE_MEDIA_ASPECT_RATIO);
        return;
      }

      Image.getSize(
        singleFile.filePath,
        (width, height) => {
          const aspectRatio = width / height;
          const calculatedHeight = responsiveWidth(100) / aspectRatio;
          const maxHeight = Math.min(calculatedHeight, width * SINGLE_MEDIA_ASPECT_RATIO);
          setCarouselHeight(maxHeight);
        },
        () => setCarouselHeight(width * SINGLE_MEDIA_ASPECT_RATIO)
      );
      return;
    }

    let hasImages = false;

    for (const file of item.postFiles) {
      if (!file.filePath.endsWith("webm") && !file.filePath.endsWith(".mov")) {
        hasImages = true;
        break;
      }
    }

    if (!hasImages) {
      setCarouselHeight(width * MULTI_MEDIA_ASPECT_RATIO);
      return;
    }

    item.postFiles.forEach((file) => {
      if (!file.filePath.endsWith("webm") && !file.filePath.endsWith(".mov")) {
        Image.getSize(
          file.filePath,
          (width, height) => {
            const aspectRatio = width / height;
            const calculatedHeight = responsiveWidth(100) / aspectRatio;
            const maxHeight = Math.min(calculatedHeight, width * MULTI_MEDIA_ASPECT_RATIO);
            setCarouselHeight(maxHeight);
          },
          () => { }
        );
      }
    });
  }, [item]);


  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 80,
    minimumViewTime: 300,
  }).current;

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (!viewableItems || viewableItems.length === 0) {
      // Don't set null! Keep whatever was active
      return;
    }

    const firstVisible = viewableItems[0];
    console.log('Setting active index:', firstVisible.index);

    setActivePostIndex(firstVisible.index);

    const postId = firstVisible.item.postId;
    if (postId) {
      viewPost(postId);
    }
  }).current;



  const renderItem = ({ item: file, index }) => (
    <View style={styles.slide} key={file.id}>
      {file.filePath.endsWith('.webm') || file.filePath.endsWith('.mov') ? (
        <View style={styles.videoContainer}>
          <RenderVideo
            itemFile={file}
            style={styles.renderVideo}
            resizeMode="cover"
            repeat={true}
            play={index === activePostIndex}
            view={view}
            showEye={true}
          />
          <View style={styles.eyeViewContainer}>
            <Text style={globals.textWhite}>{view}</Text>
            <Image source={Images.password_eye} style={styles.password_eye} />
          </View>
        </View>
      ) : (
        <Pressable
          style={styles.videoContainer}
          onPress={() => openModal(file.filePath)}
        >
          <FastImage
            source={{ uri: file.filePath }}
            style={globals.width_height_full}
            resizeMode={FastImage.resizeMode.cover}
          />
          <View style={styles.eyeViewContainer}>
            <Text style={globals.textWhite}>{view}</Text>
            <Image source={Images.password_eye} style={styles.password_eye} />
          </View>
        </Pressable>
      )}
    </View>
  );


  const handleMomentumScrollEnd = (event) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(contentOffsetX / responsiveWidth(100));
    setCurrentIndex(newIndex);
    setActivePostIndex(newIndex);
  };

  const viewPost = async (postId) => {
    try {
      const userId = await getUserId();
      if (!userId) {
        console.error("⚠️ Cannot send viewPost — no userId found");
        return;
      }
      await privateAPI.post(`/user/post/posts/${postId}/view`, {}, { params: { userId } });
    } catch (error) {
      console.error('❌ Error viewing post:', error?.response?.data || error);
    }
  };

  const getTaggedUsernames = (taggedUserss) => {
    if (!taggedUserss) {
      return [];
    }

    return taggedUserss.map(user => ({
      username: user.username ? `@${user.username.trim()}` : '',
      userId: user.userId,
    })).filter(user => user.username);
  };

  useEffect(() => {
    if (item?.taggedUserss) {
      const usernames = getTaggedUsernames(item.taggedUserss);
      setTaggedUsernames(usernames);
    }
  }, [item.taggedUserss]);

  const initiateWhatsApp = (mobileNumber) => {
    if (mobileNumber.length !== 10) {
      ToastAndroid.show("Invalid WhatsApp number", ToastAndroid.LONG)
      return;
    }

    let url = `whatsapp://send?text="&phone=91${mobileNumber}`;
    Linking.openURL(url)
      .then(() => {
      })
      .catch(() => {
        ToastAndroid.show("Make sure Whatsapp installed on your device", ToastAndroid.LONG)
      });
  };

  // ─── Navigation Handler ───────────────────────────────────────────────────────

  const handlePressNavigate = async (selectOption, objvalue, visitPageData) => {
    // Guard: empty value
    if (!objvalue || objvalue.toString().trim() === '') {
      ToastAndroid.show('No value provided to navigate.', ToastAndroid.LONG);
      return;
    }

    const value = objvalue.toString().trim();

    switch (selectOption) {

      // ── WhatsApp ──────────────────────────────────────────────────────────────
      case 'Whatsapp': {
        const digits = value.replace(/\D/g, '');
        if (digits.length < 7) {
          ToastAndroid.show('Invalid WhatsApp number.', ToastAndroid.LONG);
          return;
        }
        const phone = digits.length === 10 ? `91${digits}` : digits;
        const whatsappUrl = `whatsapp://send?phone=${phone}&text=`;
        const playStoreUrl = `https://play.google.com/store/apps/details?id=com.whatsapp`;

        const supported = await Linking.canOpenURL(whatsappUrl);

        if (!supported) {
          // ✅ WhatsApp not installed — redirect to Play Store
          ToastAndroid.show('WhatsApp not found. Redirecting to Play Store...', ToastAndroid.LONG);
          Linking.openURL(playStoreUrl).catch(() =>
            ToastAndroid.show('Failed to open Play Store.', ToastAndroid.LONG)
          );
          return;
        }

        Linking.openURL(whatsappUrl).catch(() =>
          ToastAndroid.show('Failed to open WhatsApp.', ToastAndroid.LONG)
        );
        break;
      }

      // ── Website ───────────────────────────────────────────────────────────────
      case 'Website': {
        const url = value.startsWith('http://') || value.startsWith('https://')
          ? value
          : `https://${value}`;
        const supported = await Linking.canOpenURL(url);
        if (!supported) {
          ToastAndroid.show('Cannot open this URL.', ToastAndroid.LONG);
          return;
        }
        Linking.openURL(url).catch(() =>
          ToastAndroid.show('Failed to open the website.', ToastAndroid.LONG)
        );
        break;
      }

      // ── Contact / Dialer ──────────────────────────────────────────────────────
      case 'Contact': {
        const digits = value.replace(/\D/g, '');
        if (digits.length < 7) {
          ToastAndroid.show('Invalid phone number.', ToastAndroid.LONG);
          return;
        }
        const url = `tel:${digits}`;
        const supported = await Linking.canOpenURL(url);
        if (!supported) {
          ToastAndroid.show('Dialer is not available on this device.', ToastAndroid.LONG);
          return;
        }
        Linking.openURL(url).catch(() =>
          ToastAndroid.show('Failed to open dialer.', ToastAndroid.LONG)
        );
        break;
      }

      // ── Email ─────────────────────────────────────────────────────────────────
      case 'Email': {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          ToastAndroid.show('Invalid email address.', ToastAndroid.LONG);
          return;
        }
        const url = `mailto:${value}`;
        const supported = await Linking.canOpenURL(url);
        if (!supported) {
          ToastAndroid.show('No email app found on this device.', ToastAndroid.LONG);
          return;
        }
        Linking.openURL(url).catch(() =>
          ToastAndroid.show('Failed to open email app.', ToastAndroid.LONG)
        );
        break;
      }

      // ── Play Store ────────────────────────────────────────────────────────────
      case 'PlayStore': {
        // Supports both full URL and bare package name (e.g. com.example.app)
        const isFullUrl = value.startsWith('http://') || value.startsWith('https://');
        const url = isFullUrl
          ? value
          : `https://play.google.com/store/apps/details?id=${value}`;
        const supported = await Linking.canOpenURL(url);
        if (!supported) {
          ToastAndroid.show('Cannot open Play Store.', ToastAndroid.LONG);
          return;
        }
        Linking.openURL(url).catch(() =>
          ToastAndroid.show('Failed to open Play Store.', ToastAndroid.LONG)
        );
        break;
      }

      // ── Unknown Option ────────────────────────────────────────────────────────
      default: {
        ToastAndroid.show(`Unknown navigation type: ${selectOption}`, ToastAndroid.LONG);
        break;
      }
    }
  };

  const { t } = useTranslation();

  const handleLikeToggle = () => {
    const newReaction = selectedReaction === "like" ? null : "like";
    setSelectedReaction(newReaction);
    handleLikePress(item.id, item.likeId, newReaction);
  };

  const getLikeIcon = () => {
    const isLiked = selectedReaction === 'like';

    return (
      <Image
        source={isLiked ? Images.likedlight : Images.likelight}
        style={{
          width: 35,
          height: 35,
          resizeMode: 'contain'
        }}
      />
    );
  };

  const getLikeTextColor = () => {
    if (selectedReaction && selectedReaction !== "Like") {
      return "#007BFF";
    }
    if (selectedReaction === "Liked" || likeStatus) {
      return "#007BFF";
    }
    return theme.color;
  };


  const navigateToUserProfile = async (item) => {
    try {
      navigation.navigate('ProfileRoot', {
        userId: item.userId,
        userName: item.userName,
        currentReview: item.adminReview,
        CurrentUserType: item.userType,
        CurrentProfile: item.userProfilePic,
        key: `profile-${item.userId}-${Date.now()}` // Add this unique key
      });
    } catch (error) {
      ToastAndroid.show('Error fetching userId', ToastAndroid.SHORT);
    }
  };


  const isYouTubeLink = (url) => {
    if (!url) return false;
    const pattern = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/;
    return pattern.test(url);
  };

  const getYouTubeVideoId = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };
  const isPrivate = privateOrPublic; // rename for clarity
  return (
    <>
      <View>
        {isUploading && (
          <View style={styles.uploadingOverlay}>
            <View style={styles.uploadingContent}>
              <ActivityIndicator size="small" color="#00A2E8" />
              <Text style={styles.uploadingText}>Uploading...</Text>
            </View>
          </View>
        )}
        <View style={{ color: "green" }}>
          {/* Post Header */}
          <View style={styles.postHeaderContainer}>
            <View style={styles.postHeaderLeft}>
              <View style={styles.profileImageButton}>
                <TouchableOpacity onPress={() => navigateToUserProfile(item)} >
                  <Image source={item?.userProfilePic?.length > 0 ? { uri: item.userProfilePic } : Images.profile3d}
                    style={styles.userProfilePic} />
                </TouchableOpacity>
                {usertype === 'Industry User' && (
                  <View style={styles.ratingContainer}>
                    <Text style={styles.ratingText}>{parseFloat(item.adminReview).toFixed(1)} </Text>
                    <View style={styles.starIcon}>
                      <FastImage source={Images.star} style={globals.width_height_full} resizeMode="cover" />
                    </View>
                  </View>
                )}
              </View>
              <View style={globals.ml_8}>
                <TouchableOpacity
                  onPress={() => navigateToUserProfile(item)}
                >
                  <Text style={styles.userNameText}>{item.userName}</Text>
                </TouchableOpacity>
                <Text style={styles.elapsedtime}>{item.professionNames.join(',')}</Text>
                {item.address && <TruncateText text={item.address} maxLength={25} />}
              </View>
            </View>
            <View style={styles.postHeaderRight}>
              <View style={styles.pinStatusContainer} >
                {pinStatus === true ? (
                  <FastImage
                    source={Images.pin}
                    style={globals.width_height_full}
                    resizeMode="cover"
                  />
                ) : null}
              </View>
              {!item.promoteFlag && (
                <Text style={styles.elapsedtime}>
                  {item.elapsedTime.split(" ")[0] > 0 ? item.elapsedTime.split(" ") : "Just Now"}
                </Text>
              )}
              <View style={styles.privacyIconContainer}>
                <Image
                  source={
                    isPrivate
                      ? Images.lock
                      : Images.worldlight
                  }
                  style={{
                    width: 25, height: 25,
                  }}
                  resizeMode='cover'
                />
              </View>
              <TouchableOpacity style={styles.followersContainer} onPress={() => navigation.navigate('FollowersList', { userId: item.userId })}>
                <Text style={styles.elapsedtime}>{item.followersCount}</Text>
                <FastImage
                  source={Images.followerslight}
                  style={{
                    width: 29, height: 29,
                  }}
                  resizeMode='contain'
                />
              </TouchableOpacity>
              <PostActions
                visible={visible}
                handle_seemoreicon={handle_seemoreicon}
                closeDropdown={closeDropdown}
                pinPost={pinPost}
                reportPost={reportPost}
                postId={postId}
                ownPost={ownPost}
                pinStatus={pinStatus}
                postErrorStatus={reportError}
                onPostDeleted={onPostDeleted}
                onPostUnpinned={onPostUnpinned}
                pinTrigger={pinStatus}
                showSaveToWatchlist={showSaveToWatchlist}
                onSaveToWatchlist={onSaveToWatchlist}
                isInWatchlist={isInWatchlist}
                postFileId={postFileId}
                media={PostFile}
                postDescription={description}
                selectedUsers={taggedUsernames}
                postidud={postIdUd}
              />
            </View>
          </View>
          <View style={styles.descriptionContainer}>
            {item.description ? (
              <View>
                <LongTextComponent text={item.description} />
              </View>
            ) : null}

            {item.postLinkUrl ? (
              <TouchableOpacity onPress={() => handlePress(item.postLinkUrl)}>
                <Text style={[styles.linkText, globals.colorPrimary]}>
                  {item.postLinkUrl}
                </Text>
              </TouchableOpacity>
            ) : null}

            {
              (!item.promoteFlag && (
                <>
                  {taggedUsernames.length > 0 ? (
                    <View style={styles.taggedUserContainer}>
                      {taggedUsernames.map((user, index) => (
                        <TouchableOpacity
                          key={index}
                          style={styles.nameContainer}
                          onPress={() => navigation.navigate('ProfileRoot', { userId: user.userId })}
                        >
                          <Text style={styles.usernameText}>{user.username}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  ) : null}
                </>
              ))
            }
          </View>

          {/* <Pressable>
            {item?.postFiles && item.postFiles.length > 0 ? (
              <View style={styles.mediaContainer}>
                {item.postFiles.length > 1 && (
                  <View style={styles.imageCountContainer}>
                    <Text style={styles.imageCountText}>
                      {currentIndex + 1}/{item?.postFiles.length}
                    </Text>
                  </View>
                )}
                <FlatList
                  ref={flatListRef}
                  data={
                    item?.postFiles
                      ? item.postFiles.map((file) => ({
                        ...file,
                        postId: item.id,
                      }))
                      : []
                  }
                  renderItem={renderItem}
                  keyExtractor={(file) => file.id.toString()}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  onMomentumScrollEnd={handleMomentumScrollEnd}
                  scrollEventThrottle={16}
                  onViewableItemsChanged={onViewableItemsChanged}
                  viewabilityConfig={viewabilityConfig}
                  showsVerticalScrollIndicator={false}
                  renderIndicator={() => null}
                />
              </View>
            ) : isYouTubeLink(item?.postLinkUrl) ? (
              <TouchableOpacity
                onPress={() => Linking.openURL(item.postLinkUrl)}
                activeOpacity={0.8}
                style={styles.videoPreview}>
                <Image
                  source={{
                    uri: `https://img.youtube.com/vi/${getYouTubeVideoId(item.postLinkUrl)}/hqdefault.jpg`,
                  }}
                  style={styles.thumbnail}
                />
                <View style={styles.playIconContainer}>
                  <Ionicons name="play-circle" size={50} color="white" />
                </View>
              </TouchableOpacity>
            ) : null}
          </Pressable> */}

          <View style={styles.mediaContainer}>
            {item?.postFiles && item.postFiles.length > 0 ? (
              <>
                {item.postFiles.length > 1 && (
                  <View style={styles.imageCountContainer}>
                    <Text style={styles.imageCountText}>
                      {currentIndex + 1}/{item.postFiles.length}
                    </Text>
                  </View>
                )}

                <ScrollView
                  ref={flatListRef}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  scrollEventThrottle={16}
                  onMomentumScrollEnd={(event) => {
                    const contentOffsetX = event.nativeEvent.contentOffset.x;
                    const newIndex = Math.round(contentOffsetX / responsiveWidth(100));
                    setCurrentIndex(newIndex);
                  }}
                >
                  {item.postFiles.map((file, index) => (
                    <View style={styles.slide} key={file.id}>
                      {file.filePath.endsWith('.webm') || file.filePath.endsWith('.mov') ? (
                        <View style={styles.videoContainer}>
                          <RenderVideo
                            itemFile={file}
                            style={styles.renderVideo}
                            resizeMode="cover"
                            repeat={true}
                            play={isVisible && index === currentIndex}
                            view={view}
                            showEye={true}
                          />
                          <View style={styles.eyeViewContainer}>
                            <Text style={globals.textWhite}>{view}</Text>
                            <Image source={Images.password_eye} style={styles.password_eye} />
                          </View>
                        </View>
                      ) : (
                        <Pressable
                          style={styles.videoContainer}
                          onPress={() => openModal(file.filePath)}
                        >
                          <FastImage
                            source={{ uri: file.filePath }}
                            style={globals.width_height_full}
                            resizeMode={FastImage.resizeMode.cover}
                          />
                          <View style={styles.eyeViewContainer}>
                            <Text style={globals.textWhite}>{view}</Text>
                            <Image source={Images.password_eye} style={styles.password_eye} />
                          </View>
                        </Pressable>
                      )}
                    </View>
                  ))}
                </ScrollView>
              </>
            ) : isYouTubeLink(item?.postLinkUrl) ? (
              <TouchableOpacity
                onPress={() => Linking.openURL(item.postLinkUrl)}
                activeOpacity={0.8}
                style={styles.videoPreview}
              >
                <Image
                  source={{
                    uri: `https://img.youtube.com/vi/${getYouTubeVideoId(item.postLinkUrl)}/hqdefault.jpg`,
                  }}
                  style={styles.thumbnail}
                />
                <View style={styles.playIconContainer}>
                  <Ionicons name="play-circle" size={50} color="white" />
                </View>
              </TouchableOpacity>
            ) : null}
          </View>

          <View>
            {item.postFiles.length > 1 && (
              <>
                <View style={styles.dotsContainer}>
                  {item?.postFiles.map((_, index) => (
                    <View
                      key={index}
                      style={[
                        styles.dot,
                        currentIndex === index ? styles.activeDot : styles.inactiveDot,
                      ]}
                    />
                  ))}
                </View>
              </>
            )}
          </View>

          {item.promoteFlag && (
            <TouchableOpacity
              onPress={() => handlePressNavigate(item.selectOption, "6291956924", item.visitPageData)}
              style={styles.callToActionBtn}
            >
              {/* ✅ Only show visitPageData string — e.g., "What is Promote?" */}
              <Text style={styles.visitPageData}>
                {item.visitPageData}
              </Text>
              <Feather name='chevron-right' color='#fff' size={25} />
            </TouchableOpacity>
          )}

          <View style={styles.postFooterButtonContainer}>
            {/* Likes Section */}
            <View style={styles.layoutView}>
              <Text
                style={[
                  styles.postFooterButtonTitle,
                  { color: getLikeTextColor() },
                ]}
              >
                {likeCount} {t(`Like${likeCount !== 0 || 1 ? "" : "s"}`)}
              </Text>

              <TouchableOpacity onPress={handleLikeToggle} style={styles.buttonContent}>{getLikeIcon()}</TouchableOpacity>
            </View>

            <View style={styles.layoutView}>
              <Text style={styles.postFooterButtonTitle}>{commentCount} {t(`Comment${commentCount !== 0 || 1 ? "" : "s"}`)} </Text>
              <View>
                <TouchableOpacity onPress={() => onCommentPress(item.id)} style={styles.buttonContent} >
                  <FastImage
                    source={Images.messagelight}
                    style={{
                      width: 35,
                      height: 35,
                    }}
                    resizeMode='contain'
                  />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.layoutView}>
              <Text style={styles.postFooterButtonTitle}>{shareCount} {t(`Share${shareCount !== 0 || 1 ? "" : "s"}`)} </Text>
              <View>
                <TouchableOpacity
                  onPress={() => handleShareOption(item)}
                  style={styles.buttonContent}
                >
                  <FastImage
                    source={Images.sharelight}
                    style={{
                      width: 35,
                      height: 35,
                    }}
                    resizeMode='contain'
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
        <Modal
          visible={isCommentVisible}
          onRequestClose={closeCommentModal}
          animationType='slide'
          transparent
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0} // adjust to your header height
            style={globals.flex_1}
          >
            <Pressable style={styles.modalContainer} onPress={closeCommentModal}>
              <View style={styles.modalContent}
                onStartShouldSetResponder={() => true}
                onTouchEnd={(e) => e.stopPropagation()}
              >
                <>
                  {loading ? (
                    <ActivityIndicator size="large" color="#00A2E8" />
                  ) : comments && comments.length > 0 ? (
                    <ScrollView style={styles.commentsScrollView}>
                      {renderComments(comments)}
                    </ScrollView>
                  ) : (
                    <View style={styles.noCommentsContainer}>
                      <Text>{t("Nocomments")}</Text>
                    </View>
                  )}
                </>
                <View style={styles.postCommentsContainer}>
                  <TextInput
                    ref={commentInputRef}
                    style={styles.commentInput}
                    placeholder={t('AddComment')}
                    multiline
                    placeholderTextColor="gray"
                    value={commentText}
                    onChangeText={setCommentText}
                    textColor={theme.color}
                  />

                  <TouchableOpacity
                    style={styles.submitButton}
                    onPress={() => {
                      if (isEditing && activeCommentId) {
                        handleCommentUpdate(activeCommentId);
                      } else if (replyToCommentId) {
                        // Send as reply
                        handleReplyPress(replyToCommentId);
                        setReplyToCommentId(null); // Clear reply mode
                      } else {
                        // Send as regular comment
                        handleCommentSubmit();
                      }
                    }}
                  >
                    <Feather name="send" size={20} color="white" />
                  </TouchableOpacity>
                </View>
              </View>
            </Pressable>
          </KeyboardAvoidingView>
        </Modal>
        {modalVisible && (
          <MediaViewer
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            media={{
              type: selectedFileType,
              uri: selectedImage,
            }}
          />
        )}
        {commentActionButton && selectedCommentId && (
          <Modal
            onRequestClose={() => setCommentActionButton(false)}
            visible={commentActionButton}
            animationType='slide'
            transparent
          >
            <Pressable
              style={styles.actionSheetContainerMain}
              onPress={() => setCommentActionButton(false)}
            >
              <View style={styles.actionSheetContainer}>
                <Pressable
                  style={styles.actionSheetButton}
                  onPress={() => {
                    const { comment: commentToEdit } = findComment(comments, selectedCommentId);
                    if (commentToEdit) {
                      setIsEditing(true);
                      setActiveCommentId(commentToEdit.commentId);
                      setCommentText(commentToEdit.content);
                      commentInputRef?.current?.focus();
                    }
                    setCommentActionButton(false);
                  }}
                >
                  <Text style={styles.actionSheetText}>Edit</Text>
                </Pressable>

                <Pressable
                  style={styles.actionSheetButton}
                  onPress={() => {
                    handleDeleteComment(selectedCommentId);
                    setCommentActionButton(false);
                  }}
                >
                  <Text style={styles.actionSheetText}>Delete</Text>
                </Pressable>
              </View>
            </Pressable>
          </Modal>
        )}
        <View style={styles.divider} />
      </View>
    </>
  );
},
);

const styles = StyleSheet.create({
  callToActionBtn: { flexDirection: "row", backgroundColor: "#00a2e8", justifyContent: "space-between", alignItems: "center" },
  layoutView: { width: "30%", alignItems: "center" },
  visitPageData: {
    fontSize: 16,
    padding: 12,
    fontWeight: '800',
    paddingRight: responsiveWidth(6),
    color: "#fff"
  },
  descriptionContainer: {
    flexDirection: "column",
    width: responsiveWidth(94),
    padding: responsiveWidth(1),
    left: responsiveWidth(2),
    marginTop: responsiveWidth(2),
  },
  pinStatusContainer: { width: 25, height: 25 },
  userProfilePic: { width: "100%", height: "100%", borderRadius: 12 },
  password_eye: { width: 20, height: 20, tintColor: "white" },
  eyeViewContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    gap: 7,
    padding: 5,
    borderRadius: 7
  },
  renderVideo: { width: '100%', height: '100%' },
  videoContainer: { position: 'relative', width: '100%', maxHeight: 700 },
  actionSheetContainerMain: {
    borderWidth: 1,
    height: "100%",
    justifyContent: "flex-end",
    backgroundColor: 'rgba(0,0,0, 0.2)'
  },
  slide: {
    width: responsiveWidth(100),
    justifyContent: 'center',
    alignItems: 'center',
    height: "500"
  },
  mediaContainer: {
    width: responsiveWidth(100),
  },
  imageCountContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 5,
    borderRadius: 5,
    zIndex: 1,
  },
  imageCountText: {
    color: 'white',
    fontSize: 14,
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: "transparent"
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#3498db',
  },
  inactiveDot: {
    backgroundColor: '#ccc',
  },
  taggedUserContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  nameContainer: {
    padding: responsiveWidth(1),
    margin: responsiveWidth(0.5),
    borderRadius: 5,
  },
  usernameText: {
    fontSize: 16,
    fontWeight: '800',
  },

  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  commentInput: {
    position: "relative",
    width: '85%',
    borderRadius: 10,
    height: 50,
  },
  submitButton: {
    backgroundColor: "#00A2E8",
    padding: 10,
    borderRadius: 99,
  },
  commentsScrollView: {
    height: "100%",
  },
  commentItem: {
    width: "100%",
    marginTop: 10,
  },
  commentActions: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: 10,
  },
  commentActionButton: {
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(0.5),
  },
  commentActionText: {
    fontSize: responsiveFontSize(1.5),

    fontWeight: '600',
  },
  viewRepliesButton: {
    marginTop: responsiveHeight(0.5),
  },
  viewRepliesText: {
    fontSize: 12,
    color: '#007BFF',
  },

  buttonContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 5,
  },
  postFooterButtonTitle: {
    textAlign: 'center',
    fontWeight: '500',
    fontSize: 11,
  },

  linkText: {
    left: responsiveWidth(1),
    textDecorationLine: 'underline',
  },
  divider: {
    borderBottomWidth: 10,
    borderBottomColor: '#D7D7D7',
    marginVertical: 5,
  },
  elapsedtime: {
    fontWeight: '500',

    fontSize: 14,
    marginRight: 7
  },
  smallElapsedTime: {
    fontWeight: "400",

    fontSize: 14,
  },
  profileContainer: {
    justifyContent: 'center',
    alignContent: 'center',
    marginRight: 10,
  },
  profileImageButton: {
    width: 60,
    height: 60,
    borderWidth: 2,
    borderColor: "#00a2e8",
    borderRadius: 14
  },
  ratingContainer: {
    position: "absolute",
    bottom: -5,
    left: 4,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 6,
    paddingHorizontal: 8,
    borderColor: "black",
    backgroundColor: "black",
    borderWidth: 1
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '800',
    color: "white",
  },
  starIcon: {
    width: 12,
    height: 12,
    backgroundColor: "transparent",
  },
  userNameText: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.1,
    textAlign: "left",
  },

  privacyIconContainer: {
    width: responsiveWidth(6),
    height: responsiveHeight(3),
    borderRadius: responsiveWidth(5),
    justifyContent: "center",
    alignItems: "center"
  },
  followersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  postFooterButtonContainer: {
    width: "100%",
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: "center",
    paddingVertical: 2,
  },

  roundProImg: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: 99,
    borderWidth: 1,
    borderColor: "black",
  },
  postCommentsContainer: {
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: 'space-between',
  },
  postCommentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  userName: {
    fontSize: 18,
    fontWeight: "500",
    textAlign: 'center',
    lineHeight: 18,

    marginRight: 5,
  },
  commentContent: {
    fontSize: 16,

    textAlign: "left"
  },

  actionSheetContainer: {
    paddingVertical: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
  },
  actionSheetButton: {
    paddingVertical: 15,
  },
  actionSheetText: {
    fontSize: 16,

  },
  postHeaderContainer: {
    flexDirection: "row",
    alignItems: "row",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 2,
  },
  postHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    width: "60%",
  },
  postHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    width: "40%",
    justifyContent: "flex-end",
    gap: 5
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    zIndex: 1000,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadingContent: {
    flexDirection: 'row',
    alignItems: 'center',

    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  uploadingText: {
    marginLeft: 10,
    fontSize: 16,
    color: '#00A2E8',
    fontWeight: '600',
  },
  videoPreview: {
    overflow: 'hidden',
    position: 'relative',
  },
  thumbnail: { width: '100%', height: 220, },
  playIconContainer: {
    position: 'absolute',
    top: '40%',
    left: '45%',
    backgroundColor: "transparent"
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    height: '70%',
    justifyContent: "flex-end"
  },
  noCommentsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  }
});

export default PostContainer;