import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import moment from 'moment';
import { useCallback, useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Button,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  StyleSheet,
  ToastAndroid,
  TouchableWithoutFeedback,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import ImagePicker from 'react-native-image-crop-picker';
import Modal from 'react-native-modal';
import Carousel from 'react-native-reanimated-carousel';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Pressable, ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { UserServices } from '../../hooks/services';
import eventEmitter from '../../legacy/Screens/EventEmitter';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';
import Biography from './BioGraphy';
import Bodymeasurement from './BodyMeasurements';
import CurrentIndustry from './Current_Industry';
import Education from './Education';
import Profession from './Profession';
import Professionalinfo from './Professional_Info';
import ProfessionAtIndustry from './ProfessionAtIndustry';
const { width, height } = Dimensions.get('window');

// Constants
// ---------- CONSTANTS ----------
const IMAGE_PICKER_OPTIONS = {
  cropping: true,
  hideBottomControls: false,
  freeStyleCropEnabled: true,
  showCropGuidelines: true,
  cropperToolbarTitle: 'Crop Image',
  cropperActiveWidgetColor: '#25D366',
  cropperToolbarColor: '#075E54',
  cropperStatusBarColor: '#075E54',
  cropperToolbarWidgetColor: '#FFFFFF',
  enableCenterCrop: true,
};

const COVER_IMAGE_PICKER_OPTIONS = {
  multiple: true,
  cropping: true,
  width: 400,
  height: 500,
  compressImageQuality: 1,
  hideBottomControls: true,
  freeStyleCropEnabled: true,
};




// Custom Hook for Profile Data
const useProfileData = () => {
  const [profileState, setProfileState] = useState({
    imageURL: '',
    userName: '',
    firstName: '',
    lastName: '',
    followingCount: 0,
    followerCount: 0,
    userType: '',
    loginUserReview: '',
    coverPics: [{ filePath: '' }],
    isLoading: true,
    error: null,
  });

  const [localValues, setLocalValues] = useState({});

  const updateProfileState = useCallback((updates) => {
    setProfileState(prev => ({ ...prev, ...updates }));
  }, []);

  const handleError = useCallback((error, context) => {
    console.error(`Error in ${context}:`, error);
    updateProfileState({
      error: `Failed to ${context}. Please try again.`,
      isLoading: false
    });
  }, [updateProfileState]);

  return {
    profileState,
    localValues,
    setLocalValues,
    updateProfileState,
    handleError,
  };
};

// Custom Hook for Modal State
const useModalState = () => {
  const [modalState, setModalState] = useState({
    editing: false,
    showGallery: false,
    showGalleryCover: false,
  });

  const updateModalState = useCallback((updates) => {
    setModalState(prev => ({ ...prev, ...updates }));
  }, []);

  return { modalState, updateModalState };
};

// ---------- HOOK: IMAGE SELECTION ----------
const useImageSelection = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedImagesCover, setSelectedImagesCover] = useState([]);

  const resetSelections = useCallback(() => {
    setSelectedImage(null);
    setSelectedImagesCover([]);
  }, []);

  return {
    selectedImage,
    setSelectedImage,
    selectedImagesCover,
    setSelectedImagesCover,
    resetSelections,
  };
};
const ProfileHeader = ({ imageURL, onPress, isLoading, userType, loginUserReview }) => {
  return (
    <View style={styles.profilPic}>
      <Pressable
        onPress={onPress}
        style={[
          styles.profilecontainer,
          imageURL === undefined && globals.bgColorGray,
        ]}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="large" color="#25D366" />
        ) : (
          <FastImage
            source={
              imageURL
                ? { uri: imageURL }
                : Images.Filmhook_UserProfileNew
            }
            style={styles.profileImage}
            resizeMode={FastImage.resizeMode.cover}
          />
        )}
      </Pressable>
      {userType === 'Industry User' && parseFloat(loginUserReview) > 0 && (
        <View style={styles.reviewBoxContainer} >
          <Text style={styles.review_num}>
            {parseFloat(loginUserReview || 0).toFixed(1)}
          </Text>
          <FastImage
            source={Images.star}
            style={styles.review_img}
          />
        </View>
      )}
    </View>
  );
};

const ProfileStats = ({ userId, followerCount, followingCount }) => {
  const navigation = useNavigation();

  return (
    <View style={globals.fdRow}>
      <TouchableOpacity
        style={styles.followers}
        onPress={() => navigation.navigate('FollowersList', { userId })}
      >
        <Text style={styles.followers_text}>
          {followerCount} Followers
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.followings}
        onPress={() => navigation.navigate('FollowingList', { userId })}
      >
        <Text style={styles.followings_text}>
          {followingCount} Followings
        </Text>
      </TouchableOpacity>
    </View>
  );
};
// Edit Name Modal Component
const EditNameModal = ({
  visible,
  firstName,
  lastName,
  setFirstName,
  setLastName,
  onSave,
  onCancel,
  isLoading
}) => (
  <Modal
    animationType="slide"
    transparent={true}
    visible={visible}
    onRequestClose={onCancel}
  >
    <View style={styles.modalContainer}>
      <View style={styles.modalView}>
        <TextInput
          style={styles.input}
          placeholder="First Name"
          onChangeText={setFirstName}
          value={firstName}
          editable={!isLoading}
        />
        <TextInput
          style={styles.input}
          placeholder="Last Name"
          onChangeText={setLastName}
          value={lastName}
          editable={!isLoading}
        />
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            onPress={onSave}
            style={[styles.saveButton, isLoading && styles.disabledButton]}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Save</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onCancel}
            style={styles.cancelButton}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>
);

