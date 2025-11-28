import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Button,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../../api/privateAPI';
import Biography from './BioGraphy';
import Bodymeasurement from './BodyMeasurements';
import CurrentIndustry from './Current_Industry';
import Education from './Education';
import Profession from './Profession';
import Professionalinfo from './Professional_Info';
import ProfessionAtIndustry from './ProfessionAtIndustry';
import FastImage from '@d11/react-native-fast-image';
import Modal from 'react-native-modal';
// import Carousel from 'react-native-snap-carousel';
import { Images } from '../../../../src/constants/assetsImports';
import { UserServices } from '../../../../src/hooks/services';
import { getUserId } from '../../../../src/utils/utils';
import { ThemeContext } from '../../../theme/ThemeProvider';
import eventEmitter from '../../EventEmitter';
import DateTimePicker from '@react-native-community/datetimepicker';
import moment from 'moment';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

// Constants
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

  const updateProfileState = useCallback(updates => {
    setProfileState(prev => ({ ...prev, ...updates }));
  }, []);

  const handleError = useCallback(
    (error, context) => {
      console.error(`Error in ${context}:`, error);
      updateProfileState({
        error: `Failed to ${context}. Please try again.`,
        isLoading: false,
      });
    },
    [updateProfileState],
  );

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

  const updateModalState = useCallback(updates => {
    setModalState(prev => ({ ...prev, ...updates }));
  }, []);

  return { modalState, updateModalState };
};

// Custom Hook for Image Selection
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

const ProfileHeader = ({ imageURL, onPress, isLoading }) => {
  console.log('imageURL============', imageURL);

  return (
    <View style={styles.profilPic}>
      <Pressable
        onPress={onPress}
        style={[styles.profilecontainer, imageURL === undefined && { backgroundColor: '#ccc' }]}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="large" color="#25D366" />
        ) : (
          <FastImage
            source={
              imageURL
                ? { uri: imageURL }
                : require('../../../Assets/Userprofile_And_Fonts/Filmhook_UserProfileNew.png')
            }
            style={styles.profileImage}
            resizeMode={FastImage.resizeMode.cover}
          />
        )}
      </Pressable>
    </View>
  );
};

const ProfileStats = ({ userId, followerCount, followingCount, userType, loginUserReview }) => {
  const navigation = useNavigation();
  console.log(
    'Prfofilestate naviagte',
    userId,
    followerCount,
    followingCount,
    userType,
    loginUserReview,
  );
  return (
    <View style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
      <View style={{ flexDirection: 'row' }}>
        <TouchableOpacity
          style={styles.followers}
          onPress={() => navigation.navigate('FollowersList', { userId })}
        >
          <Text style={styles.followers_text}>{followerCount} Followers</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.followings}
          onPress={() => navigation.navigate('FollowingList', { userId })}
        >
          <Text style={styles.followings_text}>{followingCount} Followings</Text>
        </TouchableOpacity>
      </View>

      {userType === 'Industry User' && loginUserReview && parseFloat(loginUserReview) > 0 && (
        <View
          style={{
            flexDirection: 'row',
            bottom: responsiveHeight(3),
            justifyContent: 'flex-start',
            right: responsiveWidth(33),
          }}
        >
          <View style={styles.review_box}>
            <Text style={styles.review_num}>{parseFloat(loginUserReview || 0).toFixed(1)}</Text>
            <FastImage source={Images.star} style={styles.review_img} />
          </View>
        </View>
      )}
    </View>
  );
};

