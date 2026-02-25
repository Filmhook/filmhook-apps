import notifee, { EventType } from '@notifee/react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, PermissionsAndroid, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { Provider } from 'react-redux';
import NetworkBanner from './src/legacy/Screens/NetworkBanner';
import Appnavigator from './src/navigation/appnavigator';
import { store } from './src/state/redux/store';
import ThemeProvider from './src/theme/ThemeProvider';
import {
  cancelCallNotification
} from './src/utils/callNotification';

// import { app, db, auth } from './FirebaseConfig';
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
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import CallWaitingBanner from './src/agora/CallWaitingBanner';
import IncomingCallModal from "./src/agora/IncomingCallModal";
import SocketService from "./src/agora/SocketService";
import privateAPI from './src/api/privateAPI';
import { CALL_STATUS } from './src/call/CallState';
import { CallProvider, useCall } from './src/context/CallContext';
import { getUserId } from './src/utils/utils';

export const navigationRef = createNavigationContainerRef();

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
  const insets = useSafeAreaInsets();
  const { setCallState, resetCall, checkPendingAcceptedCall, setWaitingCall } = useCall();
  const { callState } = useCall();
  const callStateRef = useRef(callState);

  useEffect(() => {
    if (callState.status === CALL_STATUS.ACCEPTED || callState.status === CALL_STATUS.CONNECTED) {
      if (callState.isGroup) {
        navigationRef.current?.navigate('GroupAudioCall');
      } else if (callState.type === 'video') {
        navigationRef.current?.navigate('VideoCall');
      } else {
        navigationRef.current?.navigate('AudioCall');
      }
    }
  }, [callState.status]);



  useEffect(() => {
    callStateRef.current = callState; // ✅ always up to date
  }, [callState]);


  // ✅ Cold launch check
  useEffect(() => {
    checkPendingAcceptedCall();
  }, []);

  const handleSocketMessage = useCallback((data) => {
    console.log("📩 WS EVENT:", data);
    switch (data.event) {
      case "CALL_REJECTED":
      case "CALL_CANCELLED":
      case "CALL_ENDED":
        resetCall();
        break;
      case "INCOMING_CALL":
        setCallState({
          status: CALL_STATUS.INCOMING,
          type: data.callType,
          channel: data.channelName,
          localUid: data.receiverId,
          remoteUid: data.callerId,
          remoteName: data.callerName,
          remoteAvatar: data.callerPic,
          isCaller: false,
        });
        break;
      default:
        console.log("Unhandled WS event");
    }
  }, [resetCall, setCallState]);

  useEffect(() => {
    const initSocket = async () => {
      const token = await AsyncStorage.getItem('token');
      const userId = await getUserId();
      if (!token || !userId) return;
      SocketService.connect(token, userId, handleSocketMessage);
    };
    initSocket();
    return () => SocketService.disconnect();
  }, [handleSocketMessage]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", async (nextState) => {
      if (nextState === "active") {
        checkPendingAcceptedCall(); // ✅ Check on foreground

        const token = await AsyncStorage.getItem('token');
        const userId = await getUserId();
        if (!token || !userId) return;
        SocketService.connect(token, userId, handleSocketMessage);
      }
    });
    return () => subscription.remove();
  }, [handleSocketMessage]);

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
    const unsubscribe = onMessage(messagingInstance, async remoteMessage => {
      const data = remoteMessage.data;
      console.log('🔥 FCM MESSAGE RECEIVED 👉', remoteMessage);

      if (data?.type === 'incoming_call') {
        const resolvedToken = data.token ?? data.rtcToken;

        // ✅ Use ref — not stale callState
        const currentStatus = callStateRef.current.status;
        const isInCall =
          currentStatus === CALL_STATUS.ACCEPTED ||
          currentStatus === CALL_STATUS.CONNECTED;

        console.log('📞 Current call status:', currentStatus, '| isInCall:', isInCall);

        if (isInCall) {
          console.log('📞 Call waiting triggered');
          setWaitingCall({
            channelName: data.channelName,
            callerName: data.callerName,
            callerAvatar: data.callerPic,
            callerId: Number(data.callerId),
            receiverId: Number(data.receiverId),
            callType: data.callType,
            token: resolvedToken,
          });
          return; // ✅ Don't touch callState
        }

        // Normal incoming call
        setCallState({
          status: CALL_STATUS.INCOMING,
          type: data.callType,
          channel: data.channelName,
          token: resolvedToken,
          localUid: Number(data.receiverId),
          remoteUid: Number(data.callerId),
          remoteName: data.callerName,
          remoteAvatar: data.callerPic,
          localName: localUser?.name,
          localAvatar: localUser?.avatar,
          isCaller: false,
        });
      }

      if (data?.type === 'call_end') resetCall();
      if (data?.status === 'cancelled') { Alert.alert('Call cancelled'); resetCall(); }
      if (data?.status === 'rejected') { Alert.alert('Call rejected'); resetCall(); }
      if (data?.status === 'missed') { Alert.alert('Missed call'); resetCall(); }
    });

    return unsubscribe;
  }, [setCallState, resetCall, localUser, setWaitingCall]); // ✅ removed callState.status dependency

  useEffect(() => {
    return notifee.onForegroundEvent(({ type, detail }) => {
      if (type !== EventType.ACTION_PRESS) return;

      const { pressAction, notification } = detail;
      const data = notification.data;

      if (pressAction.id === 'accept') {
        setCallState({
          status: CALL_STATUS.ACCEPTED,  // ✅ Fixed
          type: data.callType,
          channel: data.channelName,
          token: data.token,             // ✅ Added token
          localUid: Number(data.localUid),
          remoteName: data.callerName,
          remoteAvatar: data.callerAvatar,
          isCaller: false,
        });
        cancelCallNotification();
      }

      if (pressAction.id === 'decline') {
        privateAPI.post('/api/call/end', {
          userId: data.localUid,
          channelName: data.channelName,
          status: 'rejected',
        }).catch(e => console.log('Reject error', e));
        resetCall();
        cancelCallNotification();
      }
    });
  }, [setCallState, resetCall]);

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <CallWaitingBanner />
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



