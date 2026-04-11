import notifee, { AndroidImportance, EventType } from '@notifee/react-native';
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
import { Alert, AppState, NativeModules, PermissionsAndroid, Platform, StatusBar, StyleSheet, Text, TextInput } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import GetLocation from 'react-native-get-location';
import InCallManager from 'react-native-incall-manager';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { Provider } from 'react-redux';
import IncomingCallModal from './src/agora/IncomingCallModal';
import SocketService from './src/agora/SocketService';
import privateAPI from './src/api/privateAPI';
import { CALL_STATUS } from './src/call/CallState';
import { CallProvider, useCall } from './src/context/CallContext';
import { OnlineStatusProvider } from './src/context/OnlineStatusContext';
import NetworkBanner from './src/legacy/Screens/NetworkBanner';
import Appnavigator from './src/navigation/appnavigator';
import { store } from './src/state/redux/store';
import ThemeProvider, { ThemeContext } from './src/theme/ThemeProvider';
import { cancelCallNotification, showIncomingCallNotification } from './src/utils/callNotification';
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

    // ✅ Mark online immediately on mount (handles killed + restarted case)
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
  const {
    callState,
    setCallState,
    resetCall,
    checkPendingAcceptedCall,
    setWaitingCall,
    clearWaitingCall,
    isSwitchingCallRef,   // ✅ from CallContext
    waitingCallRef,       // ✅ from CallContext
  } = useCall();

  const callStateRef = useRef(callState);

  useEffect(() => {
    callStateRef.current = callState;
  }, [callState]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', async (nextState) => {
      if (nextState === 'background' || nextState === 'inactive') {
        const current = callStateRef.current;

        if (current.status === CALL_STATUS.INCOMING) {
          console.log('📲 App backgrounded during INCOMING — handing off to Notifee');

          // ✅ Stop InCallManager FIRST before Notifee takes over
          InCallManager.stopRingtone();
          InCallManager.stop();

          await showIncomingCallNotification({
            callerName: current.remoteName,
            callerAvatar: current.remoteAvatar,
            channelName: current.channel,
            localUid: current.localUid,
            token: current.token ?? '',
            callType: current.type ?? 'audio',
            isGroup: current.isGroupCall ?? false,
            fromUserId: current.remoteUid ?? null,
          });
        }
      }
    });

    return () => subscription.remove();
  }, []);


  // ✅ Navigate to AudioCall when call is accepted/connected
  useEffect(() => {
    if (
      (callState.status === CALL_STATUS.ACCEPTED ||
        callState.status === CALL_STATUS.CONNECTED) &&
      callState.channel && callState.token && callState.localUid  // ✅ guard added
    ) {
      if (navigationRef.current?.getCurrentRoute()?.name !== 'AudioCall') {
        navigationRef.current?.navigate('AudioCall');
      }
    }
  }, [callState.status]);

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

  useEffect(() => {
    checkPendingAcceptedCall();
  }, []);

  const handleSocketMessage = useCallback(async (data) => {
    console.log('📩 WS EVENT:', JSON.stringify(data));

    switch (data.event) {

      case 'NEW_CALL_INCOMING': {
        const currentStatus = callStateRef.current.status;
        const isInActiveCall =
          currentStatus === CALL_STATUS.CONNECTED ||
          currentStatus === CALL_STATUS.ACCEPTED ||
          currentStatus === CALL_STATUS.OUTGOING;  // ✅ add this

        if (isInActiveCall) {
          console.log('📲 Incoming call while in call — showing waiting banner');
          setWaitingCall(prev => ({
            ...prev,
            channel: data.data?.channelName,
            remoteName: data.data?.callerName,
            remoteAvatar: data.data?.callerPic,
            fromUserId: data.data?.fromUserId,
            type: data.data?.callType,
            isCaller: false,
            isGroupCall: false,
          }));
          return;
        }

        setCallState({
          status: CALL_STATUS.INCOMING,
          channel: data.data?.channelName,
          remoteName: data.data?.callerName,
          remoteAvatar: data.data?.callerPic,
          fromUserId: data.data?.fromUserId,
          type: data.data?.callType,
          isCaller: false,
          isGroupCall: false,
        });
        break;
      }

      case 'NEW_GROUP_CALL': {
        const currentStatus = callStateRef.current.status;
        const currentChannel = callStateRef.current.channel;
        const isBusy =
          currentStatus === CALL_STATUS.CONNECTED ||
          currentStatus === CALL_STATUS.ACCEPTED ||
          currentStatus === CALL_STATUS.INCOMING ||
          currentStatus === CALL_STATUS.OUTGOING;

        if (isBusy) {
          if (data.data?.channelName === currentChannel) {
            console.log('📞 Same channel group upgrade — updating groupCallId silently');
            setCallState(prev => ({
              ...prev,
              isGroupCall: true,
              groupCallId: data.data?.groupCallId ?? prev.groupCallId,
            }));

            // ✅ Cache the new member's name+avatar for AudioCall to pick up
            if (data.data?.fromUserId && data.data?.fromUserName) {
              AsyncStorage.setItem(
                `user_${data.data.fromUserId}`,
                JSON.stringify({
                  name: data.data.fromUserName,
                  avatar: data.data.fromUserPic || null,
                })
              );
            }
          } else {
            console.log('📞 Already in different call — absorbing NEW_GROUP_CALL silently');
          }
          return;
        }

        setCallState({
          status: CALL_STATUS.INCOMING,
          type: data.data?.callType || 'voice',
          channel: data.data?.channelName,
          token: null,
          localUid: null,
          remoteUid: data.data?.fromUserId,
          remoteName: data.data?.fromUserName || 'Unknown',
          remoteAvatar: data.data?.fromUserPic || null,
          isCaller: false,
          isGroupCall: true,
          groupCallId: data.data?.groupCallId ?? null,
        });
        break;
      }

      case 'CALL_ACCEPTED': {
        console.log('✅ CALL_ACCEPTED received');
        InCallManager.stopRingback();
        break;
      }

      case 'CALL_MISSED': {
        console.log('📵 CALL_MISSED received');

        // ✅ Set MISSED status first — triggers CallContext to stop ringtone immediately
        setCallState(prev => ({ ...prev, status: CALL_STATUS.MISSED }));

        const callerName = data.data?.userName
          || callStateRef.current?.remoteName
          || 'Someone';

        const currentStatus = callStateRef.current.status;
        const isActiveCall =
          currentStatus === CALL_STATUS.ACCEPTED ||
          currentStatus === CALL_STATUS.CONNECTED;

        await cancelCallNotification();

        await notifee.displayNotification({
          id: 'missed_call',
          title: '📵 Missed Call',
          body: `You missed a call from ${callerName}`,
          android: {
            channelId: 'incoming_call',
            smallIcon: 'ic_launcher',
            importance: AndroidImportance.HIGH,
            pressAction: { id: 'default' },
            autoCancel: true,
          },
        });

        if (!isActiveCall) {
          setTimeout(() => {
            resetCall();           // ✅ IDLE after MISSED, not directly
            const currentRoute = navigationRef.current?.getCurrentRoute()?.name;
            if (currentRoute === 'AudioCall') {
              navigationRef.current?.goBack();
            }
          }, 400);                 // ✅ give CallContext time to stop ringtone first
        } else {
          const missedChannel = data.data?.channelName;
          if (missedChannel && waitingCallRef.current?.channel === missedChannel) {
            clearWaitingCall();
          }
        }
        break;
      }

      case 'GROUP_CALL_INVITE':
        console.log('📩 GROUP_CALL_INVITE raw data:', JSON.stringify(data.data));
        console.log('📡 channel from WS:', data.data?.channelName);
        console.log('🆔 groupCallId being set:', data.data?.groupCallId);
        if (data.data?.fromUserId && data.data?.fromUserName) {
          AsyncStorage.setItem(
            `user_${data.data.fromUserId}`,
            JSON.stringify({
              name: data.data.fromUserName,
              avatar: data.data.fromUserPic || null,
            })
          );
        }
        setCallState({
          status: CALL_STATUS.INCOMING,
          type: data.data?.callType || 'voice',
          channel: data.data?.channelName,
          token: null,
          localUid: data.data?.receiverId || null,
          remoteUid: data.data?.fromUserId,
          remoteName: data.data?.fromUserName || null,
          remoteAvatar: data.data?.fromUserPic || null,
          isCaller: false,
          isGroupCall: true,
          groupCallId: data.data?.groupCallId ?? null,
        });
        break;

      case 'GROUP_USER_JOINED':
        console.log(`======================================👥 User ${data.data} joined group call================================`);
        break;

      case 'GROUP_USER_LEFT':
        console.log(`👋 User ${data.data?.userId} left group call`);
        break;

      case 'CALL_REJECTED': {
        const isActiveCall =
          callStateRef.current.status === CALL_STATUS.ACCEPTED ||
          callStateRef.current.status === CALL_STATUS.CONNECTED;

        if (isActiveCall) break;

        setCallState(prev => ({ ...prev, status: CALL_STATUS.REJECTED })); // ✅ triggers cleanup
        setTimeout(() => {
          resetCall();
          const currentRoute = navigationRef.current?.getCurrentRoute()?.name;
          if (currentRoute === 'AudioCall') {
            navigationRef.current?.goBack();
          } setTimeout(() => Alert.alert('Call Declined', `${data.data?.userName || 'The user'} declined your call.`), 300);
        }, 400); // ✅ give CallContext time to stop audio before full reset
        break;
      }

      case 'CALL_CANCELLED': {
        console.log('📵 CALL_CANCELLED received');
        InCallManager.stopRingtone();
        InCallManager.stop();

        await cancelCallNotification(); // ✅ dismiss incoming call UI

        const callerName = data.data?.callerName
          || callStateRef.current?.remoteName
          || 'Someone';

        const currentStatus = callStateRef.current.status;
        const isActiveCall =
          currentStatus === CALL_STATUS.ACCEPTED ||
          currentStatus === CALL_STATUS.CONNECTED;

        if (isActiveCall) {
          const missedChannel = data.data?.channelName;
          if (missedChannel && waitingCallRef.current?.channel === missedChannel) {
            clearWaitingCall();
          }
          break;
        }

        // ✅ Show missed call notification to B
        await notifee.displayNotification({
          id: 'missed_call',
          title: '📵 Missed Call',
          body: `You missed a call from ${callerName}`,
          android: {
            channelId: 'incoming_call',
            smallIcon: 'ic_launcher',
            importance: AndroidImportance.HIGH,
            pressAction: { id: 'default' },
            autoCancel: true,
          },
        });

        setTimeout(() => {
          resetCall();
          const currentRoute = navigationRef.current?.getCurrentRoute()?.name;
          if (currentRoute === 'AudioCall') {
            navigationRef.current?.goBack();
          }
        }, 400);
        break;
      }

      case 'USER_BUSY': {
        console.log('📵 USER_BUSY — callee is busy');
        InCallManager.stopRingback();
        InCallManager.stop();

        setCallState(prev => ({
          ...prev,
          status: CALL_STATUS.USER_BUSY,
          isCaller: true,
        }));

        // ✅ Give AudioCall 3s to show the busy screen, THEN reset + go back
        setTimeout(() => {
          // resetCall();
          const currentRoute = navigationRef.current?.getCurrentRoute()?.name;
          if (currentRoute === 'AudioCall') {
            navigationRef.current?.goBack();
          }
        }, 3000);
        break;
      }
      case 'CALL_ENDED': {
        console.log('📵 CALL_ENDED received | data:', JSON.stringify(data.data));

        if (isSwitchingCallRef.current) {
          console.log('🔀 Switching call — ignoring CALL_ENDED');
          break;
        }

        const currentStatus = callStateRef.current.status;
        const currentChannel = callStateRef.current.channel;

        if (data.data?.channelName && data.data.channelName !== currentChannel) {
          console.log('⚠️ CALL_ENDED for different channel, ignoring');
          break;
        }

        // ✅ Busy: B rejected C because B was already in a call with A
        if (data.data?.status === 'busy' || data.data?.reason === 'busy') {
          console.log('📵 B is busy — showing alert to C');
          InCallManager.stopRingback();
          InCallManager.stop();
          resetCall();
          setTimeout(() => {
            const currentRoute = navigationRef.current?.getCurrentRoute()?.name;
            if (currentRoute === 'AudioCall') {
              navigationRef.current?.goBack();
            } setTimeout(() => Alert.alert(
              '📵 User Busy',
              `${data.data?.userName || 'The user'} is currently on another call.`
            ), 300);
          }, 300);
          break;
        }

        InCallManager.stopRingback();
        InCallManager.stop();
        resetCall();
        if (
          currentStatus === CALL_STATUS.OUTGOING ||
          currentStatus === CALL_STATUS.INCOMING
        ) {
          const currentRoute = navigationRef.current?.getCurrentRoute()?.name;
          if (currentRoute === 'AudioCall') {
            navigationRef.current?.goBack();
          }
        }
        break;
      }

      default:
        console.log('Unhandled WS event:', data.event);
    }
  }, [resetCall, setCallState, setWaitingCall, clearWaitingCall, isSwitchingCallRef, waitingCallRef]);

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
    const subscription = AppState.addEventListener('change', async (nextState) => {
      if (nextState === 'background' || nextState === 'inactive') {
        const current = callStateRef.current;

        if (current.status === CALL_STATUS.INCOMING) {
          console.log('📲 App backgrounded during INCOMING — handing off to Notifee');

          // ✅ Stop InCallManager FIRST — Notifee will restart it inside showIncomingCallNotification
          InCallManager.stopRingtone();
          InCallManager.stop();

          await showIncomingCallNotification({
            callerName: current.remoteName,
            callerAvatar: current.remoteAvatar,
            channelName: current.channel,
            localUid: current.localUid,
            token: current.token ?? '',
            callType: current.type ?? 'audio',
            isGroup: current.isGroupCall ?? false,
            fromUserId: current.remoteUid ?? null,
          });
        }
      }

      // ✅ When app comes back to foreground — stop Notifee's InCallManager
      // and let CallContext's ringtone take over only if still INCOMING
      if (nextState === 'active') {
        const current = callStateRef.current;

        if (current.status !== CALL_STATUS.INCOMING) {
          await cancelCallNotification();
        }
        // If still INCOMING, CallContext useEffect will re-fire and start ringtone
        checkPendingAcceptedCall();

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
      console.log('🔥 FCM fired | type:', data?.type, '| status:', callStateRef.current.status);

      if (data?.type === 'incoming_call') {
        const resolvedToken = data.token ?? data.rtcToken;
        const currentStatus = callStateRef.current.status;
        const currentChannel = callStateRef.current.channel;

        const isInCall =
          currentStatus === CALL_STATUS.ACCEPTED ||
          currentStatus === CALL_STATUS.CONNECTED ||
          currentStatus === CALL_STATUS.OUTGOING;  // ✅ add this

        if (isInCall) {
          console.log('📞 FCM: in-call waiting | channel:', data.channelName);
          setWaitingCall(prev => ({
            ...prev,
            channel: data.channelName,
            remoteName: data.callerName,
            remoteAvatar: data.callerPic,
            fromUserId: Number(data.callerId),
            type: data.callType,
            token: resolvedToken,
          }));
          return;
        }

        // ✅ FIXED: check by channel, not just status
        // If WS already set this exact channel as INCOMING, only inject the token
        if (
          currentStatus === CALL_STATUS.INCOMING &&
          currentChannel === data.channelName
        ) {
          console.log('📵 FCM: WS already set INCOMING for same channel — injecting token only');
          setCallState(prev => ({ ...prev, token: resolvedToken }));
          return;
        }

        console.log('📞 FCM: setting INCOMING via FCM fallback');
        setCallState({
          status: CALL_STATUS.INCOMING,
          type: data.callType,
          channel: data.channelName,
          token: resolvedToken,
          localUid: Number(data.receiverId),
          remoteUid: Number(data.callerId),
          remoteName: data.callerName,
          remoteAvatar: data.callerPic,
          isCaller: false,
          isGroupCall: false,
        });
      }


      if (data?.type === 'call_end') resetCall();

      // ✅ Caller cancelled before answer — silent dismiss, no alert
      if (data?.status === 'cancelled' || data?.type === 'cancelled') {
        await cancelCallNotification();
        const isActiveCall =
          callStateRef.current.status === CALL_STATUS.ACCEPTED ||
          callStateRef.current.status === CALL_STATUS.CONNECTED;
        if (!isActiveCall) resetCall();
      }

      if (data?.status === 'rejected') {
        const currentStatus = callStateRef.current.status;
        const isActiveCall =
          currentStatus === CALL_STATUS.ACCEPTED ||
          currentStatus === CALL_STATUS.CONNECTED;
        if (!isActiveCall) {
          Alert.alert('Call rejected');
          resetCall();
        }
      }
    });

    return unsubscribe;
  }, [setCallState, resetCall, localUser, setWaitingCall]);

  useEffect(() => {
    return notifee.onForegroundEvent(async ({ type, detail }) => {
      if (type !== EventType.ACTION_PRESS) return;

      const { pressAction, notification } = detail;
      const data = notification.data;

      if (pressAction.id === 'accept') {
        setCallState({
          status: CALL_STATUS.ACCEPTED,
          type: data.callType,
          channel: data.channelName,
          token: data.token,
          localUid: Number(data.localUid),
          remoteName: data.callerName,
          remoteAvatar: data.callerAvatar,
          isCaller: false,
          isGroupCall: false,
        });
        cancelCallNotification();
      }
      if (pressAction.id === 'decline') {
        try {
          const username = await AsyncStorage.getItem('username') || '';
          await privateAPI.post('/api/call/end', {
            userId: data.localUid,
            channelName: data.channelName,
            status: 'rejected',
            userName: username,
          });
        } catch (e) {
          console.log('Reject error', e);
        }
        resetCall();
        cancelCallNotification();
      }

    });
  }, [setCallState, resetCall]);



  return (
    <>
      <StatusBar
        backgroundColor={theme?.isDark ? '#000000' : '#ffffff'}
        barStyle={theme?.isDark ? 'light-content' : 'dark-content'}
        translucent={false}
      />

      {/* <SafeAreaView edges={['top']} style={{ flex: 1 }}> */}
      <SafeAreaView
        style={{
          flex: 1,
          // backgroundColor: theme?.backgroundColor || '#ffffff',
          backgroundColor: "transparent",
        }}
      >
        <IncomingCallModal />
        <NetworkBanner />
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
