import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Feather from '@react-native-vector-icons/feather';
import FontAwesome from '@react-native-vector-icons/fontawesome';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  Switch,
  ToastAndroid
} from 'react-native';
import { createThumbnail } from 'react-native-create-thumbnail';
import RNFS from 'react-native-fs';
import GetLocation from 'react-native-get-location';
import ImageCropPicker from 'react-native-image-crop-picker';
import { PERMISSIONS, request } from 'react-native-permissions';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth
} from 'react-native-responsive-dimensions';
import Video from 'react-native-video';
import privateAPI from '../../api/privateAPI';
import UserHeader from '../../components/profiledata/UserHeader';
import { Pressable, ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { UserServices } from '../../hooks/services';
import eventEmitter from '../../legacy/Screens/EventEmitter';
import { usePostStore } from '../../state/zustand/usePostStore';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId, pickImage } from '../../utils/utils';

const Postcontainer = ({ route }) => {
  const {
    selectedUsers = [],
    selectedUserNames = [],
    media,
    linkStory, postidud, postFileId, postDescription
  } = route.params || {};

  const [originalTaggedUsers, setOriginalTaggedUsers] = useState([]);
  const [taggedUsers, setTaggedUsers] = useState([]);
  const [taggedUserNames, setTaggedUserNames] = useState([]);
  const [deletedTaggedUserIds, setDeletedTaggedUserIds] = useState([]);
  const [newlyAddedTaggedUserIds, setNewlyAddedTaggedUserIds] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const { setSaveUserPost, setIsUploading } = usePostStore(s => s);
  const [description, setDescription] = useState(postDescription || '');
  const prevSelectedUsersRef = useRef(null);
  const prevSelectedUserNamesRef = useRef(null);
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { color } = useContext(ThemeContext)
  const [postVisibility, setPostVisibility] = useState('Public');
  const [isVisibilityDropdownOpen, setIsVisibilityDropdownOpen] = useState(false);
  const [deletedFileIds, setDeletedFileIds] = useState([]);
  const [link, setLink] = useState(linkStory || '');
  const [isLinkModalVisible, setLinkModalVisible] = useState(false);
  const [data, setData] = useState('');
  const [review, setReview] = useState(null);
  const [userType, setUserType] = useState('')
  const [playingVideoIndex, setPlayingVideoIndex] = useState(null);
  const [includeLocation, setIncludeLocation] = useState(false);


  const filePath = '';
  const postIdUd = postidud;

  const [selectedMedia, setSelectedMedia] = useState(() => {
    if (postidud && media && media.length > 0) {
      return media.map((item, index) => ({
        ...item,
        id: postFileId[index],
        fileId: postFileId[index],
        name: `existing_file_${index}`,
        isExisting: true,
      }));
    }
    return media || [];
  });
  const navigation = useNavigation();
  const handlePickImage = async (source) => {
    await requestAppPermission();
    const result = await pickImage(source);
    if (result.success && result.assets) {
      const newMedia = result.assets.map((asset) => ({
        uri: asset.uri,
        type: asset.type,
        name: asset.fileName,
        fileName: asset.fileName,
        fileSize: asset.fileSize,
        width: asset.width,
        height: asset.height,
        originalPath: asset.originalPath,
        isExisting: false,
      }));

      setSelectedMedia(prev => [...prev, ...newMedia]);
    } else if (result.cancelled) {
      console.log('User cancelled picker');
    } else if (result.error) {
      Alert.alert('Error', result.error);
    }
  };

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
      return;
    }

    prevSelectedUsersRef.current = selectedUsers;
    prevSelectedUserNamesRef.current = selectedUserNames;

    if (postidud && (!selectedUsers || selectedUsers.length === 0)) {
      if (!isInitialized) {
        setOriginalTaggedUsers([]);
        setTaggedUsers([]);
        setTaggedUserNames([]);
        setIsInitialized(true);
      }
      return;
    }

    if (!selectedUsers || selectedUsers.length === 0) {
      return;
    }
    let ids, names;

    if (typeof selectedUsers[0] === 'object' && selectedUsers[0]?.userId) {
      ids = selectedUsers.map(u => u.userId);
      names = selectedUsers.map(u => (u.username || "").replace("@", "").trim());
    } else {
      ids = selectedUsers;
      names = selectedUserNames.map(name => (name || "").replace("@", "").trim());
    }

    const { finalIds, finalNames } = uniqueTags(ids, names);
    if (postidud) {
      console.log("🔧 EDIT MODE");

      if (!isInitialized) {
        setOriginalTaggedUsers([...finalIds]);
        setIsInitialized(true);
      }
      setTaggedUsers([...finalIds]);
      setTaggedUserNames([...finalNames]);
    } else {
      setTaggedUsers(prev => {
        const combined = [...prev, ...finalIds];
        return [...new Set(combined)];
      });
      setTaggedUserNames(prev => {
        const combined = [...prev, ...finalNames];
        return combined.filter((name, index) => combined.indexOf(name) === index);
      });
    }
  }, [selectedUsers, selectedUserNames, postidud, isInitialized]);

  useEffect(() => {
    const getReview = async () => {
      try {
        const userId = await getUserId();
        const response = await UserServices.getUsersById(userId);
        setReview(response.data.adminReview);
        setUserType(response.data.userType)
      } catch (error) {
        console.error('Error fetching review:', error);
      }
    };
    getReview();
  }, []);

  useEffect(() => {
    if (!postidud || !isInitialized) return;
    if (originalTaggedUsers.length === 0) {
      setNewlyAddedTaggedUserIds([...taggedUsers]);
      setDeletedTaggedUserIds([]);
      return;
    }
    const deleted = originalTaggedUsers.filter(originalId =>
      !taggedUsers.includes(originalId)
    );

    const newlyAdded = taggedUsers.filter(currentId =>
      !originalTaggedUsers.includes(currentId)
    );
    setDeletedTaggedUserIds(deleted);
    setNewlyAddedTaggedUserIds(newlyAdded);
  }, [taggedUsers, originalTaggedUsers, postidud, isInitialized]);

  const handleRemoveTaggedUser = (index) => {
    setTaggedUsers(prev => prev.filter((_, i) => i !== index));
    setTaggedUserNames(prev => prev.filter((_, i) => i !== index));
  };

  useEffect(() => {
    let mounted = true;

    const generateThumbnails = async () => {
      const hasVideoWithoutThumb = selectedMedia.some(
        item => item.type?.includes('video') && !item.thumbnail
      );

      if (!hasVideoWithoutThumb) return;

      const updatedMedia = await Promise.all(
        selectedMedia.map(async item => {
          if (item.type?.includes('video') && !item.thumbnail) {
            try {
              const { path } = await createThumbnail({
                url: item.uri,
                timeStamp: 1000,
              });
              return { ...item, thumbnail: path };
            } catch (e) {
              console.log('❌ Thumbnail error:', e);
              return item;
            }
          }
          return item;
        })
      );

      if (mounted) {
        setSelectedMedia(updatedMedia);
      }
    };

    generateThumbnails();

    return () => {
      mounted = false;
    };
  }, [selectedMedia]);


  const handleRemoveImage = (index) => {
    const mediaToRemove = selectedMedia[index];

    if (mediaToRemove.isExisting && (mediaToRemove.id || mediaToRemove.fileId)) {
      const fileIdToDelete = mediaToRemove.id || mediaToRemove.fileId;
      setDeletedFileIds(prevIds => [...prevIds, fileIdToDelete]);
      console.log('Marking file for deletion:', fileIdToDelete);
    }
    const updatedMedia = selectedMedia.filter((_, i) => i !== index);
    setSelectedMedia(updatedMedia);
  };

  const handleSaveLink = () => {
    setLinkModalVisible(false);
  };

  useEffect(() => {
    console.log(route.params, "---Route params---")
    if (route.params?.selectedMedia) {
      setSelectedMedia(route.params.selectedMedia);
    }
    if (route.params?.description) {
      setDescription(route.params.description);
    }
    if (route.params?.link) {
      setLink(route.params.link);
    }
  }, [route.params]);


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
    } catch (err) {
      console.log('Error requesting location permission', err);
    }
  };

  const handleLocationToggle = async (value) => {
    if (value) {
      try {
        let permission;
        if (Platform.OS === 'ios') {
          permission = PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
        } else {
          permission = PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
        }
        const result = await request(permission);
        if (result === 'granted') {
          setIncludeLocation(true);
          getLocation();
        } else {
          Alert.alert('Permission Denied', 'Location permission is required to tag your location.');
        }
      } catch (err) {
        console.log('Error requesting location permission', err);
      }
    } else {
      setIncludeLocation(false);
      setLocation(null);
      setAddress(null);
    }
  };

  const getLocation = () => {
    GetLocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 60000,
    })
      .then(location => {
        setLocation(location);
        fetchAddress(location.latitude, location.longitude);
        console.log(location.latitude, location.longitude);
      })
      .catch(error => {
        console.error(error)
      });
  };

  const fetchAddress = async (latitude, longitude) => {
    const API_KEY = 'AIzaSyBgODGGAZDPgnGCEG31x3kOEtYaTTMz9rE';
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${API_KEY}`;

    try {
      const response = await axios.get(url);
      const address = response.data.results[4].formatted_address;
      setAddress(address);
    } catch (err) {
      console.log('Error fetching address:', err);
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
    formData.append('address', includeLocation ? (address || '') : '');
    if (includeLocation && location) {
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
        const response = await privateAPI.post(url, data);
        console.log(response.data);
        setData(response.data.data);
      } catch (err) {
        console.log('Error:', err);
      }
    };
    fetchData();
  }, []);


  const requestAppPermission = async () => {
    try {
      await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
    } catch (err) {
      console.warn(err);
    }
  };


  const handleEditImage = async (index) => {
    const mediaItem = selectedMedia[index];

    if (mediaItem.type?.includes('video')) {
      Alert.alert('Info', 'Video editing is not supported');
      return;
    }

    try {
      const croppedImage = await ImageCropPicker.openCropper({
        path: mediaItem.uri,
        width: 1080,
        height: 1080,
        cropping: true,
        compressImageQuality: 0.8,
        freeStyleCropEnabled: true,
      });

      const updatedMedia = [...selectedMedia];
      updatedMedia[index] = {
        ...mediaItem,
        uri: croppedImage.path,
        width: croppedImage.width,
        height: croppedImage.height,
        fileSize: croppedImage.size,
      };

      setSelectedMedia(updatedMedia);
      console.log('✅ Image edited successfully');

    } catch (error) {
      if (error.code !== 'E_PICKER_CANCELLED') {
        console.error('Cropper Error:', error);
        Alert.alert('Error', 'Failed to edit image');
      }
    }
  };
  const renderItem = ({ item, index }) => {
    if (!item.uri) {
      return null;
    }
    const isVideo = item.type?.includes('video');
    const isCurrentlyPlaying = playingVideoIndex === index;
    const isUpdating = !!postIdUd;
    return (
      <View style={styles.postImageFullView}>
        {isVideo ? (
          <TouchableOpacity
            style={styles.thumbnailContainer}
            activeOpacity={1}
            onPress={() => {
              setPlayingVideoIndex(isCurrentlyPlaying ? null : index);
            }}
          >
            {isCurrentlyPlaying ? (
              <>
                <Video
                  source={{ uri: item.uri }}
                  style={styles.postImageFull}
                  resizeMode="cover"
                  paused={false}
                  repeat
                  controls={false}
                  ignoreSilentSwitch="obey"
                  onError={(error) => console.log('Video error:', error)}
                  onLoadStart={() => console.log('Video loading start')}
                  onLoad={() => console.log('Video loaded')}
                  onBuffer={({ isBuffering }) => console.log('Buffering:', isBuffering)}
                  onEnd={() => setPlayingVideoIndex(null)}
                />
                <View style={styles.playIconContainer}>
                  <MaterialDesignIcons name="pause-circle-outline" size={50} color="#fff" />
                </View>
              </>
            ) : (
              <>
                {item.thumbnail ? (
                  <FastImage
                    source={{ uri: item.thumbnail }}
                    style={styles.postImageFull}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.loaderContainer}>
                    <ActivityIndicator size="large" color="#fff" />
                  </View>
                )}
                <View style={styles.playIconContainer}>
                  <MaterialDesignIcons name="play-circle-outline" size={50} color="#fff" />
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
          {!isVideo && !isUpdating && (
            <TouchableOpacity
              onPress={() => handleEditImage(index)}
              style={styles.removeImageIcon}>
              <Text style={globals.colorPrimary}>Edit</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => handleRemoveImage(index)}
            style={styles.removeImageIcon}>
            <Feather name='x' size={25} color="#00a2e8" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const normalizedData = {
    ...data,
    adminReview: review || data?.adminRating || 0,
    address: address || data?.address || '',
    professionNames: Array.isArray(data?.professionNames)
      ? data.professionNames
      : data?.professionNames
        ? [data.professionNames]
        : [],
  };

  const filteredMedia = selectedMedia.filter(item => item.uri);
  return (
    <ScrollView style={[globals.flex_1, { padding: 12 }]}>
      <View style={styles.containerMain}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <UserHeader
            item={normalizedData}
            usertype={normalizedData?.userType}
            showProfession={true}
            showAddress={includeLocation}
            isAddressLoading={includeLocation && !address}
          />
          {/* Location Toggle Row */}
          <View style={styles.locationToggleRow}>
            <Switch
              value={includeLocation}
              onValueChange={handleLocationToggle}
              trackColor={{ false: '#ccc', true: '#b3e5fc' }}
              thumbColor={includeLocation ? '#00A2E8' : '#f4f3f4'}
            />
          </View>
        </View>
        <View style={styles.taggedUserNamesContainerMain}>
          {taggedUserNames.map((name, index) => (
            <View
              key={index}
              style={styles.taggedUserNamesContainer}>
              <Text
                style={styles.taggedUsers}>
                @{name.trim()}
              </Text>

              <Pressable onPress={() => handleRemoveTaggedUser(index)}>
                <Feather name='x' size={20} color="red" />
              </Pressable>
            </View>
          ))}
        </View>

        <View style={styles.textInputWrapper}>
          <TextInput
            placeholder="Write something about this ..."
            placeholderTextColor="rgb(145, 145, 145)"
            multiline={true}
            value={description}
            onChangeText={setDescription}
            style={styles.textInput}
          />
        </View>
        {
          link ? (
            <View style={styles.linkContainer} >
              <Text style={[styles.linkText, { color: color }]}>{link}</Text>
              <TouchableOpacity
                onPress={() => setLink('')}
                style={styles.removeLinkButton}>
                <FontAwesome name="trash" size={30} color="#900" />
              </TouchableOpacity>
            </View>
          ) : null}
        <View>
          <FlatList
            data={filteredMedia}
            renderItem={renderItem}
            keyExtractor={(item, index) => `${item.uri}_${index}`}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
          />
        </View>


        <View style={styles.iconRow}>
          <TouchableOpacity
            style={styles.iconWrapper}
            onPress={() => handlePickImage('camera')}
          >
            <FastImage
              source={Images.cameralight}
              style={{
                width: 35, height: 35,
              }}
              resizeMode='contain'
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconWrapper}
            onPress={() => handlePickImage("gallery")}
          >
            <FastImage
              source={Images.gallery}
              style={{
                width: 35, height: 35,
              }}
              resizeMode='contain'
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              navigation.navigate('Tagpeople', {
                currentTaggedUsers: taggedUsers,
                currentTaggedUserNames: taggedUserNames,
                selectedMedia,
                description,
                isEditMode: !!postIdUd,
                postIdUd: postIdUd ?? null,
                onDone: ({
                  taggedUsers,
                  taggedUserNames,
                  selectedMedia,
                  description,
                }) => {
                  setTaggedUsers(taggedUsers);
                  setTaggedUserNames(taggedUserNames);
                  setSelectedMedia(selectedMedia);
                  setDescription(description);
                },
              })
            }
          >
            <FastImage
              source={Images.tag}
              style={{
                width: 37, height: 37,
              }}
              resizeMode='contain'
            />

          </TouchableOpacity>

          <View style={styles.dropdownWrapper}>
            <TouchableOpacity
              style={styles.dropdownButton}
              onPress={() => setIsVisibilityDropdownOpen(!isVisibilityDropdownOpen)}>
              <View style={styles.dropdownButtonIcon}>
                <FastImage
                  source={
                    postVisibility === "Private"
                      ? Images.lock
                      : Images.worldlight
                  }
                  style={{
                    width: 33,
                    height: 33,
                    resizeMode: 'contain'
                  }}
                />

                <FontAwesome name={isVisibilityDropdownOpen ? "chevron-up" : "chevron-down"} size={12} color="#00A2E8" />
              </View>
            </TouchableOpacity>
            {isVisibilityDropdownOpen && (
              <View style={styles.dropdownList}>
                <TouchableOpacity
                  style={[styles.dropdownItem, { borderBottomWidth: 1, borderColor: "#ccc" }]}
                  onPress={() => {
                    setPostVisibility('Public');
                    setIsVisibilityDropdownOpen(false);
                  }}>
                  <FastImage
                    source={Images.worldlight}
                    style={{
                      width: 30, height: 30,
                    }}
                    resizeMode='contain'
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.dropdownItem}
                  onPress={() => {
                    setPostVisibility('Private');
                    setIsVisibilityDropdownOpen(false);
                  }}>
                  <FastImage
                    source={Images.lock}
                    style={{
                      width: 33, height: 33,
                    }}
                    resizeMode='contain'
                  />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>


        <TouchableOpacity style={styles.postButton} onPress={handlePost}>
          {isLoading ? (
            <View
              style={[
                globals.fdRow,
                globals.align_center,
                { backgroundColor: 'transparent' },
              ]}
            >
              <ActivityIndicator size="small" color="white" />
              <Text style={[styles.postButtonText, globals.ml_8]}>
                {postidud ? 'Updating...' : 'Posting...'}
              </Text>
            </View>
          ) : (
            <Text style={styles.postButtonText}>
              {postidud ? 'Update' : 'Post'}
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
          <View style={styles.modalButtonsContainer}>
            <TouchableOpacity
              onPress={() => setLinkModalVisible(false)}
              style={styles.modalButton}>
              <Text style={globals.textRed}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSaveLink}
              style={styles.modalButton}>
              <Text style={globals.textWhite}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </ScrollView>
  );
};

export default Postcontainer;

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
  },

  textInput: {
    marginTop: 30,
  },

  iconRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  iconWrapper: {
    width: 40,
    height: 40,
  },

  postButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#00A2E8',
    paddingHorizontal: 20,
    height: 40,
    borderRadius: 8,
    alignSelf: 'flex-end',
    marginRight: 10,
    marginVertical: 20
  },
  postButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },

  postImageFullView: {
    alignItems: 'center',
    justifyContent: 'center',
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
    gap: 10,
    backgroundColor: 'transparent'
  },
  removeImageIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 5,
    borderWidth: 2,
    borderColor: "rgba(0,0,0, 0.1)",
    backgroundColor: "white"
  },
  thumbnailContainer: {
    position: 'relative',
  },
  playIconContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -25 }, { translateY: -25 }],
    backgroundColor: "transparent"
  },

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
    borderRadius: responsiveWidth(1),
  },
  modalContent: {

    marginTop: responsiveHeight(35),
    padding: responsiveWidth(5),
    borderRadius: responsiveWidth(1),
  },
  modalTextInput: {
    width: '100%',
    padding: responsiveWidth(2),
    borderWidth: 1,
    borderRadius: responsiveWidth(1),
    marginBottom: responsiveHeight(2),
  },

  modalButton: {
    padding: responsiveWidth(2),
    backgroundColor: '#00A2E8',
    borderRadius: responsiveWidth(1),
  },

  dropdownWrapper: {
    position: 'relative',
    width: 60,
  },
  dropdownButton: {
    borderColor: '#ddd',
    justifyContent: "center"
  },

  dropdownButtonIcon: {
    flexDirection: "row",
    justifyContent: 'space-around',
    alignItems: "center",
    height: 40
  },

  dropdownList: {
    position: 'absolute',
    top: -40,
    left: 0,
    right: 0,
    borderRadius: 5,
    marginTop: 2,
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    borderColor: "white",
    borderWidth: 1
  },
  dropdownItem: {
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taggedUserNamesContainerMain: {
    flexDirection: "row",
    width: "100%",
    flexWrap: "wrap",
    marginLeft: 6,
  },
  taggedUserNamesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    margin: 4,
    backgroundColor: "#E0F7FA",
    borderRadius: 10
  },
  taggedUsers: {
    color: 'blue',
    fontSize: responsiveHeight(2),
    fontWeight: '500',
  },
  locationToggle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#00A2E8',
    borderRadius: 8,
    backgroundColor: 'transparent',
  },
  locationToggleActive: {
    backgroundColor: '#00A2E8',
    borderColor: '#00A2E8',
  },
  locationPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
    marginHorizontal: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#E8F7FF',
    borderRadius: 8,
    alignSelf: 'flex-start',
    maxWidth: '90%',
  },
  locationText: {
    fontSize: responsiveFontSize(1.6),
    color: '#00A2E8',
    flexShrink: 1,
  },

});