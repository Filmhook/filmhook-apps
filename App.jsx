import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp } from '@react-native-firebase/app';
import {
  getMessaging,
  getToken,
  onMessage,
  onTokenRefresh,
  requestPermission,
} from '@react-native-firebase/messaging';
import { createNavigationContainerRef } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, NativeModules, PermissionsAndroid, Platform, StatusBar, StyleSheet, Text, TextInput } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import GetLocation from 'react-native-get-location';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { Provider } from 'react-redux';
import { connectSocket, disconnectSocket } from './src/agora/SocketService';
import privateAPI from './src/api/privateAPI';
import { CallProvider } from './src/context/CallContext';
import { OnlineStatusProvider } from './src/context/OnlineStatusContext';
import NetworkBanner from './src/legacy/Screens/NetworkBanner';
import { createCallChannel, setupIncomingCallListener } from './src/legacy/Screens/notificationHandler';
import Appnavigator from './src/navigation/appnavigator';
import { store } from './src/state/redux/store';
import ThemeProvider, { ThemeContext } from './src/theme/ThemeProvider';
import { getUserId } from './src/utils/utils';

export const navigationRef = createNavigationContainerRef();

const app = getApp();
const messagingInstance = getMessaging(app);

export default function App() {

  const requestNotificationPermission = async () => {
    try {
      if (Platform.OS === 'android' && Platform.Version >= 33) {
        const result = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        );
        console.log('🔔 Notification permission:', result);
      }
    } catch (error) {
      console.warn('Notification permission error:', error);
    }
  };

  useEffect(() => {
    requestNotificationPermission();
    requestFCMPermission();
  }, []);

  const requestFCMPermission = async () => {
    const authStatus = await requestPermission(messagingInstance);
    console.log('FCM permission:', authStatus);
  };

  onMessage(messagingInstance, async remoteMessage => {
    console.log('🔥 FCM keys:', Object.keys(remoteMessage));
    console.log('🔥 notification field:', remoteMessage.notification);
  });

  useEffect(() => {
    const initFCM = async () => {
      try {
        const token = await getToken(messagingInstance);
        console.log('🔥 FCM TOKEN:', token);
      } catch (error) {
        console.error('❌ Error getting FCM token:', error);
      }
    };

    initFCM();

    const unsubscribe = onTokenRefresh(messagingInstance, token => {
      console.log('🔄 FCM TOKEN REFRESHED:', token);
    });

    return unsubscribe;
  }, []);

  if (Text.defaultProps == null) Text.defaultProps = {};
  Text.defaultProps.allowFontScaling = false;

  if (TextInput.defaultProps == null) TextInput.defaultProps = {};
  TextInput.defaultProps.allowFontScaling = false;

  return (
    <GestureHandlerRootView style={styles.GestureHandlerRootView}>
      <SafeAreaProvider>
        <Provider store={store}>
          <ThemeProvider>
            <OnlineStatusProvider>
          <CallProvider>
                <MainApp />
        </CallProvider>
            </OnlineStatusProvider>
          </ThemeProvider>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}


