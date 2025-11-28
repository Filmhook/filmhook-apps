// PostFooter.jsx
import { memo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSharedValue, withSpring } from 'react-native-reanimated';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Images from './../../../../src/constants/assetsImports';
import { reactions } from './../../../../src/constants/constants';

const PostFooter = memo(
  ({
    item,
    color,
    backgroundColor,
    onCommentPress,
    onSharePress,
    handleLikePress,
    likeCount,
    commentCount,
    shareCount,
    selectedReaction,
    setSelectedReaction,
    profileURL,
    commentText,
    setCommentText,
    handleCommentSubmit,
    comments,
    renderComments,
    isCommentVisible,
    closeCommentModal,
  }) => {
    const { t } = useTranslation();
    const [showReactionIcons, setShowReactionIcons] = useState(false);
    const timeoutId = useRef(null);
    const scale = useSharedValue(0);
    const opacity = useSharedValue(0);

    const showReactions = () => {
      setShowReactionIcons(true);
      scale.value = withSpring(1);
      opacity.value = withSpring(1);
    };

    const hideReactions = () => {
      if (timeoutId.current) clearTimeout(timeoutId.current);
      timeoutId.current = setTimeout(() => {
        setShowReactionIcons(false);
        scale.value = withSpring(0);
        opacity.value = withSpring(0);
      }, 300);
    };

    const handleLikeToggle = () => {
      const newReaction = selectedReaction === 'like' ? null : 'like';
      setSelectedReaction(newReaction);
      handleLikePress(item.id, item.likeId, newReaction);
    };

    const getLikeImage = () => {
      if (selectedReaction && selectedReaction !== 'like') {
        return reactions.find(r => r.id === selectedReaction)?.source;
      }
      return selectedReaction === 'like' ? Images?.likedlight : Images?.likelight;
    };

    return (
      <>
        {/* Footer Button Groups */}
        <View style={styles.footerContainer}>
          {/* Likes Section */}
          <GestureHandlerRootView>
            <View>
              <Text style={[styles.likeText, { color }]}>
                {likeCount} {t('likes')}
              </Text>

              <View>
                {/* Like Button */}
                <TouchableOpacity
                  onPress={handleLikeToggle}
                  onLongPress={showReactions}
                  onPressOut={hideReactions}
                  style={[styles.likeButton, { backgroundColor, borderColor: color }]}
                >
                  <View style={styles.likeIconContainer}>
                    <FastImage
                      source={getLikeImage()}
                      style={styles.likeIcon}
                      resizeMode="stretch"
                    />
                  </View>
                  <Text style={[styles.likeButtonText, { color }]}>
                    {selectedReaction ? t(selectedReaction) : t('Like')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </GestureHandlerRootView>
          Comments Section
          <View>
            <Text style={[styles.countText, { color }]}>
              {commentCount} {t('Comments')}
            </Text>
            <TouchableOpacity
              onPress={() => onCommentPress(item.id)}
              style={[styles.actionButton, { borderColor: color }]}
            >
              <View style={styles.iconContainer}>
                <FastImage
                  source={Images?.messagelight}
                  style={styles.iconImage}
                  resizeMode="stretch"
                />
              </View>
              <Text style={[styles.actionButtonText, { color }]}>{t('Comments')}</Text>
            </TouchableOpacity>
          </View>
          {/* Shares Section */}
          <View>
            <Text style={[styles.countText, { color }]}>
              {shareCount} {t('Shares')}
            </Text>
            <TouchableOpacity
              onPress={() => onSharePress(item.filePath, item.userId)}
              style={[styles.actionButton, { borderColor: color }]}
            >
              <View style={styles.iconContainer}>
                <FastImage
                  source={Images?.sharelight}
                  style={styles.iconImage}
                  resizeMode="stretch"
                />
              </View>
              <Text style={[styles.actionButtonText, { color }]}>{t('Share')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Comment Modal */}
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
            <TouchableOpacity style={styles.profileImageContainer}>
              <FastImage source={{ uri: profileURL }} style={styles.profileImage} />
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
                <ScrollView style={styles.commentsScrollView}>
                  {renderComments(comments)}
                </ScrollView>
              ) : (
                <Text style={{ color }}>{t('Nocomments')}</Text>
              )}
            </View>
          </View>
        </Modal>
      </>
    );
  },
);

const styles = StyleSheet.create({
  footerContainer: {
    width: responsiveWidth(100),
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: 10,
  },
  likeText: {
    textAlign: 'center',
    fontWeight: '500',
    fontSize: responsiveFontSize(1.4),
  },
  likeButton: {
    width: responsiveWidth(28),
    height: responsiveHeight(4.5),
    borderWidth: 1,
    borderRadius: responsiveWidth(2),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  likeButtonText: {
    fontSize: responsiveFontSize(1.9),
    fontWeight: '500',
  },
  likeIconContainer: {
    width: responsiveWidth(10),
    height: responsiveHeight(4.2),
    right: responsiveWidth(1),
  },
  likeIcon: {
    width: '100%',
    height: '100%',
  },
  countText: {
    textAlign: 'center',
    fontWeight: '500',
    fontSize: responsiveFontSize(1.4),
    right: responsiveWidth(1.1),
  },
  actionButton: {
    width: responsiveWidth(33),
    height: responsiveHeight(4.5),
    borderWidth: 1,
    borderRadius: responsiveWidth(2),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    right: responsiveWidth(3),
  },
  actionButtonText: {
    fontSize: responsiveFontSize(1.9),
    fontWeight: '500',
  },
  iconContainer: {
    width: responsiveWidth(6.5),
    height: responsiveHeight(3.5),
    right: responsiveWidth(0.2),
  },
  iconImage: {
    width: '100%',
    height: '100%',
  },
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
  profileImageContainer: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: responsiveWidth(8),
    top: responsiveHeight(48),
    borderWidth: responsiveWidth(0.1),
    borderColor: 'black',
    right: responsiveWidth(3),
  },
  profileImage: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: responsiveWidth(8),
    borderWidth: responsiveWidth(0.3),
    borderColor: 'black',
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
});

export default PostFooter;
