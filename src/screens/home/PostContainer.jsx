import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { memo, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import FastImage from '@d11/react-native-fast-image';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Dimensions,
  FlatList,
  Image,
  Linking,
  LogBox,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  View,
} from 'react-native';
import ImageViewer from 'react-native-image-zoom-viewer';
import Modal from 'react-native-modal';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
// import Sound from 'react-native-sound';
import privateAPI from '../../api/privateAPI';
import {
  CommentServices,
  PostManagementServices,
  ProfileServices,
  ReactServices,
  ShareServices,
} from '../../hooks/services';
import { ThemeContext } from '../../theme/ThemeProvider';
import './../../legacy/Screens/i18n';
const { width, height } = Dimensions.get('window');
const { width: screenWidth } = Dimensions.get('window');

import Feather from '@react-native-vector-icons/feather';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import Share from 'react-native-share';
import Toast from 'react-native-toast-message';
import LongTextComponent from '../../components/LongTextComponent';
import TruncateText from '../../components/TruncateText';
import { Images } from '../../constants/assetsImports';
import { MULTI_MEDIA_ASPECT_RATIO, reactions, SINGLE_MEDIA_ASPECT_RATIO } from '../../constants/constants';
import RenderVideo from '../../legacy/Screens/RenderVideo';
import { getUserId } from '../../utils/utils';
import PostActions from './../home/PostActions';

