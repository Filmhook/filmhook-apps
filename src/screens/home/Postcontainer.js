import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  Modal,
  PermissionsAndroid,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  View,
} from 'react-native';
import { createThumbnail } from 'react-native-create-thumbnail';
// import DocumentPicker from 'react-native-document-picker';
import FastImage from '@d11/react-native-fast-image';
import RNFS from 'react-native-fs';
import GetLocation from 'react-native-get-location';
import ImagePicker from 'react-native-image-crop-picker';
import { PERMISSIONS, request } from 'react-native-permissions';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
// import Icon from 'react-native-vector-icons/FontAwesome';
// import Feather from 'react-native-vector-icons/Ionicons.js';
import Feather from '@react-native-vector-icons/feather';
import FontAwesome from '@react-native-vector-icons/fontawesome';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import Video from 'react-native-video';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import eventEmitter from '../../legacy/Screens/EventEmitter';
import { usePostStore } from '../../state/zustand/usePostStore';
import { ThemeContext } from '../../theme/ThemeProvider';
const { width, height } = Dimensions.get('window');
// const audioRecorderPlayer = new AudioRecorderPlayer();
const requestPermissions = async () => {
  if (Platform.OS === 'android') {
    try {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      ]);

      const allGranted = Object.values(granted).every(
        result => result === PermissionsAndroid.RESULTS.GRANTED,
      );

      if (!allGranted) {
        return true;
      }
    } catch (err) {
      console.log(err);
      return false;
    }
  }
  return true;
};

