import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
// import Sound from 'react-native-sound';
import { Share } from 'react-native';
import {
  CommentServices,
  ProfileServices,
  ReactServices,
  ShareServices,
} from './../../src/hooks/services';

const usePostInteractions = item => {
  const [likeCount, setLikeCount] = useState(item.likeCount || 0);
  const [shareCount, setShareCount] = useState(item.shareCount || 0);
  const [commentCount, setCommentCount] = useState(item.commentCount || 0);
  const [hitLike, setHitLike] = useState(item.likeStatus || false);
  const [likeId, setLikeId] = useState(item.likeId || null);
  const [likeStatus, setLikeStatus] = useState(item.likeStatus || false);
  const [isCommentVisible, setCommentVisible] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([]);
  const [profileURL, setProfileURL] = useState(null);
  const [selectedReaction, setSelectedReaction] = useState(item.likeStatus ? 'like' : null);
  const [showReactionIcons, setShowReactionIcons] = useState(false);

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

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const id = await AsyncStorage.getItem('userId');
        const profileResponse = await ProfileServices.getProfilePicture(id);
        setProfileURL(profileResponse.status === 1 ? profileResponse.data.filePath : null);
      } catch (error) {
        console.log('Error fetching profile:', error.message);
      }
    };
    fetchInitialData();
  }, []);

  const handleLikeToggle = useCallback(async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const newReaction = selectedReaction === 'like' ? null : 'like';
      const response = await ReactServices.addLike(item.id, likeId, userId, newReaction);

      setLikeCount(response.data.totalLikesCount);
      setLikeStatus(response.data.status);
      setHitLike(!hitLike);
      setLikeId(response.data.likeId);
      setSelectedReaction(newReaction);

      // if (!hitLike) {
      //   likeSound.play();
      // } else {
      //   unlikeSound.play();
      // }
    } catch (error) {
      console.log('Error handling like:', error.message);
    }
  }, [hitLike, likeId, selectedReaction, item.id]);

  const handleReaction = useCallback(
    async reaction => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        const response = await ReactServices.addLike(item.id, likeId, userId, reaction.id);

        setLikeCount(response.data.totalLikesCount);
        setLikeStatus(response.data.status);
        setHitLike(true);
        setLikeId(response.data.likeId);
        setSelectedReaction(reaction.id);
        likeSound.play();
      } catch (error) {
        console.log('Error handling reaction:', error.message);
      }
    },
    [likeId, item.id],
  );

  const onSharePress = useCallback(async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const options = { message: item.postFiles[0]?.filePath };
      const result = await Share.share(options);
      if (result.action === Share.sharedAction) {
        const response = await ShareServices.addShare(userId, item.id);
        setShareCount(response.data.totalSharesCount);
      }
    } catch (error) {
      console.log('Error sharing post:', error.message);
    }
  }, [item.id, item.postFiles]);

  const onCommentPress = useCallback(() => {
    setCommentVisible(!isCommentVisible);
    if (item.id) fetchComment();
  }, [isCommentVisible, item.id]);

  const fetchComment = useCallback(async () => {
    try {
      const response = await CommentServices.getComments(item.id);
      const commentsData = Array.isArray(response.data)
        ? response.data.map(comment => ({
            ...comment,
            childComments: comment.childComments || [],
          }))
        : [];
      setComments(commentsData);
    } catch (error) {
      console.log('Error fetching comments:', error.message);
    }
  }, [item.id]);

  const handleCommentSubmit = useCallback(async () => {
    try {
      const trimmedComment = commentText.trim();
      if (!trimmedComment) {
        alert('Comment section should not be empty');
        return;
      }
      const userId = await AsyncStorage.getItem('userId');
      const response = await CommentServices.addComment(item.id, userId, trimmedComment);
      await fetchComment();
      setCommentText('');
      setCommentCount(response.data.totalCommentCount);
    } catch (error) {
      console.log('Error posting comment:', error.message);
    }
  }, [commentText, item.id, fetchComment]);

  return {
    likeCount,
    shareCount,
    commentCount,
    hitLike,
    likeId,
    likeStatus,
    selectedReaction,
    showReactionIcons,
    setShowReactionIcons,
    comments,
    isCommentVisible,
    setCommentVisible,
    commentText,
    setCommentText,
    profileURL,
    handleLikeToggle,
    handleReaction,
    onSharePress,
    onCommentPress,
    fetchComment,
    handleCommentSubmit,
    postId: item.id,
  };
};

export default usePostInteractions;
