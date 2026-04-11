import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import LottieView from 'lottie-react-native';
import moment from 'moment';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Button,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  StyleSheet,
  ToastAndroid,
  TouchableWithoutFeedback,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import ImagePicker from 'react-native-image-crop-picker';
import ModalRN from 'react-native-modal';
import Carousel from 'react-native-reanimated-carousel';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Pressable, ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ProfileServices, UserServices } from '../../hooks/services';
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



const getAvatarColor = (name = '') => {
  const colors = [
    '#eae4e4', '#e91e63', '#9c27b0', '#673ab7',
    '#3f51b5', '#2196f3', '#03a9f4', '#00bcd4',
    '#009688', '#4caf50', '#8bc34a', '#cddc39',
    '#ffc107', '#ff9800', '#ff5722'
  ];

  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }

  return colors[sum % colors.length];
};

const getTextColor = (bgColor) => {
  const color = bgColor.replace('#', '');
  const r = parseInt(color.substring(0, 2), 16);
  const g = parseInt(color.substring(2, 4), 16);
  const b = parseInt(color.substring(4, 6), 16);

  const darken = (val) => Math.max(0, val - 80);

  return `rgb(${darken(r)}, ${darken(g)}, ${darken(b)})`;
};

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
const ProfileHeader = ({
  imageURL,
  userName,
  onPress,
  isLoading,
  userType,
  loginUserReview,
  userId,
  ownerId,
  theme,
}) => {
  const bgColor = getAvatarColor(userName);
  return (

    <View style={styles.profilPic}>
      <Pressable
        onPress={onPress}
        style={styles.profilecontainer}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="large" color="#25D366" />
        ) : imageURL ? (
          <FastImage
            source={{ uri: imageURL }}
            style={styles.profileImage}
            resizeMode={FastImage.resizeMode.cover}
          />
        ) : (


          <View
            style={[
              styles.initialContainer,
              { backgroundColor: bgColor }
            ]}
          >
            <Text
              style={[
                styles.initialText,
                { color: getTextColor(bgColor) }
              ]}
            >
              {userName ? userName.charAt(0).toUpperCase() : '?'}
            </Text>
          </View>
        )}
      </Pressable>

      {userId !== ownerId &&
        userType?.trim() === 'Industry User' &&
        Number(loginUserReview) > 0 && (
          <View style={styles.reviewBoxContainer}>
            <Text style={styles.review_num}>
              {Number(loginUserReview).toFixed(1)}
            </Text>
            <FastImage
              source={Images.star}
              style={styles.review_img}
              resizeMode="cover"
            />
          </View>
        )}
    </View>
  );
};

