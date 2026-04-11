import AsyncStorage from '@react-native-async-storage/async-storage';
import { useContext } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ThemeContext } from '../../src/theme/ThemeProvider';
import privateAPI from '../api/privateAPI';

import { PanGestureHandler } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
const VideoUpgradeModal = ({ route, navigation }) => {
  const { request } = route.params;
const theme = useContext(ThemeContext);

const translateX = useSharedValue(0);

global.agoraEngine
  // ✅ ACCEPT VIDEO
global.agoraEngine
  const handleAccept = async () => {
  
const userId = await AsyncStorage.getItem('userId')
  console.log('✅ ACCEPT VIDEO REQUEST', request, '    ', userId) ;
    try {
      await privateAPI.post('/api/call/video-action', {
        callerId: request.fromUserId,   // 🔥 mapping
        receiverId: userId,
        channelName: request.channelName,
        actionType: 'accept',
      });

      // ❗ DO NOT enable video here
      // WebSocket will trigger VIDEO_UPGRADE_ACCEPTED for BOTH users

      navigation.goBack();

    } catch (e) {
      console.log('❌ Accept error:', e?.response?.data || e.message);
    }
  };

  const animatedStyle = useAnimatedStyle(() => {
  let bgColor = theme.buttonColor;

  if (translateX.value > 20) {
    bgColor = '#22c55e'; // accept
  } else if (translateX.value < -20) {
    bgColor = '#ef4444'; // reject
  }

  return {
    transform: [{ translateX: translateX.value }],
    backgroundColor: bgColor,
  };
});

global.agoraEngine
  // ❌ REJECT VIDEO
global.agoraEngine
  const handleReject = async () => {
    console.log('❌ REJECT VIDEO REQUEST');

    try {
      await privateAPI.post('/api/call/video-action', {
        callerId: request.fromUserId,
        receiverId: request.toUserId,
        channelName: request.channelName,
        actionType: 'reject',
      });

      navigation.goBack();

    } catch (e) {
      console.log('❌ Reject error:', e?.response?.data || e.message);
    }
  };

global.agoraEngine
  // 🎨 UI
global.agoraEngine
  return (
    <View style={styles.overlay}>
      <View style={styles.container}>

        <Text style={styles.title}>
          Switch to Video Call?
        </Text>

        <Text style={styles.subtitle}>
          {request?.fromUserName || 'User'} wants to turn on video
        </Text>

    <View style={styles.swipeContainer}>

  <Text style={{ color: "lightgray  ", marginBottom: 10 }}>
     Reject | Accept 
  </Text>

  <View
    style={[
      styles.swipeTrack,
      {
        backgroundColor: theme.backgroundColorSecondary,
        borderColor: theme.borderColor,
      },
    ]}
  >
    <PanGestureHandler
      onGestureEvent={(event) => {
        const x = event.nativeEvent.translationX;

        if (x > -100 && x < 100) {
          translateX.value = x;
        }
      }}
      onEnded={(event) => {
        if (event.nativeEvent.translationX > 80) {
          handleAccept();
        } else if (event.nativeEvent.translationX < -80) {
          handleReject();
        }

        translateX.value = withSpring(0);
      }}
    >
      <Animated.View style={[styles.swipeButton, animatedStyle]}>
        <Text style={{ color: '#fff', fontWeight: 'bold' }}>
          Slide
        </Text>
      </Animated.View>
    </PanGestureHandler>
  </View>

</View>

      </View>
    </View>
  );
};

export default VideoUpgradeModal;

///////////////////////////////////////////////////////////
// 🎨 STYLES
///////////////////////////////////////////////////////////
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  container: {
    width: '80%',
    backgroundColor: '#1f2937',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },

  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#9ca3af',
    marginTop: 10,
    textAlign: 'center',
  },

  actions: {
    flexDirection: 'row',
    marginTop: 20,
  },

  acceptBtn: {
    backgroundColor: '#22c55e',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 10,
  },

  rejectBtn: {
    backgroundColor: '#ef4444',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 10,
  },

  btnText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  swipeContainer: {
  marginTop: 25,
  alignItems: 'center',
},

swipeTrack: {
  width: 240,
  height: 60,
  borderRadius: 30,
  borderWidth: 1,
  justifyContent: 'center',
  alignItems: 'center',
  overflow: 'hidden',
},

swipeButton: {
  position: 'absolute',
  width: 100,
  height: 50,
  borderRadius: 25,
  justifyContent: 'center',
  alignItems: 'center',
},
});