import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import privateAPI from '../api/privateAPI';

const InviteUserScreen = ({ route, navigation }) => {
  const { channelName, groupCallId, callType } = route.params;

  const [users, setUsers] = useState([]);

  ///////////////////////////////////////////////////////////
  // 🔥 LOAD FRIEND LIST
  ///////////////////////////////////////////////////////////
  useEffect(() => {
    loadUsers();

  }, []);

  const loadUsers = async () => {
    try {
         const userId = await AsyncStorage.getItem('userId');
      const res = await privateAPI.get(`/friendRequest/getFriendRequest?userId=${userId}`);

      const following = res.data.data.followingList || [];
      const followers = res.data.data.followersList || [];

      // merge + remove duplicates
      const map = new Map();

      [...following, ...followers].forEach(u => {
        map.set(u.followersRequestReceiverId || u.followersRequestSenderId, u);
      });

      setUsers(Array.from(map.values()));

    } catch (e) {
      console.log('❌ error loading users', e);
    }
  };

  ///////////////////////////////////////////////////////////
  // ✅ INVITE USER
  ///////////////////////////////////////////////////////////
  const inviteUser = async (user) => {
    try {
       const userId = await AsyncStorage.getItem('userId');
      await privateAPI.post('/api/call/invite-to-group', {
        groupCallId,
        hostUserId: userId,
        memberIds: [user.followersRequestReceiverId || user.followersRequestSenderId],
        channelName,
        callType,
      });

      navigation.goBack();

    } catch (e) {
      console.log('❌ invite error', e);
    }
  };

  ///////////////////////////////////////////////////////////
  // UI
  ///////////////////////////////////////////////////////////
  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>

      <FlatList
        data={users}
        keyExtractor={(item) => item.followersRequestId.toString()}
        renderItem={({ item }) => {

          const userId =
            item.followersRequestReceiverId === 3
              ? item.followersRequestSenderId
              : item.followersRequestReceiverId;

          return (
            <TouchableOpacity
              onPress={() => inviteUser(item)}
              style={{
                flexDirection: 'row',
                padding: 15,
                alignItems: 'center',
              }}
            >

              <Image
                source={{ uri: item.userProfilePicUrl }}
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 25,
                }}
              />

              <Text style={{ color: '#fff', marginLeft: 15 }}>
                {item.userName}
              </Text>

            </TouchableOpacity>
          );
        }}
      />

    </View>
  );
};

export default InviteUserScreen;