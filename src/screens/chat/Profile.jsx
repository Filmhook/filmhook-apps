import { useNavigation } from '@react-navigation/native';
import moment from 'moment';
import React, { useEffect, useRef, useState } from 'react';

import {
  Alert,
  AppState,
  FlatList,
  Image,
  StyleSheet,
} from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import privateAPI from '../../api/privateAPI';
import { SkeletonList } from '../../components/SkeletonLoader';
import TruncateText from '../../components/TruncateText';
import { Images } from '../../constants/assetsImports';
import { ChatServices, UserServices } from '../../hooks/services';
import eventEmitter from '../../legacy/Screens/EventEmitter';

import { useContext } from 'react';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';
export default function Chatprofiles() {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [search, setSearch] = useState('');
  const isSearchingRef = useRef(false);
  const navigation = useNavigation();
  const appState = useRef(AppState.currentState);
  const theme = useContext(ThemeContext);
  const [loading, setLoading] = useState(true);
  const [profilepic, setProfilepic] = useState(undefined);
  const [userId, setUserId] = useState(null);
  const [review, setReview] = useState(0);
  const [userType, setUserType] = useState();

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const pic = await AsyncStorage.getItem('profilePic');
        const userid = await getUserId()
        setUserId(userid);
        setProfilepic(pic || null);
      } catch (error) {
        console.error('Error loading profile info:', error);
      }
    };
    const fetchUserDetails = async () => {
      if (!userId || isNaN(Number(userId))) {
        console.warn('fetchUserDetails skipped — invalid userId:', userId);
        return;
      }
      try {
        const response = await UserServices.getUsersById(userId);
        setProfilepic(response.data.profilePicOutput?.filePath);
        setReview(parseFloat(Number(response.data.adminReview).toFixed(1)));
        setUserType(response.data.userType);
      } catch (error) {
        console.error('fetchUserDetails error:', error.message);
      }
    };


    fetchProfileData();
    fetchUserDetails();

    const listener = newProfilePic => {
      setProfilepic(newProfilePic);
    };

    eventEmitter.on('updateProfilePic', listener);

    return () => {
      eventEmitter.removeListener('updateProfilePic', listener);
    };
  });

  const handleProfilePress = () => {
    if (userId) {
      navigation.navigate('ProfileRoot', { userId });
    } else {
      console.warn('User ID not found in AsyncStorage.');
    }
  };

  const updateOnlineStatus = async onlineStatus => {
    try {
      await privateAPI.post('/chat/updateOnlineStatus', {
        userId,
        onlineStatus,
      });
    } catch (error) {
      console.error('API Error:', error);
    }
  };

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        updateOnlineStatus(true);
      } else if (nextAppState.match(/inactive|background/)) {
        updateOnlineStatus(false);
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  });
  const getChatTime = (date) => {
    const messageTime = moment(date);
    const now = moment();

    if (messageTime.isSame(now, 'day')) {
      return messageTime.format('h:mm A');
    }
    if (messageTime.isSame(now.clone().subtract(1, 'day'), 'day')) {
      return 'Yesterday';
    }
    return messageTime.format('DD-MM-YYYY');
  };


  useEffect(() => {
    const getLastestMessage = async () => {
      try {
        const response = await privateAPI.get('/chat/getAllUser');
        setItems(response.data);
        if (!isSearchingRef.current) {
          setFilteredItems(response.data);
        } else {
        }
        setLoading(false);
      } catch (error) {
        console.log('Error fetching message', error);
        setLoading(false);
      }
    };
    getLastestMessage();
    const interval = setInterval(() => {
      getLastestMessage();
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleHybridSearch = async text => {
    console.log('🔍 Search text:', text);
    setSearch(text);

    if (text.trim() === '') {
      isSearchingRef.current = false;
      setFilteredItems(items);
      return;
    }

    isSearchingRef.current = true;

    try {
      const response = await privateAPI.get(`/chat/getAllSearchByChat?searchKey=${text}`);
      console.log('📡 API Response:', response.data);

      if (response.data.status === 1) {
        console.log('✅ Setting filtered items:', response.data.data.length);
        setFilteredItems(response.data.data);
      } else {
        setFilteredItems([]);
      }
    } catch (error) {
      console.log('❌ Error searching:', error);
      setFilteredItems([]);
    }
  };

  const renderSkeleton = () => <SkeletonList count={10} />;

  const handleDeleteChat = async receiverId => {
    try {
      const chatSenderId = await getUserId();
      const response = await ChatServices.deleteChatProfile(chatSenderId, receiverId);
      console.log('Chat deleted:', response);
      const updatedItems = items.filter(item => item.userId !== receiverId);
      setItems(updatedItems);

      if (!isSearchingRef.current) {
        setFilteredItems(updatedItems);
      } else {
        const updatedFiltered = filteredItems.filter(item => item.userId !== receiverId);
        setFilteredItems(updatedFiltered);
      }
    } catch (error) {
      console.error('Delete chat error:', error);
    }
  };

  return (
    <View style={styles.scrollContainer}>
      <View style={[styles.header, { backgroundColor: theme.backgroundColor }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <FontAwesome
            name="arrow-left"
            size={22}
            color={theme.color}
          />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: theme.color }]}>
          Converse
        </Text>
      </View>

      <View style={styles.container}>
        <TouchableOpacity
          activeOpacity={1}
          style={[styles.profileContainer, profilepic === undefined && styles.subprofile]}
          onPress={handleProfilePress}
        >
          {profilepic !== undefined && (
            <Image
              source={profilepic ? { uri: profilepic } : Images.profile3d}
              style={styles.profileImage}
            />
          )}
        </TouchableOpacity>

        {userType === 'Industry User' && (
          <View style={styles.reviewBox}>
            <Text style={styles.reviewText}>{review?.toFixed(1) || '0.0'}</Text>
            <FastImage source={Images.star} style={styles.starIcon} resizeMode="contain" />
          </View>
        )}

        <View style={styles.inputField}>
          <TextInput
            placeholder="Search"
            placeholderTextColor="gray"
            value={search}
            style={styles.textInput}
            onChangeText={handleHybridSearch}
          />
          <FontAwesome name="search" size={24} color={theme.iconColor} style={styles.searchIcon} />
        </View>
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={(item, index) => item.userId?.toString() || index.toString()}
        contentContainerStyle={styles.scrollContainer}
        ListEmptyComponent={
          !loading && (
            <View
              style={styles.textcontainer}
            >
              <Text>No chats found</Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => navigation.navigate('ChatScreen', { data: item })}
            onLongPress={() =>
              Alert.alert(
                'Delete Chat',
                `Are you sure you want to delete chat with ${item.userName}?`,
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', onPress: () => handleDeleteChat(item.userId) },
                ],
              )
            }
          >
            <View
              style={[
                styles.avatarcontainer,
                { borderBottomColor: theme.borderBottomColor },
              ]}
            >
              <View style={styles.avatarWrapper}>
                <View>
                  <FastImage
                    source={
                      item?.profilePicUrl?.length > 0
                        ? { uri: item.profilePicUrl }
                        : Images.profile3d
                    }
                    style={styles.avatar}
                  />

                  {item.onlineStatus && <View style={styles.onlineDot} />}

                  {item?.userType === 'Industry User' && (
                    <View style={styles.ratingContainer}>
                      <Text style={styles.ratingText}>
                        {item?.adminReview?.toFixed(1) || '0.0'}
                      </Text>
                      <FastImage
                        source={Images.star}
                        style={styles.ratingStar}
                        resizeMode="contain"
                      />
                    </View>
                  )}
                </View>
                <View>
                  <Text style={styles.name}>{item.userName}</Text>
                  {item?.latestMessage === 'Photo' ? (
                    <View style={styles.messageRow}>
                      <FontAwesome name="photo" size={20} color="black" />
                    </View>
                  ) : (
                    <TruncateText
                      text={item.latestMessage}
                      clickable={false}
                      maxLength={30}
                      fontSize={12}
                      style={[
                        styles.messageText,
                        item.receiverUnreadCount > 0 && styles.latestmessagebold
                      ]}
                    />
                  )}
                </View>
              </View>

              <View>
                {item.latestMsgTime != null && (
                  <View style={styles.timeColumn}>
                    <Text style={styles.time}>
                      {getChatTime(item.latestMsgTime)}
                    </Text>
                    {item.receiverUnreadCount > 0 ? (
                      <Text style={styles.unreadBadge}>{item.receiverUnreadCount}</Text>
                    ) : null}
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
        )}
        ListHeaderComponent={loading ? renderSkeleton() : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    paddingBottom: 100,
  },
  avatarWrapper: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 8,
    borderWidth: 1
  },
  onlineDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#21ff00',
    borderWidth: 1,
    borderColor: 'white',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    bottom: -8,
    left: 6,
    backgroundColor: '#000',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 5,
    // borderWidth: 1,
    // borderColor: '#fff',
  },
  ratingText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    marginRight: 3,
  },
  ratingStar: {
    width: 12,
    height: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
  },
  time: {
    fontSize: 11,
    fontWeight: '600',
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  messageText: {
    fontSize: 14,
    marginTop: 3,
    color: 'black',
  },
  unreadBadge: {
    color: 'white',
    backgroundColor: '#00a2e8',
    alignItems: 'center',
    textAlign: 'center',
    width: 20,
    height: 20,
    borderRadius: 20,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 10,
    marginLeft: 13,
  },
  profileContainer: {
    width: 50,
    height: 50,
    borderRadius: 5,
    overflow: 'hidden',
    borderWidth: 1
  },
  profileImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  reviewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000',
    borderRadius: 6,
    // borderWidth: 1,
    // borderColor: '#fff',
    paddingHorizontal: 7,
    paddingVertical: 2,
    position: 'absolute',
    top: 40,
    left: 5,
    zIndex: 1
  },
  reviewText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    marginRight: 4,
  },
  starIcon: {
    width: 12,
    height: 12,
  },
  inputField: {
    flex: 1,
    marginLeft: 10,
    justifyContent: 'center',
    position: 'relative',
  },
  textInput: {
    width: '95%',
    height: 50,
    borderRadius: 8,
    paddingLeft: 10,
    paddingRight: 35,
    textAlign: 'center',
    fontSize: 18,
    borderWidth: 2,
    borderColor: "#757575"
  },
  searchIcon: {
    position: 'absolute',
    right: 30,
    top: 13,
    width: 22,
    height: 25,
  },
  subprofile: {
    backgroundColor: '#ccc'
  },
  textcontainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 200,
  },
  avatarcontainer: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    borderBottomWidth: 2,
  },
  latestmessagebold: {
    fontWeight: 'bold',
  },
  timeColumn: {
    flexDirection: 'column',
    justifyContent: 'flex-start',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },

  backBtn: {
    padding: 6,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginLeft: 12,
  },

});