import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { EventRegister } from 'react-native-event-listeners';
import ImagePicker from 'react-native-image-crop-picker';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import RootSiblings from 'react-native-root-siblings';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import UploadProgressBar from '../../Screens/HomeScreen/UploadProgressBar';
import { useStoryStore } from '../../stores/useStoryStore';
import eventEmitter from '../EventEmitter';
let progressBarSibling = null;

export default function StoryContainer() {
  const [profilePic, setProfilePic] = useState(undefined);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    const fetchProfilePic = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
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

    fetchProfilePic();

    const updateListener = newProfilePic => {
      setProfilePic(newProfilePic);
    };

    eventEmitter.on('updateProfilePic', updateListener);

    return () => {
      eventEmitter.removeListener('updateProfilePic', updateListener);
    };
  }, []);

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

      uploadStory(formattedMedia);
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

      uploadStory(formattedMedia);
    } catch (error) {
      if (!error.message.includes('cancelled')) {
        Alert.alert('Error', 'Failed to capture media from camera.');
      }
    }
  };

  const uploadStory = async media => {
    const id = await AsyncStorage.getItem('userId');
    const jwt = await AsyncStorage.getItem('jwt');
    const mediaType = media[0]?.type.startsWith('image') ? 'image' : 'video';
    const { updateUploadProgress } = useStoryStore.getState();

    const formData = new FormData();
    formData.append('userId', id);
    formData.append('type', mediaType);
    formData.append('description', 'Sharing my story...');
    media.forEach((file, index) => {
      formData.append(`fileInputWebModel.files[${index}]`, file);
    });

    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'https://www.filmhooks.annulartech.net/user/stories/uploadStory');
    xhr.setRequestHeader('Authorization', `Bearer ${jwt}`);

    let uploadProgress = 0;
    if (!progressBarSibling) {
      progressBarSibling = new RootSiblings(<UploadProgressBar progress={uploadProgress} />);
    }

    xhr.upload.onprogress = event => {
      if (event.lengthComputable && event.total > 0) {
        const progress = event.loaded / event.total;
        setUploadProgress(progress);
        updateUploadProgress(id, progress); // ✅ update global state
        progressBarSibling?.update(<UploadProgressBar progress={progress} />);
      }
    };

    xhr.onload = async () => {
      if (progressBarSibling) {
        progressBarSibling.update(<UploadProgressBar progress={1} />);
      }

      try {
        const response = JSON.parse(xhr.response);
        if (response.status === 1 && response.data) {
          const uploadedStory = response.data;

          // Retrieve additional user info
          const uploadedUserId = await AsyncStorage.getItem('userId');
          const uploadedUserName = uploadedStory.userName || 'You';
          const uploadedImagePath = uploadedStory.filePath || uploadedStory.imageUrl;
          const uploadedProfileUrl = uploadedStory.profileUrl || uploadedStory.profilePicUrl;

          const newStory = {
            id: uploadedUserId,
            name: uploadedUserName,
            additionalImageUrl: uploadedImagePath,
            profilePicUrl: uploadedProfileUrl,
            isSeen: false,
          };
          EventRegister.emit('storyUploaded');
          // ✅ Call Zustand setUserStory with append=true
          useStoryStore.getState().setUserStory(newStory, true);
        } else {
          Alert.alert('Upload Failed', 'Something went wrong. Please try again.');
        }
      } catch (err) {
        console.error('Failed to parse story upload response:', err);
      }

      setTimeout(() => {
        progressBarSibling?.destroy();
        progressBarSibling = null;
        setUploadProgress(0);
      }, 50);
    };

    xhr.onerror = () => {
      if (progressBarSibling) {
        progressBarSibling.destroy();
        progressBarSibling = null;
      }
      Alert.alert('Upload failed', 'Please try again.');
    };

    xhr.send(formData);
  };

  useEffect(() => {
    if (uploadProgress > 0 && uploadProgress < 1) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(animatedBorder, {
            toValue: 1,
            duration: 500,
            easing: Easing.linear,
            useNativeDriver: false,
          }),
          Animated.timing(animatedBorder, {
            toValue: 0,
            duration: 500,
            easing: Easing.linear,
            useNativeDriver: false,
          }),
        ]),
      ).start();
    } else {
      animatedBorder.stopAnimation();
    }
  }, [animatedBorder, uploadProgress]);
  const animatedBorder = useRef(new Animated.Value(0)).current;

  const interpolatedBorderColor = animatedBorder.interpolate({
    inputRange: [0, 1],
    outputRange: ['#ffcccc', '#ff0000'], // light red to strong red
  });

  const animatedBorderStyle = {
    borderWidth: uploadProgress > 0 && uploadProgress < 1 ? 2 : 0,
    borderColor:
      uploadProgress > 0 && uploadProgress < 1 ? interpolatedBorderColor : 'transparent',
  };


  return (
    <View style={styles.container}>
      <View style={styles.innerRow}>
        {profilePic !== undefined ? (
          <Animated.View style={[styles.profileWrapper, animatedBorderStyle]}>
            <TouchableOpacity onPress={openGallery} onLongPress={openCamera}>
              <Image
                source={profilePic ? { uri: profilePic } : Images.profile3d}
                style={styles.profileImage}
                resizeMode="stretch"
              />
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <View style={styles.emptyProfile} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: responsiveWidth(3.5),
    height: responsiveHeight(13),
  },

  innerRow: {
    flexDirection: 'row',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },

  profileWrapper: {
    marginLeft: responsiveWidth(2),
    width: responsiveWidth(8),
    height: responsiveHeight(4),
    borderRadius: responsiveWidth(2),
    overflow: 'hidden',
    position: 'relative',
    right: responsiveWidth(4),
  },

  profileImage: {
    width: '100%',
    height: '100%',
  },

  emptyProfile: {
    marginLeft: responsiveWidth(2),
    width: responsiveWidth(8),
    height: responsiveHeight(4),
    borderRadius: responsiveWidth(2),
    backgroundColor: '#e0e0e0',
    position: 'relative',
    right: responsiveWidth(4),
  },
});
