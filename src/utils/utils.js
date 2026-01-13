// utils.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import moment from 'moment';
import { DeviceEventEmitter, Dimensions, Image, Linking, PermissionsAndroid, Platform } from 'react-native';
import GetLocation from 'react-native-get-location';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { MULTI_MEDIA_ASPECT_RATIO, SINGLE_MEDIA_ASPECT_RATIO } from '../constants/constants';

const { width: screenWidth } = Dimensions.get('window');

const API_KEY = 'AIzaSyBgODGGAZDPgnGCEG31x3kOEtYaTTMz9rE';

export const requestLocationPermission = async () => {
  try {
    if (Platform.OS === 'ios') return true;

    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Location Permission',
        message: 'This app needs access to your location',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      },
    );

    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.error('Location permission error', err);
    return false;
  }
};

export const getCurrentLocation = async (setLat, setLon) => {
  try {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      console.log('Location permission denied');
      return;
    }

    const location = await GetLocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 15000,
    });

    setLat(location.latitude);
    setLon(location.longitude);
  } catch (error) {
    console.log('Location error:', error.code, error.message);
  }
};

export const requestLocationPermissionref = async () => {
  if (Platform.OS === 'ios') return true;
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Location Permission',
        message: 'This app needs access to your location',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      },
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.error('Location permission error', err);
    return false;
  }
};
export const reverseGeocode = async (latitude, longitude) => {
  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${API_KEY}`;
    const response = await axios.get(url);

    if (response?.data?.results?.length > 0) {
      return response.data.results[0].formatted_address;
    }

    return null;
  } catch (error) {
    console.log('reverseGeocode error:', error);
    return null;
  }
};


export const fetchAddressFromCoords = async (latitude, longitude) => {
  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${API_KEY}`;
    const response = await axios.get(url);
    return response.data.results[0]?.formatted_address || 'Address unavailable';
  } catch (error) {
    throw new Error('Failed to fetch address');
  }
};

export const getCurrentAddress = async () => {
  try {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );

      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        return null;
      }
    }

    const location = await GetLocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 15000,
    });

    const address = await reverseGeocode(
      location.latitude,
      location.longitude,
    );

    return address;
  } catch (error) {
    console.log('getCurrentAddress error:', error.code, error.message);
    return null;
  }
};


export const getTaggedUsernames = taggedUserss => {
  if (!taggedUserss) return [];

  return taggedUserss
    .map(user => ({
      username: user.username ? `@${user.username.trim()}` : '',
      userId: user.userId,
    }))
    .filter(user => user.username);
};

export const calculateCarouselHeight = (postFiles, callback) => {
  if (!postFiles || postFiles.length === 0) return;

  if (postFiles.length === 1) {
    const singleFile = postFiles[0];
    if (!singleFile.filePath.endsWith('.mp4') && !singleFile.filePath.endsWith('.mov')) {
      Image.getSize(
        singleFile.filePath,
        (width, height) => {
          const aspectRatio = width / height;
          const calculatedHeight = screenWidth / aspectRatio;
          const maxHeight = Math.min(calculatedHeight, screenWidth * SINGLE_MEDIA_ASPECT_RATIO);
          callback(maxHeight);
        },
        () => { }, // Ignoring errors
      );
    } else {
      callback(screenWidth * SINGLE_MEDIA_ASPECT_RATIO);
    }
  } else {
    postFiles.forEach(file => {
      if (!file.filePath.endsWith('.mp4') && !file.filePath.endsWith('.mov')) {
        Image.getSize(
          file.filePath,
          (width, height) => {
            const aspectRatio = width / height;
            const calculatedHeight = screenWidth / aspectRatio;
            const maxHeight = Math.min(calculatedHeight, screenWidth * MULTI_MEDIA_ASPECT_RATIO);
            callback(maxHeight);
          },
          () => { }, // Ignoring errors
        );
      }
    });
  }
};

export const initiateWhatsApp = mobileNumber => {
  if (mobileNumber.length !== 10) {
    alert('Invalid WhatsApp number');
    return;
  }

  const url = `whatsapp://send?text=&phone=91${mobileNumber}`;
  Linking.openURL(url).catch(() => alert('Make sure Whatsapp installed on your device'));
};

export const getUserId = async () => {
  try {
    const userId = Number(await AsyncStorage.getItem('userId'));
    // console.log(userId, typeof userId, "userid-----------")
    return userId;
  } catch (error) {
    console.error('Failed to get userId:', error);
    return null;
  }
};

export const formatName = (name, maxLength) => {
  if (!name) return '';
  return name.length > maxLength ? `${name.substring(0, maxLength)}...` : name;
};

export const formatDate = date => {
  const today = moment().startOf('day');
  const yesterday = moment().subtract(1, 'days').startOf('day');
  const messageDate = moment(date).startOf('day');

  if (messageDate.isSame(today, 'd')) {
    return 'Today';
  } else if (messageDate.isSame(yesterday, 'd')) {
    return 'Yesterday';
  } else {
    return moment(date).format('DD/MM/YYYY');
  }
};

export const formatDateToDDMMYYY = (dateInput, options = {}) => {
  const { useUTC = false } = options;
  if (!dateInput) return '';
  const date = new Date(dateInput);
  if (isNaN(date)) return '';
  const pad = n => String(n).padStart(2, '0');
  const day = pad(useUTC ? date.getUTCDate() : date.getDate());
  const month = pad(useUTC ? date.getUTCMonth() + 1 : date.getMonth() + 1);
  const year = useUTC ? date.getUTCFullYear() : date.getFullYear();
  return `${day}-${month}-${year}`;
};


export const CART_EVENTS = {
  UPDATE_CART_COUNT: 'UPDATE_CART_COUNT',
};

export const emitCartCountUpdate = totalCount => {
  DeviceEventEmitter.emit(CART_EVENTS.UPDATE_CART_COUNT, totalCount);
};


export const pickImage = async (source = 'gallery', customOptions = {}) => {
  const defaultOptions = {
    mediaType: source === 'camera' ? 'photo' : 'mixed', // 'mixed' allows both photo and video
    includeBase64: false,
    maxHeight: 2000,
    maxWidth: 2000,
    quality: 1,
    selectionLimit: source === 'camera' ? 1 : 0, // Camera: 1, Gallery: unlimited
    cameraType: 'back',
  };

  const options = { ...defaultOptions, ...customOptions };

  try {
    let result;

    if (source === 'camera') {
      result = await launchCamera(options);
    } else {
      result = await launchImageLibrary(options);
    }

    if (result.didCancel) {
      console.log('User cancelled image picker');
      return { success: false, cancelled: true };
    }

    if (result.errorCode) {
      console.log('Picker Error:', result.errorMessage);
      return { success: false, error: result.errorMessage };
    }

    console.log(`${source} selection:`, result.assets);

    return {
      success: true,
      assets: result.assets,
    };
  } catch (error) {
    console.log('Error:', error);
    return { success: false, error: error.message };
  }
};
