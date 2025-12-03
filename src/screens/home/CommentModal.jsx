import FastImage from '@d11/react-native-fast-image';
import { t } from 'i18next';
import { memo, useContext, useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { ThemeContext } from 'react-native-elements';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';

const CommentModal = ({ item }) => {
  const [profileURL, setProfileURL] = useState();
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([]);
  const [activeCommentId, setActiveCommentId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedComment, setEditedComment] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyToCommentId, setReplyToCommentId] = useState(null);
  const [likedComments, setLikedComments] = useState({});
  const [childCommentsVisibility, setChildCommentsVisibility] = useState({});
  const [postId, setPostId] = useState(null); // Add postId state
  const [userId, setUserId] = useState(null);
  const [elapsedTime, setElapsedTime] = useState('');
  const [loginUserId, setLoginUserId] = useState();

  const { backgroundColor, color } = useContext(ThemeContext);

  useEffect(() => {
    if (item.postFiles && item.postFiles.length > 0) {
      const firstPostFile = item.postFiles[0];
      setImageUrl(firstPostFile?.filePath);
      setElapsedTime(firstPostFile.elapsedTime);
    }
    setPostId(item.id);
    setUserId(item.userId);

    const fetchInitialData = async () => {
      try {
        // Fetch profile picture and set login user ID
        const id = await AsyncStorage.getItem('userId');
        setLoginUserId(id);

        const profileResponse = await ProfileServices.getProfilePicture(id);
        setProfileURL(profileResponse.status === 1 ? profileResponse.data.filePath : null);

        // Fetch liked comments
        const storedLikedComments = await AsyncStorage.getItem('likedComments');
        if (storedLikedComments) {
          setLikedComments(JSON.parse(storedLikedComments));
        }
      } catch (error) {
        console.log('Error in initial data fetch:', error.message);
        setProfileURL(null);
      }
    };
    fetchInitialData();
  }, []);

  const handleCommentSubmit = async () => {
    try {
      const trimmedComment = commentText.trim();
      const userId = await AsyncStorage.getItem('userId');

      if (!trimmedComment) {
        alert('Comment section should not be empty');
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

      {/* Comment Input */}
      <TextInput
        style={[styles.commentInput, { fontSize: 17 }]}
        placeholder={t('AddComment')}
        multiline
        placeholderTextColor="gray"
        value={commentText}
        onChangeText={text => setCommentText(text)}
      />

      {/* Submit Button */}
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
  );
};

export default memo(CommentModal);

const styles = StyleSheet.create({});