LogBox.ignoreLogs(['Failed to get size for image']);
const PostContainer = memo(
  ({
    item,
    onPostDeleted,
    onPostUnpinned,
    onlyExternalShare = false,
    showSaveToWatchlist,
    onSaveToWatchlist,
    isInWatchlist,
  }) => {

    const { isUploading } = item || {};
    const [imageUrl, setImageUrl] = useState(item?.postFiles[0]?.filePath || '');
    const navigation = useNavigation();
    const [hitLike, setHitLike] = useState(item?.likeStatus || false);
    const [likeId, setLikeId] = useState(item?.likeId);
    const [likeCount, setLikeCount] = useState(item?.likeCount);
    const [likeStatus, setLikeStatus] = useState(item?.likeStatus);
    const [shareCount, setShareCount] = useState(item?.shareCount);
    const [commentCount, setCommentCount] = useState(item?.commentCount);
    const [view, setView] = useState(item?.viewsCount);
    const [usertype, setUsertype] = useState(item?.userType);
    const [privateOrPublic, setPrivateOrPublic] = useState(item?.privateOrPublic);
    const [pinStatus, setPinStatus] = useState(item?.pinMediaStatus);
    const [profileURL, setProfileURL] = useState();
    const [isCommentVisible, setCommentVisible] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [comments, setComments] = useState([]);
    const [activeCommentId, setActiveCommentId] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [replyText, setReplyText] = useState('');
    const [replyToCommentId, setReplyToCommentId] = useState(null);
    const [likedComments, setLikedComments] = useState({});
    const [childCommentsVisibility, setChildCommentsVisibility] = useState({});
    const [paused, setPaused] = useState(true);
    const [postId, setPostId] = useState(null);
    const [postIdUd, setpostIdUd] = useState(null);
    const [userId, setUserId] = useState(null);
    const [elapsedTime, setElapsedTime] = useState('');
    const [visible, setVisible] = useState(false);
    const [loginUserId, setLoginUserId] = useState();
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedImage, setSelectedImage] = useState('');
    const [selectedFileType, setSelectedFileType] = useState('');
    const [carouselHeight, setCarouselHeight] = useState(
      responsiveWidth(100) * SINGLE_MEDIA_ASPECT_RATIO,
    );
    const [currentIndex, setCurrentIndex] = useState(0);
    const [playingIndex, setPlayingIndex] = useState(null);
    const [lastPlayingIndex, setLastPlayingIndex] = useState(null);
    const [taggedUsernames, setTaggedUsernames] = useState([]);
    const [selectedReaction, setSelectedReaction] = useState(likeStatus ? 'like' : null);
    const [isActionSheetVisible, setIsActionSheetVisible] = useState(false);
    const [selectedCommentId, setSelectedCommentId] = useState(null);
    const [ownPost, setOwnPost] = useState(false);
    const [reportError, setReportError] = useState(false);
    const [loading, setLoading] = useState(false);
    const [postFileId, setPostFileId] = useState([]);
    const [PostFile, setPostFile] = useState([]);
    const [description, setDescription] = useState(item.description);

    const handlePinTrigger = () => {
      // console.log('Received pinTrigger from child:', pinTrigger, 'for postId:', postId);
    };
    const backHandlerRef = useRef(null);


    const { backgroundColor, color } = useContext(ThemeContext);
    const commentInputRef = useRef(null);
    (prevProps, nextProps) => {
      return prevProps.item === nextProps.item;
    };

    useEffect(() => {
      if (item.postFiles && item.postFiles.length > 0) {
        const firstPostFile = item.postFiles[0];
        const formattedFiles = item.postFiles.map(file => {
          const isVideo =
            file.fileType?.includes('mp4') ||
            file.fileType?.includes('webm') ||
            file.filePath?.endsWith('.mp4') ||
            file.filePath?.endsWith('.webm');

          return {
            type: isVideo ? 'video' : 'image',
            uri: file.filePath,
          };
        });
        const allFileIds = item.postFiles.map(file => file.id);
        console.log('🎥 Formatted post files:', formattedFiles);
        setPostFile(formattedFiles);
        setImageUrl(firstPostFile?.filePath);
        setElapsedTime(firstPostFile.elapsedTime);
        setPostFileId(allFileIds);
      }
      setPostId(item.id);
      setUserId(item.userId);
      setpostIdUd(item.postId);
      const fetchInitialData = async () => {
        try {
          const id = await getUserId();
          setLoginUserId(id);
          const profileResponse = await ProfileServices.getProfilePicture(id);
          setProfileURL(profileResponse.status === 1 ? profileResponse.data.filePath : null);
          const storedLikedComments = await AsyncStorage.getItem('likedComments');
          if (storedLikedComments) {
            setLikedComments(JSON.parse(storedLikedComments));
          }
          if (item.userId == id) {
            setOwnPost(true);
          } else setOwnPost(false);
        } catch (error) {
          console.log('Error in initial data fetch:', error.message);
          setProfileURL(null);
        }
      };
      fetchInitialData();
    }, [item]);

    // const likeSound = new Sound('likesound', undefined, error => {
    //   if (error) {
    //     console.log('Failed to load the like sound', error);
    //     return;
    //   }
    // });

    // const unlikeSound = new Sound('likesound', undefined, error => {
    //   if (error) {
    //     console.log('Failed to load the unlike sound', error);
    //   }
    // });

    const handleLikePress = async (id, likeIds, reactionType = 'like') => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        const response = await ReactServices.addLike(
          (category = 'Post'),
          postId,
          likeIds,
          userId,
          reactionType,
        );

        const isLiked = response.data.status;
        setLikeStatus(isLiked);
        setHitLike(isLiked);
        setLikeId(response.data.likeId);
        setLikeCount(response.data.totalLikesCount);

        // if (isLiked) likeSound.play();
        // else unlikeSound.play();
      } catch (error) {
        console.log('Error handling like:', error.message);
      }
    };

    const onSharePress = async (id, userId, postId) => {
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
          const response = await ShareServices.addShare(userId, id);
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

    // Custom alert to choose where to share
    const handleShareOption = item => {
      const deepLink = `https://filmhookapps.com/media/${item.postId}`;

      if (onlyExternalShare) {
        onSharePress(item.id, item.userId, item.postId);
        return;
      }

      const mediaArray =
        item?.postFiles?.map(file => ({
          uri: file.filePath,
          type:
            file.fileType?.includes('webm') || file.fileType?.includes('mp4') ? 'video' : 'image',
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
              navigation.navigate('HomeRoot', {
                screen: 'Postcontainer',
                params: {
                  sharedPostId: item.postId,
                  userId: item.userId,
                  media: mediaArray,
                  linkStory: deepLink,
                },
              });
            },
          },
          {
            text: 'Other App',
            onPress: () => onSharePress(item.id, item.userId, item.postId),
          },
          { text: 'Cancel', style: 'cancel' },
        ],
        { cancelable: true },
      );
    };

    const handle_seemoreicon = () => {
      setVisible(!visible);
    };

    const closeDropdown = () => {
      if (visible) setVisible(false);
    };

    const pinPost = async postId => {
      try {
        await PostManagementServices.pinPost(postId);
        setPinStatus(!pinStatus);
        ToastAndroid.show(
          `Post ${!pinStatus ? 'pinned' : 'unpinned'} successfully`,
          ToastAndroid.LONG,
        );
      } catch (error) {
        console.log('Error pinning post:', error.message);
      }
    };

    const reportPost = async (postId, reason, subject) => {
      try {
        await PostManagementServices.reportPost(postId, reason, subject);
        ToastAndroid.show('Post reported successfully', ToastAndroid.LONG);
        setReportError(true);
      } catch (error) {
        ToastAndroid.show(error.message, ToastAndroid.SHORT);
      }
    };

    const handlePress = () => {
      const url = item.postLinkUrl;
      Linking.openURL(url)
        .then(() => console.log(`Opened URL: ${url}`))
        .catch(err => console.log('Failed to open URL', err));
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
          ToastAndroid.show('Comment section should not be empty', ToastAndroid.LONG);
          return;
        }

        const response = await CommentServices.addComment(postId, userId, trimmedComment);

        await fetchComment(postId);
        setCommentText('');
        setCommentCount(response.data.totalCommentCount);
      } catch (error) {
        console.log('Error posting comment:', error.message);
      }
    };

    const handleCommentUpdate = async commentId => {
      try {
        const userId = await getUserId();

        await CommentServices.updateComment(commentId, postId, userId, commentText);
        fetchComment(postId);
        setIsEditing(false);
        setActiveCommentId(null);
        setCommentText('');
      } catch (error) {
        console.log('Error updating comment:', error.message);
      }
    };

    const fetchComment = async postId => {
      try {
        setLoading(true);
        const response = await CommentServices.getComments(postId);
        const commentsData = Array.isArray(response.data)
          ? response.data.map(comment => ({
            ...comment,
            childComments: comment.childComments || [],
          }))
          : [];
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
        setLikedComments(newLikedComments);
        await AsyncStorage.setItem('likedComments', JSON.stringify(newLikedComments));
      } catch (error) {
        console.log('Error fetching comments:', error.message);
        setComments([]);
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
          content: commentText, // Changed from replyText
        };

        const response = await privateAPI.post('user/post/addComment', requestData);
        const data = response.data;

        if (data.status === 1) {
          console.log('Reply sent successfully:', data);
          setCommentText(''); // Changed from setReplyText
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

    const handleLikeComment = async commentId => {
      try {
        const userId = await getUserId();
        if (!userId) return;

        const { comment: targetComment } = findComment(comments, commentId);
        if (!targetComment) return;

        const isCurrentlyLiked = targetComment.likeStatus;

        // Prepare request body
        const optimisticLikeCount = isCurrentlyLiked
          ? targetComment.totalLikesCount < 0
            ? targetComment.totalLikesCount
            : targetComment.totalLikesCount
          : targetComment.totalLikesCount + 1;

        // Optimistic update
        setComments(prevComments => {
          const updateCommentInArray = commentsArray => {
            return commentsArray.map(comment => {
              if (comment.commentId === commentId) {
                return {
                  ...comment,
                  likeStatus: !isCurrentlyLiked,
                  totalLikesCount: optimisticLikeCount,
                };
              }
              if (comment.childComments?.length > 0) {
                return {
                  ...comment,
                  childComments: updateCommentInArray(comment.childComments),
                };
              }
              return comment;
            });
          };
          return updateCommentInArray(prevComments);
        });

        // API call
        const requestBody = {
          category: 'Comment',
          userId: userId,
          commentId: commentId,
          postId: targetComment.postId,
          likeId: targetComment.likeId,
          reactionType: isCurrentlyLiked ? 'unlike' : 'like',
        };

        // API call (server should handle like/unlike)
        await privateAPI.post('/user/post/addLike', requestBody);

        // Refresh from server after API completes
        await fetchComment(targetComment.postId);
      } catch (error) {
        console.log('Error liking/unliking comment:', error);
        // Still refresh from server in case of failure
        await fetchComment(postId);
      }
    };

    const handleDeleteComment = async commentId => {
      try {
        const response = await CommentServices.deleteComment(postId, commentId);
        if (response.status === 1) {
          const updatedComments = comments.filter(comment => comment.commentId !== commentId);
          setComments(updatedComments);
          setCommentCount(response.data.totalCommentCount);
        }
      } catch (error) {
        console.log('Error deleting comment:', error.message);
      }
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
          key={index}
          style={[
            styles.commentItem,
            comment.parentCommentId ? { marginLeft: 20 } : { marginLeft: 0 },
          ]}
        >
          <View style={styles.postCommentHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
              <TouchableOpacity style={styles.profileContainer}>
                <FastImage
                  source={
                    comment?.userProfilePic ? { uri: comment.userProfilePic } : Images.profile3d
                  }
                  style={styles.roundProImg}
                  resizeMode="cover"
                />
              </TouchableOpacity>
              <View>
                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={styles.userName}>{comment.userName}</Text>
                  <Text style={styles.smallElapsedTime}>{comment.time.split(' ')}</Text>
                </TouchableOpacity>
                <View>
                  <TouchableOpacity
                    onLongPress={() => {
                      setSelectedCommentId(comment.commentId);
                      console.log(isActionSheetVisible);
                      setIsActionSheetVisible(loginUserId != comment.createdBy ? false : true);
                    }}
                  >
                    <Text style={styles.commentContent}>{comment.content}</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.commentActions}>
                  <TouchableOpacity
                    key={comment.commentId}
                    onPress={() => handleLikeComment(comment.commentId)}
                  >
                    <Text style={styles.commentActionText}>
                      {comment.totalLikesCount} {comment.likeStatus ? 'Liked' : 'Like'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => {
                      setReplyToCommentId(comment.commentId);
                      commentInputRef?.current?.focus(); // Focus bottom input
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

          <Modal
            isVisible={isActionSheetVisible}
            onBackdropPress={() => setIsActionSheetVisible(false)}
            onBackButtonPress={() => setIsActionSheetVisible(false)}
            swipeDirection="down"
            onSwipeComplete={() => setIsActionSheetVisible(false)}
            style={styles.actionSheetModal}
            backdropOpacity={0.3}
            animationIn="slideInUp"
            animationOut="slideOutDown"
          >
            <View style={styles.actionSheetContainer}>
              <TouchableOpacity
                style={styles.actionSheetButton}
                onPress={() => {
                  const { comment: commentToEdit } = findComment(comments, selectedCommentId);
                  if (commentToEdit) {
                    setIsEditing(true);
                    setActiveCommentId(commentToEdit.commentId);
                    setCommentText(commentToEdit.content);
                    commentInputRef?.current?.focus();
                  }
                  setIsActionSheetVisible(false);
                }}
              >
                <Text style={styles.actionSheetText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionSheetButton}
                onPress={() => {
                  handleDeleteComment(selectedCommentId);
                  setIsActionSheetVisible(false);
                }}
              >
                <Text style={styles.actionSheetText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </Modal>
        </View>
      ));
    };

    useEffect(() => {
      if (modalVisible) {
        // Add listener only when modal is visible
        backHandlerRef.current = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
      } else if (backHandlerRef.current) {
        // Remove listener when modal closes
        backHandlerRef.current.remove();
        backHandlerRef.current = null;
      }

      return () => {
        if (backHandlerRef.current) {
          backHandlerRef.current.remove();
          backHandlerRef.current = null;
        }
      };
    }, [modalVisible]);

    const openModal = filePath => {
      const fileType = filePath.endsWith('webm') || filePath.endsWith('.mov') ? 'video' : 'image';
      setSelectedFileType(fileType);
      setSelectedImage(filePath);
      setModalVisible(true);
    };

    const closeModal = () => {
      setModalVisible(false);
      setSelectedImage('');
      setSelectedFileType('');
    };

    useEffect(() => {
      if (!item?.postFiles) return;

      if (item.postFiles.length === 1) {
        const singleFile = item.postFiles[0];
        if (singleFile.filePath.endsWith('webm') || singleFile.filePath.endsWith('.mov')) {
          setCarouselHeight(screenWidth * SINGLE_MEDIA_ASPECT_RATIO);
          return;
        }

        Image.getSize(
          singleFile.filePath,
          (width, height) => {
            const aspectRatio = width / height;
            const calculatedHeight = responsiveWidth(100) / aspectRatio;
            const maxHeight = Math.min(calculatedHeight, screenWidth * SINGLE_MEDIA_ASPECT_RATIO);
            setCarouselHeight(maxHeight);
          },
          () => setCarouselHeight(screenWidth * SINGLE_MEDIA_ASPECT_RATIO),
        );
        return;
      }

      let hasImages = false;

      for (const file of item.postFiles) {
        if (!file.filePath.endsWith('webm') && !file.filePath.endsWith('.mov')) {
          hasImages = true;
          break;
        }
      }

      if (!hasImages) {
        setCarouselHeight(screenWidth * MULTI_MEDIA_ASPECT_RATIO);
        return;
      }

      item.postFiles.forEach(file => {
        if (!file.filePath.endsWith('webm') && !file.filePath.endsWith('.mov')) {
          Image.getSize(
            file.filePath,
            (width, height) => {
              const aspectRatio = width / height;
              const calculatedHeight = responsiveWidth(100) / aspectRatio;
              const maxHeight = Math.min(calculatedHeight, screenWidth * MULTI_MEDIA_ASPECT_RATIO);
              setCarouselHeight(maxHeight);
            },
            () => { },
          );
        }
      });
    }, [item]);

    const viewIntervalRef = useRef(null);

    const startViewing = postId => {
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

    const onViewableItemsChanged = useRef(({ viewableItems }) => {
      if (viewableItems.length > 0) {
        const viewablePost = viewableItems[0].item;
        const postId = viewablePost.postId;
        const newPlayingIndex = viewableItems[0].index;

        if (postId) {
          viewPost(postId);
        }
        if (newPlayingIndex !== playingIndex) {
          setPlayingIndex(newPlayingIndex);
          setLastPlayingIndex(newPlayingIndex);
          startViewing(postId);
        }
      } else {
        setPlayingIndex(null);
        stopViewing();
      }
    });

    useFocusEffect(
      useCallback(() => {
        if (lastPlayingIndex !== null) {
          setPlayingIndex(lastPlayingIndex);
        }

        return () => {
          setPlayingIndex(null);
        };
      }, [lastPlayingIndex]),
    );

    const renderItem = ({ item: file, index }) => (
      <View style={[styles.slide, { height: carouselHeight }]} key={file.id}>
        {file.filePath.endsWith('webm') || file.filePath.endsWith('.mov') ? (
          <View style={{ position: 'relative', width: '100%', height: '100%' }}>
            <RenderVideo
              itemFile={file}
              style={{ width: '100%', height: '100%', position: 'absolute' }}
              resizeMode="cover"
              repeat={true}
              play={index === playingIndex}
              videoIndex={index}
              onEnd={() => {
                if (index === playingIndex) {
                  setPlayingIndex(null);
                }
              }}
              view={view}
            />
          </View>
        ) : (
          <Pressable
            style={{ position: 'relative', width: '100%', height: '100%' }}
            onPress={() => openModal(file.filePath)}
          >
            <FastImage
              source={{ uri: file.filePath }}
              style={{ width: '100%', height: '100%' }}
              resizeMode={FastImage.resizeMode.cover}
            />
            <Text
              style={{
                color: 'white',
                fontSize: 12,
                position: 'absolute',
                left: 10,
                top: 10,
                zIndex: 99,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                paddingHorizontal: 4,
                paddingVertical: 3,
                borderRadius: 4,
              }}
            >
              {view}{' '}
              <Image
                source={Images.password_eye}
                style={{ width: 20, height: 20, tintColor: 'white' }}
              />
            </Text>
          </Pressable>
        )}
      </View>
    );

    const handleMomentumScrollEnd = event => {
      const contentOffsetX = event.nativeEvent.contentOffset.x;
      const newIndex = Math.round(contentOffsetX / responsiveWidth(100));
      setCurrentIndex(newIndex);
    };

    const viewPost = async postId => {
      try {
        const storedId = await AsyncStorage.getItem('userId');
        const uid = Number(storedId);
        if (!uid) {
          console.log('⚠️ Cannot send viewPost — no userId found');
          return;
        }

        await privateAPI.post(
          `/user/post/posts/${postId}/view`,
          {},
          {
            params: { userId: uid },
          },
        );
      } catch (error) {
        console.error('❌ Error viewing post:', error?.response?.data || error);
      }
    };

    const getTaggedUsernames = taggedUserss => {
      if (!taggedUserss) {
        return [];
      }

      return taggedUserss
        .map(user => ({
          username: user.username ? `@${user.username.trim()}` : '',
          userId: user.userId,
        }))
        .filter(user => user.username);
    };

    useEffect(() => {
      if (item?.taggedUserss) {
        const usernames = getTaggedUsernames(item.taggedUserss);
        setTaggedUsernames(usernames);
      }
    }, [item?.taggedUserss]);

    const initiateWhatsApp = mobileNumber => {
      // Check for perfect 10 digit length
      if (mobileNumber.length !== 10) {
        ToastAndroid.show('Invalid WhatsApp number', ToastAndroid.LONG);
        return;
      }

      let url = `whatsapp://send?text="&phone=91${mobileNumber}`;
      Linking.openURL(url)
        .then(() => { })
        .catch(() => {
          ToastAndroid.show('Make sure Whatsapp installed on your device', ToastAndroid.LONG);
        });
    };

    const handlePressNavigate = (url, whatsApp, visitPage) => {
      console.log('visitPageData', url);
      if (visitPage === '1') {
        Linking.openURL(url)
          .then(() => console.log(`Opened URL: ${url}`))
          .catch(err => console.log('Failed to open URL', err));
      } else {
        initiateWhatsApp(whatsApp);
      }
    };

    const { t } = useTranslation();

    const handleLikeToggle = () => {
      const newReaction = selectedReaction === 'like' ? null : 'like';
      setSelectedReaction(newReaction);
      handleLikePress(item.id, item.likeId, newReaction);
    };

    const getLikeImage = () => {
      if (selectedReaction && selectedReaction !== 'like') {
        return reactions.find(r => r.id === selectedReaction)?.source;
      }
      return selectedReaction === 'like' ? Images.likedlight : Images.likelight;
    };

    const getLikeTextColor = () => {
      if (selectedReaction && selectedReaction !== 'like') {
        return '#007BFF';
      }
      return selectedReaction === 'like' || likeStatus ? '#007BFF' : '#000';
    };

    const navigateToUserProfile = async item => {
      try {
        navigation.navigate('ProfileRoot', {
          userId: item.userId,
          userName: item.userName,
          currentReview: item.adminReview,
          CurrentUserType: item.userType,
          CurrentProfile: item.userProfilePic,
        });
      } catch (error) {
        ToastAndroid.show('Error fetching userId', ToastAndroid.SHORT);
      }
    };

    const isYouTubeLink = url => {
      if (!url) return false;
      const pattern = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/;
      return pattern.test(url);
    };

    const getYouTubeVideoId = url => {
      if (!url) return null;
      const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
      const match = url.match(regExp);
      return match && match[2].length === 11 ? match[2] : null;
    };

    if (!item) {
      console.warn('⚠️ PostContainer rendered with undefined item');
      return null;
    }

    return (
      <>
        <View style={{ backgroundColor }}>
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
              <View style={styles.postHeaderLeft}>
                <View style={styles.profileImageButton}>
                  <TouchableOpacity onPress={() => navigateToUserProfile(item)}>
                    <Image
                      source={
                        item?.userProfilePic?.length > 0
                          ? { uri: item.userProfilePic }
                          : Images.profile3d
                      }
                      style={{ width: '100%', height: '100%', borderRadius: 12 }}
                    />
                  </TouchableOpacity>
                  {usertype === 'Industry User' && (
                    <View style={styles.ratingContainer}>
                      <Text style={styles.ratingText}>
                        {parseFloat(item.adminReview).toFixed(1)}{' '}
                      </Text>
                      <View style={styles.starIcon}>
                        <FastImage
                          source={Images.star}
                          style={{ width: '100%', height: '100%' }}
                          resizeMode="cover"
                        />
                      </View>
                    </View>
                  )}
                </View>
                <View style={{ marginLeft: 8 }}>
                  <TouchableOpacity onPress={() => navigateToUserProfile(item)}>
                    <Text style={styles.userNameText}>{item.userName}</Text>
                  </TouchableOpacity>
                  <Text style={styles.elapsedtime}>{item.professionNames.join(',')}</Text>
                  <View style={{ maxWidth: 40 }}>
                    {item.address && <TruncateText text={item.address} maxLength={30} />}
                  </View>
                </View>
              </View>
              <View style={styles.postHeaderRight}>
                <View style={{ width: 30, height: 30 }}>
                  {pinStatus === true ? (
                    <FastImage
                      source={Images.pin}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode="cover"
                    />
                  ) : null}
                </View>
                {!item.promoteFlag && (
                  <Text style={styles.elapsedtime}>
                    {item.elapsedTime.split(' ')[0] > 0 ? item.elapsedTime.split(' ') : 'Just Now'}
                  </Text>
                )}
                <View style={styles.privacyIconContainer}>
                  <FastImage
                    source={privateOrPublic ? Images.lock : Images.worldlight}
                    style={styles.worldIcon}
                    resizeMode="cover"
                  />
                </View>
                <TouchableOpacity
                  style={styles.followersContainer}
                  onPress={() => navigation.navigate('FollowersList', { userId: item.userId })}
                >
                  <Text style={styles.elapsedtime}>{item.followersCount}</Text>
                  <FastImage source={Images.followerslight} style={styles.followersIcon} />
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
                  handlePinTrigger={handlePinTrigger}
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
            <View
              style={{
                flexDirection: 'column',
                width: responsiveWidth(94),
                padding: responsiveWidth(1),
                left: responsiveWidth(2),
                marginTop: responsiveWidth(2),
              }}
            >
              {item.description ? (
                <View style={{ right: responsiveWidth(2) }}>
                  <LongTextComponent text={item.description} />
                </View>
              ) : null}

              {item.postLinkUrl ? (
                <TouchableOpacity onPress={() => handlePress(item.postLinkUrl)}>
                  <Text style={[styles.linkText, { color: '#00A2E8' }]}>{item.postLinkUrl}</Text>
                </TouchableOpacity>
              ) : null}

              {!item.promoteFlag && (
                <>
                  {taggedUsernames.length > 0 ? (
                    <View style={styles.taggedUserContainer}>
                      {taggedUsernames.map((user, index) => (
                        <TouchableOpacity
                          key={index}
                          style={styles.nameContainer}
                          onPress={() =>
                            navigation.navigate('ProfileRoot', { userId: user.userId })
                          }
                        >
                          <Text style={[styles.usernameText, { color: 'black' }]}>
                            {user.username}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  ) : null}
                </>
              )}
            </View>

            <Pressable onPress={() => setPaused(!paused)}>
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
                    // ref={flatListRef}
                    data={
                      item?.postFiles
                        ? item.postFiles.map(file => ({
                          ...file,
                          postId: item.id,
                        }))
                        : []
                    }
                    renderItem={renderItem}
                    keyExtractor={file => file.id.toString()}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    onMomentumScrollEnd={handleMomentumScrollEnd}
                    scrollEventThrottle={16}
                    onViewableItemsChanged={onViewableItemsChanged.current}
                    // viewabilityConfig={viewabilityConfig.current}
                    showsVerticalScrollIndicator={false}
                    renderIndicator={() => null}
                  />
                </View>
              ) : isYouTubeLink(item?.postLinkUrl) ? (
                // ✅ YouTube Thumbnail preview
                <TouchableOpacity
                  onPress={() => Linking.openURL(item.postLinkUrl)}
                  activeOpacity={0.8}
                  style={styles.videoPreview}
                >
                  <Image
                    source={{
                      uri: `https://img.youtube.com/vi/${getYouTubeVideoId(
                        item.postLinkUrl,
                      )}/hqdefault.jpg`,
                    }}
                    style={styles.thumbnail}
                  />
                  <View style={styles.playIconContainer}>
                    <Ionicons name="play-circle" size={50} color="white" />
                  </View>
                </TouchableOpacity>
              ) : (
                // ❌ No post available
                <View style={styles.emptyContainer}>
                  <Text>No post</Text>
                </View>
              )}
            </Pressable>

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
                onPress={() =>
                  handlePressNavigate(item.webSiteLink, item.whatsAppNumber, item.visitPage)
                }
                style={{ position: 'relative' }}
              >
                <Text
                  style={{
                    color: 'white',
                    fontSize: responsiveFontSize(2),
                    backgroundColor: 'gray',
                    padding: responsiveWidth(3),
                    fontWeight: '800',
                    paddingRight: responsiveWidth(6),
                  }}
                >
                  {item.visitPageData}
                </Text>
                <View
                  style={{
                    position: 'absolute',
                    right: responsiveWidth(2),
                    top: '30%',
                    transform: [{ translateY: -responsiveWidth(1) }],
                  }}
                >
                  <Feather name="chevron-right" color="white" size={30} />
                </View>
              </TouchableOpacity>
            )}

            <View style={styles.postFooterButtonContainer}>
              {/* Likes Section */}
              <View style={{ width: '30%', alignItems: 'center' }}>
                <Text style={[styles.postFooterButtonTitle, { color: getLikeTextColor() }]}>
                  {likeCount} {t(`Like${likeCount != 0 || 1 ? '' : 's'}`)}
                </Text>

                <TouchableOpacity
                  onPress={handleLikeToggle}
                  style={[styles.buttonContent, { backgroundColor, borderColor: color }]}
                >
                  <FastImage
                    source={getLikeImage()}
                    style={styles.postFooterIcon}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              </View>

              <View style={{ width: '30%' }}>
                <Text style={styles.postFooterButtonTitle}>
                  {commentCount} {t(`Comment${commentCount != 0 || 1 ? '' : 's'}`)}{' '}
                </Text>
                <View>
                  <TouchableOpacity
                    onPress={() => onCommentPress(item.id)}
                    style={[styles.buttonContent, { backgroundColor, borderColor: color }]}
                  >
                    <FastImage
                      source={Images.messagelight}
                      style={styles.postFooterIcon}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={{ width: '30%' }}>
                <Text style={styles.postFooterButtonTitle}>
                  {shareCount} {t(`Share${shareCount != 0 || 1 ? '' : 's'}`)}{' '}
                </Text>
                <View>
                  {/* Share Button */}
                  <TouchableOpacity
                    onPress={() => handleShareOption(item)}
                    style={[styles.buttonContent, { backgroundColor, borderColor: color }]}
                  >
                    <FastImage
                      source={Images.sharelight}
                      style={styles.postFooterIcon}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>

          <View>
            <Modal
              isVisible={isCommentVisible}
              onBackdropPress={closeCommentModal}
              onBackButtonPress={closeCommentModal}
              onSwipeComplete={closeCommentModal}
              swipeDirection={'down'}
              animationIn="slideInUp"
              animationOut="slideOutDown"
              animationOutTiming={300}
              backdropOpacity={0.2}
              style={styles.modal}
            >
              <View style={[styles.modalContainer, { backgroundColor }]}>
                <View>
                  {loading ? (
                    <ActivityIndicator size="large" color="#00A2E8" />
                  ) : comments && comments.length > 0 ? (
                    <ScrollView style={styles.commentsScrollView}>
                      {renderComments(comments)}
                    </ScrollView>
                  ) : (
                    <Text style={{ color: 'black' }}>{t('Nocomments')}</Text>
                  )}
                </View>
                <View style={styles.postCommentsContainer}>
                  <TextInput
                    ref={commentInputRef}
                    style={[styles.commentInput, { fontSize: 17 }]}
                    placeholder={t('AddComment')}
                    multiline
                    placeholderTextColor="gray"
                    value={commentText}
                    onChangeText={setCommentText}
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
            </Modal>
            <Modal
              visible={modalVisible}
              transparent={true}
              animationType="fade"
              onRequestClose={closeModal}
              style={styles.modalfullview}
            >
              <View style={styles.modalContainerImage}>
                <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
                  <Ionicons name="close-sharp" size={25} color="#00a2e8" />
                </TouchableOpacity>
                {selectedFileType === 'video' ? (
                  <RenderVideo
                    itemFile={selectedImage}
                    style={{ width: '100%', height: '100%', position: 'absolute' }}
                    resizeMode="contain"
                    repeat={true}
                    views={view}
                  />
                ) : (
                  <ImageViewer
                    imageUrls={[{ url: selectedImage }]}
                    enableSwipeDown={true}
                    onSwipeDown={closeModal}
                    backgroundColor="black"
                    style={styles.imageViewer}
                    renderIndicator={() => null}
                  />
                )}
              </View>
            </Modal>
          </View>
          <View style={styles.divider} />
        </View>
      </>
    );
  },
);

const styles = StyleSheet.create({
  slide: {
    width: responsiveWidth(100),
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    height: responsiveHeight(50),
    justifyContent: 'center',
    alignItems: 'center',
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
  modal: {
    margin: 0,
    justifyContent: 'flex-end',
  },
  modalfullview: {
    margin: 0,
  },
  modalContainer: {
    padding: 20,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    height: 500,
    borderWidth: 1,
    position: 'relative',
    backgroundColor: 'green',
  },
  modalContainerImage: {
    backgroundColor: '#F3F3F3',
    height: '100%',
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 1,
    backgroundColor: 'white',
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
    borderWidth: 2,
    borderColor: 'rgba(0,0,0, 0.1)',
  },
  closeButtonText: {
    color: '#000',
    fontWeight: 'bold',
  },
  commentInput: {
    backgroundColor: 'lightgray',
    position: 'relative',
    width: '88%',
    borderRadius: 10,
    paddingHorizontal: 10,
    color: 'black',
  },
  submitButton: {
    backgroundColor: '#00A2E8',
    padding: 10,
    borderRadius: 99,
  },
  commentsScrollView: {
    maxHeight: 380,
  },
  commentItem: {
    width: '100%',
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
    color: '#000000',
    fontWeight: '600',
  },
  viewRepliesButton: {
    marginTop: responsiveHeight(0.5),
  },
  viewRepliesText: {
    fontSize: 12,
    color: '#007BFF',
  },
  replyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: responsiveWidth(8),
    marginTop: responsiveHeight(1),
  },
  replyInput: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 5,
    padding: 5,
    width: '80%',
    fontSize: responsiveFontSize(1.5),
  },
  replyButton: {
    backgroundColor: '#00A2E8',
    borderRadius: 5,
    marginLeft: 5,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  replyButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.5),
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
    color: '#000000',
  },
  postFooterIcon: {
    width: 30,
    height: 30,
  },
  reactions: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 50,
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 30,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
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

  imageViewer: {
    width: width,
    height: height,
  },
  elapsedtime: {
    fontWeight: '500',
    color: 'black',
    fontSize: 14,
    marginRight: 7,
  },
  smallElapsedTime: {
    fontWeight: '400',
    color: 'black',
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
    borderColor: '#00a2e8',
    borderRadius: 14,
  },
  ratingContainer: {
    position: 'absolute',
    bottom: -5,
    left: 7,
    backgroundColor: 'black',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 6,
    paddingHorizontal: 8,
  },
  ratingText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },
  starIcon: {
    width: 12,
    height: 12,
  },
  userNameText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'black',
    letterSpacing: 0.5,
    textAlign: 'left',
  },

  privacyIconContainer: {
    width: responsiveWidth(6),
    height: responsiveHeight(3),
    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
  },
  followersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  followersCount: {
    color: 'black',
    fontSize: 14,
  },
  followersIcon: {
    width: responsiveWidth(4.8),
    height: responsiveHeight(3.2),
  },
  postFooterButtonContainer: {
    width: '100%',
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  worldIcon: {
    width: '100%',
    height: '100%',
    marginRight: 5,
  },
  roundProImg: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'black',
  },
  postCommentsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
  },
  postCommentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  userName: {
    fontSize: 18,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 18,
    color: 'black',
    marginRight: 5,
  },
  commentContent: {
    fontSize: 16,
    color: 'black',
    textAlign: 'left',
  },
  actionSheetModal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  actionSheetContainer: {
    backgroundColor: '#fff',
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
    color: '#000',
  },
  postHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  postHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '50%',
  },
  postHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '50%',
    justifyContent: 'flex-end',
    gap: 5,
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
    backgroundColor: 'white',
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
  thumbnail: { width: '100%', height: 220 },
  playIconContainer: {
    position: 'absolute',
    top: '40%',
    left: '45%',
  },
});

export default PostContainer;
