
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { memo, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import FastImage from '@d11/react-native-fast-image';
import {
  Pressable,
  Text,
  TextInput,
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
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  ToastAndroid
} from 'react-native';

import Feather from '@react-native-vector-icons/feather';
import Ionicons from '@react-native-vector-icons/ionicons';
import Sound from 'react-native-nitro-sound';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import Share from 'react-native-share';
import Toast from 'react-native-toast-message';
import MediaViewer from '../../../src/legacy/Screens/MediaViewer';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import { MULTI_MEDIA_ASPECT_RATIO, SINGLE_MEDIA_ASPECT_RATIO } from '../../constants/constants';
import RenderVideo from '../../legacy/Screens/RenderVideo';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';

import UserHeader from "../../components/profiledata/UserHeader";
import ReactionPicker from '../../components/ReactionPicker';
import { CommentServices, PostManagementServices, ReactServices, ShareServices } from '../../hooks/services';
import { usePostSocket } from '../../hooks/usePostSocket';
import { REACTION_API_MAP } from '../../utils/data';
import LongTextComponent from './../../components/LongTextComponent';
import './../../legacy/Screens/i18n';
import PostActions from './../home/PostActions';



const getAvatarColor = (name = '') => {
  const colors = [
    '#eae4e4', '#e91e63', '#9c27b0', '#572f9c',
    '#6674c5', '#2196f3', '#03a9f4', '#00bcd4',
    '#009688', '#4caf50', '#8bc34a', '#cddc39',
    '#ffc107', '#ff9800', '#ff5722'
  ];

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

  const darken = (val) => Math.max(0, val - 80);

  return `rgb(${darken(r)}, ${darken(g)}, ${darken(b)})`;
};


const { width, } = Dimensions.get('window');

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
      // console.log('Failed to play LIKE sound:', e?.message);
    }
  }, []);

  return playLikeSound;
};


const REACTION_REVERSE_MAP = {
  LIKE: 'like',
  LOVE: 'love',
  CARE: 'care',
  HAPPY: 'haha',
  SAD: 'sad',
  ANGRY: 'angry',
};

