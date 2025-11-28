import AsyncStorage from '@react-native-async-storage/async-storage';
import privateAPI from '../../api/privateAPI';
import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  StyleSheet,
} from 'react-native';

export default function Followrequest() {
  const [response, setResponse] = useState('');

  const [userId, setUserId] = useState('');

  useEffect(() => {
    const fetchFollow = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        if (!userId) {
          // console.error("userId is undefined");
          return;
        }
        const id = userId;
        // console.log("userid in the follow api", id);
        const response = await privateAPI.get(
          `friendRequest/getFriendRequest?userId=${userId}&friendRequestSenderStatus=pending`,
        );
        setResponse(response.data);
        // console.log("response from the follow api", response.data);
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
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f6f6' }}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Follow Requests</Text>
          {/* <Text style={styles.subtitle}>
            Lorem ipsum dolor sit amet consectetur.
          </Text> */}
        </View>
        <FlatList
          data={response}
          renderItem={renderProfile}
          keyExtractor={item => item.toString()}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
  subtitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#929292',
  },
  profile: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: '#e3e3e3',
  },
});
