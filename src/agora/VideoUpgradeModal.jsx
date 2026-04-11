import AsyncStorage from '@react-native-async-storage/async-storage';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import privateAPI from '../api/privateAPI';

const VideoUpgradeModal = ({ route, navigation }) => {
  const { request } = route.params;


  ///////////////////////////////////////////////////////////
  // ✅ ACCEPT VIDEO
  ///////////////////////////////////////////////////////////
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

  ///////////////////////////////////////////////////////////
  // ❌ REJECT VIDEO
  ///////////////////////////////////////////////////////////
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

  ///////////////////////////////////////////////////////////
  // 🎨 UI
  ///////////////////////////////////////////////////////////
  return (
    <View style={styles.overlay}>
      <View style={styles.container}>

        <Text style={styles.title}>
          Switch to Video Call?
        </Text>

        <Text style={styles.subtitle}>
          {request?.fromUserName || 'User'} wants to turn on video
        </Text>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.acceptBtn} onPress={handleAccept}>
            <Text style={styles.btnText}>Accept</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.rejectBtn} onPress={handleReject}>
            <Text style={styles.btnText}>Reject</Text>
          </TouchableOpacity>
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
});