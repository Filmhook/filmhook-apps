import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import Ionicons from '@react-native-vector-icons/ionicons';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  Modal,
  PermissionsAndroid,
  Platform,
  Pressable,
  StyleSheet,
  ToastAndroid,
  View,
} from 'react-native';
import RNFS from 'react-native-fs';
import ImageCropPicker from 'react-native-image-crop-picker';
import { ThemeContext } from '../theme/ThemeProvider';
import { Text } from './themed';

const { width } = Dimensions.get('window');
const THUMBNAIL_SIZE = (width - 40) / 3;

const StoryUploadCamera = ({ visible, onClose, onMediaSelected }) => {
  const [recentPhotos, setRecentPhotos] = useState([]);
  const [isLoadingGallery, setIsLoadingGallery] = useState(true);
  const [showCameraOptions, setShowCameraOptions] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMorePhotos, setHasMorePhotos] = useState(true);
  const [endCursor, setEndCursor] = useState(null);
  const onEndReachedCalledDuringMomentum = useRef(true); // Add this ref
  // Add refs to track current state
  const isLoadingMoreRef = useRef(false);
  const hasMorePhotosRef = useRef(true);
  const endCursorRef = useRef(null);
  const theme = useContext(ThemeContext);

  // Request Android gallery permissions
  const hasAndroidGalleryPermission = async () => {
    if (Platform.OS !== 'android') return true;

    const getCheckPermissionPromise = () => {
      if (Platform.Version >= 33) {
        return Promise.all([
          PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES),
          PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO),
        ]).then(
          ([hasReadMediaImagesPermission, hasReadMediaVideoPermission]) =>
            hasReadMediaImagesPermission && hasReadMediaVideoPermission,
        );
      } else {
        return PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE);
      }
    };

    const hasPermission = await getCheckPermissionPromise();
    if (hasPermission) return true;

    const getRequestPermissionPromise = () => {
      if (Platform.Version >= 33) {
        return PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
        ]).then(
          (statuses) =>
            statuses[PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES] ===
            PermissionsAndroid.RESULTS.GRANTED &&
            statuses[PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO] ===
            PermissionsAndroid.RESULTS.GRANTED,
        );
      } else {
        return PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
        ).then((status) => status === PermissionsAndroid.RESULTS.GRANTED);
      }
    };

    return await getRequestPermissionPromise();
  };

  // Add this function after hasAndroidGalleryPermission
  const hasCameraPermission = async () => {
    if (Platform.OS !== 'android') return true;

    const hasPermission = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.CAMERA
    );

    if (hasPermission) return true;

    const status = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.CAMERA
    );

    return status === PermissionsAndroid.RESULTS.GRANTED;
  };

  // Update openCameraPhoto function
  const openCameraPhoto = async () => {
    setShowCameraOptions(false);

    const hasCameraAccess = await hasCameraPermission();
    if (!hasCameraAccess) {
      Alert.alert('Permission Required', 'Camera permission is required to take photos');
      return;
    }

    try {
      const image = await ImageCropPicker.openCamera({
        mediaType: 'photo',
        cropping: false,
      });

      if (image) {
        await processAndSendMedia(image);
      }
    } catch (error) {
      if (!error.message?.includes('cancelled')) {
        console.error('Camera error:', error);
        Alert.alert('Error', 'Failed to open camera');
      }
    }
  };

  const loadRecentPhotos = useCallback(async (loadMore = false) => {
    // Prevent duplicate calls when already loading
    if (loadMore && (isLoadingMoreRef.current || !hasMorePhotosRef.current)) {
      return;
    }

    try {
      if (loadMore) {
        setIsLoadingMore(true);
        isLoadingMoreRef.current = true;
      } else {
        setIsLoadingGallery(true);
      }

      const hasGalleryPermission = await hasAndroidGalleryPermission();
      if (!hasGalleryPermission) {
        ToastAndroid.show('Gallery permission required', ToastAndroid.SHORT);
        return;
      }

      const photos = await CameraRoll.getPhotos({
        first: 50,
        assetType: 'All',
        include: ['filename', 'fileSize', 'imageSize', 'playableDuration'],
        ...(loadMore && endCursorRef.current ? { after: endCursorRef.current } : {}),
      });

      if (loadMore) {
        setRecentPhotos(prev => [...prev, ...photos.edges]);
      } else {
        setRecentPhotos(photos.edges);
      }

      setEndCursor(photos.page_info.end_cursor);
      endCursorRef.current = photos.page_info.end_cursor;

      setHasMorePhotos(photos.page_info.has_next_page);
      hasMorePhotosRef.current = photos.page_info.has_next_page;
    } catch (error) {
      console.error('Error loading photos:', error);
      ToastAndroid.show('Failed to load gallery', ToastAndroid.SHORT);
    } finally {
      setIsLoadingGallery(false);
      setIsLoadingMore(false);
      isLoadingMoreRef.current = false;
    }
  }, []);

  // Add this function to handle reaching the end
  const handleLoadMore = () => {
    if (!onEndReachedCalledDuringMomentum.current && !isLoadingMoreRef.current && hasMorePhotosRef.current) {
      loadRecentPhotos(true);
      onEndReachedCalledDuringMomentum.current = true;
    }
  };


  // Add this to reset the flag when scrolling begins
  const handleMomentumScrollBegin = () => {
    onEndReachedCalledDuringMomentum.current = false;
  };

  useEffect(() => {
    if (visible) {
      // Reset state when modal opens
      setRecentPhotos([]);
      setEndCursor(null);
      setHasMorePhotos(true);
      endCursorRef.current = null;
      hasMorePhotosRef.current = true;
      isLoadingMoreRef.current = false;
      onEndReachedCalledDuringMomentum.current = true;

      loadRecentPhotos(false);
      setShowCameraOptions(false);
    }
  }, [visible, loadRecentPhotos]);

  // Process and send media
  const processAndSendMedia = async (media) => {
    try {
      let finalUri = media.path || media.uri;

      // If it's a content:// URI, copy it to temp directory
      if (finalUri.startsWith('content://')) {
        const extension = media.mime?.includes('video') ? 'mp4' : 'jpg';
        const fileName = `story_${Date.now()}.${extension}`;
        const destPath = `${RNFS.TemporaryDirectoryPath}${fileName}`;

        await RNFS.copyFile(finalUri, destPath);
        finalUri = Platform.OS === 'ios' ? destPath : `file://${destPath}`;
      } else if (!finalUri.startsWith('file://')) {
        finalUri = `file://${finalUri}`;
      }

      const mediaData = {
        uri: finalUri,
        type: media.mime || (media.mime?.includes('video') ? 'video/mp4' : 'image/jpeg'),
        name: media.filename || finalUri.split('/').pop() || `story_${Date.now()}.${media.mime?.includes('video') ? 'mp4' : 'jpg'}`,
      };

      onMediaSelected([mediaData]);
      onClose();
    } catch (error) {
      console.error('Error processing media:', error);
      Alert.alert('Error', 'Failed to process media');
    }
  };



  // Open camera for video
  const openCameraVideo = async () => {
    setShowCameraOptions(false);

    const hasCameraAccess = await hasCameraPermission();
    if (!hasCameraAccess) {
      Alert.alert('Permission Required', 'Camera permission is required to record videos');
      return;
    }

    try {
      const video = await ImageCropPicker.openCamera({
        mediaType: 'video',
      });

      if (video) {
        if (video.duration && video.duration > 20000) {
          Alert.alert(
            'Video Too Long',
            `This video is ${Math.round(video.duration / 1000)} seconds long. Stories must be 20 seconds or less.`,
            [{ text: 'OK' }]
          );
          return;
        }

        await processAndSendMedia(video);
      }
    } catch (error) {
      if (!error.message?.includes('cancelled')) {
        console.error('Video camera error:', error);
        Alert.alert('Error', 'Failed to record video');
      }
    }
  };

  // Select photo from gallery
  const selectPhoto = async (item) => {
    const uri = item.node.image.uri;
    const isVideo = item.node.type.includes('video');

    try {
      let finalUri = uri;

      // If it's a content:// URI, copy it to temp directory
      if (finalUri.startsWith('content://')) {
        const extension = isVideo ? 'mp4' : 'jpg';
        const fileName = `story_${Date.now()}.${extension}`;
        const destPath = `${RNFS.TemporaryDirectoryPath}${fileName}`;

        await RNFS.copyFile(finalUri, destPath);
        finalUri = Platform.OS === 'ios' ? destPath : `file://${destPath}`;
      }

      const mediaData = {
        uri: finalUri,
        type: isVideo ? item.node.type : 'image/jpeg',
        name: finalUri.split('/').pop() || `story_${Date.now()}.${isVideo ? 'mp4' : 'jpg'}`,
      };

      onMediaSelected([mediaData]);
      onClose();
    } catch (error) {
      console.error('Error processing photo:', error);
      Alert.alert('Error', 'Failed to process selected media');
    }
  };

  // Render grid item
  const renderGridItem = ({ item, index }) => {
    // First item is the camera button
    if (index === 0) {
      return (
        <Pressable
          style={styles.cameraGridItem}
          onPress={() => setShowCameraOptions(true)}
        >
          <View style={styles.cameraIconCircle}>
            <MaterialIcons name="camera-alt" size={36} color="#fff" />
          </View>
          <Text style={styles.cameraGridText}>Camera</Text>
        </Pressable>
      );
    }

    // All other items are photos
    const photo = recentPhotos[index - 1];
    if (!photo) return null;

    const isVideo = photo.node.type.includes('video');

    return (
      <Pressable
        style={styles.thumbnailContainer}
        onPress={() => selectPhoto(photo)}
      >
        <Image
          source={{ uri: photo.node.image.uri }}
          style={styles.thumbnail}
        />
        {isVideo && (
          <View style={styles.videoIndicator}>
            <Ionicons name="play-circle" size={32} color="#fff" />
            {photo.node.image.playableDuration && (
              <Text style={styles.videoDuration}>
                {Math.floor(photo.node.image.playableDuration)}s
              </Text>
            )}
          </View>
        )}
      </Pressable>
    );
  };

  if (!visible) return null;

  const gridData = [{ id: 'camera' }, ...recentPhotos.map((_, idx) => ({ id: `photo-${idx}` }))];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: theme.backgroundColorSecondary }]}>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color={theme.color} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: theme.color }]}>Add Story</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Gallery Grid */}
        {isLoadingGallery ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00a2e8" />
            <Text style={[styles.loadingText, { color: theme.color }]}>
              Loading gallery...
            </Text>
          </View>
        ) : (
          <FlatList
            data={gridData}
            keyExtractor={(item) => item.id}
            renderItem={renderGridItem}
            numColumns={3}
            contentContainerStyle={styles.galleryList}
            showsVerticalScrollIndicator={false}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.5}
            onMomentumScrollBegin={handleMomentumScrollBegin}
            ListFooterComponent={
              isLoadingMore ? (
                <View style={styles.loadMoreContainer}>
                  <ActivityIndicator size="small" color="#00a2e8" />
                </View>
              ) : null
            }
          />


        )}

        {/* Camera Options Modal */}
        <Modal
          visible={showCameraOptions}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowCameraOptions(false)}
        >
          <Pressable
            style={styles.optionsOverlay}
            onPress={() => setShowCameraOptions(false)}
          >
            <View style={[styles.optionsContainer, { backgroundColor: theme.backgroundColor }]}>
              <Text style={[styles.optionsTitle, { color: theme.color }]}>
                Choose Camera Mode
              </Text>

              <Pressable
                style={styles.optionButton}
                onPress={openCameraPhoto}
              >
                <View style={styles.optionIconContainer}>
                  <MaterialIcons name="camera-alt" size={28} color="#00a2e8" />
                </View>
                <View style={styles.optionTextContainer}>
                  <Text style={[styles.optionTitle, { color: theme.color }]}>
                    Take Photo
                  </Text>
                  <Text style={styles.optionSubtitle}>
                    Capture a photo for your story
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#999" />
              </Pressable>

              <Pressable
                style={styles.optionButton}
                onPress={openCameraVideo}
              >
                <View style={styles.optionIconContainer}>
                  <MaterialIcons name="videocam" size={28} color="#FF3B30" />
                </View>
                <View style={styles.optionTextContainer}>
                  <Text style={[styles.optionTitle, { color: theme.color }]}>
                    Record Video
                  </Text>
                  <Text style={styles.optionSubtitle}>
                    Record up to 20 seconds
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#999" />
              </Pressable>

              <Pressable
                style={styles.cancelButton}
                onPress={() => setShowCameraOptions(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
            </View>
          </Pressable>
        </Modal>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: Platform.OS === 'ios' ? 50 : 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  closeButton: {
    padding: 4,
    width: 40,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  galleryList: {
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 20,
  },
  cameraGridItem: {
    width: THUMBNAIL_SIZE,
    height: THUMBNAIL_SIZE,
    margin: 5,
    borderRadius: 8,
    backgroundColor: '#00a2e8',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  cameraIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  cameraGridText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  thumbnailContainer: {
    width: THUMBNAIL_SIZE,
    height: THUMBNAIL_SIZE,
    margin: 5,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  videoIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  videoDuration: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    color: '#fff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 12,
    fontWeight: '600',
  },
  // Camera Options Modal Styles
  optionsOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionsContainer: {
    width: '85%',
    borderRadius: 16,
    padding: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  optionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 162, 232, 0.1)',
    marginBottom: 12,
  },
  optionIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 162, 232, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  optionTextContainer: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  optionSubtitle: {
    fontSize: 13,
    color: '#999',
  },
  cancelButton: {
    marginTop: 8,
    padding: 16,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#999',
    fontWeight: '600',
  },
  loadMoreContainer: {
    padding: 20,
    alignItems: 'center',
  },
});

export default StoryUploadCamera;
