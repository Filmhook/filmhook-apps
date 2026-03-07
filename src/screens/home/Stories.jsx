import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from '@react-native-vector-icons/ionicons';
import MaterialIcons from '@react-native-vector-icons/material-design-icons';
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  Modal, ScrollView,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  View
} from 'react-native';
import { createThumbnail } from 'react-native-create-thumbnail';
import { EventRegister } from 'react-native-event-listeners';
import ImagePicker from 'react-native-image-crop-picker';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MultiStory, ProfileHeader } from 'react-native-story-view';
import { StoryServices } from '../../../src/hooks/services';
import { getUserId } from '../../../src/utils/utils';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import { useStoryStore } from '../../state/zustand/useStoryStore';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';

const { width, height } = Dimensions.get('window');

const StatusViewer = () => {
  const multiStoryRef = useRef(null);
  const textInputRef = useRef(null);
  const [storyData, setStoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profilePic, setProfilePic] = useState(undefined);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState([]);
  const [storyDescription, setStoryDescription] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [moreModal, setMoreModal] = useState(false);
  const [messageByStoryId, setMessageByStoryId] = useState({});
  const [currentStoryOwnerId, setCurrentStoryOwnerId] = useState(null);
  const [currentStoryId, setCurrentStoryId] = useState(null);
  const [myUserId, setMyUserId] = useState(null);
  const [referenceId, setReferenceId] = useState(null);
  const [reportReason, setReportReason] = useState('');
  const [customComment, setCustomComment] = useState('');
  const [videoThumbs, setVideoThumbs] = useState({});
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const storyFooterStates = useRef(new Map()).current;
  const [footerRerenderKey, setFooterRerenderKey] = useState(0);
  const { backgroundColor, color } = useContext(ThemeContext);

  const insets = useSafeAreaInsets();
  const progressWidth = useSharedValue(0);
  const progressBarStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  useEffect(() => {
    progressWidth.value = withTiming(uploadProgress, {
      duration: 300,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    });
  }, [uploadProgress, progressWidth]);

  useEffect(() => {
    const loadThumbs = async () => {
      const thumbs = {};
      for (const file of selectedMedia) {
        if (file.type.startsWith('video')) {
          const thumb = await generateThumbnail(file.uri);
          thumbs[file.uri] = thumb;
        }
      }
      setVideoThumbs(thumbs);
    };
    loadThumbs();
  }, [selectedMedia]);

  useEffect(() => {
    getUserId().then(setMyUserId);
  }, []);

  const SaveMessages = useCallback(async (storyId, localMessage, chatReceiverId) => {
    if (isSending) return;
    setIsSending(true);

    try {
      const formData = new FormData();
      if (!chatReceiverId) {
        throw new Error('Could not find story owner');
      }

      formData.append('chatReceiverId', chatReceiverId);
      formData.append('storyId', storyId);
      const currentMessage = (localMessage || messageByStoryId[storyId] || '').trim();
      formData.append('message', currentMessage);

      if (selectedMedia?.length > 0) {
        selectedMedia.forEach((file, index) => {
          formData.append('files', {
            uri: file.uri,
            name: file.name || `upload-${index}`,
            type: file.type || 'image/jpeg',
          });
        });
      }

      ToastAndroid.show('Message Sent', ToastAndroid.SHORT);

      setMessageByStoryId(prev => ({ ...prev, [storyId]: '' }));
      if (textInputRef.current) {
        textInputRef.current.clear();
      }
      setSelectedMedia([]);
    } catch (error) {
      console.error('SaveMessages Error:', error.response?.data || error.message);
      Alert.alert('Error', 'Failed to send message.');
    } finally {
      setIsSending(false);
    }
  }, [isSending, messageByStoryId, selectedMedia]);


  const fetchData = useCallback(async () => {
    try {
      const id = await getUserId();
      const response = await StoryServices.getUserStories(id);

      const transformed = await Promise.all(
        response.map(async user => {
          const stories =
            user.fileOutputWebModel?.map(item => {
              const isLikedByCurrentUser = item.isStoryLiked === true;

              return {
                key: `${user.userId}_${item.storyId}`,
                userId: item.userId,
                id: item.storyId,
                url: item.filePath,
                type: item.type === 'image' ? 'image' : 'video',
                duration: item.duration || 5,
                description: item.description || '',
                viewCount: item.viewCount || 0,
                mediaFileId: item.id || '',
                likedCount: item.likedCount || 0,
                isLiked: isLikedByCurrentUser,
                viewedBy:
                  item.viewedBy?.map((viewer, index) => ({
                    id: `${viewer.viewerId}_${index}`,
                    viewerId: viewer.viewerId,
                    viewerName: viewer.viewerName,
                    profilePicUrl: viewer.userProfilePic,
                    viewedOn: viewer.viewedAtText || '',
                    liked: viewer.liked || false,
                  })) || [],
              };
            }) ?? [];

          let latestStoryThumb = user.profileUrl;

          if (stories.length > 0) {
            const latestStory = stories[stories.length - 1];

            if (latestStory.type === 'image') {
              latestStoryThumb = latestStory.url;
            } else if (latestStory.type === 'video') {
              try {
                const thumbnail = await generateThumbnail(latestStory.url);
                latestStoryThumb = thumbnail || user.profileUrl;
              } catch (error) {
                console.error('Failed to generate thumbnail:', error);
                latestStoryThumb = user.profileUrl;
              }
            }
          }

          return {
            userId: user.userId,
            username: user.userName,
            title: user.professionNames?.join(', ') ?? '',
            profile: latestStoryThumb,
            actualProfile: user.profileUrl,
            stories,
          };
        }),
      );

      setStoryData(transformed);
    } catch (error) {
      console.error('Failed to fetch stories:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const generateThumbnail = async uri => {
    try {
      const { path } = await createThumbnail({ url: uri, timeStamp: 3000 });
      return path;
    } catch (e) {
      console.error('Thumbnail error:', e);
      return null;
    }
  };

  const uploadStory = async (media, description) => {
    setIsUploading(true);
    setUploadProgress(0);
    const id = await getUserId();
    const jwt = await AsyncStorage.getItem('jwt');
    const mediaType = media[0]?.type.startsWith('image') ? 'image' : 'video';

    const formData = new FormData();
    formData.append('userId', id);
    formData.append('type', mediaType);
    formData.append('fileInputWebModel.description', description || '');
    media.forEach((file, index) => {
      formData.append(`fileInputWebModel.files[${index}]`, file);
    });

    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'https://filmhookapps.com/user/stories/uploadStory');
    xhr.setRequestHeader('Authorization', `Bearer ${jwt}`);

    // Track upload progress
    xhr.upload.onprogress = event => {
      if (event.lengthComputable) {
        const percentComplete = (event.loaded / event.total) * 100;
        setUploadProgress(percentComplete);
      }
    };

    xhr.onload = async () => {
      setIsUploading(false);
      setUploadProgress(0);
      try {
        const response = JSON.parse(xhr.response);
        if (response.status === 1 && response.data) {
          const uploadedStory = response.data;
          const uploadedUserId = await getUserId();
          const newStory = {
            id: uploadedUserId,
            name: uploadedStory.userName || 'You',
            additionalImageUrl: uploadedStory.filePath || uploadedStory.imageUrl,
            profilePicUrl: uploadedStory.profileUrl || uploadedStory.profilePicUrl,
            isSeen: false,
          };
          EventRegister.emit('storyUploaded');
          useStoryStore.getState().setUserStory(newStory, true);
          fetchData(); // Refresh stories after upload
        } else {
          Alert.alert('Upload Failed', 'Something went wrong. Please try again.');
        }
      } catch (err) {
        console.error('Failed to parse story upload response:', err);
      }
    };

    xhr.onerror = () => {
      setIsUploading(false);
      setUploadProgress(0);
      Alert.alert('Upload failed', 'Please try again.');
    };

    xhr.send(formData);
  };

  const handleDelete = async () => {
    try {
      const userId = await getUserId();

      const res = await privateAPI.delete(
        `/user/stories/deleteStory?storyId=${currentStoryId}&userId=${userId}`,
      );

      if (res.data?.status === 1) {
        Alert.alert('Deleted', 'Story deleted successfully.');
        setMoreModal(false);
        fetchData();
      } else {
        Alert.alert('Error', 'Could not delete the story.');
      }
    } catch (error) {
      console.error('❌ Delete Error:', error.response?.data || error.message);
      Alert.alert('Error', 'Failed to delete the story. Please try again.');
    }
  };

  const openGallery = async () => {
    try {
      const images = await ImagePicker.openPicker({
        multiple: true,
        mediaType: 'any',
      });

      if (images.length === 0) throw new Error('No media selected.');

      const formattedMedia = images.map(im => ({
        uri: im.path.startsWith('file://') ? im.path : `file://${im.path}`,
        type: im.mime,
        name: im.path.split('/').pop(),
      }));

      setSelectedMedia(formattedMedia);
      setModalVisible(true);
    } catch (error) {
      if (!error.message.includes('cancelled')) {
        Alert.alert('Error', 'Failed to select media from gallery.');
      }
    }
  };

  const openCamera = async () => {
    try {
      const media = await ImagePicker.openCamera({
        mediaType: 'photo',
        cropping: true,
      });

      if (!media.path) throw new Error('No media captured.');

      const formattedMedia = [
        {
          uri: media.path.startsWith('file://') ? media.path : `file://${media.path}`,
          type: media.mime || 'image/jpeg',
          name: media.path.split('/').pop(),
        },
      ];

      setSelectedMedia(formattedMedia);
      setModalVisible(true);
    } catch (error) {
      if (!error.message.includes('cancelled')) {
        Alert.alert('Error', 'Failed to capture media from camera.');
      }
    }
  };

  const fetchProfilePic = async () => {
    try {
      const userId = await getUserId();
      const response = await privateAPI.post('/user/getProfilePic', { userId });
      const data = response.data;

      if (data.status === 1 && data.data && data.data.filePath) {
        setProfilePic(data.data.filePath);
      } else {
        setProfilePic(null);
      }
    } catch (error) {
      console.error('Error fetching profile picture:', error);
      setProfilePic(null);
    }
  };

  const seeMore = (storyOwnerId, storyId, mediaFileId) => {
    setCurrentStoryOwnerId(storyOwnerId);
    setCurrentStoryId(storyId);
    setReferenceId(mediaFileId);
    setMoreModal(true);
  };

  const handleReport = async () => {
    if (!reportReason) {
      Alert.alert('Please select a reason before submitting.');
      return;
    }

    try {
      const id = await getUserId();

      await privateAPI.post('/api/reports/story', {
        type: 'STORY',
        referenceId: referenceId,
        reporterUserId: id,
        reason: reportReason,
        additionalComments: reportReason === 'Other' ? customComment : '',
      });

      Alert.alert('Report submitted', 'Thank you for reporting this story.');
      setMoreModal(false);
      setReportReason('');
      setCustomComment('');
    } catch (error) {
      console.error('❌ Error submitting report:', error.response?.data || error.message);
      Alert.alert('Error', 'Failed to submit report. Please try again.');
    }
  };



  useEffect(() => {
    fetchData();
    fetchProfilePic();
  }, [fetchData]);

  const renderFooterComponent = useCallback(
    ({ story, progressIndex, userStories }) => {
      const currentStory = story?.[progressIndex];
      const storyId = currentStory?.id;

      if (!storyId) {
        return (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No valid story selected</Text>
          </View>
        );
      }

      // Get or initialize story state
      const storyState = useMemo(() => 
        storyFooterStates.get(storyId) || {
          localMessage: '',
          showViewers: false,
          localIsLiked: currentStory?.isLiked || false,
          localLikedCount: currentStory?.likedCount || 0,
        },
        [storyId, currentStory?.isLiked, currentStory?.likedCount]
      );

      const isMyStory = String(userStories.userId) === String(myUserId);
      const chatReceiverId = currentStory?.userId;
      const viewCount = currentStory?.viewCount || 0;
      const viewedBy = currentStory?.viewedBy || [];

      const updateStoryState = useCallback((updates) => {
        const newState = { ...storyState, ...updates };
        storyFooterStates.set(storyId, newState);
        setFooterRerenderKey(prev => prev + 1); // Trigger re-render
      }, [storyState, storyId]);

      const handleLikeStory = useCallback(async () => {
        const originalLikedState = storyState.localIsLiked;
        const originalLikedCount = storyState.localLikedCount;

        try {
          const viewerId = await getUserId();
          const newLikedState = !storyState.localIsLiked;

          updateStoryState({
            localIsLiked: newLikedState,
            localLikedCount: newLikedState ? storyState.localLikedCount + 1 : Math.max(0, storyState.localLikedCount - 1)
          });

          await StoryServices.likeStory({
            storyId,
            mediaFileId: currentStory?.mediaFileId,
            viewerId,
            liked: newLikedState,
          });

          await fetchData();
        } catch (error) {
          updateStoryState({
            localIsLiked: originalLikedState,
            localLikedCount: originalLikedCount
          });
          console.error('Failed to toggle like:', error);
          Alert.alert('Error', 'Failed to like story. Please try again.');
        }
      }, [storyId, storyState, currentStory?.mediaFileId, updateStoryState]);

      const handleSendMsg = useCallback(() => {
        const currentText = storyState.localMessage.trim();
        SaveMessages(storyId, currentText, chatReceiverId);
        updateStoryState({ localMessage: '' });
      }, [storyId, storyState.localMessage, chatReceiverId, updateStoryState]);

      // Sync with external state changes
      useEffect(() => {
        if (storyId && !isMyStory) {
          updateStoryState({ localMessage: messageByStoryId[storyId] || '' });
        }
        updateStoryState({
          localIsLiked: currentStory?.isLiked || false,
          localLikedCount: currentStory?.likedCount || 0
        });
      }, [storyId, isMyStory, currentStory, updateStoryState]);

      return (
        <View
          style={[
            styles.storyBottomContainer,
            { paddingBottom: insets.bottom },
          ]}
        >
          {currentStory?.description ? (
            <Text style={styles.storyDescription}>
              {currentStory.description}
            </Text>
          ) : null}

          {isMyStory ? (
            <View style={styles.myStoryContainer}>
              <TouchableOpacity
                onPress={() =>
                  updateStoryState({ showViewers: !storyState.showViewers })
                }
                style={styles.statsButton}
              >
                <Ionicons name="eye" size={20} color="white" style={styles.iconMarginRight} />
                <Text style={styles.statsText}>
                  {viewCount} {viewCount === 1 ? 'view' : 'views'}
                </Text>

                <Ionicons
                  name={storyState.localIsLiked ? 'heart' : 'heart-outline'}
                  size={24}
                  color={storyState.localIsLiked ? '#ff3040' : 'white'}
                  style={styles.iconMarginLeft}
                />
                <Text style={styles.statsText}>
                  {storyState.localLikedCount}{' '}
                  {storyState.localLikedCount === 1 ? 'like' : 'likes'}
                </Text>
              </TouchableOpacity>

              {storyState.showViewers && viewedBy.length > 0 && (
                <TouchableOpacity
                  style={styles.viewerOverlay}
                  activeOpacity={1}
                  onPress={() => updateStoryState({ showViewers: false })}
                >
                  <TouchableOpacity
                    style={styles.viewerModal}
                    activeOpacity={1}
                    onPress={e => e.stopPropagation()}
                  >
                    <ScrollView showsVerticalScrollIndicator={false}>
                      <Text style={styles.viewerTitle}>Viewed by</Text>

                      {viewedBy.map(viewer => (
                        <View
                          key={viewer.id}
                          style={styles.viewerItem}
                        >
                          {/* existing viewer JSX */}
                        </View>
                      ))}
                    </ScrollView>
                  </TouchableOpacity>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View>
              <View style={styles.replyRow}>
                <TouchableOpacity
                  onPress={handleLikeStory}
                  style={styles.likeButton}
                >
                  <Ionicons
                    name={storyState.localIsLiked ? 'heart' : 'heart-outline'}
                    size={24}
                    color={storyState.localIsLiked ? '#ff3040' : 'white'}
                    style={styles.iconMarginRight}
                  />
                </TouchableOpacity>

                <TextInput
                  ref={textInputRef}
                  placeholder="Enter message..."
                  style={styles.replyInput}
                  placeholderTextColor="white"
                  value={storyState.localMessage}
                  onChangeText={text => {
                    updateStoryState({ localMessage: text });
                    setMessageByStoryId(prev => ({ ...prev, [storyId]: text }));
                  }}
                  autoCorrect={false}
                  autoCapitalize="none"
                  keyboardType="default"
                />

                <TouchableOpacity
                  style={styles.sendButton}
                  onPress={handleSendMsg}
                >
                  <Ionicons name="send" size={30} color="white" />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

      );
    },
    [insets, messageByStoryId, myUserId, fetchData, SaveMessages, storyFooterStates] // Updated deps
  );


  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <Text style={globals.textWhite}>Loading stories...</Text>
      </View>
    );
  }

  const handleUpload = () => {
    uploadStory(selectedMedia, storyDescription);
    setModalVisible(false);
    setStoryDescription('');
    setSelectedMedia([]);
  };

  return (
    <SafeAreaProvider style={[styles.container, { backgroundColor }]}>
      {/* Upload Progress Bar - Shows above stories */}
      {isUploading && (
        <View style={styles.uploadProgressContainer}>
          <View style={styles.uploadProgressBar}>
            <Animated.View style={[styles.uploadProgressFill, progressBarStyle]} />
          </View>
          <Text style={styles.uploadProgressText}>
            Uploading story... {Math.round(uploadProgress)}%
          </Text>
        </View>
      )}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.storyContainer}
      >
        <TouchableOpacity
          onPress={openGallery}
          onLongPress={openCamera}
          style={styles.storyItem}
        >
          <View style={styles.storyCircle}>
            <View style={styles.storyCard}>
              <Image
                source={profilePic ? { uri: profilePic } : Images.profile3d}
                style={styles.storyImage}
              />

              <View style={styles.addIconWrapper}>
                <Ionicons name="add-circle" size={40} color="#00A2E8" />
              </View>
            </View>
          </View>
        </TouchableOpacity>

        <MultiStory
          horizontal
          stories={storyData}
          ref={multiStoryRef}
          avatarProps={{
            userNameStyle: { display: 'none' },
            containerStyle: {
              borderRadius: 10,
              width: 90,
              height: 130,
              borderColor: '#00A2E8',
              borderWidth: 2,
            },
            userImageStyle: {
              borderRadius: 7,
              width: '100%',
              height: '100%',
              resizeMode: 'cover',
            },
          }}
          storyContainerProps={{
            barStyle: { barActiveColor: '#00A2E8' },
            renderHeaderComponent: ({ userStories, story, progressIndex }) => {
              const currentStory = story?.[progressIndex];

              return (
                <>
                  <ProfileHeader
                    userImage={
                      userStories.actualProfile
                        ? { uri: userStories.actualProfile }
                        : Images.profile3d
                    }
                    userName={userStories.username}
                    userMessage={userStories.title}
                    closeIconStyle={styles.closeIconStyle}
                  />
                  <View style={styles.moreIconContainer}>
                    <TouchableOpacity
                      onPress={() => {
                        seeMore(userStories.userId, currentStory?.id, currentStory?.mediaFileId);
                      }}
                    >
                      <MaterialIcons name="more-vert" size={30} color="white" />
                    </TouchableOpacity>
                  </View>
                </>
              );
            },
            renderFooterComponent,
          }}
          onStoryStart={async ({ userStories, story, progressIndex }) => {
            const current = story?.[progressIndex];
            if (!current) return;

            try {
              const viewerId = await getUserId();
              await StoryServices.trackStoryView({
                storyId: current.id,
                mediaFileId: current.mediaFileId,
                viewerId,
              });

              setStoryData(prev =>
                prev.map(user => {
                  if (user.userId !== userStories.userId) return user;

                  return {
                    ...user,
                    stories: user.stories.map(storyItem => {
                      if (storyItem.id !== current.id) return storyItem;

                      return {
                        ...storyItem,
                        viewCount: (storyItem.viewCount || 0) + 1,
                        viewedBy: [
                          ...(storyItem.viewedBy || []),
                          {
                            viewerId,
                          },
                        ],
                      };
                    }),
                  };
                }),
              );
            } catch (e) {
              console.log('View tracking failed:', e);
            }
          }}
        />
      </ScrollView>

      {/* Upload Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.container2}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {selectedMedia.map((file, index) => {
              const isImage = file.type.startsWith('image');
              const isVideo = file.type.startsWith('video');

              return (
                <View key={index} style={styles.mediaWrapper}>
                  {isImage && (
                    <Image
                      source={{ uri: file.uri }}
                      style={[styles.mediaPreview, { height: height - 300 }]}
                      resizeMode="cover"
                    />
                  )}

                  {isVideo && (
                    <Image
                      source={{ uri: videoThumbs[file.uri] }}
                      style={[styles.mediaPreview, { height: height - 300 }]}
                      resizeMode="cover"
                    />
                  )}

                  {!isImage && !isVideo && (
                    <Text style={styles.unsupportedText}>
                      📁 Unsupported file: {file.name}
                    </Text>
                  )}
                </View>
              );
            })}

            <TextInput
              placeholder="Write a description..."
              placeholderTextColor="#aaa"
              value={storyDescription}
              onChangeText={setStoryDescription}
              multiline
              style={styles.descriptionInput}
            />

            <TouchableOpacity
              disabled={isUploading}
              onPress={handleUpload}
              style={[
                styles.uploadButton,
                isUploading ? styles.uploadDisabled : styles.uploadEnabled,
              ]}
            >
              <Text style={styles.uploadText}>
                {isUploading ? 'Uploading...' : 'Upload Story'}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

      </Modal>

      {/* More Modal */}
      <Modal
        visible={moreModal}
        animationType="slide"
        transparent
        onRequestClose={() => setMoreModal(false)}
      >
        <TouchableOpacity
          style={styles.moreModalButton}
          activeOpacity={1}
          onPress={() => setMoreModal(false)}
        >
          <View style={styles.moreModalContainer}>
            {String(currentStoryOwnerId) !== String(myUserId) ? (
              <>
                <Text style={styles.modalTitle}>Report Story</Text>

                {['Spam', 'Nudity', 'Violence', 'Hate Speech', 'Other'].map(reason => (
                  <TouchableOpacity
                    key={reason}
                    style={styles.reasonRow}
                    onPress={() => setReportReason(reason)}
                  >
                    <Ionicons
                      name={reportReason === reason ? 'radio-button-on' : 'radio-button-off'}
                      size={20}
                      color="#00A2E8"
                      style={styles.radioIcon}
                    />
                    <Text style={styles.reasonText}>{reason}</Text>
                  </TouchableOpacity>
                ))}

                {reportReason === 'Other' && (
                  <TextInput
                    placeholder="Enter your reason"
                    placeholderTextColor="#999"
                    value={customComment}
                    onChangeText={setCustomComment}
                    multiline
                    style={styles.customReasonInput}
                  />
                )}

                <TouchableOpacity style={styles.submitButton} onPress={handleReport}>
                  <Text style={styles.submitButtonText}>Submit Report</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                onPress={() =>
                  Alert.alert('Confirm Delete', 'Are you sure you want to delete this story?', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Delete', onPress: handleDelete, style: 'destructive' },
                  ])
                }
              >
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  emptyText: { color: 'white', textAlign: 'center' },
  emptyContainer: { width: '100%', position: 'absolute', paddingHorizontal: 10, bottom: 10 },
  container: {
    width,
    minHeight: 150,
  },
  storyItem: {
    alignItems: 'center',
    flexDirection: 'column',
  },
  storyCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
    position: 'relative',
  },
  moreIconContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    marginTop: 40,
  },
  storyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 16,
    paddingVertical: 10,
  },
  moreModalButton: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  uploadProgressContainer: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  uploadProgressBar: {
    height: 4,
    backgroundColor: '#e0e0e0',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 8,
  },
  uploadProgressFill: {
    height: '100%',
    backgroundColor: '#00A2E8',
    borderRadius: 2,
  },
  uploadProgressText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontWeight: '500',
  },
  storyBottomContainer: {
    width: '100%',
    position: 'absolute',
    paddingHorizontal: 10,
    bottom: 10,
  },

  storyDescription: {
    color: '#fff',
    fontSize: 18,
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: 10,
  },

  myStoryContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },

  statsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },

  statsText: {
    color: 'white',
    fontSize: 16,
  },

  iconMarginRight: {
    marginRight: 5,
  },

  iconMarginLeft: {
    marginLeft: 15,
    marginRight: 5,
  },

  viewerOverlay: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
  },

  viewerModal: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 10,
    padding: 15,
    maxHeight: 200,
  },

  viewerTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },

  viewerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingVertical: 5,
  },

  replyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingBottom: 20,
  },

  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 2
  },
  container2: {
    flex: 1,
    backgroundColor: '#000',
  },

  scrollContent: {
    padding: 12,
  },

  mediaWrapper: {
    marginBottom: 20,
  },

  mediaPreview: {
    width: '100%',
  },

  unsupportedText: {
    color: 'white',
  },

  descriptionInput: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    color: 'white',
    backgroundColor: '#223',
  },

  uploadButton: {
    padding: 15,
    marginTop: 20,
    borderRadius: 8,
  },

  uploadEnabled: {
    backgroundColor: '#00A2E8',
    opacity: 1,
  },

  uploadDisabled: {
    backgroundColor: '#999',
    opacity: 0.7,
  },

  uploadText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 16,
  },
  storyCard: {
    width: 90,
    height: 130,
    borderRadius: 10,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: 'black',
    borderWidth: 1,
  },

  storyImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },

  addIconWrapper: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    alignItems: 'center',
    padding: 5,
  },

  moreModalContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: 'black',
  },

  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },

  radioIcon: {
    marginRight: 10,
  },

  reasonText: {
    fontSize: 16,
    color: 'black',
  },

  customReasonInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
    color: 'black',
  },

  submitButton: {
    backgroundColor: '#00A2E8',
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
  },

  submitButtonText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 16,
  },

  deleteText: {
    fontSize: 16,
    paddingVertical: 10,
    color: 'black',
  },
  closeIconStyle: { display: 'none' }
});

export default StatusViewer;
