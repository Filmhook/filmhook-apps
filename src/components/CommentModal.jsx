import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  Dimensions,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeContext } from './../../components/theme/ThemeProvider';
import { Images } from './../../src/constants/assetsImports';
import { CommentServices } from '../hooks/services';

const { width, height } = Dimensions.get('window');

const CommentModal = ({
  isVisible,
  onClose,
  postId,
  commentCount,
  setCommentCount,
  profileURL,
}) => {
  const { t } = useTranslation();
  const { backgroundColor, color } = useContext(ThemeContext);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([]);
  const [activeCommentId, setActiveCommentId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedComment, setEditedComment] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyToCommentId, setReplyToCommentId] = useState(null);
  const [likedComments, setLikedComments] = useState({});
  const [childCommentsVisibility, setChildCommentsVisibility] = useState({});
  const [loginUserId, setLoginUserId] = useState();

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const id = await AsyncStorage.getItem('id');
        setLoginUserId(id);

        const storedLikedComments = await AsyncStorage.getItem('likedComments');
        if (storedLikedComments) {
          setLikedComments(JSON.parse(storedLikedComments));
        }
      } catch (error) {
        console.log('Error in initial data fetch:', error.message);
      }
    };

    fetchInitialData();
  }, []);

  useEffect(() => {
    console.log('CommentModal visibility:', isVisible); // Debug log
    if (isVisible) {
      fetchComment(); // Only fetch comments when modal becomes visible
    }
  }, [isVisible]);

  useEffect(() => {
    if (isVisible && postId) {
      fetchComment();
    }
  }, [isVisible, postId]);

  const fetchComment = async () => {
    try {
      const response = await CommentServices.getComments(postId);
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
  };

  const handleCommentSubmit = async () => {
    try {
      const trimmedComment = commentText.trim();
      const userId = await AsyncStorage.getItem('userId');

      if (!trimmedComment) {
        alert('Comment section should not be empty');
        return;
      }

      const response = await CommentServices.addComment(postId, userId, trimmedComment);

      await fetchComment();
      setCommentText('');
      setCommentCount(response.data.totalCommentCount);
    } catch (error) {
      console.log('Error posting comment:', error.message);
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
      await CommentServices.updateComment(commentId, postId, userId, editedComment);
      fetchComment();
      setIsEditing(false);
      setActiveCommentId(null);
      setEditedComment('');
    } catch (error) {
      console.log('Error updating comment:', error.message);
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
      console.log(`Attempting to like/unlike comment with ID: ${commentId}`);

      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        console.log('User ID not found');
        return;
      }

      console.log(`User ID found: ${userId}`);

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

      // Check if already liked
      const isLiked = likedComments[commentId] !== undefined;

      console.log(`Sending request to ${isLiked ? 'unlike' : 'like'} comment...`);

      const requestBody = {
        category: 'Comment',
        userId: userId,
        commentId: commentId,
        postId: targetComment.postId,
        likeId: isLiked ? likedComments[commentId] : null, // Pass likeId if unliking
      };

      const response = await privateAPI.post('user/post/addLike', requestBody);
      console.log(`API response: ${JSON.stringify(response.data)}`);

      let updatedComments = [...comments];
      const newLikeId = isLiked ? null : response.data.data.likeId;
      const increment = isLiked ? -1 : 1;

      // Update the state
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

      // Update likedComments state
      let updatedLikedComments = { ...likedComments };
      if (isLiked) {
        delete updatedLikedComments[commentId];
      } else {
        updatedLikedComments[commentId] = newLikeId;
      }
      setLikedComments(updatedLikedComments);

      // Store in AsyncStorage
      await AsyncStorage.setItem('likedComments', JSON.stringify(updatedLikedComments));
    } catch (error) {
      console.log('Error liking/unliking comment:', error);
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
        setActiveCommentId(null);
        fetchComment();
      } else {
        console.log('Failed to send reply:', data.message);
      }
    } catch (error) {
      console.log('Error sending reply:', error);
    }
  };

  const submitReply = commentId => {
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
                <FastImage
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
                <FastImage
                  source={Images.see_morelight}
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
                  <Text style={{ color: 'black' }}>Save</Text>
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
            onPress={() => handleLikeComment(comment.commentId)}
          >
            <Text style={styles.commentActionText}>
              {likedComments[comment.commentId] ? 'Liked' : 'Like'} ({comment.totalLikesCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              setReplyToCommentId(replyToCommentId === comment.commentId ? null : comment.commentId)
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
        {childCommentsVisibility[comment.commentId] && renderComments(comment.childComments || [])}
      </View>
    ));
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      onSwipeComplete={onClose}
      swipeDirection={'down'}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      animationOutTiming={300}
      backdropOpacity={0.2}
      style={styles.modal}
    >
      <View style={[styles.modalContainer, { backgroundColor }]}>
        <TouchableOpacity
          style={{
            width: responsiveWidth(10),
            height: responsiveWidth(10),
            borderRadius: responsiveWidth(8),
            top: responsiveHeight(48),
            borderWidth: responsiveWidth(0.1),
            borderColor: 'black',
            right: responsiveWidth(3),
          }}
        >
          <FastImage
            source={{ uri: profileURL }}
            style={{
              width: responsiveWidth(10),
              height: responsiveWidth(10),
              borderRadius: responsiveWidth(8),
              borderWidth: responsiveWidth(0.3),
              borderColor: 'black',
            }}
          />
        </TouchableOpacity>

        <TextInput
          style={[styles.commentInput, { fontSize: 17 }]}
          placeholder={t('AddComment')}
          multiline
          placeholderTextColor="gray"
          value={commentText}
          onChangeText={text => setCommentText(text)}
        />

        <TouchableOpacity style={styles.submitButton} onPress={handleCommentSubmit}>
          <Text style={styles.submitButtonText}>{t('Post')}</Text>
        </TouchableOpacity>

        <View style={styles.commentsSection}>
          {comments && comments.length > 0 ? (
            <ScrollView style={styles.commentsScrollView}>{renderComments(comments)}</ScrollView>
          ) : (
            <Text style={{ color: color }}>{t('Nocomments')}</Text>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    margin: 0,
    justifyContent: 'flex-end',
  },
  modalContainer: {
    padding: 20,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    height: 500,
    borderWidth: 1,
  },
  commentInput: {
    height: 50,
    width: responsiveWidth(63.5),
    position: 'absolute',
    top: responsiveHeight(50),
    marginLeft: responsiveWidth(13),
    borderRadius: 10,
    marginBottom: 10,
    padding: 10,
    color: 'black',
    backgroundColor: 'lightgray',
  },
  submitButton: {
    backgroundColor: '#00A2E8',
    position: 'absolute',
    left: responsiveWidth(78),
    top: responsiveHeight(51),
    borderRadius: 10,
    width: responsiveWidth(20),
    padding: 7,
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'grey',
  },
  submitButtonText: {
    color: 'white',
  },
  commentsSection: {
    width: responsiveWidth(90),
    bottom: responsiveHeight(3),
  },
  commentsScrollView: {
    maxHeight: 380,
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
  viewRepliesButton: {
    marginTop: responsiveHeight(0.5),
  },
  viewRepliesText: {
    fontSize: 12,
    color: '#007BFF',
  },
});

export default CommentModal;
