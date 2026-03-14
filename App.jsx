import notifee, { EventType } from '@notifee/react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, StyleSheet, Text, TextInput } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { useNavigationContainerRef } from '@react-navigation/native';
import { NativeModules } from 'react-native';
import GetLocation from 'react-native-get-location';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { Provider } from 'react-redux';
import privateAPI from './src/api/privateAPI';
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
  onMessage
} from '@react-native-firebase/messaging';
import { createNavigationContainerRef } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import CallWaitingBanner from './src/agora/CallWaitingBanner';
import IncomingCallModal from "./src/agora/IncomingCallModal";
import SocketService from "./src/agora/SocketService";
import { CALL_STATUS } from './src/call/CallState';
import { CallProvider, useCall } from './src/context/CallContext';
import { getUserId } from './src/utils/utils';
// import { app, db, auth } from './FirebaseConfig';

export const navigationRef = createNavigationContainerRef();

const app = getApp();
const messagingInstance = getMessaging(app);
export default function App() {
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
    <GestureHandlerRootView
      style={[
        styles.container,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      <CallWaitingBanner />
      <IncomingCallModal />
      <NetworkBanner />
      <Appnavigator />
      <Toast />
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "trasperant",
  },
  GestureHandlerRootView: {
    flex: 1,
  }
});



