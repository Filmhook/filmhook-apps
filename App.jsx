import { useEffect } from 'react';
import { Alert, AppState, PermissionsAndroid, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { Provider } from 'react-redux';
import NetworkBanner from './src/legacy/Screens/NetworkBanner';
import Appnavigator from './src/navigation/appnavigator';
import { store } from './src/state/redux/store';
import ThemeProvider from './src/theme/ThemeProvider';
// import { app, db, auth } from './FirebaseConfig';
import { getApp } from '@react-native-firebase/app';
import messaging, {
  getMessaging,
  getToken,
  onTokenRefresh,
  requestPermission,
} from '@react-native-firebase/messaging';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import IncomingCallModal from "./src/agora/IncomingCallModal";
import SocketService from "./src/agora/SocketService";
import { CALL_STATUS } from './src/call/CallState';
import { CallProvider, useCall } from './src/context/CallContext';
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
            <CallProvider>
              <MainApp />
            </CallProvider>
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


  const { setCallState, resetCall } = useCall();
  useEffect(() => {
    SocketService.connect("ws://www.filmhookapps.com/ws");

    const handleSocketMessage = (data) => {
      console.log("📩 WS EVENT:", data);

      const event = data?.event;

      if (event === "CALL_REJECTED") {
        resetCall();
      }

      if (event === "CALL_ENDED") {
        resetCall();
      }

      if (event === "CALL_CANCELLED") {
        resetCall();
      }
    };

    SocketService.addListener(handleSocketMessage);

    return () => {
      SocketService.removeListener(handleSocketMessage);
    };
  }, [resetCall]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        SocketService.connect("ws://www.filmhookapps.com/ws");
      }
    });

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      const data = remoteMessage.data;
      console.log('🔥 FCM MESSAGE RECEIVED 👉', remoteMessage);

      if (data?.type === 'incoming_call') {
        setCallState({
          status: CALL_STATUS.INCOMING,
          type: data.callType,
          channel: data.channelName,
          localUid: Number(data.receiverId),
          remoteUid: Number(data.callerId),
          name: data.callerName,
          avatar: data.callerPic,
          isCaller: false,
        });
      }

      if (data?.type === 'call_end') {
        resetCall();
      }

      if (data?.status === 'cancelled') {
        Alert.alert('Call cancelled');
        resetCall();
      }

      if (data?.status === 'rejected') {
        Alert.alert('Call rejected');
        resetCall();
      }

      if (data?.status === 'missed') {
        Alert.alert('Missed call');
        resetCall();
      }
    });

    return unsubscribe;
  }, [setCallState, resetCall]);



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
    <IncomingCallModal />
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
