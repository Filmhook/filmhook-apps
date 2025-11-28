import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Image, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  responsiveWidth,
  responsiveHeight,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import privateApi from '../../../api/privateApi'; // Adjust import as per your API file structure
import { Images } from '../../../src/constants/assetsImports';

const CommentsSection = ({ postId, item }) => {
  const [isCommentVisible, setCommentVisible] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([]);
  const [activeCommentId, setActiveCommentId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedComment, setEditedComment] = useState('');
  const [commentLikeStatus, setCommentLikeStatus] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replyToCommentId, setReplyToCommentId] = useState(null);
  const [likedComments, setLikedComments] = useState({});
  const [childCommentsVisibility, setChildCommentsVisibility] = useState({});
  const [commentCount, setCommentCount] = useState(item.commentCount || 0); // Assuming `item.commentCount` contains initial comment count

  useEffect(() => {
    if (isCommentVisible) {
      fetchComments(postId);
    }
  }, [isCommentVisible]);

  const fetchComments = async postId => {
    try {
      if (!postId) {
        console.error('PostId is null');
        return;
      }
      const response = await privateApi.post('user/post/getComment', { postId });
      const commentsData = response.data.data;
      setComments(commentsData);
    } catch (error) {
      console.error('Error fetching comments:', error);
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
      if (!postId) {
        console.error('PostId is null');
        return;
      }
      const commentResponse = await privateApi.post('user/post/addComment', {
        category: 'Post',
        postId,
        content: trimmedComment,
        userId,
      });
      console.log('Comment posted successfully:', commentResponse.data);
      await fetchComments(postId);
      setCommentText('');
      setCommentCount(commentCount + 1);
    } catch (error) {
      console.error('Error posting comment:', error);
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
      const response = await privateApi.post('user/post/updateComment', {
        category: 'Post',
        commentId,
        postId,
        userId,
        content: editedComment,
      });
      await fetchComments(postId);
      setIsEditing(false);
      setActiveCommentId(null);
      setEditedComment('');
    } catch (error) {
      console.error('Error while updating the comment:', error);
    }
  };

  const handleReplyPress = async commentId => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const requestData = {
        category: 'Comment',
        postId,
        userId,
        parentCommentId: commentId,
        content: replyText,
      };
      const response = await privateApi.post('user/post/addComment', requestData);
      if (response.data.status === 1) {
        console.log('Reply sent successfully:', response.data);
        setReplyText('');
        setReplyToCommentId(null);
        fetchComments(postId);
      } else {
        console.error('Failed to send reply:', response.data.message);
      }
    } catch (error) {
      console.error('Error sending reply:', error);
    }
  };

  const handleCommentLikePress = async commentId => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const commentIndex = comments.findIndex(comment => comment.commentId === commentId);
      const targetComment = comments[commentIndex];
      const commentLikeResponse = await privateApi.post('user/post/addLike', {
        category: 'Comment',
        userId,
        commentId,
        postId,
        likeId: targetComment.commentLikeId,
      });
      const data = commentLikeResponse.data.data;
      const updatedComment = {
        ...targetComment,
        commentLikeId: data.likeId || targetComment.commentLikeId,
        commentLikeCount: targetComment.commentLikeCount + (targetComment.commentHitLike ? -1 : 1),
        commentHitLike: !targetComment.commentHitLike,
        commentLikeStatus: !targetComment.commentHitLike,
      };
      setComments([
        ...comments.slice(0, commentIndex),
        updatedComment,
        ...comments.slice(commentIndex + 1),
      ]);
    } catch (error) {
      console.error('Error liking comment:', error);
    }
  };

  const handleDeleteComment = async commentId => {
    try {
      console.log('Deleting comment with ID:', commentId);
      const response = await privateApi.post('user/post/deleteComment', {
        postId,
        commentId,
      });
      if (response.data.status === 1) {
        setComments(comments.filter(comment => comment.commentId !== commentId));
        setCommentCount(commentCount - 1);
        fetchComments(postId);
      } else {
        console.error('Error deleting comment:', response.data.message);
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  const toggleChildComments = commentId => {
    setChildCommentsVisibility(prev => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  };

  const getVisibleChildComments = comment => {
    return childCommentsVisibility[comment.commentId]
      ? comment.childComments
      : comment.childComments.slice(0, 2);
  };

  const toggleEllipsisMenu = commentId => {
    setActiveCommentId(commentId === activeCommentId ? null : commentId);
    setIsEditing(false);
  };

  return (
    <View style={styles.commentsSection}>
      {comments && comments.length ? (
        <ScrollView style={styles.commentsScrollView}>
          {comments.map((comment, index) => (
            <View key={index} style={styles.commentItem}>
              <View style={{ flexDirection: 'row', columnGap: responsiveWidth(13) }}>
                <View style={{ flexDirection: 'row', width: responsiveWidth(65) }}>
                  <TouchableOpacity
                    style={{
                      width: responsiveWidth(8),
                      height: responsiveWidth(8),
                      borderColor: '#000000',
                      borderRadius: responsiveWidth(8),
                    }}
                  >
                    <Image
                      source={{ uri: comment.userProfilePic }}
                      style={{
                        width: responsiveWidth(8),
                        height: responsiveWidth(8),
                        borderRadius: responsiveWidth(8),
                      }}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity style={{ left: 3, flexDirection: 'row' }}>
                    <Text style={{ fontSize: 10, color: '#000000', fontWeight: '700' }}>
                      {comment.userName}
                    </Text>
                    <Text style={{ fontSize: 10, color: '#000000', height: 15, fontWeight: '400' }}>
                      {comment.time}
                    </Text>
                  </TouchableOpacity>
                </View>
                <View>
                  <TouchableOpacity
                    onPress={() => toggleEllipsisMenu(comment.commentId)}
                    style={{
                      width: responsiveWidth(5),
                      height: responsiveWidth(5),
                      left: responsiveWidth(2.5),
                    }}
                  >
                    <Image
                      source={Images.see_morelight}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode="stretch"
                    />
                  </TouchableOpacity>
                  {activeCommentId === comment.commentId && (
                    <View
                      style={{
                        position: 'absolute',
                        right: responsiveWidth(1),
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
                      <TouchableOpacity
                        style={{ justifyContent: 'center', alignItems: 'center' }}
                        onPress={() => handleEditComment(comment.commentId, comment.commentText)}
                      >
                        <Text style={{ color: '#ff0000', fontSize: 12 }}>Edit</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={{ justifyContent: 'center', alignItems: 'center' }}
                        onPress={() => handleDeleteComment(comment.commentId)}
                      >
                        <Text style={{ color: '#ff0000', fontSize: 12 }}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>
              {isEditing && activeCommentId === comment.commentId ? (
                <View>
                  <TextInput
                    style={styles.editCommentInput}
                    value={editedComment}
                    onChangeText={setEditedComment}
                  />
                  <TouchableOpacity
                    onPress={() => handleCommentUpdate(comment.commentId)}
                    style={styles.saveButton}
                  >
                    <Text style={styles.saveButtonText}>Save</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <Text>{comment.commentText}</Text>
              )}
              <View style={styles.commentActions}>
                <TouchableOpacity onPress={() => handleCommentLikePress(comment.commentId)}>
                  <Text style={styles.commentActionText}>
                    {likedComments[comment.commentId] ? 'Unlike' : 'Like'}(
                    {comment.commentLikeCount})
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setReplyToCommentId(comment.commentId)}>
                  <Text style={styles.commentActionText}>Reply</Text>
                </TouchableOpacity>
              </View>
              {comment.childComments.length > 0 && (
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
                getVisibleChildComments(comment).map((childComment, childIndex) => (
                  <View key={childIndex} style={styles.childCommentItem}>
                    <View style={{ flexDirection: 'row', columnGap: responsiveWidth(13) }}>
                      <View style={{ flexDirection: 'row', width: responsiveWidth(65) }}>
                        <TouchableOpacity
                          style={{
                            width: responsiveWidth(8),
                            height: responsiveWidth(8),
                            borderColor: '#000000',
                            borderRadius: responsiveWidth(8),
                          }}
                        >
                          <Image
                            source={{ uri: childComment.userProfilePic }}
                            style={{
                              width: responsiveWidth(8),
                              height: responsiveWidth(8),
                              borderRadius: responsiveWidth(8),
                            }}
                          />
                        </TouchableOpacity>
                        <TouchableOpacity style={{ left: 3, flexDirection: 'row' }}>
                          <Text style={{ fontSize: 10, color: '#000000', fontWeight: '700' }}>
                            {childComment.userName}
                          </Text>
                          <Text
                            style={{
                              fontSize: 10,
                              color: '#000000',
                              height: 15,
                              fontWeight: '400',
                            }}
                          >
                            {childComment.time}
                          </Text>
                        </TouchableOpacity>
                      </View>
                      <View>
                        <TouchableOpacity
                          onPress={() => toggleEllipsisMenu(childComment.commentId)}
                          style={{
                            width: responsiveWidth(5),
                            height: responsiveWidth(5),
                            left: responsiveWidth(2.5),
                          }}
                        >
                          <Image
                            source={Images.see_morelight}
                            style={{ width: '100%', height: '100%' }}
                            resizeMode="stretch"
                          />
                        </TouchableOpacity>
                        {activeCommentId === childComment.commentId && (
                          <View
                            style={{
                              position: 'absolute',
                              right: responsiveWidth(1),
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
                            <TouchableOpacity
                              style={{ justifyContent: 'center', alignItems: 'center' }}
                              onPress={() =>
                                handleEditComment(childComment.commentId, childComment.commentText)
                              }
                            >
                              <Text style={{ color: '#ff0000', fontSize: 12 }}>Edit</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={{ justifyContent: 'center', alignItems: 'center' }}
                              onPress={() => handleDeleteComment(childComment.commentId)}
                            >
                              <Text style={{ color: '#ff0000', fontSize: 12 }}>Delete</Text>
                            </TouchableOpacity>
                          </View>
                        )}
                      </View>
                    </View>
                    {isEditing && activeCommentId === childComment.commentId ? (
                      <View>
                        <TextInput
                          style={styles.editCommentInput}
                          value={editedComment}
                          onChangeText={setEditedComment}
                        />
                        <TouchableOpacity
                          onPress={() => handleCommentUpdate(childComment.commentId)}
                          style={styles.saveButton}
                        >
                          <Text style={styles.saveButtonText}>Save</Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <Text>{childComment.commentText}</Text>
                    )}
                    <View style={styles.commentActions}>
                      <TouchableOpacity
                        onPress={() => handleCommentLikePress(childComment.commentId)}
                      >
                        <Text style={styles.commentActionText}>
                          {likedComments[childComment.commentId] ? 'Unlike' : 'Like'}(
                          {childComment.commentLikeCount})
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => setReplyToCommentId(childComment.commentId)}>
                        <Text style={styles.commentActionText}>Reply</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
            </View>
          ))}
        </ScrollView>
      ) : (
        <Text>No comments yet.</Text>
      )}
      <View style={styles.commentInputContainer}>
        <TextInput
          style={styles.commentInput}
          value={commentText}
          onChangeText={setCommentText}
          placeholder="Add a comment..."
        />
        <TouchableOpacity onPress={handleCommentSubmit} style={styles.submitButton}>
          <Text style={styles.submitButtonText}>Post</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = {
  commentsSection: {
    marginBottom: responsiveHeight(2),
    paddingHorizontal: responsiveWidth(4),
  },
  commentsScrollView: {
    maxHeight: responsiveHeight(50),
  },
  commentItem: {
    marginBottom: responsiveHeight(1),
    backgroundColor: '#f9f9f9',
    padding: responsiveWidth(2),
    borderRadius: responsiveWidth(1),
  },
  commentActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: responsiveHeight(0.5),
  },
  commentActionText: {
    fontSize: 12,
    color: '#007BFF',
  },
  viewRepliesButton: {
    marginTop: responsiveHeight(0.5),
  },
  viewRepliesText: {
    fontSize: 12,
    color: '#007BFF',
  },
  childCommentItem: {
    marginTop: responsiveHeight(1),
    paddingLeft: responsiveWidth(4),
    borderLeftWidth: 1,
    borderLeftColor: '#ccc',
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    paddingTop: responsiveHeight(1),
  },
  commentInput: {
    flex: 1,
    padding: responsiveWidth(2),
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: responsiveWidth(1),
    marginRight: responsiveWidth(2),
  },
  submitButton: {
    backgroundColor: '#007BFF',
    padding: responsiveWidth(2),
    borderRadius: responsiveWidth(1),
  },
  submitButtonText: {
    color: '#fff',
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
    backgroundColor: '#28a745',
    padding: responsiveWidth(2),
    borderRadius: responsiveWidth(1),
    alignItems: 'center',
    marginTop: responsiveHeight(0.5),
  },
  saveButtonText: {
    color: '#fff',
  },
};

export default CommentsSection;