const Postcontainer = ({ route }) => {
  const {
    selectedUsers = [],
    selectedUserNames = [],
    media,
    linkStory, sharedPostId, userId, deepLink, postidud, postFileId, postDescription
  } = route.params || {};
  console.log("taggeduser", selectedUsers)
  console.log("taggedusername", selectedUserNames)

  const [postIdUd, setpostIdUd] = useState(postidud);
  const [originalTaggedUsers, setOriginalTaggedUsers] = useState([]);
  const [taggedUsers, setTaggedUsers] = useState([]);
  const [taggedUserNames, setTaggedUserNames] = useState([]);
  const [deletedTaggedUserIds, setDeletedTaggedUserIds] = useState([]);
  const [newlyAddedTaggedUserIds, setNewlyAddedTaggedUserIds] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);

  const prevSelectedUsersRef = useRef(null);
  const prevSelectedUserNamesRef = useRef(null);

  const uniqueTags = (ids, names) => {
    const seen = new Set();
    const finalIds = [];
    const finalNames = [];

    ids.forEach((id, index) => {
      if (!seen.has(id)) {
        seen.add(id);
        finalIds.push(id);
        finalNames.push(names[index]);
      }
    });

    return { finalIds, finalNames };
  };

  const hasArrayChanged = (prev, current) => {
    if (!prev && current.length > 0) return true;
    if (!prev || prev.length !== current.length) return true;

    if (typeof current[0] === 'object') {
      return JSON.stringify(prev) !== JSON.stringify(current);
    }

    return prev.some((item, index) => item !== current[index]);
  };

  useEffect(() => {
    const usersChanged = hasArrayChanged(prevSelectedUsersRef.current, selectedUsers);
    const namesChanged = hasArrayChanged(prevSelectedUserNamesRef.current, selectedUserNames);

    if (!usersChanged && !namesChanged) {
      console.log("⏭️ Skipping - no changes detected");
      return;
    }

    prevSelectedUsersRef.current = selectedUsers;
    prevSelectedUserNamesRef.current = selectedUserNames;

    // ✅ Handle empty selectedUsers in edit mode
    if (postIdUd && (!selectedUsers || selectedUsers.length === 0)) {
      if (!isInitialized) {
        // Post originally has no tagged users
        setOriginalTaggedUsers([]);
        setTaggedUsers([]);
        setTaggedUserNames([]);
        setIsInitialized(true);
        console.log("💾 Post has no original tagged users");
      }
      return;
    }

    if (!selectedUsers || selectedUsers.length === 0) {
      console.log("⚠️ No selected users");
      return;
    }

    console.log("🔄 Processing tagged users:", selectedUsers);

    let ids, names;

    if (typeof selectedUsers[0] === 'object' && selectedUsers[0]?.userId) {
      console.log("📦 Format: Objects from API");
      ids = selectedUsers.map(u => u.userId);
      names = selectedUsers.map(u => (u.username || "").replace("@", "").trim());
    } else {
      console.log("📦 Format: Arrays from Tagpeople");
      ids = selectedUsers;
      names = selectedUserNames.map(name => (name || "").replace("@", "").trim());
    }

    const { finalIds, finalNames } = uniqueTags(ids, names);
    console.log("✅ Final IDs:", finalIds);
    console.log("✅ Final Names:", finalNames);

    if (postIdUd) {
      // ==================== EDIT MODE ====================
      console.log("🔧 EDIT MODE");

      if (!isInitialized) {
        // Store original (could be empty array)
        setOriginalTaggedUsers([...finalIds]);
        setIsInitialized(true);
        console.log("💾 Stored original tagged users:", finalIds);
      }

      setTaggedUsers([...finalIds]);
      setTaggedUserNames([...finalNames]);

    } else {
      // ==================== NEW POST MODE ====================
      console.log("🆕 NEW POST MODE");

      setTaggedUsers(prev => {
        const combined = [...prev, ...finalIds];
        return [...new Set(combined)];
      });

      setTaggedUserNames(prev => {
        const combined = [...prev, ...finalNames];
        return combined.filter((name, index) => combined.indexOf(name) === index);
      });
    }
  }, [selectedUsers, selectedUserNames, postIdUd, isInitialized]);


  useEffect(() => {
    if (!postIdUd || !isInitialized) return;

    // If original was empty, ALL current users are newly added
    if (originalTaggedUsers.length === 0) {
      setNewlyAddedTaggedUserIds([...taggedUsers]);
      setDeletedTaggedUserIds([]);
      console.log("✨ All users are newly added (post had no original tags):", taggedUsers);
      return;
    }

    // Normal case: calculate differences
    const deleted = originalTaggedUsers.filter(originalId =>
      !taggedUsers.includes(originalId)
    );

    const newlyAdded = taggedUsers.filter(currentId =>
      !originalTaggedUsers.includes(currentId)
    );

    setDeletedTaggedUserIds(deleted);
    setNewlyAddedTaggedUserIds(newlyAdded);

    console.log("🗑️ Deleted user IDs:", deleted);
    console.log("✨ Newly added user IDs:", newlyAdded);
  }, [taggedUsers, originalTaggedUsers, postIdUd, isInitialized]);


  const handleRemoveTaggedUser = (index) => {
    setTaggedUsers(prev => prev.filter((_, i) => i !== index));
    setTaggedUserNames(prev => prev.filter((_, i) => i !== index));
  };


  // const postIdRef = useRef(postIdUd);
  // console.log("postid",postIdUd)
  // useEffect(() => {
  //   if (postIdUd) postIdRef.current = postIdUd;
  // }, [postIdUd]);
  const { setSaveUserPost, setIsUploading } = usePostStore(s => s);
  const [recordSecs, setRecordSecs] = useState(0);
  const [recordTime, setRecordTime] = useState('00:00:00');
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [filePath, setFilePath] = useState('');
  const [isPaused, setIsPaused] = useState(false);
  const [description, setDescription] = useState(postDescription || '');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const navigation = useNavigation();

  const [isLoading, setIsLoading] = useState(false);
  const { backgroundColor, color } = useContext(ThemeContext)

  const [postVisibility, setPostVisibility] = useState('Public');
  const [isVisibilityDropdownOpen, setIsVisibilityDropdownOpen] = useState(false);
  const [deletedFileIds, setDeletedFileIds] = useState([]);

  // useEffect(() => {
  //   let interval;
  //   if (isRecording) {
  //     interval = setInterval(() => {
  //       setRecordSecs(prevSecs => prevSecs + 1);
  //       setRecordTime(audioRecorderPlayer.mmssss(recordSecs * 1000));
  //     }, 1000);
  //   } else if (!isRecording && recordSecs !== 0) {
  //     clearInterval(interval);
  //   }
  //   return () => clearInterval(interval);
  // }, [isRecording, recordSecs]);


  // const onStartPlay = async () => {
  //   setIsPlaying(true);
  //   await audioRecorderPlayer.startPlayer(filePath);
  //   audioRecorderPlayer.addPlayBackListener(e => {
  //     if (e.currentPosition === e.duration) {
  //       audioRecorderPlayer.stopPlayer();
  //       setIsPlaying(false);
  //     }
  //   });
  // };

  // const onPausePlay = async () => {
  //   await audioRecorderPlayer.pausePlayer();
  // };

  // const onStopPlay = async () => {
  //   setIsPlaying(false);
  //   await audioRecorderPlayer.stopPlayer();
  //   audioRecorderPlayer.removePlayBackListener();
  // };
  useEffect(() => {
    // Generate thumbnails for videos if missing
    const generateThumbnails = async () => {
      if (!selectedMedia.length) return;

      const updated = await Promise.all(
        selectedMedia.map(async (item) => {
          if (item.type.includes('video') && !item.thumbnail) {
            try {
              const { path } = await createThumbnail({
                url: item.uri,
                timeStamp: 1000,
              });
              return { ...item, thumbnail: path };
            } catch (error) {
              console.log('Thumbnail error:', error);
              return item;
            }
          }
          return item;
        })
      );
      setSelectedMedia(updated);
    };

    generateThumbnails();
  }, [postIdUd, media, postFileId, selectedMedia]); // Only run when these change

  // const [selectedMedia, setSelectedMedia] = useState(media || []);
  const [link, setLink] = useState(linkStory || '');
  const [isLinkModalVisible, setLinkModalVisible] = useState(false);
  const [data, setData] = useState('');

  const [selectedMedia, setSelectedMedia] = useState(() => {
    if (postIdUd && media && media.length > 0) {
      return media.map((item, index) => ({
        ...item,
        id: postFileId[index], // Use the corresponding fileId from the array
        fileId: postFileId[index], // Store both id and fileId for consistency
        name: `existing_file_${index}`,
        isExisting: true,
      }));
    }
    return media || [];
  });


  // const handleOpenModal = async () => {
  //   try {
  //     const res = await DocumentPicker.pick({
  //       type: [DocumentPicker.types.images, DocumentPicker.types.video],
  //       allowMultiSelection: true,
  //     });

  //     if (res) {
  //       const mediaWithThumbnails = await Promise.all(
  //         res.map(async (item) => {
  //           const mediaItem = {
  //             ...item,
  //             isExisting: false, // Mark as new file
  //           };

  //           if (item.type.includes('video')) {
  //             try {
  //               const thumbnail = await createThumbnail({ url: item.uri });
  //               return { ...mediaItem, thumbnail: thumbnail.path };
  //             } catch (error) {
  //               console.log('Failed to generate thumbnail:', error);
  //               return mediaItem;
  //             }
  //           }
  //           return mediaItem;
  //         })
  //       );

  //       // Add to existing media instead of replacing
  //       setSelectedMedia(prevMedia => [...prevMedia, ...mediaWithThumbnails]);
  //       console.log('📁 New files added from gallery:', mediaWithThumbnails.length);
  //     }
  //   } catch (err) {
  //     if (!DocumentPicker.isCancel(err)) {
  //       console.log('Error picking media file:', err);
  //     }
  //   }
  // };

  const openCamera = () => {
    ImagePicker.openCamera({
      mediaType: 'photo',
      compressImageQuality: 1,
    })
      .then(image => {
        let generateName = image.path.split('/')[image.path.split('/')?.length - 1];
        setSelectedMedia(prevMedia => [
          ...prevMedia,
          {
            uri: "file://" + image.path,
            type: image.mime,
            name: generateName,
            isExisting: false, // Mark as new file
          },
        ]);
        console.log('📷 New camera image added:', generateName);
      })
      .catch(error => {
        console.log('ImagePicker Error: ', error);
      });
  };

  const handleRemoveImage = (index) => {
    const mediaToRemove = selectedMedia[index];

    if (mediaToRemove.isExisting && (mediaToRemove.id || mediaToRemove.fileId)) {
      const fileIdToDelete = mediaToRemove.id || mediaToRemove.fileId;
      setDeletedFileIds(prevIds => [...prevIds, fileIdToDelete]);
      console.log('Marking file for deletion:', fileIdToDelete);
    }

    // Remove from the current media array
    const updatedMedia = selectedMedia.filter((_, i) => i !== index);
    setSelectedMedia(updatedMedia);
  };



  const handleAddLink = () => {
    setLinkModalVisible(true);
  };

  const handleSaveLink = () => {
    setLinkModalVisible(false);
  };



  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState(null);

  useEffect(() => {
    requestLocationPermission();
  });

  const requestLocationPermission = async () => {
    try {
      let permission;
      if (Platform.OS === 'ios') {
        permission = PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
      } else {
        permission = PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
      }

      const result = await request(permission);
      if (result === 'granted') {
        getLocation();
      } else {
        console.log('Location permission denied');
      }
    } catch (error) {
      console.log('Error requesting location permission', error);
    }
  };

  const getLocation = () => {
    setLoading(true);
    setError(null);

    GetLocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 60000,
    })
      .then(location => {
        setLoading(false);
        setLocation(location);
        fetchAddress(location.latitude, location.longitude);
        console.log(location.latitude, location.longitude);
      })
      .catch(error => {
        setLoading(false);
        setError(error);
        console.log('Error getting location', error);
      });
  };

  const fetchAddress = async (latitude, longitude) => {
    const API_KEY = 'AIzaSyBgODGGAZDPgnGCEG31x3kOEtYaTTMz9rE';
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${API_KEY}`;

    try {
      const response = await axios.get(url);
      const address = response.data.results[4].formatted_address;
      setAddress(address);
    } catch (error) {
      console.log('Error fetching address:', error);
    }
  };

  const handlePost = async () => {
    setIsLoading(true);
    setIsUploading(true);

    const userId = await AsyncStorage.getItem('userId');

    if (!postIdUd && selectedMedia.length === 0) {
      setIsLoading(false);
      setIsUploading(false);
      Alert.alert('Error', 'Please select at least one media file.');
      return;
    }

    const formData = new FormData();

    formData.append('userId', userId);
    formData.append('description', description.trim());

    if (postIdUd) {
      // ==================== EDIT MODE ====================

      // ✅ Only send NEWLY ADDED tagged users (not existing ones)
      if (newlyAddedTaggedUserIds && newlyAddedTaggedUserIds.length > 0) {
        newlyAddedTaggedUserIds.forEach((id, index) => {
          formData.append(`taggedUsers[${index}]`, id);
        });
        console.log('📤 Sending newly added tagged users:', newlyAddedTaggedUserIds);
      } else {
        console.log('✅ No new tagged users to send');
      }

      // Send deleted tagged users
      if (deletedTaggedUserIds && deletedTaggedUserIds.length > 0) {
        deletedTaggedUserIds.forEach((id, index) => {
          formData.append(`deletedTaggedUserIds[${index}]`, id);
        });
        console.log('🗑️ Sending deleted tagged users:', deletedTaggedUserIds);
      }

      formData.append('postId', postIdUd);

      if (deletedFileIds.length > 0) {
        deletedFileIds.forEach((fileId, index) => {
          formData.append(`deletedFileIds[${index}]`, fileId);
        });
        console.log('🗑️ Sending deleted file IDs:', deletedFileIds);
      }

    } else {
      // ==================== NEW POST MODE ====================

      // ✅ Send ALL tagged users for new post
      if (taggedUsers && taggedUsers.length > 0) {
        taggedUsers.forEach((id, index) => {
          formData.append(`taggedUsers[${index}]`, id);
        });
        console.log('📤 Sending all tagged users for new post:', taggedUsers);
      }
    }

    formData.append('postLinkUrl', link.trim());
    formData.append('address', address || '');

    if (location) {
      formData.append('latitude', location.latitude);
      formData.append('longitude', location.longitude);
    }

    formData.append('privateOrPublic', postVisibility === 'Private');

    // Process media files - only send NEW files to the server
    let newFileIndex = 0;
    for (let index = 0; index < selectedMedia.length; index++) {
      const media = selectedMedia[index];

      if (media.isExisting) {
        console.log('⏭️ Skipping existing file:', media.uri);
        continue;
      }

      const isRemoteFile = media.uri.startsWith('http://') || media.uri.startsWith('https://');

      if (isRemoteFile) {
        try {
          console.log('📥 Downloading new remote file:', media.uri);

          const fileName = `downloaded_${Date.now()}_${newFileIndex}.${media.type?.includes('video') ? 'mp4' : 'jpg'}`;
          const downloadDest = `${RNFS.CachesDirectoryPath}/${fileName}`;

          const downloadResult = await RNFS.downloadFile({
            fromUrl: media.uri,
            toFile: downloadDest,
            background: true,
            discretionary: true,
          }).promise;

          if (downloadResult.statusCode === 200) {
            formData.append(`files[${newFileIndex}]`, {
              uri: `file://${downloadDest}`,
              type: media.type?.includes('video') ? 'video/mp4' : 'image/jpeg',
              name: fileName,
            });
            newFileIndex++;
            console.log('✅ Downloaded and added:', fileName);
          } else {
            throw new Error('Download failed');
          }
        } catch (error) {
          setIsLoading(false);
          Alert.alert('Error', `Failed to process remote file: ${error.message}`);
          return;
        }
      } else {
        formData.append(`files[${newFileIndex}]`, {
          uri: media.uri,
          type: media.type,
          name: media.name,
        });
        newFileIndex++;
        console.log('📤 Adding new local file:', media.name);
      }
    }

    if (filePath) {
      formData.append(`files[${newFileIndex}]`, {
        uri: filePath,
        name: 'audio.mp4',
        type: 'audio/mp4',
      });
    }

    try {
      const apiEndpoint = postIdUd ? 'user/post/updatePost' : 'user/post/savePost';
      console.log('🚀 Calling API:', apiEndpoint);

      const response = await privateAPI.post(apiEndpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.status === 200) {
        setIsLoading(false);
        setIsUploading(false);

        const responsePost = response.data?.data;
        const successMessage = postIdUd ? 'Post updated successfully' : 'Post created successfully';
        ToastAndroid.show(successMessage, ToastAndroid.SHORT);

        eventEmitter.emit('refreshPostfeedContainer');
        eventEmitter.emit("uploadFinished");

        if (responsePost && responsePost.postFiles) {
          setSaveUserPost(responsePost);
        } else {
          Alert.alert('Error', 'Invalid response from server');
        }

        selectedMedia.forEach(async (media, index) => {
          if (!media.isExisting && media.uri.startsWith('http')) {
            const fileName = `downloaded_${Date.now()}_${index}.${media.type?.includes('video') ? 'mp4' : 'jpg'}`;
            const filePath = `${RNFS.CachesDirectoryPath}/${fileName}`;
            try {
              await RNFS.unlink(filePath);
            } catch (e) {
              console.log('Clean up error:', e);
            }
          }
        });

        if (postIdUd) {
          navigation.goBack();
        } else {
          navigation.goBack();
        }

      }
      else {
        setIsLoading(false);
        Alert.alert('Failed to create post');
      }

    } catch (error) {
      setIsLoading(false);
      console.log('❌ Error with post:', error);
      console.log('❌ Error response:', error.response?.data);
      const errorMessage = postIdUd ? 'Error updating post' : 'Error creating post';
      Alert.alert(errorMessage, error.response?.data?.message || error.message);
    }
  };


  useEffect(() => {
    const fetchData = async () => {
      const userId = await AsyncStorage.getItem('userId');
      const url = 'user/getUserId';
      const data = {
        userId: userId,
      };
      try {
        const response = await privateAPI.post(url, data, {});
        console.log(response.data);
        setData(response.data.data);
      } catch (error) {
        console.log('Error:', error);
      }
    };

    fetchData();
  }, []);

  const handleCropFirst = async (imagePath) => {
    const cropped = await ImagePicker.openCropper({
      path: imagePath,
      cropping: true,
      hideBottomControls: false,
      freeStyleCropEnabled: true,
      showCropGuidelines: true,
      cropperToolbarTitle: 'Crop Image',
      cropperActiveWidgetColor: '#25D366',
      cropperToolbarColor: '#00A2E8',
      cropperStatusBarColor: '#075E54',
      cropperToolbarWidgetColor: '#FFFFFF',
      enableCenterCrop: true,
    });
    return cropped.path;
  };

  // const handleEditImage = async (index) => {
  //   try {
  //     const originalPath = selectedMedia[index].uri.replace("file://", "");
  //     const croppedPath = await handleCropFirst(originalPath);

  //     const result = await PhotoEditor.open({
  //       path: croppedPath,
  //       colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00'],
  //     });

  //     if (result) {
  //       console.log("Edited image:", result);
  //       const updatedMedia = [...selectedMedia];
  //       updatedMedia[index] = {
  //         ...updatedMedia[index],
  //         uri: "file://" + result,
  //       };
  //       setSelectedMedia(updatedMedia);
  //     }
  //   } catch (e) {
  //     console.log("Edit cancelled or failed:", e);
  //   }
  // };

  const [playingIndex, setPlayingIndex] = useState(null);

  const handleVideoToggle = (index) => {
    setPlayingIndex(prev => (prev === index ? null : index));
  };

  const renderItem = ({ item, index }) => {
    if (!item.uri) {
      return null;
    }
    const isVideo = item.type.includes('video');
    const isPlaying = playingIndex === index;
    const isUpdating = !!postIdUd; // Convert to boolean for clarity

    return (
      <View style={styles.postImageFullView}>
        {isVideo ? (
          <TouchableOpacity
            style={styles.thumbnailContainer}
            onPress={() => handleVideoToggle(index)}
            activeOpacity={1}
          >
            {isPlaying ? (
              <Video
                source={{ uri: item.uri }}
                style={styles.postImageFull}
                resizeMode="cover"
                paused={!isPlaying}
                repeat
                controls
                ignoreSilentSwitch="obey"
                onError={(error) => console.log('Video error:', error)}
                onLoadStart={() => console.log('Video loading start')}
                onLoad={() => console.log('Video loaded')}
                onBuffer={({ isBuffering }) => console.log('Buffering:', isBuffering)}
              />
            ) : (
              <>
                {item.thumbnail ? (
                  <FastImage
                    source={{ uri: item.thumbnail }}
                    style={styles.postImageFull}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={{
                    width: '100%',
                    height: '100%',
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: 'rgba(0,0,0,0.3)'
                  }}>
                    <ActivityIndicator size="large" color="#fff" />
                  </View>
                )}
                <View style={styles.playIconContainer}>
                  <MaterialDesignIcons name="play-arrow" size={50} color="#fff" />
                </View>
              </>
            )}
          </TouchableOpacity>
        ) : (
          <FastImage
            source={{ uri: item.uri }}
            style={styles.postImageFull}
          />
        )}

        <View style={styles.topIcons}>
          {/* Hide edit button completely when updating existing post */}
          {!isVideo && !isUpdating && (
            <TouchableOpacity
              // onPress={() => handleEditImage(index)}
              style={styles.editImageIcon}>
              <Text style={{ color: '#00a2e8', fontSize: 18, fontWeight: "600" }}>Edit</Text>
            </TouchableOpacity>
          )}

          {/* Always show remove button */}
          <TouchableOpacity
            onPress={() => handleRemoveImage(index)}
            style={styles.removeImageIcon}>
            <Feather name='close-sharp' size={25} color="#00a2e8" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const filteredMedia = selectedMedia.filter(item => item.uri);

  return (
    <ScrollView style={{ backgroundColor }}>
      <View style={styles.container}>
        <View style={styles.imageContainer}>
          <TouchableOpacity style={styles.profileImageWrapper}>
            <FastImage source={
              data?.userProfilePic && data.userProfilePic.trim() !== ''
                ? { uri: data.userProfilePic }
                : Images.profile3d
            } style={styles.profileImage} />
          </TouchableOpacity>
          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: color }]}>{data.userName}</Text>
            <Text style={[styles.userProfession, { color: color }]}>{data.professionNames}</Text>
            <Text style={{ color: color }}>{address}</Text>
          </View>
        </View>
        <View style={{
          flexDirection: "row",
          width: "100%",
          flexWrap: "wrap",
          marginLeft: 6,
          marginTop: responsiveHeight(1.5)
        }}>
          {taggedUserNames.map((name, index) => (
            <View
              key={index}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: '#E0F7FA',
                borderRadius: 15,
                paddingHorizontal: 8,
                paddingVertical: 4,
                margin: 4,
              }}>
              <Text
                style={{
                  color: 'blue',
                  fontSize: responsiveHeight(2),
                  fontWeight: '500',
                }}>
                @{name.trim()}
              </Text>

              <TouchableOpacity onPress={() => handleRemoveTaggedUser(index)}>
                <Text style={{
                  color: 'red',
                  fontSize: responsiveHeight(2),
                  marginLeft: 6,
                  fontWeight: '600'
                }}>
                  ✕
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={styles.textInputWrapper}>
          <TextInput
            placeholder="Write something about this ..."
            placeholderTextColor={'black'}
            multiline={true}
            value={description}
            onChangeText={setDescription}
            style={styles.textInput}
          />
        </View>
        {link ? (
          <View style={styles.linkContainer}>
            <Text style={[styles.linkText, { color: color }]}>{link}</Text>
            <TouchableOpacity
              onPress={() => setLink('')}
              style={styles.removeLinkButton}>
              <FontAwesome name="trash" size={30} color="#900" />
            </TouchableOpacity>
          </View>
        ) : null}
        <FlatList
          data={filteredMedia}
          renderItem={renderItem}
          keyExtractor={(item, index) => `${item.uri}_${index}`}
          horizontal
          pagingEnabled
          onMomentumScrollBegin={() => setPlayingIndex(null)}
          showsHorizontalScrollIndicator={false}
        />

        {filePath ? (
          <View style={styles.playbackContainer}>
            <TouchableOpacity
              style={isPlaying ? styles.stopButton : styles.playButton}
            // onPress={isPlaying ? onStopPlay : onStartPlay}
            >
              <FontAwesome
                name={isPlaying ? 'stop' : 'play'}
                size={responsiveFontSize(2)}
                color="#fff"
              />
            </TouchableOpacity>
          </View>
        ) : null}
        <View style={styles.iconRow}>
          <TouchableOpacity
            style={styles.iconWrapper}
            onPress={() => openCamera()}>
            <FastImage
              style={styles.icon}
              source={Images.cameralight}
            />
          </TouchableOpacity>
          <TouchableOpacity
            // onPress={handleOpenModal}
            style={styles.iconWrapper}>
            <FastImage
              style={styles.icon}
              source={Images.photos3d}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('Tagpeople', {
              fromScreen: 'Postcontainer',
              currentTaggedUsers: taggedUsers,
              currentTaggedUserNames: taggedUserNames,
              isEditMode: !!postIdUd
            })}
            style={{
              width: responsiveWidth(13),
              height: responsiveHeight(6), bottom: responsiveHeight(0.7)
            }}
          >
            <FastImage
              style={{
                height: '90%',
                width: '90%',
              }}
              source={Images.tag}
              resizeMode='stretch' />
          </TouchableOpacity>

          <View style={styles.dropdownWrapper}>
            <TouchableOpacity
              style={styles.dropdownButton}
              onPress={() => setIsVisibilityDropdownOpen(!isVisibilityDropdownOpen)}>
              <View style={styles.dropdownButtonText}>
                <Image source={postVisibility == "Private" ? Images.lock : Images.worldlight} style={{ width: 20, height: 20 }} />
              </View>
              <FontAwesome name={isVisibilityDropdownOpen ? "chevron-up" : "chevron-down"} size={12} color="#333" />
            </TouchableOpacity>
            {isVisibilityDropdownOpen && (
              <View style={styles.dropdownList}>
                <TouchableOpacity
                  style={styles.dropdownItem}
                  onPress={() => {
                    setPostVisibility('Public');
                    setIsVisibilityDropdownOpen(false);
                  }}>

                  <Image source={Images.worldlight} style={{ width: 20, height: 20 }} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.dropdownItem}
                  onPress={() => {
                    setPostVisibility('Private');
                    setIsVisibilityDropdownOpen(false);
                  }}>
                  <Image source={Images.lock} style={{ width: 20, height: 20 }} />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
        <TouchableOpacity style={styles.postButton} onPress={handlePost}>
          {isLoading ? (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <ActivityIndicator size="small" color="white" />
              <Text style={[styles.postButtonText, { marginLeft: 8 }]}>
                {postIdUd ? 'Updating...' : 'Posting...'}
              </Text>
            </View>
          ) : (
            <Text style={styles.postButtonText}>
              {postIdUd ? 'Update' : 'Post'}
            </Text>
          )}
        </TouchableOpacity>

      </View>
      <Modal visible={isLinkModalVisible} transparent={true}>
        <View style={styles.modalContent}>
          <TextInput
            placeholder="Enter link"
            placeholderTextColor={'black'}
            value={link}
            onChangeText={setLink}
            style={styles.modalTextInput}
          />
          <View style={styles.modalButtons}>
            <TouchableOpacity
              onPress={() => setLinkModalVisible(false)}
              style={{
                padding: responsiveWidth(2),
                backgroundColor: 'black',
                borderRadius: responsiveWidth(1),
              }}>
              <Text style={{ color: "white" }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSaveLink}
              style={styles.modalButton}>
              <Text style={{ color: "white" }}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </ScrollView>
  );
};