const ProfileStats = ({ userId, followerCount, followingCount }) => {
  const navigation = useNavigation();

  return (
    <View style={styles.followercontainer}>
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
  routedId,
  theme
}) => {
  if (ownerId !== routedId) {
    return null;
  }
const options = [
  { label: 'Take Photo', icon: 'photo-camera', type: 'MaterialIcons', action: onCamera },
  { label: 'Upload from Gallery', icon: 'image', type: 'MaterialIcons', action: onGallery },
  { label: 'View Photo', icon: 'visibility', type: 'MaterialIcons', action: onView },
];

// 👉 show delete only if image exists
if (type === 'profile' && onDelete) {
  options.push({
    label: 'Delete Photo',
    icon: 'delete',
    type: 'MaterialIcons',
    action: onDelete,
  });
}
  return (
    <ModalRN
      isVisible={visible}
      onBackdropPress={onClose}
      backdropColor="black"
      backdropOpacity={0.5}
      style={{ margin: 0, justifyContent: 'center', alignItems: 'center' }}
    >
      <View style={styles.center}>
        <View style={[styles.centerModal]}>

          <Text style={[styles.modalHeader, { color: theme.color }]}>
            {type === 'cover' ? 'Cover Picture' : 'Profile Picture'}
          </Text>
          {[
            { label: 'Take Photo', icon: 'photo-camera', type: 'MaterialIcons', action: onCamera },
            { label: 'Upload from Gallery', icon: 'image', type: 'MaterialIcons', action: onGallery },
            { label: 'View Photo', icon: 'visibility', type: 'MaterialIcons', action: onView },
            { label: 'Delete Photo', icon: 'delete', type: 'MaterialIcons', action: onDelete },
          ].map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.rowItem,
                item.label === 'Delete Photo' && {
                  borderBottomWidth: 0,
                }
              ]}
              onPress={() => { onClose(); item.action(); }}
            >
              {item.type === 'MaterialIcons' ? (
                <MaterialIcons name={item.icon} size={20} color="#03A9F4" style={[styles.leftIcon, { color: theme.color }]} />
              ) : (
                <MaterialIcons name={item.icon} size={20} color="#03A9F4" style={[styles.leftIcon, { color: theme.color }]} />
              )}

              <Text style={[styles.rowText, { color: theme.color }]}>{item.label}</Text>

              {/* RIGHT ARROW */}
              <MaterialIcons name="keyboard-double-arrow-right" size={20} color="#999" />
            </TouchableOpacity>
          ))}


        </View>
        <TouchableOpacity style={[styles.cancelBtn, { backgroundColor: theme.backgroundColorSecondary }]} onPress={onClose}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ModalRN>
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
  console.log("userDetails.userType====================", userDetails.userType)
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
  const animationRef = useRef(null);
  const navigation = useNavigation();
  const route = useRoute();
  const theme = useContext(ThemeContext)
  const navigationState = navigation.getState();
  const routes = navigationState?.routes;
  const previousRouteName = routes?.[routes.length - 2]?.name;


  // Destructure all values from route.params
  const {
    userId: routeUserId,
    userName: routeUserName,
    currentReview,
    CurrentUserType,
    CurrentProfile
  } = route.params || {};

  const userId = routeUserId;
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


  const fetchProfilePicture = useCallback(async () => {
    try {
      console.log('🖼️ Fetching profile picture for userId:', userId);

      const response = await ProfileServices.getProfilePicture(userId);

      console.log('📸 Profile picture response:', response);

      if (response.status === 1 && response.data?.filePath) {
        updateProfileState({ imageURL: response.data.filePath });
        console.log('✅ Profile picture set:', response.data.filePath);
      } else {
        updateProfileState({ imageURL: null });
        console.log('⚠️ No profile picture found');
      }
    } catch (error) {
      console.error('❌ Error fetching profile picture:', error);
      handleError(error, 'fetch profile picture');
      updateProfileState({ imageURL: null });
    }
  }, [updateProfileState, handleError, userId]);


  useEffect(() => {
    console.log('Route params changed:', {
      routeUserId,
      routeUserName,
      CurrentUserType,
      currentReview,
      CurrentProfile
    });
  }, [routeUserId, routeUserName, CurrentUserType, currentReview, CurrentProfile]);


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
        if (!userId) {
          console.log('⚠️ No userId provided');
          return;
        }

        console.log('🔄 Initializing profile for userId:', userId);

        updateProfileState({
          isLoading: true,
          error: null,
        });

        try {
          // Fetch user details FIRST
          const userResponse = await UserServices.fetchUserDetails(userId);
          setUserDetails(userResponse);

          // Set initial state from API response
          updateProfileState({
            userName: userResponse.name || '',
            userType: userResponse.userType || '',
            loginUserReview: parseFloat(userResponse.adminReview || userResponse.review || 0).toFixed(1),
            imageURL: userResponse?.profilePicOutput?.filePath || null, // Will be fetched separately
            followerCount: 0,
            followingCount: 0,
            coverPics: [{ filePath: '' }],
          });

          // Fetch all other data in parallel
          await Promise.allSettled([
            fetchProfilePicture(), // No need for force parameter anymore
            fetchCover(),
            fetchFollowerCount(),
            fetchFollowingCount(),
          ]);
        } catch (error) {
          console.error('❌ Error initializing profile:', error);
          handleError(error, 'initialize profile');
        } finally {
          updateProfileState({ isLoading: false });
        }
      };

      initializeProfile();
    }, [
      userId, // Primary dependency
      updateProfileState,
      fetchProfilePicture,
      fetchCover,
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
    const safeProfilePic =
      userDetails?.profilePicOutput?.filePath || profilePicUrl || null;

    const data = {
      userId,
      userName: routeUserName || userName,
      profilePicUrl: CurrentProfile || safeProfilePic,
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
          Alert.alert('Cannot Chat', 'Your review rating must be above 5 to message industry users.');
        }
      }
    } else {
      Alert.alert('Cannot Chat', 'Messaging is not allowed.');
    }
  };

  const handlePressBlock = async (userId) => {
    if (!userId) return;

    const apiUrl = 'block/addBlock';
    try {
      const userLoginId = await getUserId();
      const { status, data } = await privateAPI.post(
        apiUrl,
        {
          blockedBy: userLoginId,
          blockedUser: userId,
        },
      );
      if (status === 200) {
        ToastAndroid.show(
          data?.message || 'User blocked successfully',
          ToastAndroid.SHORT
        );
        return;
      }

      Alert.alert('Error', 'Network response was not ok');
    } catch (error) {
      console.error('Block user error:', error);
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Something went wrong'
      );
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
      const senderId = await getUserId();
      const response = await privateAPI.post('/friendRequest/saveFriendRequest', {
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
      const response = await privateAPI.put(`/friendRequest/updateFriendRequest`, {
        followersRequestSenderId: senderId,
        followersRequestReceiverId: userId
      });

      ToastAndroid.show(response.data, ToastAndroid.SHORT);
    } catch (error) {
      console.error("Error while unfollowing:", error.response ? error.response.data : error.message);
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
      const userIdLogin = await getUserId();

      const response = await privateAPI.post(
        'user/booking/saveBookingRequest',
        {
          currentUserId: userIdLogin,
          bookingUserId: userId,
          projectName: projectName,
          fromDate: formattedStartDate,
          toDate: formattedEndDate,
          bookingStatus: 'Pending',
        }
      );

      ToastAndroid.show(response?.data?.message, ToastAndroid.LONG);
      setProjectName('');
      setStartDate(new Date());
      setEndDate(new Date());

      setShowRequestModal(false);

    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleFormCancel = () => {
    setProjectName('');
    setStartDate(new Date());
    setEndDate(new Date());
    setShowRequestModal(false);
  };

  const handleFloatingButtonClick = () => {
    setShowIcons(!showIcons);
  };

  const menuIcons = [
    { id: 'follow', image: Images.Fh_Follow_Icon_26 },
    { id: 'unfollow', image: Images.Fh_UnFollow_Icon_26 },
    { id: 'pin', image: Images.pin },

    // Hide chat icon if navigated from ChatScreen
    ...(previousRouteName !== 'ChatScreen'
      ? [{ id: 'chat', image: Images.chaticonlight }]
      : []),

    { id: 'block', image: Images.blockNew },

    ...(CurrentUserType !== 'Public User'
      ? [{ id: 'booking', image: Images.BookingNew }]
      : []),
  ];

  const actions = {
    follow: () => handleFollow(),
    unfollow: () => handleUnFollow(userId),
    pin: () => pinProfile(userId),
    chat: () => {
      const filePath = userDetails?.profilePicOutput?.filePath;

      handleChat(
        userId,
        userDetails?.name ?? "User",
        filePath ?? null,
        route?.params?.review,
        route?.params?.userType
      );
    },
    block: () => handlePressBlock(userId),
    booking: () => setShowRequestModal(true),
  };

  const handleIconClick = (icon) => {

    setShowIcons(false);
    actions[icon]?.();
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
        // Ignore cancel errors completely
        if (
          error?.code === 'E_PICKER_CANCELLED' ||
          error?.message?.includes('cancel') ||
          error?.message?.includes('cancelled')
        ) {
          return;
        }

        console.log('Real Error:', error);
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
        // Ignore cancel errors completely
        if (
          error?.code === 'E_PICKER_CANCELLED' ||
          error?.message?.includes('cancel') ||
          error?.message?.includes('cancelled')
        ) {
          return;
        }

        console.log('Real Error:', error);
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

  const handleDeleteCover = useCallback(async (coverId) => {
    try {
      updateProfileState({ isLoading: true });

      await privateAPI.post(`user/deleteCoverPic`, {
        id: [coverId], // backend expects array
      });

      await fetchCover();
      Alert.alert('Deleted', 'Cover picture deleted');
    } catch (error) {
      handleError(error, 'delete cover picture');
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
          style={[
            styles.floatingButton,
            { backgroundColor: theme.backgroundColorSecondary },
          ]}
          onPress={handleFloatingButtonClick}
        >
          <LottieView
            ref={animationRef}
            source={require("../../constants/menu.json")}
            autoPlay
            loop={false}
            style={styles.lottie}
          />
        </TouchableOpacity>
      }

      {showIcons && ownerId !== userId && (
        <TouchableWithoutFeedback onPress={() => setShowIcons(false)}>
          <View style={styles.iconGridOverlay}>
            <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
              <View style={styles.iconGrid}>
                {menuIcons.map((icon) => (
                  <TouchableOpacity
                    key={icon.id}
                    style={styles.iconContainer}
                    onPress={() => handleIconClick(icon.id)}
                  >
                    <FastImage
                      source={icon.image}
                      style={styles.iconImage}
                      resizeMode="contain"
                    />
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
                const currentCover = profileState.coverPics?.[activeIndex];

                if (userId === ownerId) {
                  updateModalState({ showGalleryCover: true });
                  return;
                }

                if (!currentCover?.filePath) {
                  ToastAndroid.show('No cover picture available', ToastAndroid.SHORT);
                  return;
                }

                navigation.navigate('coverpicfullview', {
                  coverPics: profileState.coverPics,
                  activeIndex: activeIndex,
                });
              }}
            >
              <Carousel
                loop={profileState.coverPics.length > 1}
                width={width}
                height={200}
                autoPlay={profileState.coverPics.length > 1}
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
          <View style={styles.profileRow}>
            <ProfileHeader
              imageURL={profileState.imageURL}
              userName={profileState.userName}
              theme={theme}
              onPress={() => {
                if (userId !== ownerId) {
                  if (!profileState.imageURL) {
                    ToastAndroid.show('No profile picture available', ToastAndroid.SHORT);
                    return;
                  }

                  navigation.navigate('ProfilePicFullView', {
                    imageUrl: profileState.imageURL,
                  });
                } else {
                  updateModalState({ showGallery: true });
                }
              }}
              isLoading={profileState.isLoading}
              userType={CurrentUserType || userDetails.userType}
              loginUserReview={userId === ownerId ? loginReview : (currentReview || route.params.review)}
              userId={userId}
              ownerId={ownerId}
            />

            <GalleryModal
              visible={modalState.showGallery}
              onClose={() => updateModalState({ showGallery: false })}
              onCamera={openCamera}
              onGallery={openGallery}
              onView={() => {
                if (!profileState.imageURL) {
                  ToastAndroid.show('No profile picture available', ToastAndroid.SHORT);
                  return;
                }

  navigation.navigate('ProfilePicFullView', {
    imageUrl: profileState.imageURL,
  });
}}
onDelete={() => {
  if (!profileState.imageURL) {
    ToastAndroid.show(
      "No profile picture to delete",
      ToastAndroid.SHORT
    );
    return;
  }

  Alert.alert(
    "Delete Profile Picture",
    "Are you sure you want to delete your profile picture?",
    [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", onPress: handleDeleteProfile }
    ]
  );
}}         type="profile"
              ownerId={ownerId}
              routedId={userId}
              theme={theme}
            />

            {/* // ---------- COVER GALLERY MODAL ---------- */}
            <GalleryModal
              visible={modalState.showGalleryCover}
              onClose={() => updateModalState({ showGalleryCover: false })}
              onCamera={openCameraCover}
              onGallery={openGalleryCover}
              onView={() => {
                const currentCover = profileState.coverPics?.[activeIndex];

                if (!currentCover?.filePath) {
                  ToastAndroid.show('No cover picture available', ToastAndroid.SHORT);
                  return;
                }

  navigation.navigate('coverpicfullview', {
    coverPics: profileState.coverPics,
    activeIndex: activeIndex,
  });
}}
             onDelete={() => {
  const currentCover = profileState.coverPics?.[activeIndex];

  // ❌ If no image → show toast
  if (!currentCover?.filePath) {
    ToastAndroid.show(
      "No cover picture to delete",
      ToastAndroid.SHORT
    );
    return;
  }

  // ✅ If image exists → confirm delete
  Alert.alert(
    "Delete Cover Picture",
    "Are you sure you want to delete your cover picture?",
    [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        onPress: () => handleDeleteCover(currentCover?.id),
      },
    ]
  );
}}
              type="cover"
              ownerId={ownerId}
              routedId={userId}
              theme={theme}
            />

            <View
              style={styles.profileInfo}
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
          </View>
          <View style={globals.p_10}>
            <Biography userId={userId} />
            {userDetails.userType?.trim().toLowerCase() === 'industry user' && (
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
              <Image
                source={Images.MyActivity}
                style={{ width: 20, height: 20, resizeMode: 'contain', right: 2 }}
              />
              <Text style={styles.bio_title_text}>MY ACTIVITIES</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
        <Modal
          visible={showRequestModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowRequestModal(false)}
          style={globals.m_0}
        >
          <TouchableWithoutFeedback onPress={() => setShowRequestModal(false)}>
            <View style={styles.modalContainer}>
              <TouchableWithoutFeedback>
                <View style={styles.modalContent}>
                  <TextInput
                    style={styles.input}
                    placeholderTextColor={theme.color}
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
                        source={Images.BookingCal}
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
        <Modal
          visible={startPickerVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setStartPickerVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.calendarModalContent}>
              <Calendar
                current={startDate.toISOString().split('T')[0]}
                onDayPress={(day) => {
                  setStartDate(new Date(day.dateString));
                  setStartPickerVisible(false);
                }}
                markedDates={{
                  [startDate.toISOString().split('T')[0]]: {
                    selected: true,
                    selectedColor: '#25D366'
                  }
                }}
                theme={{
                  selectedDayBackgroundColor: '#25D366',
                  todayTextColor: '#25D366',
                  arrowColor: '#25D366',
                }}
              />
              <TouchableOpacity
                onPress={() => setStartPickerVisible(false)}
                style={styles.closeCalendarButton}
              >
                <Text style={styles.buttonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* End Date Calendar Modal */}
        <Modal
          visible={endPickerVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setEndPickerVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.calendarModalContent}>
              <Calendar
                current={endDate.toISOString().split('T')[0]}
                minDate={startDate.toISOString().split('T')[0]}
                onDayPress={(day) => {
                  setEndDate(new Date(day.dateString));
                  setEndPickerVisible(false);
                }}
                markedDates={{
                  [endDate.toISOString().split('T')[0]]: {
                    selected: true,
                    selectedColor: '#25D366'
                  }
                }}
                theme={{
                  selectedDayBackgroundColor: '#25D366',
                  todayTextColor: '#25D366',
                  arrowColor: '#25D366',
                }}
              />
              <TouchableOpacity
                onPress={() => setEndPickerVisible(false)}
                style={styles.closeCalendarButton}
              >
                <Text style={styles.buttonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </>
  );
}
const styles = StyleSheet.create({

  initialContainer: {
    width: '100%',
    height: '100%',
    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#ccc',
    backgroundColor: '#f1f1f1',
  },

  initialText: {
    fontSize: responsiveFontSize(11),
    fontWeight: '600',
    color: '#03a9f4',
    fontFamily: 'sans-serif-medium',
    textAlign: 'center',
  },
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
    borderRadius: 3,
    paddingHorizontal: 15,
    backgroundColor: "#545454",
  },
  container: {
    flex: 1,
  },

  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '85%',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 15,
    marginBottom: 20,
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  label: {
    fontSize: 15,
    marginRight: 12,
    minWidth: 80,
  },
  calendarIcon: {
    width: 18,
    height: 18,
    marginRight: 10,
    tintColor: '#999',
  },
  dateText: {
    fontSize: 15,
    fontWeight: '500',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    gap: 12,
  },
  profilPic: {
    height: responsiveHeight(17),
    width: responsiveWidth(30),
    borderRadius: responsiveWidth(6),
    // bottom: 100,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
    marginTop: -60,
  },


  modalItem: {
    paddingVertical: 12,
  },


  profile_name: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.5),
  },

  review_num: {
    fontSize: responsiveFontSize(1.8),
    marginTop: responsiveHeight(0.4),
    fontWeight: 'bold',
    right: 10,
    color: "white"
  },
  review_img: {
    position: 'absolute',
    width: 12,
    height: 12,
    left: responsiveWidth(8),
    top: responsiveHeight(0.8),
  },
  followercontainer: {
    flexDirection: "row",
    width: "90%"
  },
  followers: {
    borderWidth: 1,
    height: responsiveHeight(4.4),
    width: responsiveWidth(26),
    borderRadius: responsiveWidth(1),
    marginTop: responsiveHeight(2),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#afb1b9',
    borderColor: '#8f8d8d',
   
  },

  followings: {
    borderWidth: 1,
    borderColor: '#8f8d8d',
    height: responsiveHeight(4.4),
    width: responsiveWidth(26),
    borderRadius: responsiveWidth(1),
    marginLeft: responsiveWidth(2),
    marginTop: responsiveHeight(2),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#69c8f8',

  },
  followers_text: {
    fontSize: responsiveFontSize(1.5),
    fontWeight: 'bold',
    color: '#050505',
  },
  followings_text: {
    fontSize: responsiveFontSize(1.5),
    fontWeight: 'bold',
    color: '#fff',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: responsiveWidth(5),
    borderColor: '#545454',
    borderWidth: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },

  centerModal: {
    // width: '95%',     
    minWidth: responsiveWidth(90),
    borderRadius: 10,
    // paddingVertical: 10,
    paddingHorizontal: 25,
    overflow: 'hidden',

  },
  center: {
    minWidth: responsiveWidth(90),
    borderRadius: 10,
    // paddingVertical: 10,

    overflow: 'hidden',

  },

  modalHeader: {
    textAlign: 'center',
    fontSize: responsiveFontSize(2),
    color: '#dcdcdc',
    paddingVertical: 10,
    fontWeight: '600',

  },

  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    // paddingHorizontal: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: '#9999998c',

  },

  leftIcon: {
    width: 30,
    fontSize: 18,
  },

  rowText: {
    flex: 1,
    fontSize: 16,
    color: '#000',
  },

  arrow: {
    fontSize: 18,
    color: '#999',
  },

  cancelBtn: {

    paddingVertical: 12,
    alignItems: 'center',

  },

  cancelText: {
    color: 'red',
    fontSize: 18,
    fontWeight: '500',
  },

  sheetItem: {
    paddingVertical: 15,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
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
    fontSize: 14,
    fontFamily: 'Cochin',
    width: responsiveWidth(70),
    textAlign: 'left',
    paddingHorizontal: 8
  },
  profilecontainer: {
    height: "100%",
    width: "100%",
    borderRadius: responsiveWidth(5),
  },
  iconGrid: {
    position: 'absolute',
    bottom: 90,   // 👈 above floating button
    left: 20,     // align with button

    flexDirection: 'column',   // 🔥 vertical
    alignItems: 'center',

    padding: 10,
    borderRadius: 20,

    backgroundColor: 'rgba(0,0,0,0.6)',

    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },

  iconContainer: {
    width: 50,
    height: 50,
    marginVertical: 6,   
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  iconImage: {
    width: 25,
    height: 25,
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
    zIndex: 1000,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  lottie: {
    width: 50,
    height: 50,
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
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  coverCarouselContainer: {
    width: width,
    height: 200,
    marginBottom: responsiveHeight(7),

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
  profileRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 5,
    marginTop: -60,
    zIndex: 10,
  },

  profileInfo: {
    marginLeft: responsiveWidth(5),
    flex: 1,

    justifyContent: 'flex-end',
  },

})