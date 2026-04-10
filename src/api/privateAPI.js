// import AsyncStorage from '@react-native-async-storage/async-storage';
// import axios from 'axios';
// import { getUserId } from '../utils/utils';

// const privateAPI = axios.create({
//   baseURL: 'https://filmhookapps.com',
//   // baseURL: 'http://192.168.0.21:8080',
// });

// privateAPI.interceptors.request.use(
//   async config => {
//     const jwt = await AsyncStorage.getItem('jwt');

//     if (jwt && !config.skipAuth) {
//       config.headers.Authorization = `Bearer ${jwt}`;
//     }

//     return config;
//   },
//   error => Promise.reject(error)
// );

// privateAPI.interceptors.request.use(
//   async config => {
//     if (config?.skipUserHeader === true) {
//       return config;
//     }

//     const loggedInUserId = await getUserId();

//     if (loggedInUserId) {
//       config.headers['X-USER-ID'] = loggedInUserId;
//     }

//     return config;
//   },
//   error => Promise.reject(error)
// );

// privateAPI.interceptors.request.use(
//   async config => {
//     if (config.data instanceof FormData) {
//       // ✅ Delete Content-Type — let the native XMLHttpRequest set it
//       // with the correct multipart/form-data; boundary=... automatically
//       delete config.headers['Content-Type'];
//       delete config.headers['content-type'];
//     }
//     return config;
//   },
//   error => Promise.reject(error)
// );
// /* ---------------- TOKEN REFRESH ---------------- */

// const refreshToken = async () => {
//   const sessionToken = await AsyncStorage.getItem('token');
//   console.log("token=======", sessionToken)
//   if (!sessionToken) {
//     await AsyncStorage.removeItem('jwt');
//     return null;
//   }

//   try {
//     const response = await privateAPI.post(
//       '/user/refresh-jwt',
//       null,
//       {
//         headers: { sessionToken },
//         skipAuth: true,
//         skipUserHeader: true,
//       }
//     );
//     return response.data.jwt;

//   } catch (err) {
//     console.log("Refresh failed", err?.response?.data);
//     return null;
//   }
// };


// /* ---------------- RESPONSE INTERCEPTOR ---------------- */

// privateAPI.interceptors.response.use(
//   response => response,

//   async error => {

//     const originalRequest = error.config;

//     if (error.response?.status === 401 && !originalRequest._retry) {

//       originalRequest._retry = true;

//       const newToken = await refreshToken();

//       if (!newToken) {
//         return Promise.reject(error);
//       }

//       await AsyncStorage.setItem('jwt', newToken);

//       originalRequest.headers.Authorization = `Bearer ${newToken}`;

//       return privateAPI(originalRequest);
//     }

//     return Promise.reject(error);
//   }
// );

// export default privateAPI;

import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { getUserId } from '../utils/utils';

const privateAPI = axios.create({
  baseURL: 'https://filmhookapps.com',
  // baseURL: 'http://192.168.0.21:8080',
  // timeout: 120000,
});

privateAPI.interceptors.request.use(async config => {
  const jwt = await AsyncStorage.getItem('jwt');

  if (!jwt) {
    console.log('No JWT → skipping request');
    return config;
  }

  config.headers.Authorization = `Bearer ${jwt}`;
  return config;
});


privateAPI.interceptors.request.use(
  async config => {
    const loggedInUserId = await getUserId();

    if (loggedInUserId) {
      config.headers['X-USER-ID'] = loggedInUserId;

      if (config.data && typeof config.data === 'object') {
        if (!config.data.currentUserId && !config.data.userId) {
          config.data.currentUserId = loggedInUserId;
        }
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