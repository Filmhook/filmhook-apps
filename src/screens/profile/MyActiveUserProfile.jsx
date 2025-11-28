import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  StyleSheet,
  TextInput,
  ScrollView,
  Share,
  useColorScheme,
  Alert,
  ActivityIndicator,
  Linking,
  PermissionsAndroid,
  useWindowDimensions,
  Pressable,
  Dimensions,
  BackHandler,
} from 'react-native';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Modal from 'react-native-modal';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import RenderVideo from '../../RenderVideo';
// import Video from 'react-native-video';
import { DefaultTheme, DarkTheme } from 'react-native-paper';
import {
  NavigationContainer,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import Geolocation from 'react-native-geolocation-service';
// import Sound from 'react-native-sound';
import eventEmitter from '../../EventEmitter';

import FastImage from '@d11/react-native-fast-image';
import privateAPI from '../../../api/privateAPI.js';
const { width, height } = Dimensions.get('window');
import ImageViewer from 'react-native-image-zoom-viewer';
// import ImageResizer from 'react-native-image-resizer';
import Icon from '@react-native-vector-icons/material-design-icons';
import axios from 'axios';
import Biography from './BioGraphy.js';
import BodyMeasurement from './BodyMeasurements.js';
import Professionalinfo from './Professional_Info.js';
import Education from './Education.js';
import CurrentIndustry from './Current_Industry.js';
import Profession from './Profession.js';
import { Images } from '../../../../src/constants/assetsImports.js';
import { useTranslation } from 'react-i18next';
// const screenWidth = Dimensions.get('window').width;
const { width: screenWidth } = Dimensions.get('window');

// Instagram-like aspect ratio constants
const SINGLE_MEDIA_ASPECT_RATIO = 5 / 5; // 4:5 for single images/videos (Portrait)
const MULTI_MEDIA_ASPECT_RATIO = 1; // 1:1 for carousel with multiple images/videos (Square)

export default function MyActiveUserProfile({ route }) {
  const { UserId } = route.params;
  console.log('My active page nav', UserId);
  const [postData, setPostData] = useState([]); // Store full API response
  const [pageNo, setPageNo] = useState(1);
  const [pageSize] = useState(7);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, [pageNo]);

  const fetchPosts = async () => {
    if (!hasMore) return;

    console.log('Pageno', pageNo, 'pagesize', pageSize);
    setLoading(true);
    try {
      const response = await privateAPI.get(
        `/user/post/getPostsByUserId?userId=${UserId}&pageNo=${pageNo}&pageSize=${pageSize}`,
      );

      if (response.data.status === 1 && response.data.data.length > 0) {
        // Save full response
        setPostData(prevData => [...prevData, ...response.data.data]);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching posts from MyActiveProfile:', error);
    }
    setLoading(false);
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      setPageNo(prevPageNo => prevPageNo + 1);
    }
  };

  useEffect(() => {
    const handleRefresh = () => {
      console.log('Refresh event received');
      setPageNo(1);
      fetchPosts();
    };

    eventEmitter.on('refreshPostfeedContainer', handleRefresh);

    return () => {
      eventEmitter.off('refreshPostfeedContainer', handleRefresh);
    };
  }, []);

  // if (loading) {
  //   return <ActivityIndicator size="large" color="#0000ff" />;
  // }

  const [userType, setuserType] = useState('');
  const [loginUserReview, setloginUserReview] = useState('');

  useEffect(() => {
    fetchData();
  }, []);
  const fetchData = async () => {
    try {
      const value = await AsyncStorage.getItem('usertype');
      const review = await AsyncStorage.getItem('review');
      console.log('profileroot review', parseFloat(loginUserReview));
      setloginUserReview(review);

      setuserType(value);
    } catch (error) {
      const customError = 'usertype not get from AsyncStorage';

      console.log('Error', customError);
    }
  };

  const Datas = ({ item }) => {
    const [imageUrl, setImageUrl] = useState(item.postFiles[0]?.filePath || '');
    const [imageUrls, setImageUrls] = useState([]);

    const [caption, setCaption] = useState('');
    const [hitLike, setHitLike] = useState(false);
    const [likeId, setLikeId] = useState(null);

    const [likeCount, setLikeCount] = useState(item.likeCount);
    const [shareCount, setShareCount] = useState(item.shareCount);
    const [commentCount, setCommentCount] = useState(item.commentCount);
    const [profilePicUrl, setProfilePicUrl] = useState(null);
    const [usertype, setUsertype] = useState(item.userType);

    const [like, setLike] = useState(item.likes || 0);
    const [privateOrPublic, setPrivateOrPublic] = useState(item.privateOrPublic);
    const [likeStatus, setLikeStatus] = useState(item.likeStatus);
    const [pinStatus, setPinStatus] = useState(item.pinStatus);
    const [profileURL, setProfileURL] = useState();
    const [promoteFlag, setPromoteFlag] = useState(item.promoteFlag);
    const [view, Setview] = useState(item.viewsCount);
    // Initialize likes with the value from the item
    // const [hitlike, setHitlike] = useState(false);

    useEffect(() => {
      if (item.postFiles && item.postFiles.length > 0) {
        const firstPostFile = item.postFiles[0]; // Access the first element of the postFiles array
        setImageUrl(firstPostFile?.filePath);
        setElapsedTime(firstPostFile.elapsedTime);
      }
      setPostId(item.id);
      setUserId(item.userId);
      // setCountLike(item.LikeCount);
    }, []);

    useEffect(() => {
      if (item.postFiles && item.postFiles.length > 0) {
        const postFilePaths = item.postFiles.map(file => file.filePath);
        setImageUrls(postFilePaths);
      }

      // setCountLike(item.likeCount);
    }, [item]);

    const [loginUserId, setLoginUserId] = useState();
    useEffect(() => {
      const userId = async () => {
        const id = await AsyncStorage.getItem('id');
        setLoginUserId(id);
      };
      userId();
    }, []);

    useEffect(() => {
      const fetchProfilePicture = async () => {
        const id = await AsyncStorage.getItem('id');
        const requestData = { userId: id };

        try {
          const response = await privateAPI.post('user/getProfilePic', requestData);
          const data = response.data;
          if (data.status === 1) {
            const profilePicUrl = data.data.filePath;
            setProfileURL(profilePicUrl);
          } else {
            setProfileURL(null);
            //              console.log('Profile pic not found:', data.message);
          }
        } catch (error) {
          setProfilePicUrl(null);
          console.log('Error fetchProfilePicture in postfeedcontainer: ', error);
        }
      };

      fetchProfilePicture();
    }, []);

    const options = {
      notation: 'compact',
      compactDisplay: 'short',
    };

    // const likeSound = new Sound('likesound', undefined, error => {
    //     if (error) {
    //         console.log('Failed to load the like sound', error);
    //         return;
    //     }
    // });

    // const unlikeSound = new Sound('likesound', undefined, error => {
    //     if (error) {
    //         console.log('Failed to load the unlike sound', error);
    //     }
    // });

    const handleLikePress = async (id, likeIds) => {
      console.log('Log id', id, likeIds);
      try {
        const userId = await AsyncStorage.getItem('userId');
        // Call the API to add or remove like
        console.log('Postlike', userId, postId, likeIds);
        const likeResponse = await privateAPI.post('user/post/addLike', {
          category: 'Post',
          userId: userId,
          postId: postId,
          likeId: likeIds,
        });
        // Update like state based on the response
        if (!hitLike) {
          // If post wasn't liked, now liking it
          console.log('Like posted successfully for post with id:', postId);
          const data = likeResponse.data.data;
          const likeid = data.likeId;
          console.log('response', data);
          setLikeId(likeid);
          setLike(like + 1); // Update the like count
          setHitLike(true); // Set like status to true

          // Play like sound
          likeSound.play(success => {
            if (!success) {
              console.log('Failed to play like sound');
            }
          });
        } else {
          // If post was liked, now unliking it
          console.log('Post unliked successfully:', postId);
          console.log('response', likeResponse.data);

          setLike(like - 1); // Decrement the like count
          setHitLike(false); // Set like status to false

          // Play unlike sound
          unlikeSound.play(success => {
            if (!success) {
              console.log('Failed to play unlike sound');
            }
          });
        }

        const count = likeResponse.data.data;
        console.log('count', count.totalLikesCount);
        setLikeCount(count.totalLikesCount); // Update like count from the response
        setLikeStatus(count.status);
      } catch (error) {
        console.log('Error:', error.message);
        console.log('postid', postId);
        const userId = await AsyncStorage.getItem('userId');
        console.log('suriD', userId);
      }
    };

    const deletePost = async () => {
      const url = '/user/post/deletePostById';
      const body = {
        mediaFilesIds: [postId],
        userId: userId,
      };

      try {
        const response = await privateAPI.post(url, body);
        Alert.alert('Success', 'Post deleted successfully,');
        fetchUserPost();
        console.log('Post deleted successfully:', response.data);
      } catch (error) {
        Alert.alert('Error', 'Failed to delete post');
        console.error('Error deleting post:', error.response ? error.response.data : error.message);
      }
    };

    const navigation = useNavigation();
    const promoteEdit = () => {
      navigation.navigate('Selectyourgoal', {
        imageUrls,
        description: item.description, // Pass the description here
        id: item.id, // Pass the postId
      });
      console.log('Image URLs', imageUrls);
      console.log('ID passed', item.id);
      console.log('Description:', item.description);
    };

    const [paused, setPaused] = useState(true);
    const [currentTime, setCurrentTime] = useState(0); // Current time of the video
    const isFileArrayEmpty = !item?.postFiles || item.postFiles.length === 0;
    const [postId, setPostId] = useState(null); // Add postId state
    const [userId, setUserId] = useState(null);
    const [elapsedTime, setElapsedTime] = useState('');
    const LongTextComponent = ({ text }) => {
      const [showFullText, setShowFullText] = useState(false);

      const toggleTextVisibility = () => {
        setShowFullText(!showFullText);
      };

      const handleSeeLess = () => {
        setShowFullText(false);
      };

      return (
        <View
          style={{
            width: responsiveWidth(94),
            padding: responsiveWidth(1),
          }}
        >
          <Text
            style={{
              fontSize: responsiveFontSize(1.8),
              fontWeight: '400',
              lineHeight: responsiveHeight(2.5),
              color: 'black',
              textAlign: 'justify',
              flexDirection: 'row',
              fontFamily: 'Quicksand-SemiBold',
            }}
            numberOfLines={showFullText ? undefined : 3}
          >
            {text}
          </Text>
          {text.length > 40 && (
            <View>
              {showFullText ? (
                <TouchableOpacity onPress={handleSeeLess}>
                  <Text style={{ color: 'blue' }}>See Less</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity onPress={toggleTextVisibility}>
                  <Text style={{ color: 'blue' }}>See More</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      );
    };

    const onSharePress = async (uuidPostId, numericPostId, userId, imageUrl) => {
      const deepLink = `https://filmhookapps.com/media/${uuidPostId}`;

      const options = {
        title: 'Check out this post!',
        message: `Check out this post on Filmhook:\n${deepLink}`,
        // Optionally add: url: imageUrl (for supported platforms)
      };

      try {
        const result = await Share.share(options);

        if (result.action === Share.sharedAction) {
          const payload = {
            userId: userId,
            postId: numericPostId, // ✅ Numeric ID for backend
          };

          const response = await ShareServices.addShare(payload);

          setShareCount(response.data.totalSharesCount); // Update UI
        }
      } catch (error) {
        console.log('Error sharing post:', error.message);
      }
    };
    const [visible, setVisible] = useState(false);

    const handle_seemoreicon = () => {
      setVisible(!visible);
    };

    const [comvisible, setcomvisible] = useState(false);

    const commentvisible = () => {
      setcomvisible(!comvisible);
    };

    const pinPost = async postId => {
      try {
        const body = {
          flag: 1,
          pinMediaId: postId,
        };

        // Make API call to pin the post using postId
        const response = await privateAPI.post('/pin/addPin', body);
        // Handle response as needed
        console.log('Post pinned successfully:', response.data);
        Alert.alert('success', 'Post pinned successfully');
      } catch (error) {
        console.log('Error pinning post:', error);
      }
    };

    const reportPost = async postId => {
      try {
        const body = {
          postId: postId,
          reason: 'report',
        };
        const response = await privateAPI.post('/report/addPostReport', body);
        console.log('reported Post successfully:', response.data);
        Alert.alert('success', 'reported Post successfully');
      } catch (error) {
        console.log('Error repoting post:', error);
      }
    };

    const { width, height } = useWindowDimensions();
    const [isCommentVisible, setCommentVisible] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [comments, setComments] = useState([]);
    const [activeCommentId, setActiveCommentId] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editedComment, setEditedComment] = useState('');
    const [commentHitLike, setCommentHitLike] = useState(false);
    const [commentLikeId, setCommentLikeId] = useState(null);
    const [commentLikeCount, setCommentLikeCount] = useState(0);
    const [commentLike, setCommentLike] = useState(item.likes || 0);
    const [commentLikeStatus, setCommentLikeStatus] = useState(comments.commentLikeStatus);
    const [replyText, setReplyText] = useState('');
    const [replyToCommentId, setReplyToCommentId] = useState(null);
    const [likedComments, setLikedComments] = useState({});
    const [childCommentsVisibility, setChildCommentsVisibility] = useState({});

    // Handle comment press function
    const onCommentPress = async () => {
      console.log(postId);
      setCommentVisible(!isCommentVisible);
      if (postId) {
        await fetchComment(postId); // Pass postId to fetchComment function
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
        const userId = await AsyncStorage.getItem('userId');

        if (!trimmedComment) {
          alert('Comment section should not be empty');
          return;
        }

        if (!postId) {
          console.log('PostId is null');
          return;
        }

        const commentResponse = await privateAPI.post(`user/post/addComment`, {
          category: 'Post',
          postId: postId,
          content: trimmedComment,
          userId: userId,
        });

        console.log('Comment posted successfully:', commentResponse.data);
        console.log(postId);
        console.log(trimmedComment);

        await fetchComment(postId); // Fetch comments after adding a new one
        setCommentText('');
        const count = commentResponse.data.data;
        console.log('post comment response', count);
        setCommentCount(count.totalCommentCount);

        console.log('comment count', count.totalCommentCount); // Check comment count
      } catch (error) {
        console.log('Error posting comment:', error);
      }
    };

    const handleEditComment = (commentId, content) => {
      setIsEditing(true);
      setActiveCommentId(commentId);
      setEditedComment(content);
    };

    const handleCommentUpdate = async commentId => {
      try {
        const userId = await AsyncStorage.getItem('userId');

        const response = await privateAPI.post(`user/post/updateComment`, {
          category: 'Post',
          commentId: commentId,
          postId: postId,
          userId: userId,
          content: editedComment,
        });
        fetchComment();
        console.log('Comment edit API response: ', response.data);
        setIsEditing(false);
        setActiveCommentId(null);
        setEditedComment('');
      } catch (error) {
        console.log('Error while updating the comment: ', error);
      }
    };

    const fetchComment = async () => {
      try {
        const response = await privateAPI.post('user/post/getComment', {
          postId,
        });

        // Ensure response.data.data is an array
        const commentsData = Array.isArray(response.data.data)
          ? response.data.data.map(comment => ({
              ...comment,
              childComments: comment.childComments || [], // Ensure childComments is an array
            }))
          : [];
        setComments(commentsData);
        const userIds = [...new Set(commentsData.map(comment => comment.userId))];
        console.log('User IDs:', userIds);
      } catch (error) {
        console.log('Error fetching comments:', error);
      }
    };

    const handleReplyPress = async commentId => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        const requestData = {
          category: 'Comment',
          postId: postId,
          userId: userId,
          parentCommentId: commentId,
          content: replyText,
        };

        const response = await privateAPI.post('user/post/addComment', requestData);
        const data = response.data;

        if (data.status === 1) {
          console.log('Reply sent successfully:', data);
          setReplyText('');
          setActiveCommentId(null); // Close the reply input box by resetting activeCommentId
          fetchComment();
        } else {
          console.log('Failed to send reply:', data.message);
        }
      } catch (error) {
        console.log('Error sending reply:', error);
      }
    };

    useEffect(() => {
      const fetchLikedComments = async () => {
        const storedLikedComments = await AsyncStorage.getItem('likedComments');
        if (storedLikedComments) {
          setLikedComments(JSON.parse(storedLikedComments));
        }
      };

      fetchLikedComments();
    }, []);

    const handleLikeComment = async (commentId, commentLikeId) => {
      try {
        console.log(`Attempting to like/unlike comment with ID: ${commentId}`);
        const userId = await AsyncStorage.getItem('userId');
        if (!userId) {
          console.log('User ID not found');
          return;
        }

        console.log(`User ID found: ${userId}`);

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

        const {
          comment: targetComment,
          parentIndex,
          index: targetIndex,
          isChildComment,
        } = findComment(comments, commentId);
        if (!targetComment) {
          console.log(`Comment with ID ${commentId} not found`);
          return;
        }

        console.log(`Found comment: ${JSON.stringify(targetComment)}`);

        const isLiked = !!targetComment.commentLikeId;
        const postId = targetComment.postId;

        console.log(`Sending request to like/unlike comment with ID: ${commentId}`);

        const requestBody = {
          category: 'Comment',
          userId: userId,
          commentId: commentId,
          postId: postId,
          likeId: isLiked ? targetComment.commentLikeId : null,
        };

        const commentLikeResponse = await privateAPI.post('user/post/addLike', requestBody);

        console.log(`API response: ${JSON.stringify(commentLikeResponse.data)}`);

        let updatedComments = [...comments];
        const newLikeId = isLiked ? null : commentLikeResponse.data.data.likeId;
        const increment = isLiked ? -1 : 1;

        if (isChildComment && parentIndex !== -1) {
          updatedComments[parentIndex] = {
            ...updatedComments[parentIndex],
            childComments: updatedComments[parentIndex].childComments.map(child =>
              child.commentId === commentId
                ? {
                    ...child,
                    commentLikeId: newLikeId,
                    totalLikesCount: child.totalLikesCount + increment,
                    commentHitLike: !isLiked,
                  }
                : child,
            ),
          };
        } else {
          updatedComments[targetIndex] = {
            ...updatedComments[targetIndex],
            commentLikeId: newLikeId,
            totalLikesCount: updatedComments[targetIndex].totalLikesCount + increment,
            commentHitLike: !isLiked,
          };
        }

        setComments(updatedComments);

        const updatedLikedComments = { ...likedComments };
        if (isLiked) {
          delete updatedLikedComments[commentId];
        } else {
          updatedLikedComments[commentId] = newLikeId;
        }
        setLikedComments(updatedLikedComments);

        // Store the updated likedComments in AsyncStorage
        await AsyncStorage.setItem('likedComments', JSON.stringify(updatedLikedComments));
      } catch (error) {
        console.log('Error liking/unliking comment:', error);
      }
    };

    const handleDeleteComment = async commentId => {
      try {
        console.log('Deleting comment with ID:', commentId);

        const response = await privateApi.post(`user/post/deleteComment`, {
          postId: postId,
          commentId: commentId,
        });

        if (response.data.status === 1) {
          const updatedComments = comments.filter(comment => comment.commentId !== commentId);
          setComments(updatedComments);
          const count = response.data.data;
          console.log('Updated comments after deletion:', count.totalCommentCount);

          setCommentCount(count.totalCommentCount);
          fetchComment();
        } else {
          console.log('Error deleting comment:', response.data.message);
        }
      } catch (error) {
        console.log('Error deleting comment:', error);
      }
    };

    const submitReply = commentId => {
      console.log('Replying to comment:', replyToCommentId, 'with text:', replyText);
      handleReplyPress(commentId);
      setReplyText('');
      setReplyToCommentId(null);
    };

    const toggleChildComments = commentId => {
      setChildCommentsVisibility(prev => ({
        ...prev,
        [commentId]: !prev[commentId],
      }));
    };

    const [userType, setuserType] = useState('');
    const [loginUserReview, setloginUserReview] = useState('');

    useEffect(() => {
      fetchData();
    }, []);
    const fetchData = async () => {
      try {
        const value = await AsyncStorage.getItem('usertype');
        const review = await AsyncStorage.getItem('review');
        console.log('profileroot review', parseFloat(loginUserReview));
        setloginUserReview(review);

        setuserType(value);
      } catch (error) {
        const customError = 'usertype not get from AsyncStorage';

        console.log('Error', customError);
      }
    };

    const getVisibleChildComments = comment => {
      if (childCommentsVisibility[comment.commentId]) {
        return comment.childComments;
      }
      return comment.childComments.slice(0, 2);
    };

    const toggleEllipsisMenu = commentId => {
      setActiveCommentId(commentId === activeCommentId ? null : commentId);
      setIsEditing(false);
    };

    const renderComments = comments => {
      if (!comments || !Array.isArray(comments)) {
        return null;
      }

      return comments.map((comment, index) => (
        <View key={index} style={styles.commentItem}>
          <View style={{ flexDirection: 'row', columnGap: responsiveWidth(13) }}>
            <View style={{ flexDirection: 'row', width: responsiveWidth(50) }}>
              <TouchableOpacity
                style={{
                  width: responsiveWidth(8),
                  height: responsiveWidth(8),
                  borderColor: '#000000',
                  borderRadius: responsiveWidth(8),
                }}
              >
                {comment?.userProfilePic ? (
                  <Image
                    source={{ uri: comment?.userProfilePic }}
                    style={{
                      width: responsiveWidth(8),
                      height: responsiveWidth(8),
                      borderRadius: responsiveWidth(8),
                    }}
                  />
                ) : null}
              </TouchableOpacity>
              <TouchableOpacity style={{ left: 3, flexDirection: 'row' }}>
                <Text style={{ fontSize: 10, color: '#000000', fontWeight: '700' }}>
                  {comment.userName}
                </Text>
                <Text
                  style={{
                    fontSize: 10,
                    color: '#000000',
                    height: 15,
                    fontWeight: '400',
                  }}
                >
                  {comment.time}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={{ left: responsiveWidth(15) }}>
              {(comment.userId == loginUserId || comment.postUserId == loginUserId) && (
                <TouchableOpacity
                  onPress={() => toggleEllipsisMenu(comment.commentId)}
                  style={{
                    width: responsiveWidth(5),
                    height: responsiveWidth(5),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Image
                    source={require('../../../../components/Assets/Home_Icon_And_Fonts/see_more.png')}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              )}

              {activeCommentId === comment.commentId && (
                <View
                  style={{
                    position: 'absolute',
                    right: responsiveWidth(5),
                    width: responsiveWidth(18),
                    height: responsiveHeight(8),
                    borderRadius: responsiveWidth(3),
                    justifyContent: 'center',
                    alignItems: 'center',
                    rowGap: responsiveHeight(1.1),
                    zIndex: 3,
                    backgroundColor: '#ffffff',
                  }}
                >
                  {comment.userId == loginUserId && (
                    <TouchableOpacity
                      onPress={() => handleEditComment(comment.commentId, comment.content)}
                      style={{
                        height: responsiveHeight(4),
                        width: responsiveWidth(15),
                        backgroundColor: '#000000',
                        borderRadius: responsiveWidth(2),
                        alignItems: 'center',
                        borderColor: 'white',
                        borderWidth: responsiveWidth(0.3),
                        flexDirection: 'row',
                        paddingHorizontal: responsiveWidth(2),
                        columnGap: responsiveWidth(3),
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>Edit</Text>
                    </TouchableOpacity>
                  )}

                  {(comment.userId == loginUserId || comment.postUserId == loginUserId) && (
                    <TouchableOpacity
                      onPress={() => handleDeleteComment(comment.commentId)}
                      style={{
                        height: responsiveHeight(4),
                        width: responsiveWidth(14),
                        backgroundColor: '#000000',
                        borderRadius: responsiveWidth(2),
                        justifyContent: 'center',
                        borderColor: 'white',
                        alignItems: 'center',
                        borderWidth: responsiveWidth(0.3),
                      }}
                    >
                      <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>Delete</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          </View>
          <View>
            {isEditing && activeCommentId === comment.commentId ? (
              <View>
                <TextInput
                  style={{
                    fontSize: responsiveFontSize(1.8),
                    fontWeight: '700',
                    color: 'black',
                  }}
                  onChangeText={setEditedComment}
                  value={editedComment}
                />
                {activeCommentId === comment.commentId && (
                  <TouchableOpacity onPress={() => handleCommentUpdate(comment.commentId)}>
                    <Text style={{ color: '#00A2E8' }}>Save</Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <Text
                style={{
                  fontSize: responsiveFontSize(1.8),
                  fontWeight: '700',
                  color: 'black',
                  left: responsiveWidth(4),
                }}
              >
                {comment.content}
              </Text>
            )}
          </View>
          <View style={styles.commentActions}>
            <TouchableOpacity
              key={comment.commentId}
              onPress={() => handleLikeComment(comment.commentId, comment.commentLikeId)}
            >
              <Text style={styles.commentActionText}>
                {likedComments[comment.commentId] ? 'liked' : 'Like'} ({comment.totalLikesCount})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                setReplyToCommentId(
                  replyToCommentId === comment.commentId ? null : comment.commentId,
                )
              }
              style={[
                styles.commentActionButton,
                { marginLeft: responsiveWidth(4), bottom: responsiveHeight(0.5) },
              ]}
            >
              <Text style={styles.commentActionText}>Reply</Text>
            </TouchableOpacity>
          </View>
          {replyToCommentId === comment.commentId && (
            <View style={styles.replyContainer}>
              <TextInput
                style={styles.replyInput}
                value={replyText}
                onChangeText={setReplyText}
                placeholder="Write a reply..."
              />
              <TouchableOpacity
                onPress={() => submitReply(comment.commentId)}
                style={styles.replyButton}
              >
                <Text style={styles.replyButtonText}>Send</Text>
              </TouchableOpacity>
            </View>
          )}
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

    const TruncateText = ({ text, maxLength }) => {
      const [isTruncated, setIsTruncated] = useState(true);

      const handlePress = () => {
        setIsTruncated(!isTruncated);
      };

      const displayText = text ? (isTruncated ? `${text.substring(0, maxLength)}..` : text) : '';

      return (
        <TouchableOpacity onPress={handlePress}>
          <Text
            style={{
              fontWeight: '500',
              color: 'black',
              fontSize: responsiveFontSize(1.2),
              width: responsiveWidth(55),
            }}
          >
            {displayText}
          </Text>
        </TouchableOpacity>
      );
    };

    const [modalVisible, setModalVisible] = useState(false);
    const [selectedImage, setSelectedImage] = useState('');
    const [selectedFileType, setSelectedFileType] = useState('');
    const [imageDimensions, setImageDimensions] = useState({});

    useEffect(() => {
      const handleBackPress = () => {
        if (modalVisible) {
          closeModal();
          return true;
        }
        return false;
      };

      if (modalVisible) {
        BackHandler.addEventListener('hardwareBackPress', handleBackPress);
      } else {
        BackHandler.removeEventListener('hardwareBackPress', handleBackPress);
      }

      return () => {
        BackHandler.removeEventListener('hardwareBackPress', handleBackPress);
      };
    }, [modalVisible]);

    const openModal = filePath => {
      const fileType = filePath.endsWith('.mp4') || filePath.endsWith('.mov') ? 'video' : 'image';
      setSelectedFileType(fileType);
      setSelectedImage(filePath);
      setModalVisible(true);
    };

    const closeModal = () => {
      setModalVisible(false);
      setSelectedImage('');
      setSelectedFileType('');
    };

    const commentInputRef = useRef(null);
    const flatListRef = useRef(null);
    const viewabilityConfig = useRef({
      itemVisiblePercentThreshold: 80,
    });
    const [carouselHeight, setCarouselHeight] = useState(
      responsiveWidth(100) * SINGLE_MEDIA_ASPECT_RATIO,
    );
    const [currentIndex, setCurrentIndex] = useState(0);
    const [playingIndex, setPlayingIndex] = useState(null);
    const [lastPlayingIndex, setLastPlayingIndex] = useState(null);

    useEffect(() => {
      if (!item?.postFiles) return;

      // Handle single file case
      if (item.postFiles.length === 1) {
        const singleFile = item.postFiles[0];

        // For videos, use fixed aspect ratio
        if (singleFile.filePath.endsWith('webm') || singleFile.filePath.endsWith('.mov')) {
          setCarouselHeight(screenWidth * SINGLE_MEDIA_ASPECT_RATIO);
          return;
        }

        // For images, calculate dynamic height
        Image.getSize(
          singleFile.filePath,
          (width, height) => {
            const aspectRatio = width / height;
            const calculatedHeight = responsiveWidth(100) / aspectRatio;
            const maxHeight = Math.min(calculatedHeight, screenWidth * SINGLE_MEDIA_ASPECT_RATIO);
            setCarouselHeight(maxHeight);
          },
          () => setCarouselHeight(screenWidth * SINGLE_MEDIA_ASPECT_RATIO), // Fallback
        );
        return;
      }

      // Handle multiple files case
      let hasImages = false;

      // Check if we have any images (non-videos)
      for (const file of item.postFiles) {
        if (!file.filePath.endsWith('webm') && !file.filePath.endsWith('.mov')) {
          hasImages = true;
          break;
        }
      }

      // If no images, use fixed aspect ratio
      if (!hasImages) {
        setCarouselHeight(screenWidth * MULTI_MEDIA_ASPECT_RATIO);
        return;
      }

      // For images in multiple files, calculate height for each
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
            () => {}, // Ignore errors (maintain previous behavior)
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

        // Always call viewPost once when the post is in view
        if (postId) {
          viewPost(postId);
        }

        // Start interval only if index changed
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
          setPlayingIndex(lastPlayingIndex); // Restore last playing video quickly
        }

        return () => {
          setPlayingIndex(null); // Stop the video when leaving the screen
        };
      }, [lastPlayingIndex]),
    );

    const renderItem = ({ item: file, index }) => (
      <View style={[styles.slide, { height: carouselHeight }]} key={file.id}>
        {file.filePath.endsWith('webm') || file.filePath.endsWith('.mov') ? (
          <View style={{ position: 'relative', width: '100%', height: '100%' }}>
            <RenderVideo
              itemFile={file}
              style={{ width: '100%', height: '100%' }}
              resizeMode="cover"
              repeat={true}
              play={index === playingIndex} // Play video only if it's the
              videoIndex={index}
              // Stop the video when it loses focus
              onEnd={() => {
                if (index === playingIndex) {
                  setPlayingIndex(null);
                }
              }}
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
          </Pressable>
        )}
      </View>
    );
    const handleMomentumScrollEnd = event => {
      const contentOffsetX = event.nativeEvent.contentOffset.x;
      const newIndex = Math.round(contentOffsetX / responsiveWidth(100)); // Calculate the index based on screen width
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

        const response = await privateAPI.post(
          `/user/post/posts/${postId}/view`,
          {}, // No body content
          {
            params: { userId: uid }, // 👈 Query parameters here
          },
        );
      } catch (error) {
        console.error('❌ Error viewing post:', error?.response?.data || error);
      }
    };

    // Function to extract usernames from taggedUserss and format them with hash symbol
    const getTaggedUsernames = taggedUserss => {
      if (!taggedUserss) {
        return []; // Return an empty array if taggedUserss is null or undefined
      }

      return taggedUserss
        .map(user => {
          if (user.username) {
            const name = `#${user.username.split('#')[0]}`;
            return name;
          }
          return '';
        })
        .filter(name => name); // Filter out empty strings
    };

    const taggedUsernames = getTaggedUsernames(item.taggedUserss);

    const handlePress = () => {
      // Assuming item.postLinkUrl contains the URL you want to open
      const url = item.postLinkUrl;

      // Open the URL using Linking.openURL
      Linking.openURL(url)
        .then(() => console.log(`Opened URL: ${url}`))
        .catch(err => console.log('Failed to open URL', err));
    };
    const { t } = useTranslation();
    return (
      <View>
        <View style={{}}>
          <View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                top: responsiveHeight(1),
              }}
            >
              {/* <LongTextComponent  text={caption}/> */}

              <View
                style={{
                  width: responsiveWidth(18),
                  justifyContent: 'center',
                  alignContent: 'center',
                  left: responsiveWidth(2),
                  bottom: responsiveHeight(1),
                }}
              >
                <TouchableOpacity
                  style={{
                    marginLeft: responsiveWidth(0),
                    width: responsiveWidth(13),
                    height: responsiveHeight(7),
                    borderWidth: responsiveWidth(0.5),
                    borderRadius: responsiveWidth(3),
                    backgroundColor: 'grey',
                    top: responsiveHeight(1),
                  }}
                  onPress={() => navigation.navigate('UserProfile', { userId: item.userId })}
                >
                  {item?.userProfilePic ? (
                    <Image
                      source={{ uri: item?.userProfilePic }}
                      style={{ width: '100%', height: '100%', borderRadius: 10 }}
                      resizeMode="stretch"
                    />
                  ) : null}
                </TouchableOpacity>
                {usertype === 'Industry User' && (
                  <View
                    style={{
                      width: responsiveWidth(9),
                      height: responsiveHeight(2.4),
                      borderRadius: responsiveWidth(2),
                      borderWidth: 1,
                      backgroundColor: '#000000',
                      left: responsiveWidth(2),
                      position: 'absolute',
                      top: responsiveHeight(6),
                    }}
                  >
                    <Text
                      style={{
                        color: '#ffffff',
                        fontSize: responsiveFontSize(1.4),
                        fontWeight: '800',
                        left: responsiveWidth(0.2),
                      }}
                    >
                      {parseFloat(item.adminReview).toFixed(1)}
                    </Text>
                    <View
                      style={{
                        width: responsiveWidth(3),
                        height: responsiveHeight(1.8),
                        left: responsiveWidth(4.8),
                        bottom: responsiveHeight(1.9),
                      }}
                    >
                      <Image
                        source={require('../../../Assets/Home_Icon_And_Fonts/star.png')}
                        style={{ width: '100%', height: '100%' }}
                        resizeMode="stretch"
                      />
                    </View>
                  </View>
                )}
              </View>

              <View style={{ width: responsiveWidth(43) }}>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('UserProfile', {
                      userId: item.userId,
                      userName: item.userName,
                    })
                  }
                >
                  <Text
                    style={{
                      fontSize: responsiveFontSize(2),
                      fontWeight: '600',
                      color: '#000000',
                      letterSpacing: 0.5,
                      textAlign: 'left', // Align to the left regardless of language
                      writingDirection: 'ltr', // Force left-to-right direction
                    }}
                  >
                    {item.userName}
                  </Text>
                </TouchableOpacity>

                <TruncateText text={item.professionNames.join(',')} maxLength={15} />

                <View
                  style={{
                    height: responsiveHeight(2),
                    top: responsiveHeight(0.6),
                    flexDirection: 'row',
                    right: responsiveWidth(1),
                  }}
                >
                  <View
                    style={{
                      height: responsiveHeight(2),
                      width: responsiveWidth(4),
                    }}
                  >
                    <Image
                      source={require('../../../Assets/Home_Icon_And_Fonts/location.png')}
                      style={{
                        width: '100%',
                        height: '100%',
                        bottom: responsiveHeight(0.5),
                      }}
                      resizeMode="stretch"
                    />
                  </View>
                  <View
                    style={{
                      width: '100%',
                      flexDirection: 'row',
                      left: responsiveWidth(0.5),
                      height: responsiveHeight(5),
                      top: responsiveHeight(-0.6),
                    }}
                  >
                    <TruncateText text={item.address} maxLength={20} />
                  </View>
                </View>
              </View>
              <View
                style={{
                  width: responsiveWidth(8),
                  height: responsiveWidth(9),
                  borderRadius: responsiveWidth(5),
                  overflow: 'hidden', // This ensures the image respects the border radius
                  justifyContent: 'center', // This centers the image
                  alignItems: 'center', // This centers the image
                  // right: responsiveWidth(4.5),
                  bottom: responsiveHeight(1.8),
                  // borderWidth:2
                }}
              >
                {pinStatus === true && (
                  <Image
                    source={require('../../../Assets/Home_Icon_And_Fonts/pin.png')}
                    style={{ width: '90%', height: '90%' }}
                    resizeMode="stretch"
                  />
                )}
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  width: responsiveWidth(32),
                  justifyContent: 'space-evenly',
                  alignItems: 'center',
                  bottom: responsiveHeight(2),
                  // right: responsiveWidth(4),
                }}
              >
                <Text
                  style={{
                    fontWeight: '600',
                    color: '#000000',
                    fontSize: responsiveHeight(2),
                    // right: responsiveWidth(2),
                  }}
                >
                  {item.elapsedTime}
                </Text>
                <View
                  style={{
                    width: responsiveWidth(6),
                    height: responsiveHeight(3),
                    borderRadius: responsiveWidth(5),
                    // top: responsiveHeight(0.3)
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  {privateOrPublic === true ? (
                    <Image
                      source={require('../../../Assets/Home_Icon_And_Fonts/lock.png')}
                      style={{ width: '90%', height: '90%' }}
                      resizeMode="stretch"
                    />
                  ) : (
                    <Image
                      source={require('../../../Assets/Home_Icon_And_Fonts/worldlight.png')}
                      style={{ width: '92%', height: '92%' }}
                      resizeMode="cover"
                    />
                    // <Icon name="public" size={20} color="#1C00D6" />
                  )}
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text
                    style={{
                      fontWeight: '600',
                      color: '#000000',
                      fontSize: responsiveFontSize(2),
                      marginRight: responsiveWidth(2), // Add margin to create space between text and image
                      flexShrink: 1, // This allows the text to adjust based on content length
                    }}
                  >
                    {item.followersCount}
                  </Text>
                  <Image
                    source={require('../../../Assets/Home_Icon_And_Fonts/followerslight.png')}
                    style={{
                      width: responsiveWidth(4),
                      height: responsiveHeight(3),
                    }}
                  />
                </View>

                <View>
                  <View>
                    <TouchableOpacity
                      onPress={handle_seemoreicon}
                      style={{
                        width: responsiveWidth(7),
                        height: responsiveHeight(3),
                        justifyContent: 'center',

                        // borderWidth:2
                      }}
                    >
                      {visible ? (
                        <Image
                          source={require('../../../../components/Assets/Home_Icon_And_Fonts/see_morelight.png')}
                          style={{
                            width: '100%',
                            height: '80%',
                            backgroundColor: '#d3d3d3',
                          }}
                          resizeMode="stretch"
                        />
                      ) : (
                        <Image
                          source={require('../../../../components/Assets/Home_Icon_And_Fonts/see_morelight.png')}
                          style={{ width: '100%', height: '80%' }}
                          resizeMode="stretch"
                        />
                      )}
                    </TouchableOpacity>
                    {visible ? (
                      <View
                        style={{
                          position: 'absolute',
                          right: responsiveWidth(2.2),
                          width: responsiveWidth(35),
                          height: responsiveHeight(10),
                          borderRadius: responsiveWidth(3),
                          justifyContent: 'center',
                          alignItems: 'center',
                          rowGap: responsiveHeight(1.1),
                          zIndex: 3,
                          marginTop: responsiveHeight(1),
                        }}
                      >
                        <TouchableOpacity
                          onPress={deletePost}
                          style={{
                            height: responsiveHeight(5),
                            width: responsiveWidth(25),
                            backgroundColor: '#000000',
                            borderRadius: responsiveWidth(2),
                            alignItems: 'center',
                            borderColor: 'white',
                            borderWidth: responsiveWidth(0.3),
                            flexDirection: 'row',
                            columnGap: responsiveWidth(3),
                            justifyContent: 'center',
                            paddingLeft: responsiveWidth(2),
                          }}
                        >
                          <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>Delete Post</Text>
                        </TouchableOpacity>
                        {/*
                  <TouchableOpacity onPress={() => reportPost(postId)}
                      style={{ height: responsiveHeight(5), width: responsiveWidth(25), backgroundColor: "#000000", borderRadius: responsiveWidth(2), justifyContent: 'center', borderColor: 'white', alignItems: 'center', borderWidth: responsiveWidth(0.3), bottom: responsiveHeight(1.1) }}
                  >
                      <Text
                          style={{ color: '#ffffff', fontWeight: "bold" }}
                      >Report Post</Text>
                  </TouchableOpacity> */}
                      </View>
                    ) : null}
                  </View>
                </View>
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
              {item.description ? ( // Conditional rendering for description
                <LongTextComponent text={item.description} />
              ) : null}

              {item.postLinkUrl ? ( // Conditional rendering for post link URL
                <TouchableOpacity onPress={() => handlePress(item.postLinkUrl)}>
                  <Text style={styles.linkText}>{item.postLinkUrl}</Text>
                </TouchableOpacity>
              ) : null}

              {taggedUsernames.length > 0 ? ( // Conditional rendering for tagged usernames
                <View style={styles.taggedUserContainer}>
                  {taggedUsernames.map((name, index) => (
                    <TouchableOpacity key={index} style={styles.nameContainer}>
                      <Text style={styles.usernameText}>{name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : null}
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
                    ref={flatListRef} // Set reference to the FlatList
                    data={
                      item?.postFiles
                        ? item.postFiles.map(file => ({
                            ...file,
                            postId: item.id,
                          }))
                        : []
                    } // ✅ Add postId to each file
                    renderItem={renderItem}
                    keyExtractor={file => file.id.toString()}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    onMomentumScrollEnd={handleMomentumScrollEnd}
                    scrollEventThrottle={16}
                    onViewableItemsChanged={onViewableItemsChanged.current}
                    viewabilityConfig={viewabilityConfig.current}
                    showsVerticalScrollIndicator={false}
                  />
                </View>
              ) : (
                <View style={styles.emptyContainer}></View>
              )}
            </Pressable>

            <View>
              {item.postFiles.length > 1 && (
                <>
                  {/* Dots for Pagination */}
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

            <View style={styles.postFooterButtonContainer}>
              {/* Likes Section */}
              <View style={styles.footerItem}>
                <Text style={styles.postFooterButtonTitle}>
                  {likeCount} {t('Like')}
                </Text>
                <TouchableOpacity
                  onPress={() => handleLikePress(item.id)}
                  style={styles.buttonContent}
                >
                  <Image
                    source={
                      likeStatus
                        ? require('../../../Assets/Home_Icon_And_Fonts/likedlight.png')
                        : require('../../../Assets/Home_Icon_And_Fonts/likelight.png')
                    }
                    style={styles.postFooterIcon}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              </View>

              {/* Comment Section */}
              <View style={styles.footerItem}>
                <Text style={styles.postFooterButtonTitle}>
                  {commentCount} {t('Comment')}
                </Text>
                <TouchableOpacity
                  onPress={() => onCommentPress(item.id)}
                  style={styles.buttonContent}
                >
                  <FastImage
                    source={Images.messagelight}
                    style={styles.postFooterIcon}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              </View>

              {/* Share Section */}
              <View style={styles.footerItem}>
                <Text style={styles.postFooterButtonTitle}>
                  {shareCount} {t('Share')}
                </Text>
                <TouchableOpacity
                  onPress={() => onSharePress(item.postId, item.id, item.userId, item.filePath)}
                  style={styles.buttonContent}
                >
                  <FastImage
                    source={Images.sharelight}
                    style={styles.postFooterIcon}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              </View>

              {/* Views Section */}
              <View style={styles.footerItem}>
                <Text style={styles.postFooterButtonTitle}>
                  {view} {t('View')}
                </Text>
                <TouchableOpacity style={styles.buttonContent}>
                  <FastImage
                    source={Images.eyeOpen_alt}
                    style={styles.postFooterIcon}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Comment Modal */}
          <View style={styles.container}>
            <Modal
              isVisible={isCommentVisible}
              onBackdropPress={closeCommentModal}
              onBackButtonPress={closeCommentModal}
              onSwipeComplete={closeCommentModal}
              swipeDirection={'down'} // Disable swipe-down-to-close
              animationIn="slideInUp" // Slide in from bottom
              animationOut="slideOutDown" // Slide out to bottom
              animationOutTiming={300}
              backdropOpacity={0.2}
              style={styles.modal}
            >
              <View style={styles.modalContainer}>
                <View style={styles.commentsSection}>
                  {comments && comments.length > 0 ? (
                    <ScrollView style={styles.commentsScrollView}>
                      {renderComments(comments)}
                    </ScrollView>
                  ) : (
                    <Text style={{ color: 'black' }}>No comments yet.</Text>
                  )}
                </View>

                <View style={styles.commentInputContainer}>
                  <TouchableOpacity style={styles.commentProfilePic}>
                    <Image source={{ uri: profileURL }} style={styles.commentProfilePicImage} />
                  </TouchableOpacity>

                  <TextInput
                    style={[styles.commentInput, { fontSize: 17 }]}
                    placeholder="Add a Comment..."
                    multiline
                    placeholderTextColor="gray"
                    value={commentText}
                    onChangeText={text => setCommentText(text)}
                  />

                  <TouchableOpacity style={styles.submitButton} onPress={handleCommentSubmit}>
                    <Text style={styles.submitButtonText}>Post</Text>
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
                  <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>
                {selectedFileType === 'video' ? (
                  <RenderVideo
                    itemFile={selectedImage}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="contain"
                    repeat={true}
                  />
                ) : (
                  <ImageViewer
                    imageUrls={[{ url: selectedImage }]}
                    enableSwipeDown={true}
                    onSwipeDown={closeModal}
                    backgroundColor="black"
                    style={styles.imageViewer}
                  />
                )}
              </View>
            </Modal>
          </View>
        </View>
        <View
          style={{
            borderBottomWidth: 10,
            borderBottomColor: '#D7D7D7',
            marginVertical: 5,
          }}
        />

        {/* ------------------------------------ */}
      </View>
    );
  };

  return (
    <>
      <View style={styles.bio_title}>
        <Text style={styles.bio_title_text}>MY ACTIVITIES</Text>
      </View>
      <FlatList
        data={postData}
        keyExtractor={(item, index) => `${item.id}-${index}`} // Ensuring Unique Key
        // renderItem={renderItem}
        renderItem={({ item }) => <Datas item={item} />}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={loading ? <ActivityIndicator size="large" color="#0000ff" /> : null}
      />
    </>
  );
}

const styles = StyleSheet.create({
  bio_title: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#d3d3d3', // Light gray background color
    padding: responsiveWidth(4),
    borderRadius: 8,
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(1),
  },

  bio_title_text: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.2),
    color: 'black',
    fontFamily: 'Cochin',
    width: responsiveWidth(70),
  },

  slide: {
    width: responsiveWidth(100), // Full screen width for each media item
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
    backgroundColor: '#3498db', // Blue color for active dot
  },
  inactiveDot: {
    backgroundColor: '#ccc', // Gray color for inactive dot
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  modalContainer: {
    backgroundColor: '#F3F3F3',
    padding: 20,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    height: responsiveHeight(60),
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    paddingVertical: responsiveHeight(1),
  },
  commentProfilePic: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: responsiveWidth(8),
    borderWidth: responsiveWidth(0.1),
    borderColor: 'black',
    marginRight: responsiveWidth(3),
  },
  commentProfilePicImage: {
    width: '100%',
    height: '100%',
    borderRadius: responsiveWidth(8),
    borderWidth: responsiveWidth(0.3),
    borderColor: 'black',
  },
  commentInput: {
    flex: 1,
    height: 50,
    // borderColor: 'gray',
    // borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    color: 'black',
    backgroundColor: 'lightgray',
  },
  submitButton: {
    backgroundColor: '#00A2E8',
    borderRadius: 10,
    width: responsiveWidth(20),
    padding: 7,
    alignItems: 'center',
    marginLeft: responsiveWidth(3),
    borderWidth: 2,
    borderColor: 'grey',
  },
  submitButtonText: {
    color: 'white',
  },
  commentsSection: {
    flex: 1,
    width: '100%',
  },
  commentsScrollView: {
    maxHeight: responsiveHeight(65),
    // borderWidth:3
  },
  commentItem: {
    marginBottom: responsiveHeight(1.5),
    padding: responsiveWidth(2),
    backgroundColor: '#f0f0f0',
    borderRadius: responsiveWidth(3),
    backgroundColor: 'white',
  },
  commentActions: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: responsiveHeight(1),
    marginLeft: responsiveWidth(8),
    // borderWidth:2
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white', // Change the background color as needed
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
  editCommentInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: responsiveWidth(1),
    padding: responsiveWidth(2),
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(0.5),
  },
  saveButton: {
    backgroundColor: '#00A2E8',
    padding: responsiveWidth(2),
    borderRadius: responsiveWidth(1),
    alignItems: 'center',
    marginTop: responsiveHeight(0.5),
  },
  saveButtonText: {
    color: '#fff',
  },
  childCommentItem: {
    marginTop: responsiveHeight(1),
    paddingLeft: responsiveWidth(4),
    borderLeftWidth: 1,
    borderLeftColor: '#ccc',
  },
  viewRepliesText: {
    fontSize: 12,
    color: '#007BFF',
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    paddingTop: responsiveHeight(1),
  },
  viewRepliesButton: {
    marginTop: responsiveHeight(0.5),
  },
  taggedUserContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  nameContainer: {
    // backgroundColor: 'gray',
    padding: responsiveWidth(1),
    margin: responsiveWidth(0.5),
    borderRadius: 5, // Optional: to make the container's corners rounded
  },
  usernameText: {
    color: '#00A2E8',
    fontSize: 16,
  },
  modalfullview: {
    margin: 0,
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
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 20,
  },
  closeButtonText: {
    color: '#000',
    fontWeight: 'bold',
  },
  imageViewer: {
    width: width,
    height: height,
  },
  fullImage: {
    width: '100%',
    height: '100%',
  },
  linkText: {
    color: '#00A2E8',
    left: responsiveWidth(1),
  },
  postFooterButtonContainer: {
    width: '100%',
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  footerItem: {
    width: '20%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  postFooterButtonTitle: {
    textAlign: 'center',
    fontWeight: '500',
    fontSize: 12,
    color: '#000000',
    marginBottom: 4,
  },
  buttonContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 5,
  },
  postFooterIcon: {
    width: width * 0.07,
    height: width * 0.07,
  },
  footerButtonLabel: {
    fontSize: 12,
    marginLeft: 4,
    color: '#000',
  },
});