export default Postcontainer;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  profileImageWrapper: {
    borderRadius: responsiveHeight(4),
    width: responsiveWidth(12),
    height: responsiveHeight(6),
    top: responsiveHeight(0.5),
    left: responsiveWidth(1.5),
  },
  profileImage: {
    height: '100%',
    width: '100%',
    borderRadius: responsiveHeight(5),
  },
  imageContainer: {
    flexDirection: 'row',
    marginLeft: responsiveWidth(3),
    marginTop: responsiveHeight(2),
    backgroundColor: 'white',
    borderRadius: responsiveHeight(5),
    width: responsiveWidth(15),
    height: responsiveHeight(7),
    shadowColor: 'blue',
    shadowOffset: { width: 0, height: 0.1 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 10,
  },
  userInfo: {
    flexDirection: 'column',
    width: responsiveWidth(78),
    left: responsiveWidth(5),
    height: 70,
    // backgroundColor: 'red'
  },
  userName: {

    fontSize: responsiveHeight(2),
    fontWeight: '600',
  },
  userProfession: {
    color: 'black',
    fontWeight: '400',
  },
  textInputWrapper: {
    left: responsiveWidth(1.5),
  },
  textInput: {
    width: responsiveWidth(93),
    color: 'black',
    paddingTop: 30,
  },
  postImageWrapper: {
    width: responsiveWidth(100),
    height: responsiveHeight(60),
    borderWidth: responsiveWidth(0.2),
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  postImageTouchable: {
    width: '100%',
    height: '100%',
  },
  postImage: {
    width: responsiveWidth(30),
    height: responsiveHeight(20),
    margin: responsiveWidth(1),
  },
  iconRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  iconWrapper: {
    width: responsiveWidth(9),
    height: responsiveHeight(4),
  },
  audioButtonRecording: {
    padding: 10,
    backgroundColor: 'green',
    borderRadius: 50,
  },
  icon: {
    height: '100%',
    width: '100%',
  },
  postButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#00A2E8',
    paddingHorizontal: 20,
    height: 40,
    borderRadius: 8,
    alignSelf: 'flex-end',   // ✅ moves button to the right naturally
    marginRight: 10,         // optional
  },
  postButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },

  postImageFullView: {
    alignItems: 'center',
    justifyContent: 'center',
    // borderWidth: responsiveWidth(0.2),
    borderRadius: responsiveWidth(1),
    margin: responsiveWidth(2),
    position: 'relative',
  },
  postImageFull: {
    width: responsiveWidth(95.5),
    height: responsiveHeight(60),
    borderRadius: responsiveWidth(1),
  },
  topIcons: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
  },
  editImageIcon: {
    marginRight: 10,
    backgroundColor: 'white',
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: "rgba(0,0,0, 0.1)"
  },
  removeImageIcon: {
    backgroundColor: 'white',
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 5,
    borderWidth: 2,
    borderColor: "rgba(0,0,0, 0.1)"
  },
  thumbnailContainer: {
    position: 'relative',
  },
  playIconContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -25 }, { translateY: -25 }],
  },
  postImageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: responsiveWidth(2),
  },
  postImageGridItem: {
    width: '31%',
    marginBottom: responsiveWidth(2),
    position: 'relative',
  },
  postImageGridImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: responsiveWidth(1),
  },
  removeImageOverlay: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 50,
    padding: 5,
  },
  // removeImageIcon: {
  //   position: 'absolute',
  //   top: responsiveHeight(2),
  //   right: responsiveWidth(2),
  //   backgroundColor: 'rgba(255, 255, 255, 0.7)',
  //   borderRadius: 50,
  // },
  linkContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: responsiveWidth(1),
    margin: responsiveWidth(2),
    borderRadius: responsiveWidth(1),
    gap: 4
  },
  linkText: {
    fontSize: responsiveFontSize(2),
    color: '#00A2E8',
    width: "95%",
    backgroundColor: 'lightblue',
    borderRadius: 5,
    paddingHorizontal: 4
  },
  removeLinkButton: {
    // padding: responsiveWidth(1),
    // backgroundColor: 'red',
    borderRadius: responsiveWidth(1),
  },
  modalContent: {
    backgroundColor: '#e2e9eb',
    marginTop: responsiveHeight(35),
    padding: responsiveWidth(5),
    borderRadius: responsiveWidth(1),
  },
  modalTextInput: {
    width: '100%',
    color: 'black',
    padding: responsiveWidth(2),
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: responsiveWidth(1),
    marginBottom: responsiveHeight(2),
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  modalButton: {
    padding: responsiveWidth(2),
    backgroundColor: '#00A2E8',
    borderRadius: responsiveWidth(1),
  },
  recordingText: {
    fontSize: 18,
    marginBottom: 20,
  },
  startButton: {
    backgroundColor: 'green',
    padding: 15,
    borderRadius: 10,
  },
  stopButton: {
    backgroundColor: 'red',
    padding: 15,
    borderRadius: 10,
  },
  playButton: {
    backgroundColor: 'blue',
    padding: 10,
    borderRadius: 10,
  },
  pauseButton: {
    backgroundColor: 'orange',
    padding: 10,
    borderRadius: 10,
  },
  resumeButton: {
    backgroundColor: 'purple',
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
  },
  playbackContainer: {
    marginTop: 20,
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexDirection: 'row',
    width: responsiveWidth(95),
  },
  filePathText: {
    fontSize: 16,
  },
  recordingIndicatorContainer: {
    position: 'absolute',
    top: responsiveHeight(2),
    right: responsiveWidth(2),
    backgroundColor: 'green',
    padding: responsiveWidth(1),
    borderRadius: 5,
    flexDirection: 'row', // Align the icon and text in a row
    alignItems: 'center',
  },
  recordingIndicatorText: {
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
    color: 'black',
  },
  title: {
    fontSize: 24,
    marginBottom: 16,
  },
  dropdownWrapper: {
    position: 'relative',
    width: responsiveWidth(20),
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(1),
    backgroundColor: '#f0f0f0',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  dropdownButtonText: {
    fontSize: responsiveFontSize(1.8),
    color: '#333',
    marginRight: 5,
  },
  dropdownList: {
    position: 'absolute',
    top: -50,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ddd',
    marginTop: 2,
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  dropdownItem: {
    paddingVertical: responsiveHeight(1.5),
    paddingHorizontal: responsiveWidth(3),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dropdownItemText: {
    fontSize: responsiveFontSize(1.8),
    color: '#333',
  },
});


// import React from 'react'
// import { StyleSheet, Text, View } from 'react-native'

// const Postcontainer = () => {
//   return (
//     <View>
//       <Text>bvdfbhfhntgjhngjnyj</Text>
//     </View>
//   )
// }

// export default Postcontainer

// const styles = StyleSheet.create({})