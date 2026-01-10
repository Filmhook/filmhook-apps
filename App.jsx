// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { useNavigationContainerRef } from '@react-navigation/native';
import { useEffect } from 'react';
import { NativeModules, PermissionsAndroid, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { Provider } from 'react-redux';
import NetworkBanner from './src/legacy/Screens/NetworkBanner';
import Appnavigator from './src/navigation/appnavigator';
import { store } from './src/state/redux/store';
import ThemeProvider from './src/theme/ThemeProvider';
// import { app, db, auth } from './FirebaseConfig';
import { getApp } from '@react-native-firebase/app';
import {
  getMessaging,
  getToken,
  onTokenRefresh,
  requestPermission,
} from '@react-native-firebase/messaging';

import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
const app = getApp();
const messagingInstance = getMessaging(app);
export default function App() {
  const requestAppPermission = async () => {
    try {
      await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
      await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
      await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
      await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE);
      await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CALL_PHONE);
      await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE);
    } catch (err) {
      console.warn(err);
    }
  };

  useEffect(() => {
    requestAppPermission();
  }, []);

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

  useEffect(() => {
    const initFCM = async () => {
      try {
        // 1️⃣ Get token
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

  // Disable globally
  if (Text.defaultProps == null) Text.defaultProps = {};
  Text.defaultProps.allowFontScaling = false;

  if (TextInput.defaultProps == null) TextInput.defaultProps = {};
  TextInput.defaultProps.allowFontScaling = false;

  return (
    <GestureHandlerRootView style={styles.GestureHandlerRootView}>
      <SafeAreaProvider>
        <Provider store={store}>
          <ThemeProvider>
            <MainApp />
          </ThemeProvider>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const MainApp = () => {
  // const navigationRef = useNavigationContainerRef();

  const insets = useSafeAreaInsets();
  // useEffect(() => {
  //   const { ShareIntent } = NativeModules;

  //   if (ShareIntent?.getSharedData) {
  //     ShareIntent.getSharedData()
  //       .then(data => {
  //         console.log('📨 Shared Data:', data);
  //       })
  //       .catch(err => console.warn('❌ Error in ShareIntent:', err));
  //   } else {
  //     console.warn('❌ ShareIntent native module not found.');
  //   }
  // }, []);

  // useEffect(() => {
  //   const checkForIncomingCall = async () => {
  //     const data = await AsyncStorage.getItem('incomingCallData');
  //     if (data) {
  //       const callData = JSON.parse(data);
  //       await AsyncStorage.removeItem('incomingCallData');
  //       navigationRef.navigate('VideoCallingScreen', {
  //         loginedUsername: callData.userName,
  //         remoteUserId: callData.userId,
  //         userName: callData.userName,
  //         loggedUserId: callData.userId,
  //         channelToken: callData.channelToken,
  //       });
  //     }
  //   };

  //   checkForIncomingCall();
  // }, [navigationRef]);



  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      <NetworkBanner />
      <Appnavigator />
      <Toast />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#00a2e8',
  },
  GestureHandlerRootView: {
    flex: 1,
  }
});