// Gallery Modal Component
const GalleryModal = ({
  visible,
  onClose,
  onCamera,
  onGallery,
  onView,
  onDelete,
  type = 'profile',
  ownerId,
  routedId
}) => {
  if (ownerId !== routedId) {
    return null;
  }

  return (
    <Modal
      style={[globals.m_0, globals.p_0]}
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.fullScreenOverlay}>
        <View style={styles.modalContainerforpic}>
          <TouchableOpacity
            style={styles.modalItem}
            onPress={() => {
              onClose();
              onCamera();
            }}
          >
            <Text style={styles.modalText}>
              Take a {type === 'cover' ? 'Cover' : 'Profile'} Pic
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modalItem}
            onPress={() => {
              onClose();
              onGallery();
            }}
          >
            <Text style={styles.modalText}>
              Upload {type === 'cover' ? 'Cover' : 'Profile'} Pic
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modalItem}
            onPress={() => {
              onClose();
              onView();
            }}
          >
            <Text style={styles.modalText}>
              View {type === 'cover' ? 'Cover' : 'Profile'} Pic
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modalItem}
            onPress={onDelete}
          >
            <Text style={styles.modalText}>
              Delete {type === 'cover' ? 'Cover' : 'Profile'} Pic
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onClose}
            style={styles.modalItem}
          >
            <Text style={[styles.modalText, globals.textRed]}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

// Error Display Component
const ErrorDisplay = ({ error }) => {
  if (!error) return null;
  ToastAndroid.show(error, ToastAndroid.LONG);
  return null;
};