const MainApp = () => {
  const theme = useContext(ThemeContext);
  const [localUserId, setLocalUserId] = useState(null);
  const appStateRef = useRef(AppState.currentState);

  useEffect(() => {
    StatusBar.setBackgroundColor(
      theme?.isDark ? '#000000' : '#ffffff'
    );

    StatusBar.setBarStyle(
      theme?.isDark ? 'light-content' : 'dark-content'
    );
  }, [theme]);

  useEffect(() => {
    const loadUserId = async () => {
      const id = await getUserId();
      setLocalUserId(id);
    };
    loadUserId();
  }, []);

  const updateOnlineStatus = useCallback(async (onlineStatus) => {
    try {
      const id = await getUserId();
      if (!id) return;
      const res = await privateAPI.post('/chat/updateOnlineStatus', { userId: id, onlineStatus });
      console.log(res, "_______________________")
      console.log('🟢 Online status updated:', id, onlineStatus);
    } catch (error) {
      console.error('Online status API error:', error);
    }
  }, [localUserId]);

  useEffect(() => {
    if (!localUserId) return;

    updateOnlineStatus(true);

    const subscription = AppState.addEventListener('change', nextAppState => {
      if (appStateRef.current.match(/inactive|background/) && nextAppState === 'active') {
        updateOnlineStatus(true);
      } else if (nextAppState.match(/inactive|background/)) {
        updateOnlineStatus(false);
      }
      appStateRef.current = nextAppState;
    });

    return () => {
      subscription.remove();
      // Optional: mark offline when component fully unmounts
      // updateOnlineStatus(false);
    };
  }, [localUserId, updateOnlineStatus]);

  const insets = useSafeAreaInsets();

  useEffect(() => {
    const { ShareIntent } = NativeModules;

    if (ShareIntent?.getSharedData) {
      ShareIntent.getSharedData()
        .then(data => {
          console.log('📨 Shared Data:', data);
        })
        .catch(err => console.warn('❌ Error in ShareIntent:', err));
    } else {
      console.warn('❌ ShareIntent native module not found.');
    }
  }, []);
  const visibilityRef = useRef(null);
  console.log("visibilityRef", visibilityRef.current);
  const watchId = useRef(null);
  const lastLocationRef = useRef(null);
  const startWatchingLocation = useCallback(() => {
    watchId.current = setInterval(async () => {
      try {
        const location = await GetLocation.getCurrentPosition({
          enableHighAccuracy: true,
          timeout: 60000,
        });

        const { latitude, longitude } = location;

        if (!lastLocationRef.current) {
          lastLocationRef.current = { latitude, longitude };
          saveLocationToBackend(latitude, longitude);
          return;
        }

        const distance = getDistance(
          lastLocationRef.current.latitude,
          lastLocationRef.current.longitude,
          latitude,
          longitude
        );

        if (distance > 100) {
          lastLocationRef.current = { latitude, longitude };
          saveLocationToBackend(latitude, longitude);
        }

      } catch (error) {
        console.log("Location error:", error);
      }
    }, 10000);
  }, []);
  useEffect(() => {
    const initLocation = async () => {
      try {
        const userId = await getUserId();

        const res = await privateAPI.get(
          `/user/nearby?pageNo=0&pageSize=10&userId=${userId}`
        );

        const users = res.data;

        if (!users || users.length === 0) return;

        const loggedUser = users[0];

        if (
          loggedUser.latitude == null ||
          loggedUser.longitude == null
        ) {
          console.log("Lat/Lng null → Skip save API");
          return;
        }

        if (
          loggedUser.visbility == null ||
          loggedUser.visbility === "DISABLED"
        ) {
          console.log("Visibility disabled → Skip save API");
          return;
        }

        visibilityRef.current = loggedUser.visbility;
        startWatchingLocation();

      } catch (error) {
        console.log("Nearby API error:", error);
      }
    };

    initLocation();

    return () => {
      if (watchId.current) {
        clearInterval(watchId.current);
      }
    };
  }, [startWatchingLocation]);

  const saveLocationToBackend = async (latitude, longitude) => {
    try {
      const userId = await getUserId();

      const payload = {
        userId,
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        address: "Auto Updated",
        locationName: "Current Location",
        landMark: "N/A",
        visibility: visibilityRef.current
      };

      const response = await privateAPI.post('/user/saveLocation', payload);

      console.log("Location saved:", response.data);

    } catch (error) {
      console.log("Save location error:", error.response?.data || error);
    }
  };
  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) *
      Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  const [localUser, setLocalUser] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      const name = await AsyncStorage.getItem('username');
      const avatar = await AsyncStorage.getItem('profilePic');
      const id = await getUserId();
      setLocalUser({ name, avatar, id });
    };
    loadUser();
  }, []);



useEffect(() => {
  createCallChannel();        
  setupIncomingCallListener();

  const initSocket = async () => {
    const userId = await getUserId();

    // 🔥 GET SESSION TOKEN (IMPORTANT)
    const sessionToken = await AsyncStorage.getItem('token');

    console.log('🔌 Connecting socket:', userId, sessionToken);

    if (userId && sessionToken) {
      connectSocket(userId, sessionToken);
    }
  };

  initSocket();

  return () => {
    disconnectSocket();
  };

}, []);



return (
  <>
  <StatusBar
  backgroundColor={theme?.isDark ? '#000000' : '#ffffff'}
  barStyle={theme?.isDark ? 'light-content' : 'dark-content'}
  translucent={false}
/>

    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme?.backgroundColor || '#ffffff',
      }}
    >
      <NetworkBanner />
      {/* <IncomingCallBanner /> */}
      <Appnavigator />
      <Toast />
    </SafeAreaView>
  </>
);
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  GestureHandlerRootView: {
    flex: 1,
  },
});