const PostContainer = memo(({ item, onPostDeleted, onPostUnpinned, onlyExternalShare = false, showSaveToWatchlist, onSaveToWatchlist, isInWatchlist, isVisible = false, openComments }) => {
  const isUploading = item?.isUploading;

  const navigation = useNavigation();
  const [likeCount, setLikeCount] = useState(item.totalReactions);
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
  const [playingIndex, setPlayingIndex] = useState(0);
  const [lastPlayingIndex, setLastPlayingIndex] = useState(null);
  const [taggedUsernames, setTaggedUsernames] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const commentsRef = useRef([])

  const updateComments = (value) => {
    const next = typeof value === 'function' ? value(commentsRef.current) : value;
    commentsRef.current = next;
    setComments(next);
  };

  useEffect(() => {
    if (openComments) {
      const timer = setTimeout(() => {
        onCommentPress(); // ← this is the real function
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [openComments]);

  const [selectedReaction, setSelectedReaction] = useState(
    item.userReaction ? REACTION_REVERSE_MAP[item.userReaction] ?? null : null
  );

  const [selectedCommentId, setSelectedCommentId] = useState(null);
  const [ownPost, setOwnPost] = useState(false);
  const [reportError, setReportError] = useState(false);
  const [loading, setLoading] = useState(false)
  const [postFileId, setPostFileId] = useState([]);
  const [PostFile, setPostFile] = useState([])
  const [commentActionButton, setCommentActionButton] = useState(false)
  const [reactionPickerVisible, setReactionPickerVisible] = useState(false);

  const theme = useContext(ThemeContext);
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

  const handleSocketReactionUpdate = useCallback((payload) => {
    console.log('🔴 [Reaction] Socket payload received:', JSON.stringify(payload, null, 2));
    setLikeCount(prev => payload.totalLikes ?? prev);
    if (String(payload.userId) === String(loginUserId)) {
      setSelectedReaction(payload.status ? REACTION_REVERSE_MAP[payload.reaction] ?? null : null);
    }
  }, [loginUserId]);

  const handleSocketCommentUpdate = useCallback((payload) => {
    console.log('💬 [Comment] Socket payload received:', JSON.stringify(payload, null, 2));

    setCommentCount(payload.commentsCount);

    if (!isCommentVisible) return;

    if (!payload.isReply) {
      // Top-level comment
      setComments(prev => {
        const alreadyExists = prev.some(c => c.commentId === payload.commentId);
        if (alreadyExists) return prev;
        return [
          ...prev,
          {
            commentId: payload.commentId,
            content: payload.content,
            userId: payload.userId,
            userName: payload.userName || '',
            userProfilePic: payload.userProfilePic || null,
            parentCommentId: null,
            childComments: [],
            time: 'Now',
            totalLikesCount: 0,
            likeStatus: false,
          },
        ];
      });
    } else {
      // Reply — inject into parent's childComments
      setComments(prev =>
        prev.map(comment => {
          if (comment.commentId === payload.parentCommentId) {
            const alreadyExists = comment.childComments?.some(
              c => c.commentId === payload.commentId
            );
            if (alreadyExists) return comment;
            return {
              ...comment,
              childComments: [
                ...(comment.childComments || []),
                {
                  commentId: payload.commentId,
                  content: payload.content,
                  userId: payload.userId,
                  userName: payload.userName || '',
                  userProfilePic: payload.userProfilePic || null,
                  parentCommentId: payload.parentCommentId,
                  childComments: [],
                  time: 'Now',
                  totalLikesCount: 0,
                  likeStatus: false,
                },
              ],
            };
          }
          return comment;
        })
      );
      // Auto-expand replies for the parent
      setChildCommentsVisibility(prev => ({
        ...prev,
        [payload.parentCommentId]: true,
      }));
    }
  }, [isCommentVisible]);

  const handleSocketCommentLikeUpdate = useCallback((payload) => {
    console.log('👍 [CommentLike] Socket payload received:', JSON.stringify(payload, null, 2));

    if (!isCommentVisible) return;

    const updateInArray = (arr) =>
      arr.map(comment => {
        if (comment.commentId === payload.commentId) {
          return {
            ...comment,
            totalLikesCount: payload.totalLikes,
            likeStatus: String(payload.userId) === String(loginUserId)
              ? payload.status
              : comment.likeStatus,
          };
        }
        if (comment.childComments?.length > 0) {
          return { ...comment, childComments: updateInArray(comment.childComments) };
        }
        return comment;
      });

    setComments(prev => updateInArray(prev));
  }, [isCommentVisible, loginUserId]);


  const handleSocketCommentDeleted = useCallback((payload) => {
    console.log('🗑️ [CommentDelete] Socket payload received:', JSON.stringify(payload, null, 2));

    setCommentCount(payload.commentsCount);

    if (!isCommentVisible) return;

    setComments(prev => {
      if (payload.parentCommentId === null) {
        // Top-level comment — remove it entirely (along with its children)
        return prev.filter(c => c.commentId !== payload.commentId);
      } else {
        // Child comment — remove from parent's childComments
        return prev.map(comment => {
          if (comment.commentId === payload.parentCommentId) {
            return {
              ...comment,
              childComments: comment.childComments.filter(
                child => child.commentId !== payload.commentId
              ),
            };
          }
          return comment;
        });
      }
    });
  }, [isCommentVisible]);

  usePostSocket(postId, {
    onReactionUpdate: handleSocketReactionUpdate,
    onCommentUpdate: handleSocketCommentUpdate,
    onCommentLikeUpdate: handleSocketCommentLikeUpdate,
    onCommentDeleted: handleSocketCommentDeleted,   // ✅ NEW
  });

  const updateReaction = (newReaction) => {
    let finalReaction = newReaction;

    if (selectedReaction === newReaction) {
      finalReaction = null; // remove
    }

    setSelectedReaction(finalReaction);

    handleLikePress(newReaction, likeCount, selectedReaction);
  };
  const handleLikeToggle = () => {
    let nextReaction;

    if (selectedReaction) {
      nextReaction = selectedReaction;
    } else {
      nextReaction = 'like';
    }
    updateReaction(nextReaction);
  };


  const handleReactionSelect = (reaction) => {
    updateReaction(reaction.key);
  };
  const handleLikePress = async (reactionType, prevCount, prevReaction) => {
    try {
      const apiReaction = REACTION_API_MAP[reactionType];

      await ReactServices.addReaction(
        'Post',
        postId,
        loginUserId,
        apiReaction
      );

      playLikeSound();
    } catch (error) {
      console.log('Error handling reaction:', error.message);
      setLikeCount(prevCount);
      setSelectedReaction(prevReaction);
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
    console.log(item, "======================================")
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

  const handlePress = async () => {
    const { selectOption, objValue } = item;
    console.log(objValue, "==========selectOption, postLinkUrl==========")
    if (!objValue) return;

    const url = objValue;

    try {
      switch (selectOption) {

        case 'website':
          const webSupported = await Linking.canOpenURL(url);
          if (webSupported) {
            await Linking.openURL(url);
          } else {
            Toast.show({
              type: 'error',
              text1: 'Cannot Open Link',
              text2: 'No browser found to open this link.',
              visibilityTime: 3000,
            });
          }
          break;

        case 'playstore':
          const playStoreUrl = url.startsWith('market://')
            ? url
            : `market://details?id=${url.replace(/.*id=/, '')}`;
          const playStoreSupported = await Linking.canOpenURL(playStoreUrl);
          if (playStoreSupported) {
            await Linking.openURL(playStoreUrl);
          } else {
            // Fallback to browser if Play Store app is not available
            const browserSupported = await Linking.canOpenURL(url);
            if (browserSupported) {
              await Linking.openURL(url);
            } else {
              Toast.show({
                type: 'error',
                text1: 'Play Store Not Found',
                text2: 'Could not open Play Store on this device.',
                visibilityTime: 3000,
              });
            }
          }
          break;

        case 'whatsapp':
          const waUrl = url.startsWith('https://wa.me') || url.startsWith('whatsapp://')
            ? url
            : `https://wa.me/${url.replace(/\D/g, '')}`;
          const whatsappInstalled = await Linking.canOpenURL('whatsapp://send?text=test');
          if (whatsappInstalled) {
            await Linking.openURL(waUrl);
          } else {
            Toast.show({
              type: 'error',
              text1: 'WhatsApp Not Installed',
              text2: 'Please install WhatsApp to use this feature.',
              visibilityTime: 3000,
            });
          }
          break;

        case 'email':
          const mailUrl = url.startsWith('mailto:') ? url : `mailto:${url}`;
          const emailSupported = await Linking.canOpenURL(mailUrl);
          if (emailSupported) {
            await Linking.openURL(mailUrl);
          } else {
            Toast.show({
              type: 'error',
              text1: 'No Email App Found',
              text2: 'Please set up an email app on your device.',
              visibilityTime: 3000,
            });
          }
          break;

        case 'contact':
          const telUrl = url.startsWith('tel:') ? url : `tel:${url.replace(/\s/g, '')}`;
          const dialerAvailable = await Linking.canOpenURL(telUrl);
          if (dialerAvailable) {
            await Linking.openURL(telUrl);
          } else {
            Toast.show({
              type: 'error',
              text1: 'No Phone App Found',
              text2: 'This device does not support phone calls.',
              visibilityTime: 3000,
            });
          }
          break;

        default:
          const defaultSupported = await Linking.canOpenURL(url);
          if (defaultSupported) {
            await Linking.openURL(url);
          } else {
            Toast.show({
              type: 'error',
              text1: 'Cannot Open Link',
              text2: 'No app found to handle this link.',
              visibilityTime: 3000,
            });
          }
          break;
      }
    } catch (err) {
      console.log('Failed to open link:', err);
      Toast.show({
        type: 'error',
        text1: 'Something Went Wrong',
        text2: 'Could not open the link. Please try again.',
        visibilityTime: 3000,
      });
    }
  };

  const onCommentPress = async () => {
    const targetPostId = postId || item.id;
    setCommentVisible(true);
    if (targetPostId) {
      await fetchComment(targetPostId);
    } else {
      console.log('PostId is null');
    }
  };
  const closeCommentModal = () => {
    setCommentVisible(!isCommentVisible);
  };

  const handleCommentSubmit = async () => {
    try {
      setIsSubmitting(true);
      const trimmedComment = commentText.trim();
      const userId = await getUserId();
      if (!trimmedComment) {
        ToastAndroid.show('Comment section should not be empty', ToastAndroid.LONG);
        return;
      }
      // ✅ Just fire the API — WS will update state
      await CommentServices.addComment(postId, userId, trimmedComment);
      setCommentText('');
    } catch (error) {
      console.log('Error posting comment', error.message);
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleCommentUpdate = async (commentId) => {
    console.log("updating commnet")
    try {
      setIsSubmitting(true);
      const userId = await getUserId();
      await CommentServices.updateComment(commentId, postId, userId, commentText);
      // ✅ Optimistically update the edited comment text locally
      // (WS likely won't emit an edit event — update locally only)
      setComments(prev =>
        prev.map(comment => {
          if (comment.commentId === commentId) {
            return { ...comment, content: commentText };
          }
          if (comment.childComments?.length > 0) {
            return {
              ...comment,
              childComments: comment.childComments.map(child =>
                child.commentId === commentId
                  ? { ...child, content: commentText }
                  : child
              ),
            };
          }
          return comment;
        })
      );
      setIsEditing(false);
      setActiveCommentId(null);
      setCommentText('');
    } catch (error) {
      console.log('Error updating comment', error.message);
    } finally {
      setIsSubmitting(false);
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
      updateComments(commentsData);  // ✅ updates ref too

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

  const handleReplyPress = async (commentId) => {
    try {
      setIsSubmitting(true);
      const userId = await getUserId();
      const trimmedComment = commentText.trim();

      if (!trimmedComment) {
        ToastAndroid.show('Reply should not be empty', ToastAndroid.LONG);
        return;
      }

      const requestData = {
        category: 'Comment',
        postId,
        userId,
        parentCommentId: commentId,
        content: trimmedComment,
      };

      // ✅ Just fire the API — WS will update state
      await privateAPI.post('/user/post/addComment', requestData);
      setCommentText('');
      setReplyToCommentId(null);
    } catch (error) {
      console.log('Error sending reply', error);
    } finally {
      setIsSubmitting(false);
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

      const currentPostId = postId || item.id;

      const { comment: targetComment } = findComment(commentsRef.current, commentId);
      if (!targetComment) return;

      const isLikedNow = !!targetComment.likeStatus;

      const nextReaction = isLikedNow ? 'UNLIKE' : 'LIKE';

      const requestBody = {
        category: 'Comment',
        userId,
        commentId,
        postId: currentPostId,
        likeId: targetComment.likeId ?? null,
        reactionType: nextReaction,
      };

      console.log('👍 [LikeComment] requestBody:', requestBody);

      await privateAPI.post('/user/post/addLike', requestBody);

      updateComments(prev =>
        prev.map(c => {
          if (c.commentId === commentId) {
            return {
              ...c,
              likeStatus: !isLikedNow,
              totalLikesCount: isLikedNow
                ? Math.max(0, c.totalLikesCount - 1)
                : c.totalLikesCount + 1,
            };
          }
          return c;
        })
      );

    } catch (error) {
      console.error('❌ [LikeComment] Error:', error);
    }
  };


  const handleDeleteComment = async (commentId) => {
    Alert.alert(
      'Delete Comment',
      'Are you sure you want to delete this comment?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // ✅ Just fire — WS POST_COMMENT_DELETED will update state
              await CommentServices.deleteComment(postId, commentId);
            } catch (error) {
              console.log('Error deleting comment:', error.message);
            }
          },
        },
      ]
    );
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

            <View style={styles.avatarWrapper}>

              <TouchableOpacity>
                {(
                  comment?.userProfilePic &&
                  comment.userProfilePic.trim() !== '' &&
                  comment.userProfilePic !== 'null'
                ) ? (
                  <FastImage
                    source={{ uri: comment.userProfilePic }}
                    style={styles.roundProImg}
                    resizeMode="cover"
                  />
                ) : (
                  <View
                    style={[
                      styles.roundProImg,
                      {
                        backgroundColor: getAvatarColor(comment?.userName || ''),
                        justifyContent: 'center',
                        alignItems: 'center',
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: getTextColor(getAvatarColor(comment?.userName || '')),
                        fontWeight: 'bold',
                      }}
                    >
                      {comment?.userName?.charAt(0)?.toUpperCase() || '?'}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>

              {/* ⭐ RATING BELOW IMAGE */}
              {comment?.usertype === 'Industry User' && (
                <View style={styles.ratingBadge}>
                  <Ionicons name="star" size={12} color="#FFD700" />
                  <Text style={styles.ratingText}>
                    {comment?.review?.toFixed(1) || '5.0'}
                  </Text>
                </View>
              )}

            </View>


            <View style={globals.flex_1}>
              <TouchableOpacity style={[globals.fdRow, globals.align_center]}>
                <Text style={styles.userName}>{comment.userName}</Text>
                <Text style={styles.smallElapsedTime}>{comment.time.split(" ")}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onLongPress={() => {
                  setSelectedCommentId(comment.commentId);
                  setCommentActionButton(loginUserId === comment.userId);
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
                    {Number(comment.totalLikesCount) > 0
                      ? `${comment.totalLikesCount} Like`
                      : 'Like'}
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

  const viewIntervalRef = useRef(null);

  const startViewing = (postId) => {
    if (viewIntervalRef.current) {
      clearInterval(viewIntervalRef.current);
    }
    viewIntervalRef.current = setInterval(() => {
      if (userId && postId) {
        viewPost(postId, userId);
      }
    }, 5000);
  };

  const stopViewing = () => {
    if (viewIntervalRef.current) {
      clearInterval(viewIntervalRef.current);
      viewIntervalRef.current = null;
    }
  };

  useEffect(() => {
    if (isVisible && item?.id) {
      console.log("👁️ Viewing post:", item.id); // ✅ now 1897
      startViewing(item.id);    // ✅ FIXED
    } else {
      stopViewing();
    }

    return () => stopViewing();
  }, [isVisible]);
  useFocusEffect(
    useCallback(() => {
      if (lastPlayingIndex !== null) {
        setPlayingIndex(lastPlayingIndex);
      }
      return () => {
        setPlayingIndex(null);
      };
    }, [lastPlayingIndex])
  );
  const viewPost = async (postId) => {
    try {
      const userId = await getUserId();
      if (!userId) {
        return;
      }

      await privateAPI.post(
        `/user/post/posts/${postId}/view`,
        {},
        {
          params: { userId },
          skipUserHeader: true,
        }
      );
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
    console.log(mobileNumber, "===============")
    if (mobileNumber?.length !== 10) {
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

  const handlePressNavigate = (url, whatsApp, visitPage) => {
    console.log('visitPageData', url, whatsApp, visitPage)
    if (visitPage === '1') {
      Linking.openURL(url)
        .then(() => console.log(`Opened URL: ${url}`))
        .catch((err) => console.log('Failed to open URL', err));
    }
    else {
      initiateWhatsApp(whatsApp)
    }
  }

  const { t } = useTranslation();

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

  const isPrivate = privateOrPublic;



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
        <View>
          {/* Post Header */}
          <View style={styles.postHeaderContainer}>
            <UserHeader
              item={item}
              usertype={usertype}
              onPress={() => navigateToUserProfile(item)}
              showProfession={true}
            />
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
                  {item.elapsedTime.split(" ")[0] > 0 ? item.elapsedTime.split(" ") : "Now"}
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
                    width: 20, height: 20,
                  }}
                  resizeMode='cover'
                />
              </View>
              <TouchableOpacity style={styles.followersContainer} onPress={() => navigation.navigate('FollowersList', { userId: item.userId })}>
                {Number(item.followersCount) > 0 && (
                  <Text style={styles.elapsedtime}>
                    {item.followersCount}
                  </Text>
                )}
                <FastImage
                  source={Images.followerslight}
                  style={{
                    width: 20, height: 20,
                  }}
                  resizeMode='cover'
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
                promoteFlag={item.promoteFlag}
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
              style={styles.callToActionBtn}
              onPress={handlePress}
            >
              <Text style={styles.visitPageData}>{item.visitPageData}</Text>
              <Feather name="chevron-right" color="white" size={20} />
            </TouchableOpacity>
          )}

          <View style={styles.postFooterButtonContainer}>
            {/* Likes */}
            <View style={{ flex: 1, alignItems: 'center', overflow: 'visible' }}>
              <ReactionPicker
                visible={reactionPickerVisible}
                onClose={() => setReactionPickerVisible(false)}
                onReactionSelect={handleReactionSelect}
                onLikePress={() => {
                  console.log('LIKE pressed, reactionPickerVisible:', reactionPickerVisible);
                  handleLikeToggle();
                }} onLikeLongPress={() => setReactionPickerVisible(true)}
                selectedReaction={selectedReaction}
                likeCount={likeCount}
                themeColor={theme.color}
              />
            </View>
            {/* Comments */}
            <View style={styles.layoutView}>
              <TouchableOpacity
                onPress={() => onCommentPress(item.id)}
                style={styles.buttonContent}
              >
                <FastImage
                  source={Images.messagelight}
                  style={styles.icon}
                  resizeMode="contain"
                />
              </TouchableOpacity>
              {Number(commentCount) > 0 && (
                <Text style={styles.postFooterButtonTitle}>
                  {commentCount}
                </Text>
              )}
            </View>

            {/* Shares */}
            <View style={styles.layoutView}>
              <TouchableOpacity
                onPress={() => handleShareOption(item)}
                style={styles.buttonContent}
              >
                <FastImage
                  source={Images.sharelight}
                  style={styles.icon}
                  resizeMode="contain"
                />
              </TouchableOpacity>
              {Number(commentCount) > 0 && (
                <Text style={styles.postFooterButtonTitle}>
                  {commentCount}
                </Text>
              )}
            </View>

            <Pressable onPress={() => navigation.navigate("Reactors", { postId })}>
              <Text style={{ color: '#00A2E8', fontWeight: "bold" }}>Look Up</Text>
            </Pressable>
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
            keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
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
                  <View style={styles.commentInput}>
                    <TextInput
                      ref={commentInputRef}
                      style={{ flex: 1, textAlignVertical: 'center', paddingHorizontal: 15 }}
                      placeholder="Add a comment..."
                      multiline
                      placeholderTextColor={theme.color}
                      value={commentText}
                      onChangeText={setCommentText}
                    />
                  </View>
                  <TouchableOpacity
                    style={styles.submitButton}
                    disabled={isSubmitting}
                    onPress={() => {
                      if (isEditing && activeCommentId) {
                        handleCommentUpdate(activeCommentId);
                      } else if (replyToCommentId) {
                        handleReplyPress(replyToCommentId);
                        setReplyToCommentId(null);
                      } else {
                        handleCommentSubmit();
                      }
                    }}
                  >
                    {isSubmitting ? (
                      <ActivityIndicator size="small" color="white" />
                    ) : (
                      <Feather name="send" size={20} color="white" />
                    )}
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
                      setCommentActionButton(false);
                    }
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
  layoutView: { width: "30%", alignItems: "center", flexDirection: "row" },
  visitPageData: {
    fontSize: 16,
    padding: 12,
    fontWeight: '800',
    paddingRight: responsiveWidth(6),
    color: "#fff"
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: 10,
  },

  ratingBadge: {
    position: 'absolute',
    bottom: -6,            // 👈 pushes below image
    alignSelf: 'center',

    flexDirection: 'row',
    alignItems: 'center',

    backgroundColor: '#545454',

    paddingHorizontal: 4,
    paddingVertical: 1,

    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
  },

  ratingText: {
    color: '#Fff',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 2,
  },

  descriptionContainer: {
    flexDirection: "column",
    width: responsiveWidth(94),
    padding: responsiveWidth(1),
    left: responsiveWidth(2),
  },
  pinStatusContainer: { width: 20, height: 20 },
  password_eye: { width: 15, height: 15, tintColor: "white" },
  eyeViewContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    gap: 7,
    padding: 3,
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
    fontSize: 10,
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
    fontSize: 12,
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
    elevation: 2,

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
  postFooterButtonContainer: {
    width: "100%",
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: "center",
    paddingVertical: 2,
    paddingHorizontal: 18,
    marginBottom: 0,
    overflow: 'visible',
  },
  postFooterButtonTitle: {
    fontWeight: '500',
    fontSize: 15,
    marginRight: 6,
  },

  icon: {
    width: 35,
    height: 35,
  },
  linkText: {
    left: responsiveWidth(1),
    textDecorationLine: 'underline',
    fontSize: 10
  },
  divider: {
    borderBottomWidth: 5,
    borderBottomColor: '#D7D7D7',
    height: 8,
  },
  elapsedtime: {
    fontWeight: '500',
    fontSize: 12,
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
  roundProImg: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: 5,          // 👈 FIXED
    borderWidth: 1,
    borderColor: "gray",
    overflow: 'hidden',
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
    paddingVertical: 8,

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