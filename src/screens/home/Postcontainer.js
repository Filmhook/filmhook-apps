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
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  View
} from 'react-native';
import { createThumbnail } from 'react-native-create-thumbnail';
import GetLocation from 'react-native-get-location';
import { PERMISSIONS, request } from 'react-native-permissions';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Video from 'react-native-video';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import eventEmitter from '../../legacy/Screens/EventEmitter';
import { usePostStore } from '../../state/zustand/usePostStore';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import { pickImage } from '../../utils/utils';

const Postcontainer = ({ route }) => {
  const {
    selectedUsers = [],
    selectedUserNames = [],
    media,
    linkStory, postidud, postFileId, postDescription
  } = route.params || {};

  const [postIdUd, setpostIdUd] = useState(postidud);
  const [originalTaggedUsers, setOriginalTaggedUsers] = useState([]);
  const [taggedUsers, setTaggedUsers] = useState([]);
  const [taggedUserNames, setTaggedUserNames] = useState([]);
  const [deletedTaggedUserIds, setDeletedTaggedUserIds] = useState([]);
  const [newlyAddedTaggedUserIds, setNewlyAddedTaggedUserIds] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const { setSaveUserPost, setIsUploading } = usePostStore(s => s);
  const [isPlaying, setIsPlaying] = useState(false);
  const [filePath, setFilePath] = useState('');
  const [description, setDescription] = useState(postDescription || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const prevSelectedUsersRef = useRef(null);
  const prevSelectedUserNamesRef = useRef(null);
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState(null);
  const [playingIndex, setPlayingIndex] = useState(null);

  // Add this handler function in your Postcontainer component
  const handlePickImage = async (source) => {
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
        isExisting: false, // Mark as new file
      }));

      // Add new media to existing selectedMedia
      setSelectedMedia(prev => [...prev, ...newMedia]);
      console.log('✅ Added new media:', newMedia);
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
      // console.log("⏭️ Skipping - no changes detected");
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


  const navigation = useNavigation();

  const [isLoading, setIsLoading] = useState(false);
  const { backgroundColor, color } = useContext(ThemeContext)

  const [postVisibility, setPostVisibility] = useState('Public');
  const [isVisibilityDropdownOpen, setIsVisibilityDropdownOpen] = useState(false);
  const [deletedFileIds, setDeletedFileIds] = useState([]);

  useEffect(() => {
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
            } catch (err) {
              console.log('Thumbnail error:', err);
              return item;
            }
          }
          return item;
        })
      );
      setSelectedMedia(updated);
    };

    generateThumbnails();
  }, [postIdUd, media, postFileId, selectedMedia]);

  const [link, setLink] = useState(linkStory || '');
  const [isLinkModalVisible, setLinkModalVisible] = useState(false);
  const [data, setData] = useState('');

  const [selectedMedia, setSelectedMedia] = useState(() => {
    if (postIdUd && media && media.length > 0) {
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
    } catch (err) {
      console.log('Error requesting location permission', err);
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
        // console.log('Error getting location', error);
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
      if (newlyAddedTaggedUserIds && newlyAddedTaggedUserIds.length > 0) {
        newlyAddedTaggedUserIds.forEach((id, index) => {
          formData.append(`taggedUsers[${index}]`, id);
        });
        console.log('📤 Sending newly added tagged users:', newlyAddedTaggedUserIds);
      } else {
        console.log('✅ No new tagged users to send');
      }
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

    let newFileIndex = 0;

    for (let index = 0; index < selectedMedia.length; index++) {
      const media = selectedMedia[index];

      if (media.isExisting) {
        console.log('⏭️ Skipping existing file:', media.uri);
        continue;
      }

      try {
        let fileUri = media.uri;
        if (!fileUri.startsWith('file://')) {
          fileUri = `file://${fileUri}`;
        }

        // Determine file type and name
        const fileType = media.type || (media.uri.includes('video') ? 'video/mp4' : 'image/jpeg');
        const fileName = media.fileName || media.name || `media_${Date.now()}_${newFileIndex}.${fileType.includes('video') ? 'mp4' : 'jpg'}`;

        // Append to FormData with proper format
        formData.append(`files[${newFileIndex}]`, {
          uri: fileUri,
          type: fileType,
          name: fileName,
        });

        newFileIndex++;
        console.log('✅ Added new file:', fileName, 'Type:', fileType);

      } catch (err) {
        console.log('❌ Error processing file:', err);
        setIsLoading(false);
        setIsUploading(false);
        Alert.alert('Error', `Failed to process file: ${err.message}`);
        return;
      }
    }

    try {
      const apiEndpoint = postIdUd ? 'user/post/updatePost' : 'user/post/savePost';
      console.log('🚀 Calling API:', apiEndpoint);
      console.log('📦 Total new files to upload:', newFileIndex);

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

        if (postIdUd) {
          navigation.goBack();
        } else {
          navigation.goBack();
        }

      } else {
        setIsLoading(false);
        setIsUploading(false);
        Alert.alert('Failed to create post');
      }

    } catch (err) {
      setIsLoading(false);
      setIsUploading(false);
      const errorMessage = postIdUd ? 'Error updating post' : 'Error creating post';
      Alert.alert(errorMessage, err.response?.data?.message || err.message);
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
      } catch (err) {
        console.log('Error:', err);
      }
    };

    fetchData();
  }, []);

  const handleVideoToggle = (index) => {
    setPlayingIndex(prev => (prev === index ? null : index));
  };

  const renderItem = ({ item, index }) => {
    if (!item.uri) {
      return null;
    }
    const isVideo = item.type.includes('video');
    const isUpdating = !!postIdUd;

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
                  <View style={styles.loaderContainer}>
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
          {!isVideo && !isUpdating && (
            <TouchableOpacity
              // onPress={() => handleEditImage(index)}
              style={styles.editImageIcon}>
              <Text style={styles.EditText}>Edit</Text>
            </TouchableOpacity>
          )}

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
            placeholderTextColor={'black'}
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
        <FlatList
          data={filteredMedia}
          renderItem={renderItem}
          keyExtractor={(item, index) => `${item.uri}_${index}`}
          horizontal
          pagingEnabled
          onMomentumScrollBegin={() => setPlayingIndex(null)}
          showsHorizontalScrollIndicator={false}
        />

        <View style={styles.iconRow}>
          <TouchableOpacity
            style={styles.iconWrapper}
            onPress={() => handlePickImage('camera')}
          >
            <FastImage
              style={styles.icon}
              source={Images.cameralight}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconWrapper}
            onPress={() => handlePickImage("gallery")}
          >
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
              style={styles.tagIcon}
              source={Images.tag}
              resizeMode='stretch' />
          </TouchableOpacity>

          <View style={styles.dropdownWrapper}>
            <TouchableOpacity
              style={styles.dropdownButton}
              onPress={() => setIsVisibilityDropdownOpen(!isVisibilityDropdownOpen)}>
              <View style={styles.dropdownButtonText}>
                <Image source={postVisibility === "Private" ? Images.lock : Images.worldlight} style={styles.smallIconImage} />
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

                  <Image source={Images.worldlight} style={styles.smallIconImage} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.dropdownItem}
                  onPress={() => {
                    setPostVisibility('Private');
                    setIsVisibilityDropdownOpen(false);
                  }}>
                  <Image source={Images.lock} style={styles.smallIconImage} />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
        <TouchableOpacity style={styles.postButton} onPress={handlePost}>
          {isLoading ? (
            <View style={[globals.fdRow, globals.align_center]}>
              <ActivityIndicator size="small" color="white" />
              <Text style={[styles.postButtonText, globals.ml_8]}>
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
  modalButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  modalButton: {
    padding: responsiveWidth(2),
    backgroundColor: 'black',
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
  loaderContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)'
  },
  EditText: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)'
  },
  taggedUserNamesContainerMain: {
    flexDirection: "row",
    width: "100%",
    flexWrap: "wrap",
    marginLeft: 6,
    marginTop: responsiveHeight(1.5),
  },
  taggedUserNamesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E0F7FA',
    borderRadius: 15,
    paddingHorizontal: 8,
    paddingVertical: 4,
    margin: 4,
  },
  taggedUsers: {
    color: 'blue',
    fontSize: responsiveHeight(2),
    fontWeight: '500',
  },
  tagIcon: {
    height: '90%',
    width: '90%',
  },
  smallIconImage: { width: 20, height: 20 }
});