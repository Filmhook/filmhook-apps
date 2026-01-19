import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import privateAPI from '../../api/privateAPI';

export default function Followrequest() {
  const [response, setResponse] = useState('');


  useEffect(() => {
    const fetchFollow = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        if (!userId) {
          return;
        }
        const response = await privateAPI.get(
          `friendRequest/getFriendRequest?userId=${userId}&friendRequestSenderStatus=pending`,
        );
        setResponse(response.data);
      } catch (error) {
        console.error('error for the follow api', error);
      }
    };
    fetchFollow();
  });

  const confirm = async receiverId => {
    try {
      const response = await privateAPI.put(`friendRequest/updateFriendRequest`, {
        followersRequestSenderStatus: 'confirm',
        followersRequestReceiverId: receiverId,
      });

      console.log('response while confirming ', response.data);
    } catch (err) {
      console.log('error confirming request', err);
      console.log('reciverid', receiverId);
    }
  };
  const reject = async receiverId => {
    try {
      const response = await privateAPI.put(`friendRequest/updateFriendRequest`, {
        followersRequestSenderStatus: 'reject',
        followersRequestReceiverId: receiverId,
      });
      console.log('response while rejecting the request', response.data);
    } catch (err) {
      console.log('error rejecting ', err);
    }
  };

  const renderProfile = ({ item }) => (
    <View style={styles.profile}>
      <TouchableOpacity style={styles.containernew}>
        <Image source={{ uri: item.profilePicUrl }} style={styles.profileAvatar} />
        <Text style={styles.profileName}>{item.userName}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => confirm(item.receiverId)}>
        <Text>Confirm</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => reject(item.receiverId)}>
        <Text>Reject</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaProvider style={styles.container1}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Follow Requests</Text>
        </View>
        <FlatList
          data={response}
          renderItem={renderProfile}
          keyExtractor={item => item.toString()}
        />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container1: {
    flex: 1,
    backgroundColor: '#f6f6f6'
  },
  containernew: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    width: '100%',
  },
  profileAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 10,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  container: {
    flex: 1,
    paddingVertical: 24,
    paddingHorizontal: 24,
  },
  header: {
    marginBottom: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1d1d1d',
    marginBottom: 6,
  },
  profile: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: '#e3e3e3',
  },
});
