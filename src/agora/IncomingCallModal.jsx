
import React, { useEffect, useRef } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Image,
  ImageBackground,
  NativeEventEmitter,
  NativeModules,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';
import InCallManager from 'react-native-incall-manager';
import privateAPI from '../api/privateAPI';
import { CALL_STATUS } from '../call/CallState';
import { Images } from '../constants/assetsImports';
import { useCall } from '../context/CallContext';

const VIBRATION_PATTERN = [1000, 1000];

export default function IncomingCallModal() {
  const { callState, setCallState, resetCall } = useCall();

  const {
    status,
    type,
    channel,
    localUid,
    remoteName,
    remoteAvatar,
  } = callState;

  const isIncoming = status === CALL_STATUS.INCOMING;

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(150)).current;

  /* ==============================
     🔔 RING + VIBRATION
  ============================== */
  useEffect(() => {
    if (!isIncoming) return;

    InCallManager.start({ media: 'audio' });
    InCallManager.startRingtone('_DEFAULT_');
    Vibration.vibrate(VIBRATION_PATTERN, true);

    // ✅ Listen for volume down / power button press
    const emitter = new NativeEventEmitter(NativeModules.InCallManager);
    const volumeListener = emitter.addListener('onEndCallAction', () => {
      console.log('🔇 Volume/power button pressed — silencing');
      InCallManager.stopRingtone();
      Vibration.cancel();
      // Does NOT reject the call — just silences it
    });

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 800,
          useNativeDriver: true,
          easing: Easing.ease,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Slide up animation
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 500,
      useNativeDriver: true,
      easing: Easing.out(Easing.ease),
    }).start();

    // Auto cancel after 30 seconds
    const timeout = setTimeout(() => {
      resetCall();
    }, 30000);

    return () => {
      clearTimeout(timeout);
      volumeListener.remove(); // ✅ Clean up listener
      InCallManager.stopRingtone();
      InCallManager.stop();
      Vibration.cancel();
    };
  }, [isIncoming, pulseAnim, resetCall, slideAnim]);

  if (!isIncoming) return null;

  /* ==============================
     ACCEPT
  ============================== */
  const acceptCall = async () => {
    Vibration.cancel();
    InCallManager.stopRingtone();

    try {
      const res = await privateAPI.post('/agora/rtc-token', {
        userId: String(localUid),
        channelName: channel,
        expirationTimeInSeconds: 3600,
      });

      if (!res?.data?.data) {
        Alert.alert('Error', 'RTC token not available');
        return;
      }

      setCallState(prev => ({
        ...prev,
        status: CALL_STATUS.CONNECTED,
        token: res.data.data,
        isCaller: false,
      }));

    } catch (err) {
      console.log(err);
    }
  };

  // ❌ REJECT CALL
  const rejectCall = async () => {
    InCallManager.stopRingtone();
    Vibration.cancel();

    try {
      await privateAPI.post('/api/call/end', {
        userId: localUid,
        channelName: channel,
        status: 'rejected',
      });
    } catch (e) {
      console.log('Reject API error', e);
    }

    resetCall();
  };

  const getAvatarSource = () => {
    if (
      typeof remoteAvatar === 'string' &&
      remoteAvatar.trim() !== ''
    ) {
      return { uri: remoteAvatar };
    }

    return Images.profile3d;
  };
  const hasValidAvatar =
    typeof remoteAvatar === 'string' &&
    remoteAvatar.trim() !== '';
  /* ==============================
     UI
  ============================== */
  return (
    <View style={styles.overlay}>
      <ImageBackground
        source={hasValidAvatar ? { uri: remoteAvatar } : Images.profile3d}
        style={StyleSheet.absoluteFillObject}
        blurRadius={15}
      >

        <View style={styles.container}>

          <Text style={styles.incomingText}>
            Incoming {type} Call
          </Text>

          {/* Pulsing Avatar */}
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <Image
              source={getAvatarSource()}
              style={styles.avatar}
            />
          </Animated.View>

          <Text style={styles.name}>
            {remoteName || 'Unknown User'}
          </Text>

          {/* Slide-up buttons */}
          <Animated.View
            style={[
              styles.buttonRow,
              { transform: [{ translateY: slideAnim }] },
            ]}
          >
            <TouchableOpacity
              style={[styles.circleBtn, styles.rejectBtn]}
              onPress={rejectCall}
            >
              <Text style={styles.btnText}>Decline</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.circleBtn, styles.acceptBtn]}
              onPress={acceptCall}
            >
              <Text style={styles.btnText}>Accept</Text>
            </TouchableOpacity>
          </Animated.View>

        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    elevation: 9999,
    backgroundColor: 'black',
  },

  blur: {
    ...StyleSheet.absoluteFillObject,
  },

  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  incomingText: {
    color: '#ccc',
    fontSize: 18,
    marginBottom: 20,
  },

  avatar: {
    width: 160,
    height: 160,
    borderRadius: 80,
    marginBottom: 20,
  },

  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 80,
  },

  buttonRow: {
    flexDirection: 'row',
    width: '80%',
    justifyContent: 'space-between',
  },

  circleBtn: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },

  rejectBtn: {
    backgroundColor: '#ff3b30',
  },

  acceptBtn: {
    backgroundColor: '#34c759',
  },

  btnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
