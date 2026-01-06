import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  AppState,
  TextInput,
} from 'react-native';
import axios from 'axios';
import privateAPI from '../../api/privateAPI';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import moment from 'moment';
import {
  responsiveFontSize,
  responsiveWidth,
  responsiveHeight,
} from 'react-native-responsive-dimensions';
import { Images } from './../../constants/assetsImports';

const ChatScreenListBuySell = () => {
  const navigation = useNavigation();
  const [userList, setUserList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filteredUserList, setFilteredUserList] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [marketType, setMarketType] = useState('buyer'); // Initial marketType set to 'buyer'
  const [noData, setNoData] = useState(false); // New state to check if data is empty
  const [profilepic, setProfilepic] = useState();

  const fetchData = async () => {
    setLoading(true);
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await privateAPI.post('/marketPlaceChat/getAllUserByMarketType', {
        marketPlaceSenderId: userId,
        marketType,
      });

      if (response.data.marketPlace.length > 0) {
        const data = response.data.marketPlace.map(user => ({
          userId: user.userId,
          userName: user.userName,
          profilePicUrl: user.profilePicUrl,
          latestMessage: user.latestMessage,
          latestMsgTime: user.latestMsgTime,
        }));
        setUserList(data);
        setNoData(false); // Data exists
      } else {
        setUserList([]);
        setNoData(true); // No data available
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      setNoData(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(); // Fetch data when component mounts or marketType changes
  }, [marketType]);

  const handleSearch = text => {
    setSearchText(text);
    if (text.trim() === '') {
      setFilteredUserList(userList);
    } else {
      const filteredData = userList.filter(user =>
        user.userName.toLowerCase().includes(text.toLowerCase()),
      );
      setFilteredUserList(filteredData);
    }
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
        navigation.navigate('ChatScreenMarket', {
          userId: item.userId,
          profilePicUrl: item.profilePicUrl,
          marketType: marketType,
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
      <Text style={styles.heading}>Market Place Chat</Text>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, marketType === 'buyer' && styles.activeButton]}
          onPress={() => setMarketType('buyer')}
        >
          <Text style={styles.buttonText}>Buyer</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, marketType === 'seller' && styles.activeButton]}
          onPress={() => setMarketType('seller')}
        >
          <Text style={styles.buttonText}>Seller</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.container2}>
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
          <FontAwesome name="search" size={20} color="gray" style={styles.searchIcon} />
        </View>
      </View>

      {loading ? (
        <Text>Loading...</Text>
      ) : noData ? (
        <Text style={styles.noDataText}>No users found for the selected market type.</Text>
      ) : (
        <FlatList
          data={filteredUserList.length > 0 || searchText ? filteredUserList : userList}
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
    padding: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#ddd',
    borderRadius: 5,
  },
  activeButton: {
    backgroundColor: '#3e56c4',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  heading: {
    fontSize: 27,
    fontWeight: 'bold',
    fontFamily: 'sans-serif', // or 'sans-serif-light', 'serif'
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
    marginBottom: responsiveHeight(1),
    top: responsiveHeight(0.4),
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
  noDataText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#888',
  },
  latestMsgTime: {
    color: '#aaa',
    fontSize: 12,
  },
  noDataText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#888',
  },
});

export default ChatScreenListBuySell;

// import React, { useEffect, useState } from 'react';
// import { View, Text, FlatList, Image, StyleSheet, TouchableOpacity } from 'react-native';
// import axios from 'axios';
// import privateAPI from '../../api/privateAPI';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { useNavigation } from '@react-navigation/native';

// const ChatScreenListBuySell = () => {
//     const navigation=useNavigation();
//     const [userList, setUserList] = useState([]);
//     const [loading, setLoading] = useState(false);
//     const [marketType, setMarketType] = useState('buyer'); // Initial marketType set to 'buyer'

//     const fetchData = async () => {
//         setLoading(true);
//         try {
//             const userId=await AsyncStorage.getItem('userId')
//            //    const userId=2
//             const response = await privateAPI.post(
//                 '/marketPlaceChat/getAllUserByMarketType',
//                 { marketPlaceSenderId: userId, marketType },

//             );
//             const data = response.data.marketPlace.map(user => ({
//                 userId: user.userId,
//                 userName: user.userName,
//                 profilePicUrl: user.profilePicUrl,
//                 latestMessage: user.latestMessage,
//                 latestMsgTime: user.latestMsgTime
//             }));
//             setUserList(data);
//         } catch (error) {
//             console.error('Error fetching data:', error);
//         } finally {
//             setLoading(false);
//         }
//     };

//     useEffect(() => {
//         fetchData(); // Fetch data when component mounts or marketType changes
//     }, [marketType]);

//     console.log('chatMarket lsit ', userList )

//     const renderUserItem = ({ item }) => (
//         <TouchableOpacity style={styles.userContainer}
//         onPress={()=>navigation.navigate('ChatScreenMarket', {userId: item.userId, profilePicUrl: item.profilePicUrl, marketType : marketType, userName: item.userName})}
//         >
//             <Image source={{ uri: item.profilePicUrl }} style={styles.profilePic} />
//             <View style={styles.userInfo}>
//                 <Text style={styles.userName}>{item.userName}</Text>
//                 <Text style={styles.latestMessage}>{item.latestMessage}</Text>
//                 <Text style={styles.latestMsgTime}>{new Date(item.latestMsgTime).toLocaleString()}</Text>
//             </View>
//         </TouchableOpacity>
//     );

//     return (
//         <View style={styles.container}>
//             <View style={styles.buttonContainer}>
//                 <TouchableOpacity
//                     style={[styles.button, marketType === 'buyer' && styles.activeButton]}
//                     onPress={() => setMarketType('buyer')}
//                 >
//                     <Text style={styles.buttonText}>Buyer</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                     style={[styles.button, marketType === 'seller' && styles.activeButton]}
//                     onPress={() => setMarketType('seller')}
//                 >
//                     <Text style={styles.buttonText}>Seller</Text>
//                 </TouchableOpacity>
//             </View>

//             {loading ? (
//                 <Text>Loading...</Text>
//             ) : (
//                 <FlatList
//                     data={userList}
//                     keyExtractor={(item) => item.userId.toString()}
//                     renderItem={renderUserItem}
//                 />
//             )}
//         </View>
//     );
// };

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         padding: 10,
//     },
//     buttonContainer: {
//         flexDirection: 'row',
//         justifyContent: 'space-around',
//         marginBottom: 15,
//     },
//     button: {
//         paddingVertical: 10,
//         paddingHorizontal: 20,
//         backgroundColor: '#ddd',
//         borderRadius: 5,
//     },
//     activeButton: {
//         backgroundColor: '#6200ea',
//     },
//     buttonText: {
//         color: '#fff',
//         fontWeight: 'bold',
//     },
//     userContainer: {
//         flexDirection: 'row',
//         marginBottom: 15,
//         padding: 10,
//         backgroundColor: '#f8f8f8',
//         borderRadius: 10,
//     },
//     profilePic: {
//         width: 50,
//         height: 50,
//         borderRadius: 25,
//         marginRight: 10,
//     },
//     userInfo: {
//         justifyContent: 'center',
//     },
//     userName: {
//         fontWeight: 'bold',
//         fontSize: 16,
//     },
//     latestMessage: {
//         color: '#666',
//     },
//     latestMsgTime: {
//         color: '#aaa',
//         fontSize: 12,
//     },
// });

// export default ChatScreenListBuySell;