// Cover Photo Carousel Component
const CoverPhotoCarousel = ({ coverPics, onPress, setActiveIndex }) => {
  const carouselRef = useRef(null);

  const carouselData = useMemo(() => {
    return coverPics.length > 0 ? coverPics : [{ filePath: '' }];
  }, [coverPics]);

  const renderItem = useCallback(
    ({ item }) => {
      const isValidFilePath =
        item.filePath &&
        typeof item.filePath === 'string' &&
        item.filePath.trim() !== '' &&
        item.filePath !== 'null' &&
        item.filePath !== 'undefined';

      return (
        <TouchableOpacity style={styles.bgprofilePic} onPress={onPress}>
          <Image
            source={
              isValidFilePath
                ? { uri: item.filePath }
                : require('../../../Assets/SignIn&Up_And_Font/filmhook.png')
            }
            style={styles.coverimage}
            resizeMode="cover"
          />
        </TouchableOpacity>
      );
    },
    [onPress],
  );

  return (
    // <Carousel
    //   ref={carouselRef}
    //   data={carouselData}
    //   renderItem={renderItem}
    //   sliderWidth={width}
    //   itemWidth={width}
    //   onSnapToItem={setActiveIndex}
    //   containerCustomStyle={styles.bgprofile}
    //   keyExtractor={(item, index) => `cover-${index}`}
    //   paginationStyle={styles.pagination}
    //   autoplay={true}
    //   autoplayInterval={5000}
    //   loop={true}
    // />
    <></>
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
  isLoading,
}) => (
  <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={onCancel}>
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
          <TouchableOpacity onPress={onCancel} style={styles.cancelButton} disabled={isLoading}>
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
}) => {
  if (ownerId !== routedId) {
    return null;
  }

  return (
    <Modal
      style={{ padding: 0, margin: 0 }}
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
            <Text style={styles.modalText}>View {type === 'cover' ? 'Cover' : 'Profile'} Pic</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.modalItem} onPress={onDelete}>
            <Text style={styles.modalText}>
              Delete {type === 'cover' ? 'Cover' : 'Profile'} Pic
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose} style={styles.modalItem}>
            <Text style={[styles.modalText, { color: 'red' }]}>Cancel</Text>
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
  console.log('loginReview======', loginUserType, loginReview);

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

  const navigation = useNavigation();
  const route = useRoute();
  // console.log(route.params, "<<<<<<<<<<<receiving<<<<<<<")
  const { backgroundColor, color } = useContext(ThemeContext);

  const [userId, setUserId] = useState(route.params?.userId);
  // 👇 Update userId whenever route.params.userId changes
  useEffect(() => {
    if (route.params?.userId) {
      setUserId(route.params.userId);
    }
  }, [route.params?.userId]);
  useEffect(() => {
    const fetchOwnerId = async () => {
      const id = await getUserId();
      setOwnerId(id);
    };
    fetchOwnerId();
  }, []);

  const handleChat = (userId, userName, profilePicUrl) => {
    console.log('handleChat called with:', { userId, userName, profilePicUrl });

    const currentReviewRaw = route.params.currentReview;
    const currentReview = parseFloat(currentReviewRaw) || 0;
    const CurrentUserType = route.params.CurrentUserType;

    const data = {
      userId,
      userName,
      profilePicUrl,
      userType: CurrentUserType,
      adminReview: currentReview,
    };

    console.log('Inside handleChat - CurrentUserType:', CurrentUserType);
    console.log(
      'Inside handleChat - currentReview (raw and parsed):',
      currentReviewRaw,
      currentReview,
    );
    console.log('Inside handleChat - loginUserType:', loginUserType);
    console.log('Inside handleChat - loginReview:', loginReview);

    if (loginUserType === 'Public User' && CurrentUserType === 'Public User') {
      console.log('Case: Public User -> Public User');
      navigation.navigate('ChatScreen', { data });
    } else if (loginUserType === 'Industry User') {
      if (loginReview > 5) {
        console.log('Industry User with review > 5 can message anyone');
        navigation.navigate('ChatScreen', { data });
      } else {
        // loginReview <= 5 case
        if (CurrentUserType === 'Public User' || currentReview <= 5) {
          console.log(
            'Industry User with review <= 5 can message Public User or Users with review <= 5',
          );
          navigation.navigate('ChatScreen', { data });
        } else {
          console.log('Industry User with review <= 5 cannot message this user');
          Alert.alert(
            'Cannot Chat',
            'Your review rating must be above 5 to message industry users with higher review rating.',
          );
        }
      }
    } else {
      console.log('No conditions matched - navigation prevented');
      Alert.alert(
        'Cannot Chat',
        'Messaging is allowed only between users of compatible user types and review ratings.',
      );
    }
  };
  const [userTypes, setUserTypes] = useState('');

  useEffect(() => {
    const jwt = async () => {
      const userType = await AsyncStorage.getItem('usertype');
      setUserTypes(userType);
    };
    jwt();
  }, []);

  const handlePressBlock = async userId => {
    const apiUrl = 'block/addBlock';

    try {
      const userLoginId = await AsyncStorage.getItem('userId');
      const response = await privateAPI.post(
        apiUrl,
        {
          blockedBy: userLoginId,
          blockedUser: userId,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );
      if (response.status !== 200) {
        Alert.alert('Error', 'Network response was not ok');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong');
    }
  };

  const pinProfile = async userId => {
    try {
      const body = {
        flag: 0,
        pinProfileId: userId,
      };
      const response = await privateAPI.post('pin/addPin', body);
      Alert.alert('success', response.data.data);
    } catch (error) {
      console.log('Error pinning profile:', error);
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
      // ✅ Refresh follower count after following
      await fetchFollowerCount();
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (route.params?.userId) {
      Promise.all([fetchFollowerCount(), fetchFollowingCount()])
        .then(([followers, following]) => {
          // optional: handle the results here if the functions return data
          console.log('Followers:', followers);
          console.log('Following:', following);
        })
        .catch(error => {
          console.error('Error fetching follower/following count:', error);
        });
    }
  }, [route.params?.userId]);

  const handleUnFollow = async userId => {
    try {
      senderId = await AsyncStorage.getItem('userId');
      const response = await privateAPI.put(`friendRequest/updateFriendRequest`, {
        followersRequestSenderId: senderId,
        followersRequestReceiverId: userId,
      });
      console.log(response.data);
      ToastAndroid.show(response.data, ToastAndroid.SHORT);
      // Alert.alert('Success', response.data)
    } catch (error) {
      console.log('Error while unfollowing:', error.response ? error.response.data : error.message);
    }
  };

  const handleStartDateChange = (event, selectedDate) => {
    setStartPickerVisible(false); // Close picker on Android

    if (event.type === 'set') {
      // User confirmed selection
      const currentDate = selectedDate || startDate;
      setStartDate(currentDate);
    }
    // If event.type === 'dismissed', user cancelled
  };

  const handleEndDateChange = (event, selectedDate) => {
    setEndPickerVisible(false); // Close picker on Android

    if (event.type === 'set') {
      // User confirmed selection
      const currentDate = selectedDate || endDate;
      setEndDate(currentDate);
    }
    // If event.type === 'dismissed', user cancelled
  };

  const saveBookingRequest = async () => {
    try {
      if (!projectName || !startDate || !endDate) {
        alert('Please fill in all fields');
        return;
      }
      const formattedStartDate = moment(startDate).format('DD-MM-YYYY');
      const formattedEndDate = moment(endDate).format('DD-MM-YYYY');
      const userIdLogin = await AsyncStorage.getItem('id');
      const response = await privateAPI.post('user/booking/saveBookingRequest', {
        currentUserId: userIdLogin,
        bookingUserId: userId,
        projectName: projectName,
        fromDate: formattedStartDate,
        toDate: formattedEndDate,
        bookingStatus: 'Pending',
      });
      Alert.alert('Success', 'Booked Sucessfully');
    } catch (error) {
      console.log('Error:', error);
    } finally {
      setShowRequestModal(false);
    }
  };

  const handleFormCancel = () => {
    // Close the modal
    setShowRequestModal(false);
  };

  const handleFloatingButtonClick = () => {
    setShowIcons(!showIcons);
    console.log(showIcons, 'icons state');
  };
  const items = {
    username: route.params.userName,
    receiverProfilePic: route.params.CurrentProfile,
    userType: route.params.CurrentUserType,
    adminReview: route.params.currentReview,
  };
  const handleIconClick = icon => {
    setShowIcons(false); // Close the menu first

    switch (icon) {
      case 'Icon 1':
        handleFollow(route.params.userId);
        break;
      case 'Icon 2':
        handleUnFollow(route.params.userId);
        break;
      case 'Icon 3':
        pinProfile(route.params.userId);
        break;
      case 'Icon 4':
        handleChat(
          route.params.userId,
          userDetails.name,
          route.params.CurrentProfile,
          route.params.currentReview,
          route.params.CurrentUserType,
        );
        break;
      case 'Icon 5':
        navigation.navigate('ProjectByUserHomePage', {
          userId: route.params.userId,
          userName: userDetails.name,
        });
        break;
      case 'Icon 6':
        handlePressBlock(route.params.userId);
        break;
      case 'Icon 7':
        setShowRequestModal(true);
        break;
      case 'Icon 8':
        navigation.navigate('BuyRental', { userId: route.params.userId });
        break;
      default:
    }
  };

  const { profileState, localValues, setLocalValues, updateProfileState, handleError } =
    useProfileData();

  const { modalState, updateModalState } = useModalState();
  const { selectedImage, setSelectedImage, selectedImagesCover, setSelectedImagesCover } =
    useImageSelection();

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
  }, []);

  useFocusEffect(
    useCallback(() => {
      const initializeProfile = async () => {
        if (!route.params?.userId) return;

        // ✅ Reset state immediately
        updateProfileState({
          imageURL: undefined,
          userName: '',
          followerCount: 0,
          followingCount: 0,
          coverPics: [{ filePath: '' }],
          isLoading: true,
          error: null,
        });

        try {
          const response = await UserServices.fetchUserDetails(route.params.userId);
          setUserDetails(response);

          // ✅ Fetch all data in parallel
          await Promise.allSettled([
            fetchProfilePicture(),
            fetchCover(),
            fetchUserData(),
            fetchFollowerCount(), // ✅ These will now use updated userId
            fetchFollowingCount(),
          ]);
        } catch (error) {
          handleError(error, 'initialize profile');
        } finally {
          updateProfileState({ isLoading: false });
        }
      };

      initializeProfile();
    }, [
      route.params?.userId,
      route.params?.currentReview,
      route.params?.timestamp,
      route.params?.CurrentProfile,
      fetchFollowerCount, // ✅ Include callbacks
      fetchFollowingCount,
    ]),
  );

  // Sync route params profile picture with state
  useEffect(() => {
    if (route.params?.CurrentProfile) {
      updateProfileState({ imageURL: route.params.CurrentProfile });
    }
  }, [route.params?.CurrentProfile]);

  // Handle image upload when selectedImage changes
  useEffect(() => {
    if (selectedImage) {
      handleUpload();
    }
  }, [selectedImage]);

  // Handle cover images upload when selectedImagesCover changes
  useEffect(() => {
    const uploadAllCoverImages = async () => {
      if (selectedImagesCover.length > 0) {
        updateProfileState({ isLoading: true });
        let allSuccess = true;

        for (const image of selectedImagesCover) {
          const success = await handleUploadCover(image);
          if (!success) {
            allSuccess = false;
          }
        }

        if (allSuccess) {
          Alert.alert('Success', 'All images uploaded successfully.');
          await fetchCover();
        } else {
          Alert.alert(
            'Partial Success',
            'Some images failed to upload. Please try again for those images.',
          );
        }

        updateProfileState({ isLoading: false });
        setSelectedImagesCover([]);
      }
    };

    uploadAllCoverImages();
  }, [selectedImagesCover]);

  const fetchProfilePicture = useCallback(async () => {
    try {
      const response = await privateAPI.post('/user/getProfilePic', {
        userId: route.params.userId,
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
  }, [updateProfileState, handleError, route.params.userId]);

  const fetchCover = useCallback(async () => {
    try {
      const response = await privateAPI.post(`user/getCoverPic`, {
        userId: route.params.userId,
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
  }, [updateProfileState, handleError, route.params.userId]);

  const fetchUserData = useCallback(async () => {
    try {
      const targetUserId = route.params.userId;
      const userResponse = await UserServices.fetchUserDetails(targetUserId);
      setUserDetails(userResponse);
      const userType = route.params.CurrentUserType || userResponse.userType || '';
      const review =
        route.params.currentReview || userResponse.adminReview || userResponse.review || 0;
      updateProfileState({
        userType: userType,
        loginUserReview: parseFloat(review).toFixed(1), // Ensure it's formatted properly
        userName: route.params.userName || userResponse.name || '',
      });
    } catch (error) {
      handleError(error, 'fetch user data');
    }
  }, [updateProfileState, handleError, route.params, userDetails]);

  const fetchFollowingCount = useCallback(async () => {
    try {
      const response = await privateAPI.get(
        `friendRequest/getFriendRequest?userId=${route.params.userId}`,
      );
      const data = response.data.data;

      if (data && data.followingList) {
        // ✅ Filter out entries where followersRequestStatus === "UnFollowed"
        const validFollowing = data.followingList.filter(
          item => item.followersRequestStatus === 'Followed',
        );

        updateProfileState({ followingCount: validFollowing.length });
      }
    } catch (error) {
      handleError(error, 'fetch following count');
    }
  }, [route.params.userId, updateProfileState, handleError]);

  const fetchFollowerCount = useCallback(async () => {
    try {
      const response = await privateAPI.get(
        `friendRequest/getFriendRequest?userId=${route.params.userId}`,
      );
      const data = response.data.data;
      if (data && data.followersList) {
        const followedUsers = data.followersList.filter(
          e => e.followersRequestStatus === 'Followed',
        );

        updateProfileState({ followerCount: followedUsers.length });
      }
    } catch (error) {
      handleError(error, 'fetch follower count');
    }
  }, [route.params.userId, updateProfileState, handleError]); // ✅ Add all dependencies

  // Image Handling Functions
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
        console.log('ImagePicker Error: ', error);
      });
  }, []);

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
        console.log('ImagePicker Error: ', error);
      });
  }, []);

  const openCameraCover = useCallback(() => {
    ImagePicker.openCamera(IMAGE_PICKER_OPTIONS)
      .then(image => {
        const generateName = image.path.split('/').pop();
        setSelectedImagesCover([
          {
            uri: image.path,
            type: image.mime,
            name: generateName,
          },
        ]);
      })
      .catch(error => {
        handleError(error, 'open camera for cover');
      });
  }, [handleError]);

  const navigateToProfilePicFullView = useCallback(() => {
    if (profileState.imageURL) {
      console.log(
        profileState.imageURL,
        '++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++',
      );
      navigation.navigate('ProfilePicFullView', {
        imageUrl: profileState.imageURL,
      });
    }
  }, [navigation, profileState.imageURL, profileState.userName]);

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
        console.log('ImagePicker Error: ', error);
      });
  }, []);

  // Upload Functions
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

      const response = await privateAPI.post('user/saveProfilePhoto', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data && response.data.status === 1) {
        Alert.alert('Success', 'Profile picture updated successfully.');
        await AsyncStorage.setItem('profilePic', response.data.data.filePath);
        await fetchProfilePicture();

        const newProfilePic = response.data.data.filePath;
        eventEmitter.emit('updateProfilePic', newProfilePic);
      }
    } catch (error) {
      handleError(error, 'upload profile picture');
      Alert.alert('Error', 'There was an error uploading the profile picture. Please try again.');
    } finally {
      updateProfileState({ isLoading: false });
      setSelectedImage(null);
    }
  }, [selectedImage, updateProfileState, handleError, fetchProfilePicture]);

  const handleUploadCover = useCallback(async image => {
    if (!image) return false;

    try {
      const id = await getUserId();
      const jwt = await AsyncStorage.getItem('jwt');
      const formData = new FormData();
      formData.append('userId', id);
      const imageUriParts = image.uri.split('.');
      const fileType = imageUriParts[imageUriParts.length - 1];

      formData.append('coverPhoto.files', {
        uri: image.uri,
        type: `image/${fileType}`,
        name: `image.${fileType}`,
      });
      formData.append('coverPhoto.description', 'Cover Pic');

      const response = await privateAPI.post('user/saveCoverPhoto', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${jwt}`,
        },
      });

      return response?.data && response.data.status === 1;
    } catch (error) {
      console.log('Error uploading cover image:', image.name, error);
      return false;
    }
  }, []);

  // Delete Functions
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

  // Name Update Function
  const updateUserName = useCallback(async () => {
    try {
      updateProfileState({ isLoading: true });
      const userId = await getUserId();

      const updateResponse = await privateAPI.put(`user/updateUserName`, {
        userId,
        firstName: profileState.firstName,
        lastName: profileState.lastName,
      });

      const name = updateResponse.data.data.name;
      updateProfileState({
        userName: name,
        isLoading: false,
      });
      updateModalState({ editing: false });
    } catch (error) {
      handleError(error, 'update user name');
    }
  }, [
    profileState.firstName,
    profileState.lastName,
    updateProfileState,
    updateModalState,
    handleError,
  ]);

  useEffect(() => {
    // Clear previous user data when userId changes
    if (route.params?.userId) {
      updateProfileState({
        imageURL: undefined,
        userName: '',
        followerCount: 0, // ✅ Reset to 0
        followingCount: 0,
        coverPics: [{ filePath: '' }],
        isLoading: true,
      });
    }
  }, [route.params?.userId]);

  // Refresh Function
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

  // Navigation Functions
  const navigateToFullView = useCallback(
    screen => {
      navigation.navigate(screen);
    },
    [navigation],
  );

  // Dismiss Error
  const dismissError = useCallback(() => {
    updateProfileState({ error: null });
  }, [updateProfileState]);

  // Update the loading state render at the bottom
  if (profileState.isLoading) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor }]}>
        <ActivityIndicator size="large" color="#25D366" />
        <Text style={[styles.loadingText, { color, marginTop: 10 }]}>Loading Profile...</Text>
      </View>
    );
  }

  return (
    <>
      {ownerId != userId && (
        <TouchableOpacity style={styles.floatingButton} onPress={handleFloatingButtonClick}>
          {/* Replace with your floating button icon */}
          <FastImage
            source={require('../../../Assets/Userprofile_And_Fonts/nine-Icons/Chats-MenuNew.png')}
            style={styles.floatingButtonImage}
            resizeMode={FastImage.resizeMode.stretch}
          />
        </TouchableOpacity>
      )}
      {showIcons && ownerId != userId && (
        <TouchableWithoutFeedback onPress={() => setShowIcons(false)}>
          <View style={styles.iconGridOverlay}>
            <TouchableWithoutFeedback onPress={e => e.stopPropagation()}>
              <View style={styles.iconGrid}>
                {Array.from({ length: 8 }, (_, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.iconContainer}
                    onPress={() => handleIconClick(`Icon ${index + 1}`)}
                  >
                    {/* Your existing icon code remains unchanged */}
                    {index === 0 && (
                      <FastImage
                        source={require('../../../Assets/Userprofile_And_Fonts/nine-Icons/hireNew.png')}
                        style={styles.iconImage}
                      />
                    )}
                    {index === 1 && (
                      <FastImage
                        source={require('../../../Assets/Userprofile_And_Fonts/nine-Icons//removeNew.png')}
                        style={styles.iconImage}
                      />
                    )}
                    {index === 2 && (
                      <FastImage
                        source={require('../../../Assets/Userprofile_And_Fonts/nine-Icons/pinNew.png')}
                        style={{ width: 50, height: 32 }}
                      />
                    )}
                    {index === 3 && (
                      <FastImage
                        source={require('../../../Assets/Userprofile_And_Fonts/nine-Icons/chatNew.png')}
                        style={{ width: 35, height: 35 }}
                      />
                    )}
                    {index === 4 && (
                      <FastImage
                        source={require('../../../Assets/Userprofile_And_Fonts/nine-Icons/projectNew.png')}
                        style={{ width: 36, height: 35 }}
                      />
                    )}
                    {index === 5 && (
                      <FastImage
                        source={require('../../../Assets/Userprofile_And_Fonts/nine-Icons/blockNew.png')}
                        style={{ width: 30, height: 30 }}
                      />
                    )}
                    {index === 6 && (
                      <FastImage
                        source={require('../../../Assets/Userprofile_And_Fonts/nine-Icons/BookingNew.png')}
                        style={styles.iconImage}
                      />
                    )}
                    {index === 7 && (
                      <FastImage
                        source={require('../../../Assets/Userprofile_And_Fonts/nine-Icons/market.png')}
                        style={styles.iconImage}
                      />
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
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <ScrollView
          style={[styles.container, { backgroundColor }]}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
        >
          <ErrorDisplay error={profileState.error} onDismiss={dismissError} />

          <CoverPhotoCarousel
            coverPics={profileState.coverPics}
            onPress={() => {
              console.log(profileState, '}||||||sending||||||{');
              if (userId === ownerId) {
                updateModalState({ showGalleryCover: true });
              } else {
                navigation.navigate('coverpicfullview', {
                  coverPics: profileState.coverPics,
                  activeIndex: activeIndex,
                });
              }
            }}
            activeIndex={activeIndex}
            setActiveIndex={setActiveIndex}
          />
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
          />

          <GalleryModal
            visible={modalState.showGallery}
            onClose={() => updateModalState({ showGallery: false })}
            onCamera={openCamera}
            onGallery={openGallery}
            onView={() =>
              navigation.navigate('ProfilePicFullView', { imageUrl: profileState.imageURL })
            }
            onDelete={handleDeleteProfile}
            type="profile"
            ownerId={ownerId}
            routedId={userId}
          />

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
              setFirstName={text => updateProfileState({ firstName: text })}
              setLastName={text => updateProfileState({ lastName: text })}
              onSave={updateUserName}
              onCancel={() => updateModalState({ editing: false })}
              isLoading={profileState.isLoading}
            />

            {!modalState.editing && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  columnGap: responsiveWidth(3),
                  width: responsiveWidth(50),
                }}
              >
                <Text style={[styles.profile_name, { color }]}>
                  {userDetails.name || 'No Name'}
                </Text>
              </View>
            )}

            <ProfileStats
              followerCount={profileState.followerCount}
              followingCount={profileState.followingCount}
              userType={userDetails.userType}
              loginUserReview={userId == ownerId ? loginReview : route.params.currentReview}
              userId={route.params.userId} // ✅ Pass the profile userId, not the logged-in userId
            />
          </View>

          <Biography userId={route.params.userId} />
          {userDetails.userType === 'Industry User' && (
            <>
              <CurrentIndustry userId={route.params.userId} />
              <Profession userId={route.params.userId} />
            </>
          )}
          <ProfessionAtIndustry userId={route.params.userId} />
          <Professionalinfo userId={route.params.userId} />
          <Bodymeasurement userId={route.params.userId} />
          <Education userId={route.params.userId} />
          <TouchableOpacity
            onPress={() => navigation.navigate('Myactive', { userId: route.params.userId })}
            style={styles.bio_title}
          >
            <Text style={styles.bio_title_text}>MY ACTIVITIES</Text>
          </TouchableOpacity>

          <Modal
            visible={showRequestModal}
            animationType="slide"
            transparent={true}
            onRequestClose={() => setShowRequestModal(false)}
          >
            <TouchableWithoutFeedback onPress={() => setShowRequestModal(false)}>
              <View style={styles.modalContainer}>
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
                        source={require('../../../Assets/Userprofile_And_Fonts/nine-Icons/BookingNew.png')}
                        style={styles.calendarIcon}
                      />
                      <Text style={styles.dateText}>{startDate.toLocaleDateString()}</Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => setEndPickerVisible(true)}>
                    <View style={styles.rowContainer}>
                      <Text style={styles.label}>End Date:</Text>
                      <Image
                        source={require('../../../Assets/Userprofile_And_Fonts/nine-Icons/BookingNew.png')}
                        style={styles.calendarIcon}
                      />
                      <Text style={styles.dateText}>{endDate.toLocaleDateString()}</Text>
                    </View>
                  </TouchableOpacity>

                  <View style={styles.buttonContainer}>
                    <Button title="Submit" onPress={saveBookingRequest} />
                    <Button title="Cancel" onPress={handleFormCancel} />
                  </View>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </Modal>

          {startPickerVisible && (
            <DateTimePicker
              value={startDate}
              mode="date"
              is24Hour={true}
              display="default"
              // onConfirm={handleStartDateChange}
              onChange={handleStartDateChange}
            />
          )}
          {endPickerVisible && (
            <DateTimePicker
              value={endDate}
              mode="date"
              is24Hour={true}
              display="default"
              // onConfirm={handleEndDateChange}
              onChange={handleEndDateChange}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  bgprofilePic: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  coverimage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  pagination: {
    bottom: 7,
    left: 10,
  },
  bgprofile: {
    height: 200,
    width: '100%',
    backgroundColor: '#F4EEE8',
  },
  profilPic: {
    height: responsiveHeight(20),
    width: responsiveWidth(35),
    borderRadius: responsiveWidth(6),
    top: responsiveHeight(-8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  noProfileText: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    top: responsiveHeight(1),
  },
  noProfileText: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    top: responsiveHeight(1),
  },
  fullScreenOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    width: width,
    height: height,
  },
  modalContainerforpic: {
    width: '80%',
    backgroundColor: '#fff',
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
    color: '#000',
    fontSize: 16,
    textAlign: 'center',
  },
  cameraIconC: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 8,
    borderRadius: 15,
  },
  profile_name: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.5),
  },
  review: {
    fontSize: responsiveFontSize(2.3),
    color: '#323232',
    marginTop: responsiveHeight(0.7),
    fontFamily: 'Quicksand-Medium',
  },
  review_box: {
    marginTop: responsiveHeight(0.8),
    backgroundColor: 'black',
    width: responsiveWidth(12),
    height: responsiveHeight(3.3),
    borderRadius: responsiveWidth(2),
  },
  review_num: {
    fontSize: responsiveFontSize(1.8),
    color: '#FFFF',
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
  cameraIcon: {
    top: responsiveHeight(2),
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 8,
    borderRadius: 15,
    borderWidth: 2,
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
    color: '#E4E4E4',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: responsiveWidth(5),
    borderColor: 'black',
    borderWidth: responsiveWidth(0.7),
    backgroundColor: 'white',
  },
  modalContainerP: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: responsiveFontSize(3),
    fontWeight: 'bold',
    marginBottom: 20,
  },
  selectButton: {
    backgroundColor: '#007bff',
    padding: responsiveWidth(2),
    width: responsiveWidth(60),
    marginBottom: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: responsiveWidth(3),
  },
  selectButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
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
  cancelButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
  },
  modalView: {
    width: 300,
    backgroundColor: 'white',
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
  cancelButton: {
    backgroundColor: 'red',
    padding: 10,
    borderRadius: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    alignItems: 'center',
  },
  button: {
    width: '100%',
    padding: 15,
    marginVertical: 10,
    backgroundColor: '#007BFF',
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
  bio_title: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#d3d3d3',
    padding: responsiveWidth(3),
    borderRadius: 8,
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(1),
    justifyContent: 'flex-start',
  },
  bio_title_text: {
    fontWeight: 'bold',
    fontSize: 18,
    color: 'black',
    fontFamily: 'Cochin',
    width: responsiveWidth(70),
    textAlign: 'left',
    right: 2,
  },
  profilecontainer: {
    height: 170,
    width: responsiveWidth(35),
    borderRadius: responsiveWidth(5),
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 998,
  },

  iconGrid: {
    position: 'absolute',
    bottom: '8%',
    left: '18%',
    flexDirection: 'row',
    justifyContent: 'center',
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
    backgroundColor: 'lightgray',
    gap: 2,
    marginBottom: 5,
    margin: 1,
  },

  iconImage: {
    width: 35,
    height: 35,
  },

  iconLabel: {
    fontSize: responsiveFontSize(1.2),
    color: '#333',
    marginTop: 3,
    fontWeight: '600',
    textAlign: 'center',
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
    backgroundColor: 'white',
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
  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    width: '80%',
    elevation: 5, // Add elevation to create a shadow effect
  },
  calendarIcon: {
    width: 30,
    height: 30,
    marginBottom: 10,
  },
  dateText: {
    fontSize: 16,
    color: 'black',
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
  input: {
    marginBottom: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    color: 'black',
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
});
