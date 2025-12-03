import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { useNavigation } from '@react-navigation/native';
import moment from 'moment';
import React, { useEffect, useRef, useState } from 'react';
import {
  AppState,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Images } from './../../constants/assetsImports';
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';
const ShootingLocationChatList = () => {
  const navigation = useNavigation();
  const [userList, setUserList] = useState([]);
  const [filteredUserList, setFilteredUserList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await privateAPI.post('/marketPlaceChat/getAllUserByShootingLocationChat', {
        shootingLocationSenderId: userId,
      });

      const data = response.data.map(user => ({
        userId: user.userId,
        userName: user.userName,
        profilePicUrl: user.profilePicUrl,
        latestMessage: user.latestMessage,
        latestMsgTime: user.latestMsgTime,
      }));
      setUserList(data);
      setFilteredUserList(data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSearch = text => {
    setSearchText(text);
    const filteredData = userList.filter(user =>
      user.userName.toLowerCase().includes(text.toLowerCase()),
    );
    setFilteredUserList(filteredData);
  };

  const appState = useRef(AppState.currentState);

  const updateOnlineStatus = async onlineStatus => {
    const userId = await AsyncStorage.getItem('userId');
    try {
      const response = await privateAPI.post('/chat/updateOnlineStatus', { userId, onlineStatus });
      console.log('API Response:', response.data);
    } catch (error) {
      console.error('API Error:', error);
    }
  };

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        updateOnlineStatus(true); // Update to online
      } else if (nextAppState.match(/inactive|background/)) {
        updateOnlineStatus(false); // Update to offline
      }
      appState.current = nextAppState;
    });
    return () => {
      subscription.remove();
    };
  }, []);

  const [profilepic, setProfilepic] = useState();
  useEffect(() => {
    const fetchData = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        if (userId) {
          const response = await privateAPI.post('/user/getProfilePic', { userId });
          console.log('response', response);
          if (response.data.status === 1) {
            setProfilepic(response.data.data.filePath);
            console.log('setProfilePic', response.data.data.filePath);
          }
        }
      } catch (error) {
        console.error('Error fetching profile picture:', error);
      }
    };
    fetchData();
  }, []);

  const renderUserItem = ({ item }) => (
    <TouchableOpacity
      onPress={() =>
        navigation.navigate('ChatScreenShootingLocation', {
          userId: item.userId,
          profilePicUrl: item.profilePicUrl,
          userName: item.userName,
        })
      }
    >
      <View style={styles.Chatprofiles}>
        <View style={styles.Chatprofiles_Left}>
          <Image
            source={
              item?.profilePicUrl?.length > 0 ? { uri: item.profilePicUrl } : Images.userprofile
            }
            style={styles.Chatprofiles_photo}
          />
          {item.onlineStatus && <View style={styles.OnlineDot} />}
        </View>
        <View style={styles.Chatprofiles_name_ProView}>
          <View
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <Text style={styles.Chatprofiles_name}>{item.userName}</Text>
            <Text style={styles.Timestamp}>{moment(item.latestMsgTime).format('h:mm A')}</Text>
          </View>
          <Text style={styles.Chatprofiles_profession}>
            {item.latestMessage === 'Photo' ? (
              <FontAwesome name="photo" size={20} color="black" />
            ) : (
              item.latestMessage
            )}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Shooting Location Chat</Text>
      <View style={styles.container2}>
        {/* <Image
        source={profilepic ? { uri: profilepic } : Images.Filmhook_UserProfile}
        style={styles.profileImage}
      /> */}
        <Image
          source={profilepic ? { uri: profilepic } : Images.Filmhook_UserProfile}
          style={styles.profileImage}
        />
        <View style={styles.input_field}>
          <TextInput
            placeholder="Search..."
            placeholderTextColor={'gray'}
            value={searchText}
            style={{
              borderRadius: responsiveWidth(2),
              width: '86%',
              textAlign: 'center',
              margin: responsiveHeight(0.8),
              backgroundColor: 'lightgray',
              color: 'black',
              fontSize: responsiveFontSize(2),
              fontWeight: '400',
              height: responsiveHeight(5.4),
            }}
            onChangeText={handleSearch}
          />
          <MaterialDesignIcons name="search" size={20} color="gray" style={styles.searchIcon} />
        </View>
      </View>
      {loading ? (
        <Text>Loading...</Text>
      ) : (
        <FlatList
          data={filteredUserList}
          keyExtractor={item => item.userId.toString()}
          renderItem={renderUserItem}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 10,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: 'black',
  },
  container2: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 10,
    marginLeft: responsiveWidth(5),
  },
  profileImage: {
    width: responsiveHeight(5.6), // Size of the profile picture
    height: responsiveHeight(5),
    borderRadius: responsiveHeight(1.2), // Make the image circular
    marginRight: responsiveWidth(4), // Add a 5-unit space between the profile pic and the input box
    right: responsiveWidth(1),
  },
  input_field: {
    flex: 1,
    backgroundColor: 'lightgray',
    borderRadius: 10,
    paddingRight: 15,
    paddingLeft: responsiveHeight(1), // Adjust padding inside the input box
    width: responsiveWidth(55),
    right: responsiveWidth(2.5),
  },
  input: {
    height: responsiveHeight(5.4),
    // textAlign: "center",
    fontSize: responsiveFontSize(2),
    paddingLeft: 0,
    color: 'black',
    textAlign: 'left', // Align to the left regardless of language
    writingDirection: 'ltr', // Force left-to-right direction
  },
  searchIcon: {
    height: 22,
    width: 22,
    position: 'absolute',
    right: 15,
    top: 13,
  },
  Chatprofiles: {
    height: 80,
    width: '97%',
    marginBottom: 5,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 3,
  },
  Chatprofiles_Left: {
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  Chatprofiles_name_ProView: {
    marginLeft: 10,
    width: '84%',
    padding: 3,
  },
  Chatprofiles_name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'black',
  },
  Chatprofiles_profession: {
    color: 'grey',
    fontSize: 14,
  },
  Chatprofiles_photo: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  Timestamp: {
    fontSize: 11,
    color: 'gray',
    fontWeight: 'bold',
    marginRight: 10,
  },
  OnlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'green',
    borderWidth: 2,
    borderColor: 'white',
  },
});

export default ShootingLocationChatList;
