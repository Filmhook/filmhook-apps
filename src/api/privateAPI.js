import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { getUserId } from '../utils/utils';

const privateAPI = axios.create({
  // baseURL: 'https://filmhookapps.com',
  baseURL: 'http://192.168.0.21:8080',
});

// REQUEST INTERCEPTOR
privateAPI.interceptors.request.use(async config => {
  const jwt = await AsyncStorage.getItem('jwt');

  // ✅ If no JWT → user is logged out → don't attach null token
  if (!jwt) {
    // console.log('No JWT → skipping request');
    return config;
  }

  config.headers.Authorization = `Bearer ${jwt}`;
  return config;
});


// USERID INTERCEPTOR - BETTER VERSION
// USERID INTERCEPTOR - BETTER VERSION
privateAPI.interceptors.request.use(
  async config => {
    const loggedInUserId = await getUserId();

    if (loggedInUserId) {
      // Always add logged-in user as header
      config.headers['X-USER-ID'] = loggedInUserId;

      // Only add to body if explicitly needed AND not already present
      if (config.data && typeof config.data === 'object') {
        // Add as separate field so it doesn't conflict
        if (!config.data.currentUserId && !config.data.userId) {
          config.data.currentUserId = loggedInUserId;
        }
        // Add as separate field so it doesn't conflict
        if (!config.data.currentUserId && !config.data.userId) {
          config.data.currentUserId = loggedInUserId;
        }
      }
    }

    return config;
  },
  error => Promise.reject(error)
);

// REFRESH TOKEN FUNCTION
const refreshToken = async () => {
  const sessionToken = await AsyncStorage.getItem('token');
  console.log("token=======", sessionToken)
  if (!sessionToken) {
    console.log('No session token → user logged out');
    await AsyncStorage.removeItem('jwt');
    await AsyncStorage.removeItem('token');
    return null;
  }

  try {
    const response = await privateAPI.post(
      '/user/refresh-jwt',
      null,
      {
        headers: {
          sessionToken: sessionToken,
        },
      }
    );
    return response.data.jwt;

  } catch (err) {
    console.log('Refresh failed', err?.response?.data);
    return null;
  }
};


// RESPONSE INTERCEPTOR
privateAPI.interceptors.response.use(
  response => response,

  async error => {
    const original = error.config;

    // ✅ If unauthorized and this is first attempt
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;

      const newToken = await refreshToken();

      // ✅ No new token → user is logged out
      if (!newToken) {
        console.log('User logged out → no retry');
        return Promise.reject(error);
      }

      // Save new token
      await AsyncStorage.setItem('jwt', newToken);

      // Retry request with new token
      original.headers.Authorization = `Bearer ${newToken}`;
      return privateAPI(original);
    }

    return Promise.reject(error);
  },
);

export default privateAPI;