// Main Component
export default function ProfileRoot() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isRefreshing, setRefreshing] = useState(false);
  const [userDetails, setUserDetails] = useState([]);
  const [ownerId, setOwnerId] = useState();
  const [showIcons, setShowIcons] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [startPickerVisible, setStartPickerVisible] = useState(false);
  const [endPickerVisible, setEndPickerVisible] = useState(false);
  const [loginUserType, setloginUserType] = useState();
  const [loginReview, setloginReview] = useState(0.0);

  const navigation = useNavigation();
  const route = useRoute();
  const theme = useContext(ThemeContext)

  // Destructure all values from route.params
  const {
    userId: routeUserId,
    userName: routeUserName,
    currentReview,
    CurrentUserType,
    CurrentProfile
  } = route.params || {};

  const [userId, setUserId] = useState(routeUserId);

  const {
    profileState,
    setLocalValues,
    updateProfileState,
    handleError,
  } = useProfileData();

  const { modalState, updateModalState } = useModalState();
  const {
    selectedImage,
    setSelectedImage,
    selectedImagesCover,
    setSelectedImagesCover,
  } = useImageSelection();

  useEffect(() => {
    if (routeUserId) {
      setUserId(routeUserId);
    }
  }, [routeUserId]);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await AsyncStorage.getItem('userType');
        const review = await AsyncStorage.getItem('review');
        setloginUserType(response);
        setloginReview(parseFloat(review) || 0);
      } catch (e) {
        console.error('Error reading user data from AsyncStorage', e);
      }
    };
    fetchUserData();
  }, []);

  useEffect(() => {
    if (routeUserName) {
      updateProfileState({ userName: routeUserName });
    }
    if (CurrentUserType) {
      updateProfileState({ userType: CurrentUserType });
    }
    if (currentReview) {
      updateProfileState({ loginUserReview: parseFloat(currentReview).toFixed(1) });
    }
  }, [routeUserName, CurrentUserType, currentReview, updateProfileState]);


  useEffect(() => {
    const fetchOwnerId = async () => {
      const id = await getUserId();
      setOwnerId(id);
    };
    fetchOwnerId();
  }, []);

  useEffect(() => {
    const getStoredValues = async () => {
      try {
        const [userId, username, mail, fcmToken, jwt, usertype, profilePic] = await Promise.all([
          AsyncStorage.getItem('userId'),
          AsyncStorage.getItem('username'),
          AsyncStorage.getItem('mail'),
          AsyncStorage.getItem('fcmToken'),
          AsyncStorage.getItem('jwt'),
          AsyncStorage.getItem('usertype'),
          AsyncStorage.getItem('profilePic'),
        ]);

        setLocalValues({
          userId,
          username,
          mail,
          fcmToken,
          jwt,
          usertype,
          profilePic,
        });
      } catch (error) {
        handleError(error, 'load stored values');
      }
    };

    getStoredValues();
  }, [handleError, setLocalValues]);

  useEffect(() => {
    if (CurrentProfile) {
      updateProfileState({ imageURL: CurrentProfile });
    }
  }, [CurrentProfile, updateProfileState]);


  useEffect(() => {
    if (selectedImage) {
      handleUpload();
    }
  }, [handleUpload, selectedImage]);

  const uploadCoverBatch = useCallback(async (images) => {
    if (!images?.length) return false;

    try {
      const id = await getUserId();
      const jwt = await AsyncStorage.getItem('jwt');
      const formData = new FormData();

      formData.append('userId', id);
      formData.append('coverPhoto.description', 'Cover Pic');  // single like Postman

      images.forEach((img, index) => {
        const ext = img.uri.split('.').pop() || 'jpg';
        const timestamp = Date.now();
        const uniqueName = `cover_${timestamp}_${index}.${ext}`;

        formData.append('coverPhoto.files', {
          uri: img.uri,
          type: img.type || `image/${ext}`,
          name: uniqueName,
        });
      });
      const response = await privateAPI.post('user/saveCoverPhoto', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${jwt}`,
        },
      });
      return response?.data?.status === 1;
    } catch (e) {
      console.error('uploadCoverBatch error', e);
      return false;
    }
  }, []);


  useEffect(() => {
    const run = async () => {
      if (selectedImagesCover.length === 0) return;

      updateProfileState({ isLoading: true });

      const ok = await uploadCoverBatch(selectedImagesCover);
      if (ok) {
        await fetchCover();
        Alert.alert('Success', 'Cover photos uploaded successfully.');
      } else {
        Alert.alert('Error', 'Failed to upload cover photos');
      }

      updateProfileState({ isLoading: false });
      setSelectedImagesCover([]);
    };

    run();
  }, [selectedImagesCover, uploadCoverBatch, fetchCover, updateProfileState, setSelectedImagesCover]);


  const fetchProfilePicture = useCallback(async (force = false) => {
    try {
      // If CurrentProfile exists in route.params AND not forcing refresh, use it and skip API call
      if (CurrentProfile && !force) {
        updateProfileState({ imageURL: CurrentProfile });
        return;
      }

      const response = await privateAPI.post('/user/getProfilePic', {
        userId: userId,
      });

      const responseData = response.data;
      if (responseData.status === 1 && responseData.data?.filePath) {
        updateProfileState({ imageURL: responseData.data.filePath });
      } else {
        updateProfileState({ imageURL: null });
      }
    } catch (error) {
      handleError(error, 'fetch profile picture');
      updateProfileState({ imageURL: null });
    }
  }, [updateProfileState, handleError, userId, CurrentProfile]);

  const fetchCover = useCallback(async () => {
    try {
      const response = await privateAPI.post(`user/getCoverPic`, {
        userId: userId,
      });

      const responseData = response.data;
      if (responseData && Array.isArray(responseData.data)) {
        let coverPicsData = responseData.data;
        if (coverPicsData.length === 0) {
          coverPicsData = [{ filePath: '' }];
        }
        updateProfileState({ coverPics: [...coverPicsData] });
      } else {
        updateProfileState({ coverPics: [{ filePath: '' }] });
      }
    } catch (error) {
      handleError(error, 'fetch cover pictures');
      updateProfileState({ coverPics: [{ filePath: '' }] });
    }
  }, [updateProfileState, handleError, userId]);

  const fetchUserData = useCallback(async () => {
    try {
      const targetUserId = userId;
      const userResponse = await UserServices.fetchUserDetails(targetUserId);
      setUserDetails(userResponse);

      // Only update if route.params doesn't have the value
      updateProfileState({
        userType: CurrentUserType || userResponse.userType || '',
        loginUserReview: currentReview
          ? parseFloat(currentReview).toFixed(1)
          : parseFloat(userResponse.adminReview || userResponse.review || 0).toFixed(1),
        userName: routeUserName || userResponse.name || '',
      });
    } catch (error) {
      handleError(error, 'fetch user data');
    }
  }, [updateProfileState, handleError, CurrentUserType, currentReview, routeUserName, userId]);

  const fetchFollowingCount = useCallback(async () => {
    try {
      const response = await privateAPI.get(
        `friendRequest/getFriendRequest?userId=${userId}`
      );
      const data = response.data.data;

      if (data && data.followingList) {
        const validFollowing = data.followingList.filter(
          item => item.followersRequestStatus === 'Followed'
        );

        updateProfileState({ followingCount: validFollowing.length });
      }
    } catch (error) {
      handleError(error, 'fetch following count');
    }
  }, [userId, updateProfileState, handleError]);

  const fetchFollowerCount = useCallback(async () => {
    try {
      const response = await privateAPI.get(
        `friendRequest/getFriendRequest?userId=${userId}`
      );
      const data = response.data.data;
      if (data && data.followersList) {
        const followedUsers = data.followersList.filter(
          (e) => e.followersRequestStatus === "Followed"
        );

        updateProfileState({ followerCount: followedUsers.length });
      }
    } catch (error) {
      handleError(error, 'fetch follower count');
    }
  }, [userId, updateProfileState, handleError]);

  useFocusEffect(
    useCallback(() => {
      const initializeProfile = async () => {
        if (!userId) return;

        // Initialize with route.params values FIRST - don't clear them
        updateProfileState({
          imageURL: CurrentProfile || undefined,  // Use route.params value
          userName: routeUserName || '',           // Use route.params value
          userType: CurrentUserType || '',         // Use route.params value
          loginUserReview: currentReview ? parseFloat(currentReview).toFixed(1) : '',
          followerCount: 0,
          followingCount: 0,
          coverPics: [{ filePath: '' }],
          isLoading: true,
          error: null,
        });

        try {
          const response = await UserServices.fetchUserDetails(userId);
          setUserDetails(response);

          // Only fetch profile picture if NOT provided in route.params OR if it's own profile
          const fetchTasks = [
            fetchCover(),
            fetchFollowerCount(),
            fetchFollowingCount(),
          ];

          // Only fetch user data if route.params is incomplete
          if (!routeUserName || !CurrentUserType) {
            fetchTasks.push(fetchUserData());
          }

          // For own profile, always fetch latest pic. For other profiles, use route.params
          if (!CurrentProfile || userId === ownerId) {
            fetchTasks.push(fetchProfilePicture(true)); // Force fetch for own profile
          }

          await Promise.allSettled(fetchTasks);
        } catch (error) {
          handleError(error, 'initialize profile');
        } finally {
          updateProfileState({ isLoading: false });
        }
      };

      initializeProfile();
    }, [
      userId,
      ownerId,
      CurrentProfile,
      routeUserName,
      CurrentUserType,
      currentReview,
      updateProfileState,
      fetchProfilePicture,
      fetchCover,
      fetchUserData,
      fetchFollowerCount,
      fetchFollowingCount,
      handleError
    ])
  );
  useEffect(() => {
    if (userId) {
      Promise.all([
        fetchFollowerCount(),
        fetchFollowingCount()
      ])
        .catch(error => {
          console.error('Error fetching follower/following count:', error);
        });
    }
  }, [userId, fetchFollowerCount, fetchFollowingCount]);

  const handleChat = (userId, userName, profilePicUrl) => {
    const data = {
      userId,
      userName: routeUserName || userName,
      profilePicUrl: CurrentProfile || profilePicUrl,
      userType: CurrentUserType,
      adminReview: currentReview,
    };

    if (loginUserType === "Public User" && CurrentUserType === "Public User") {
      navigation.navigate('ChatScreen', { data });
    } else if (loginUserType === "Industry User") {
      if (loginReview > 5) {
        navigation.navigate('ChatScreen', { data });
      } else {
        if (CurrentUserType === "Public User" || currentReview <= 5) {
          navigation.navigate('ChatScreen', { data });
        } else {
          Alert.alert('Cannot Chat', 'Your review rating must be above 5 to message industry users with higher review rating.');
        }
      }
    } else {
      Alert.alert('Cannot Chat', 'Messaging is allowed only between users of compatible user types and review ratings.');
    }
  };

  const handlePressBlock = async userId => {
    const apiUrl = 'block/addBlock';

    try {
      const userLoginId = await getUserId();
      const response = await privateAPI.post(apiUrl, {
        blockedBy: userLoginId,
        blockedUser: userId
      }, {
        headers: {
          'Content-Type': 'application/json',
        }
      });
      if (response.status !== 200) {
        Alert.alert('Error', 'Network response was not ok');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong');
    }
  };

  const pinProfile = async (userId) => {
    try {
      const body = {
        flag: 0,
        pinProfileId: userId
      };
      const response = await privateAPI.post('pin/addPin', body);
      Alert.alert('success', response.data.data);
    } catch (error) {
      console.error('Error pinning profile:', error);
    }
  };

  const handleFollow = async () => {
    try {
      const senderId = await AsyncStorage.getItem('id');
      const response = await privateAPI.post('friendRequest/saveFriendRequest', {
        followersRequestSenderId: senderId,
        followersRequestReceiverId: userId,
      });

      ToastAndroid.show(response.data, ToastAndroid.SHORT);
      await fetchFollowerCount();
    } catch (error) {
      console.error(error);
    }
  };

  const handleUnFollow = async userId => {
    try {
      const senderId = await AsyncStorage.getItem('userId');
      const response = await privateAPI.put(`friendRequest/updateFriendRequest`, {
        followersRequestSenderId: senderId,
        followersRequestReceiverId: userId
      });

      ToastAndroid.show(response.data, ToastAndroid.SHORT);
    } catch (error) {
      console.error("Error while unfollowing:", error.response ? error.response.data : error.message);
    }
  };

  const handleStartDateChange = (event, selectedDate) => {
    setStartPickerVisible(false);

    if (event.type === 'set') {
      const currentDate = selectedDate || startDate;
      setStartDate(currentDate);
    }
  };

  const handleEndDateChange = (event, selectedDate) => {
    setEndPickerVisible(false);

    if (event.type === 'set') {
      const currentDate = selectedDate || endDate;
      setEndDate(currentDate);
    }
  };

  const saveBookingRequest = async () => {
    try {
      if (!projectName || !startDate || !endDate) {
        Alert.alert('Please fill in all fields');
        return;
      }
      const formattedStartDate = moment(startDate).format('DD-MM-YYYY');
      const formattedEndDate = moment(endDate).format('DD-MM-YYYY');
      const userIdLogin = await AsyncStorage.getItem('id');
      await privateAPI.post('user/booking/saveBookingRequest', {
        currentUserId: userIdLogin,
        bookingUserId: userId,
        projectName: projectName,
        fromDate: formattedStartDate,
        toDate: formattedEndDate,
        bookingStatus: 'Pending'
      });
      Alert.alert('Success', 'Booked Sucessfully');
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setShowRequestModal(false);
    }
  };

  const handleFormCancel = () => {
    setShowRequestModal(false);
  };

  const handleFloatingButtonClick = () => {
    setShowIcons(!showIcons);
  };

  const handleIconClick = (icon) => {
    setShowIcons(false);

    switch (icon) {
      case 'Icon 1':
        handleFollow();
        break;
      case 'Icon 2':
        handleUnFollow(userId);
        break;
      case 'Icon 3':
        pinProfile(userId);
        break;
      case 'Icon 4':
        handleChat(userId, userDetails.name, route.params.profilePic, route.params.review, route.params.userType);
        break;
      case 'Icon 5':
        navigation.navigate('ProjectByUserHomePage', { userId: userId, userName: userDetails.name });
        break;
      case 'Icon 6':
        handlePressBlock(userId);
        break;
      case 'Icon 7':
        setShowRequestModal(true);
        break;
      case 'Icon 8':
        navigation.navigate('BuyRental', { userId: userId });
        break;
      default:
    }
  };

  const openGallery = useCallback(() => {
    ImagePicker.openPicker(IMAGE_PICKER_OPTIONS)
      .then(image => {
        const generateName = image.path.split('/').pop();
        setSelectedImage({
          uri: image.path,
          type: image.mime,
          name: generateName,
        });
      })
      .catch(error => {
        console.error('ImagePicker Error: ', error);
      });
  }, [setSelectedImage]);


  const openCamera = useCallback(() => {
    ImagePicker.openCamera(IMAGE_PICKER_OPTIONS)
      .then(image => {
        const generateName = image.path.split('/').pop();
        setSelectedImage({
          uri: image.path,
          type: image.mime,
          name: generateName,
        });
      })
      .catch(error => {
        console.error('ImagePicker Error: ', error);
      });
  }, [setSelectedImage]);

  const openGalleryCover = useCallback(() => {
    ImagePicker.openPicker(COVER_IMAGE_PICKER_OPTIONS)
      .then(images => {
        const formattedImages = images.map(image => {
          const generateName = image.path.split('/').pop();
          return { uri: image.path, type: image.mime, name: generateName };
        });
        setSelectedImagesCover(formattedImages);
      })
      .catch(error => {
        console.error('ImagePicker Error: ', error);
      });
  }, [setSelectedImagesCover]);

  const openCameraCover = useCallback(() => {
    ImagePicker.openCamera(COVER_IMAGE_PICKER_OPTIONS)
      .then(image => {
        const generateName = image.path.split('/').pop();
        setSelectedImagesCover(prev => ([
          ...prev,
          { uri: image.path, type: image.mime, name: generateName },
        ]));
      })
      .catch(error => {
        handleError(error, 'open camera for cover');
      });
  }, [handleError, setSelectedImagesCover]);


  const navigateToProfilePicFullView = useCallback(() => {
    if (profileState.imageURL) {
      navigation.navigate('ProfilePicFullView', {
        imageUrl: profileState.imageURL,
      });
    }
  }, [navigation, profileState.imageURL]);



  const handleUpload = useCallback(async () => {
    if (!selectedImage) return;
    updateProfileState({ isLoading: true });

    try {
      const id = await getUserId();
      const formData = new FormData();
      formData.append('userId', id);

      const imageUriParts = selectedImage.uri.split('.');
      const fileType = imageUriParts[imageUriParts.length - 1];

      formData.append('profilePhoto.files', {
        uri: selectedImage.uri,
        type: `image/${fileType}`,
        name: `image.${fileType}`,
      });
      formData.append('profilePhoto.description', 'Profile Pic');

      const response = await privateAPI.post(
        'user/saveProfilePhoto',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );

      if (response.data && response.data.status === 1) {
        Alert.alert('Success', 'Profile picture updated successfully.');
        const newProfilePic = response.data.data.filePath;
        await AsyncStorage.setItem('profilePic', newProfilePic);
        updateProfileState({ imageURL: newProfilePic });
        eventEmitter.emit('updateProfilePic', newProfilePic);
      }
    } catch (error) {
      handleError(error, 'upload profile picture');
      Alert.alert(
        'Error',
        'There was an error uploading the profile picture. Please try again.',
      );
    } finally {
      updateProfileState({ isLoading: false });
      setSelectedImage(null);
    }
  }, [selectedImage, updateProfileState, handleError, setSelectedImage]);


  const handleDeleteProfile = useCallback(async () => {
    try {
      updateProfileState({ isLoading: true });
      const id = await getUserId();

      await privateAPI.post(`user/deleteProfilePic`, {
        userId: id,
      });

      await fetchProfilePicture();
      Alert.alert('Deleted', 'Profile picture deleted');
    } catch (error) {
      handleError(error, 'delete profile picture');
    } finally {
      updateProfileState({ isLoading: false });
    }
  }, [updateProfileState, handleError, fetchProfilePicture]);

  const handleDeleteCover = useCallback(async () => {
    try {
      updateProfileState({ isLoading: true });
      const id = await getUserId();

      await privateAPI.post(`user/deleteCoverPic`, {
        userId: id,
      });

      await fetchCover();
      Alert.alert('Deleted', 'Cover pictures deleted');
    } catch (error) {
      handleError(error, 'delete cover pictures');
    } finally {
      updateProfileState({ isLoading: false });
    }
  }, [updateProfileState, handleError, fetchCover]);

  const updateUserName = useCallback(async () => {
    try {
      updateProfileState({ isLoading: true });
      const userIdLocal = await getUserId();

      const updateResponse = await privateAPI.put(`user/updateUserName`, {
        userId: userIdLocal,
        firstName: profileState.firstName,
        lastName: profileState.lastName,
      });

      const name = updateResponse.data.data.name;
      updateProfileState({
        userName: name,
        isLoading: false
      });
      updateModalState({ editing: false });
    } catch (error) {
      handleError(error, 'update user name');
    }
  }, [profileState.firstName, profileState.lastName, updateProfileState, updateModalState, handleError]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.allSettled([
        fetchProfilePicture(),
        fetchCover(),
        fetchFollowerCount(),
        fetchFollowingCount(),
      ]);
    } catch (error) {
      handleError(error, 'refresh profile');
    } finally {
      setRefreshing(false);
    }
  }, [fetchProfilePicture, fetchCover, fetchFollowerCount, fetchFollowingCount, handleError]);


  const dismissError = useCallback(() => {
    updateProfileState({ error: null });
  }, [updateProfileState]);

  if (profileState.isLoading) {
    return (
      <View style={[styles.container, styles.centered,]}>
        <ActivityIndicator size="large" color="#25D366" />
        <Text style={[styles.loadingText, globals.mt_10]}>
          Loading Profile...
        </Text>
      </View>
    );
  }

  return (
    <>
      {ownerId !== userId &&
        <TouchableOpacity
          style={styles.floatingButton}
          onPress={handleFloatingButtonClick}>
          <FastImage
            source={Images.Chats_MenuNew}
            style={styles.floatingButtonImage}
            resizeMode={FastImage.resizeMode.stretch}
          />
        </TouchableOpacity>
      }

      {showIcons && ownerId !== userId && (
        <TouchableWithoutFeedback onPress={() => setShowIcons(false)}>
          <View style={styles.iconGridOverlay}>
            <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
              <View style={styles.iconGrid}>
                {Array.from({ length: 8 }, (_, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.iconContainer}
                    onPress={() => handleIconClick(`Icon ${index + 1}`)}>
                    {index === 0 && (
                      <FastImage
                        source={Images.hireNew}
                        style={styles.iconImage}
                      />
                    )}
                    {index === 1 && (
                      <FastImage
                        source={Images.hireNew}
                        style={styles.iconImage}
                      />
                    )}
                    {index === 2 && (
                      <FastImage source={Images.hireNew} />
                    )}
                    {index === 3 && (
                      <FastImage source={Images.hireNew} />
                    )}
                    {index === 4 && (
                      <FastImage source={Images.hireNew} />
                    )}
                    {index === 5 && (
                      <FastImage source={Images.hireNew} />
                    )}
                    {index === 6 && (
                      <FastImage source={Images.hireNew} />
                    )}
                    {index === 7 && (
                      <FastImage source={Images.hireNew} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      )}



      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={globals.flex_1}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <ScrollView
          style={styles.container}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
            />
          }
        >
          <GestureHandlerRootView style={styles.coverCarouselContainer}>
            <Pressable
              onPress={() => {
                if (userId === ownerId) {
                  updateModalState({ showGalleryCover: true });
                } else {
                  navigation.navigate('coverpicfullview', {
                    coverPics: profileState.coverPics,
                    activeIndex: 0
                  });
                }
              }}
            >
              <Carousel
                loop={profileState.coverPics.length > 1}
                width={width}
                height={300}
                // autoPlay={profileState.coverPics.length > 1}
                data={profileState.coverPics}
                scrollAnimationDuration={1000}
                onSnapToItem={(index) => setActiveIndex(index)}
                renderItem={({ item }) => (
                  <View style={styles.coverSlide}>
                    {item.filePath ? (
                      <FastImage
                        source={{ uri: item.filePath }}
                        style={styles.coverImage}
                        resizeMode={FastImage.resizeMode.cover}
                      />
                    ) : (
                      <View style={styles.placeholderCover}>
                        <FastImage
                          source={Images.Filmhook_UserProfileNew}
                          style={styles.coverPlaceholderImage}
                          resizeMode={FastImage.resizeMode.contain}
                        />
                        <Text style={styles.placeholderText}>No Cover Photo</Text>
                      </View>
                    )}
                  </View>
                )}
              />
            </Pressable>
          </GestureHandlerRootView>

          <ErrorDisplay error={profileState.error} onDismiss={dismissError} />

          <ProfileHeader
            imageURL={profileState.imageURL}
            onPress={() => {
              if (userId !== ownerId) {
                navigateToProfilePicFullView();
              } else {
                updateModalState({ showGallery: true });
              }
            }}
            isLoading={profileState.isLoading}
            userType={CurrentUserType || userDetails.userType}
            loginUserReview={userId === ownerId ? loginReview : (currentReview || route.params.review)}
            userId={userId}
          />

          <GalleryModal
            visible={modalState.showGallery}
            onClose={() => updateModalState({ showGallery: false })}
            onCamera={openCamera}
            onGallery={openGallery}
            onView={() => navigation.navigate('ProfilePicFullView', { imageUrl: profileState.imageURL })}
            onDelete={handleDeleteProfile}
            type="profile"
            ownerId={ownerId}
            routedId={userId}
          />

          {/* // ---------- COVER GALLERY MODAL ---------- */}
          <GalleryModal
            visible={modalState.showGalleryCover}
            onClose={() => updateModalState({ showGalleryCover: false })}
            onCamera={openCameraCover}
            onGallery={openGalleryCover}
            onView={() =>
              navigation.navigate('coverpicfullview', {
                coverPics: profileState.coverPics,
                activeIndex: activeIndex,
              })
            }
            onDelete={handleDeleteCover}
            type="cover"
            ownerId={ownerId}
            routedId={userId}
          />

          <View
            style={{
              marginTop: responsiveHeight(-18),
              marginLeft: responsiveWidth(44),
            }}
          >
            <EditNameModal
              visible={modalState.editing}
              firstName={profileState.firstName}
              lastName={profileState.lastName}
              setFirstName={(text) => updateProfileState({ firstName: text })}
              setLastName={(text) => updateProfileState({ lastName: text })}
              onSave={updateUserName}
              onCancel={() => updateModalState({ editing: false })}
              isLoading={profileState.isLoading}
            />


            {!modalState.editing && (
              <View
                style={styles.editNameModal}
              >
                <Text style={[styles.profile_name]}>
                  {routeUserName || userDetails.name || 'No Name'}
                </Text>
              </View>
            )}

            <ProfileStats
              followerCount={profileState.followerCount}
              followingCount={profileState.followingCount}
              userType={CurrentUserType || userDetails.userType}
              loginUserReview={userId === ownerId ? loginReview : (currentReview || route.params.review)}
              userId={userId}
            />
          </View>
          <View style={globals.p_10}>
            <Biography userId={userId} />
            {userDetails.userType === 'Industry User' && (
              <>
                <CurrentIndustry userId={userId} />
                <Profession userId={userId} />
              </>
            )}
            <ProfessionAtIndustry userId={userId} />
            <Professionalinfo userId={userId} />
            <Bodymeasurement userId={userId} />
            <Education userId={userId} />
            <TouchableOpacity onPress={() => navigation.navigate('Myactive', { userId: userId })} style={[styles.bio_title, { backgroundColor: theme.backgroundColorSecondary }]}>
              <Text style={styles.bio_title_text}>MY ACTIVITIES</Text>
            </TouchableOpacity>
          </View>

          <Modal
            visible={showRequestModal}
            animationType="slide"
            transparent={true}
            onRequestClose={() => setShowRequestModal(false)}>
            <TouchableWithoutFeedback onPress={() => setShowRequestModal(false)}>
              <View style={styles.modalContainer}>
                <TouchableWithoutFeedback>
                  <View style={styles.modalContent}>
                    <TextInput
                      style={styles.input}
                      placeholderTextColor="black"
                      placeholder="Project Name"
                      value={projectName}
                      onChangeText={setProjectName}
                    />
                    <TouchableOpacity onPress={() => setStartPickerVisible(true)}>
                      <View style={styles.rowContainer}>
                        <Text style={styles.label}>Start Date:</Text>
                        <Image
                          source={Images.BookingNew}
                          style={styles.calendarIcon}
                        />
                        <Text style={styles.dateText}>
                          {startDate.toLocaleDateString()}
                        </Text>
                      </View>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => setEndPickerVisible(true)}>
                      <View style={styles.rowContainer}>
                        <Text style={styles.label}>End Date:</Text>
                        <Image
                          source={Images.BookingNew}
                          style={styles.calendarIcon}
                        />
                        <Text style={styles.dateText}>
                          {endDate.toLocaleDateString()}
                        </Text>
                      </View>
                    </TouchableOpacity>

                    <View style={styles.buttonContainer}>
                      <Button title="Submit" onPress={saveBookingRequest} />
                      <Button title="Cancel" onPress={handleFormCancel} />
                    </View>
                  </View>
                </TouchableWithoutFeedback>
              </View>
            </TouchableWithoutFeedback>
          </Modal>

          {startPickerVisible && (
            <DateTimePicker
              value={startDate}
              mode="date"
              is24Hour={true}
              display="default"
              onChange={handleStartDateChange}
            />
          )}
          {endPickerVisible && (
            <DateTimePicker
              value={endDate}
              mode="date"
              is24Hour={true}
              display="default"
              onChange={handleEndDateChange}
            />
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}
const styles = StyleSheet.create({
  editNameModal: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: responsiveWidth(3),
    width: responsiveWidth(50),
  },
  reviewBoxContainer: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: -10,
    zIndex: 999,
    width: responsiveWidth(12),
    height: responsiveHeight(3.3),
    borderColor: "black",
    borderWidth: 1,
    borderRadius: 10
  },
  container: {
    flex: 1,
  },

  profilPic: {
    height: responsiveHeight(20),
    width: responsiveWidth(35),
    borderRadius: responsiveWidth(6),
    bottom: 100,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    borderWidth: 1,
  },

  fullScreenOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    width: width,
    height: height
  },
  modalContainerforpic: {
    width: '80%',
    borderRadius: 10,
    padding: 20,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  modalItem: {
    paddingVertical: 12,
  },
  modalText: {
    fontSize: 16,
    textAlign: 'center',
  },

  profile_name: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.5),
  },

  review_num: {
    fontSize: responsiveFontSize(1.8),
    marginLeft: responsiveWidth(1.5),
    marginTop: responsiveHeight(0.4),
    fontWeight: 'bold',
  },
  review_img: {
    position: 'absolute',
    width: responsiveWidth(3),
    height: responsiveHeight(2),
    left: responsiveWidth(8),
    top: responsiveHeight(0.5),
  },
  followers: {
    borderWidth: 1,
    height: responsiveHeight(4.8),
    width: responsiveWidth(26),
    borderRadius: responsiveWidth(2),
    marginTop: responsiveHeight(2),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#949EE9',
  },

  followings: {
    borderWidth: 1,
    height: responsiveHeight(4.8),
    width: responsiveWidth(26),
    borderRadius: responsiveWidth(2),
    marginLeft: responsiveWidth(2),
    marginTop: responsiveHeight(2),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#999999',
  },
  followers_text: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: 'bold',
    color: '#001AD9',
  },
  followings_text: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: 'bold',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: responsiveWidth(5),
    borderColor: 'black',
    borderWidth: responsiveWidth(0.7),
  },

  cancelButton: {
    backgroundColor: '#dc3545',
    padding: responsiveWidth(2),
    width: responsiveWidth(60),
    marginBottom: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: responsiveWidth(3),
  },

  modalView: {
    width: 300,
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  input: {
    width: '100%',
    padding: 10,
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 5,
    marginBottom: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  saveButton: {
    backgroundColor: 'green',
    padding: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },

  modalContent: {
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    alignItems: 'center',
  },

  bio_title: {
    width: '100%',
    flexDirection: 'row',
    padding: responsiveWidth(3),
    borderRadius: 8,
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(1),
    justifyContent: 'flex-start',

  },
  bio_title_text: {
    fontWeight: 'bold',
    fontSize: 18,

    fontFamily: 'Cochin',
    width: responsiveWidth(70),
    textAlign: 'left',
    right: 2
  },
  profilecontainer: {
    height: "100%",
    width: "100%",
    borderRadius: responsiveWidth(5),
  },
  iconGrid: {
    position: 'absolute',
    bottom: "8%",
    left: "18%",
    flexDirection: 'row',
    justifyContent: "center",
    flexWrap: 'wrap',
    width: 180,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    zIndex: 999,
  },

  iconContainer: {
    width: '30%',
    aspectRatio: 1,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
    backgroundColor: "lightgray",
    gap: 2,
    marginBottom: 5,
    margin: 1
  },

  iconImage: {
    width: 35,
    height: 35,
  },

  floatingButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    width: 60,
    height: 60,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    zIndex: 1000,
  },

  floatingButtonImage: {
    width: 50,
    height: 50,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  calendarIcon: {
    width: 30,
    height: 30,
    marginBottom: 10,
  },
  dateText: {
    fontSize: 16,
    // marginBottom: 10,
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  label: {
    marginRight: 10,
    fontSize: 16,
    fontWeight: 'bold',
  },

  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: responsiveFontSize(2),
    marginTop: responsiveHeight(1),
  },
  iconGridOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent background
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  coverCarouselContainer: {
    width: width,
    height: 300,
    marginBottom: responsiveHeight(2),
  },
  coverSlide: {
    flex: 1,
    width: width,
    height: '100%',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  placeholderCover: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverPlaceholderImage: {
    width: 80,
    height: 80,
    opacity: 0.3,
  },
  placeholderText: {
    marginTop: 10,
    color: '#888',
    fontSize: responsiveFontSize(1.8),
  },
})