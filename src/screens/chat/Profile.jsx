import { useFocusEffect, useNavigation } from '@react-navigation/native';
import moment from 'moment';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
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
import Ionicons from '@react-native-vector-icons/ionicons';
import privateAPI from '../../api/privateAPI';
import { SkeletonList } from '../../components/SkeletonLoader';
import TruncateText from '../../components/TruncateText';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ChatServices, UserServices } from '../../hooks/services';
import eventEmitter from '../../legacy/Screens/EventEmitter';
import { ThemeContext } from '../../theme/ThemeProvider';
import ChatSocketService from '../../utils/ChatSocketService';
import { getUserId } from '../../utils/utils';


const MessageTick = ({ status, isSender }) => {
  if (!isSender) return null;


  if (status === 'READ')
    return <Ionicons name="checkmark-done" size={16} color="#00a2e8" style={{ marginTop: 3 }} />;
  if (status === 'DELIVERED')
    return <Ionicons name="checkmark-done" size={16} color="#888" style={{ marginTop: 3 }} />;
  return <Ionicons name="checkmark" size={16} color="#888" style={{ marginTop: 3 }} />;
};

// ─── Chatprofiles ─────────────────────────────────────────────────────────────
export default function Chatprofiles() {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [search, setSearch] = useState('');
  const [showClearButton, setShowClearButton] = useState(false);
  const isSearchingRef = useRef(false);
  const navigation = useNavigation();
  const appState = useRef(AppState.currentState);
  const theme = useContext(ThemeContext);
  const [loading, setLoading] = useState(true);
  const [profilepic, setProfilepic] = useState(undefined);
  const [userId, setUserId] = useState(null);
  const [sessionToken, setSessionToken] = useState(null);
  const [review, setReview] = useState(0);
  const [userType, setUserType] = useState();
  const [refreshing, setRefreshing] = useState(false);

  const typingTimeoutsRef = useRef({});
  // ✅ FIX 4: Track readiness separately to avoid useFocusEffect race condition
  const isReadyRef = useRef(false);
  const userIdRef = useRef(null);

  // ✅ Keep it in sync whenever userId changes
  useEffect(() => {
    if (userId) userIdRef.current = userId;
  }, [userId]);

  // ─── Init: load userId, token, profilePic ────────────────────────────────
  useEffect(() => {
    const init = async () => {
      try {
        const pic = await AsyncStorage.getItem('profilePic');
        const uid = await getUserId();
        const token = await AsyncStorage.getItem('token');
        setUserId(uid);
        setSessionToken(token);
        setProfilepic(pic || null);
      } catch (error) {
        console.error('Error loading profile info:', error);
      }
    };
    init();

    const listener = newProfilePic => setProfilepic(newProfilePic);
    eventEmitter.on('updateProfilePic', listener);
    return () => eventEmitter.removeListener('updateProfilePic', listener);
  }, []);


  // ✅ FIX 4: Set isReadyRef once userId + sessionToken are both available
  useEffect(() => {
    if (userId && sessionToken) {
      isReadyRef.current = true;
    }
  }, [userId, sessionToken]);


  // ─── Fetch user details once userId is available ──────────────────────────
  useEffect(() => {
    if (!userId || isNaN(Number(userId))) return;

    const fetchUserDetails = async () => {
      try {
        const response = await UserServices.getUsersById(userId);
        setProfilepic(response.data.profilePicOutput?.filePath);
        setReview(parseFloat(Number(response.data.adminReview).toFixed(1)));
        setUserType(response.data.userType);
      } catch (error) {
        console.error('fetchUserDetails error:', error.message);
      }
    };

    fetchUserDetails();
  }, [userId]);


  // ─── Shared fetch + filter helper (FIX 6: DRY) ───────────────────────────
  const applyAndSetChatList = useCallback((chatList) => {
    const normalized = chatList.map(item => ({
      ...item,
      MessageStatus: item.MessageStatus ?? item.messageStatus ?? null,
      latestMsgSenderId: item.latestMsgSenderId ??
        (item.receiverUnreadCount > 0 ? item.userId : userId),
    }));

    setItems(normalized);
    if (isSearchingRef.current && search.trim()) {
      const lower = search.toLowerCase();
      setFilteredItems(
        normalized.filter(item =>
          item.userName?.toLowerCase().includes(lower) ||
          item.userType?.toLowerCase().includes(lower),
        ),
      );
    } else {
      setFilteredItems(normalized);
    }
  }, [search, userId]);
  // ─── Load chat list from API ──────────────────────────────────────────────
  const loadChatList = useCallback(async () => {
    try {
      const response = await privateAPI.get('/chat/getAllUser');
      applyAndSetChatList(response.data || []);
    } catch (error) {
      console.log('Error fetching chat list', error);
    } finally {
      setLoading(false);
    }
  }, [applyAndSetChatList]);

  useEffect(() => {
    loadChatList();
  }, []);


  // ─── Search helpers ───────────────────────────────────────────────────────
  const clearSearch = useCallback(() => {
    setSearch('');
    setShowClearButton(false);
    isSearchingRef.current = false;
    setFilteredItems(items);
  }, [items]);

  const handleLocalSearch = useCallback((text) => {
    setSearch(text);
    const trimmed = text.trim();

    if (!trimmed) {
      setShowClearButton(false);
      isSearchingRef.current = false;
      setFilteredItems(items);
      return;
    }

    setShowClearButton(true);
    isSearchingRef.current = true;

    const lowerText = trimmed.toLowerCase();
    setFilteredItems(
      items.filter(item =>
        item.userName?.toLowerCase().includes(lowerText) ||
        item.userType?.toLowerCase().includes(lowerText),
      ),
    );
  }, [items]);

  // Keep filteredItems in sync when items or search changes
  useEffect(() => {
    if (isSearchingRef.current && search.trim()) {
      const lowerText = search.toLowerCase();
      setFilteredItems(
        items.filter(item =>
          item.userName?.toLowerCase().includes(lowerText) ||
          item.userType?.toLowerCase().includes(lowerText),
        ),
      );
    } else {
      setFilteredItems(items);
    }
  }, [items, search]);


  // ─── Pull-to-refresh ──────────────────────────────────────────────────────
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const response = await privateAPI.get('/chat/getAllUser');
      applyAndSetChatList(response.data || []);
    } catch (error) {
      console.log('Error refreshing chat list', error);
    } finally {
      setRefreshing(false);
    }
  }, [applyAndSetChatList]);


  // ─── Socket + focus lifecycle ─────────────────────────────────────────────
  useFocusEffect(
    useCallback(() => {
      // ✅ FIX 4: Use ref instead of state to avoid race with async init
      if (!isReadyRef.current) {
        console.log('⏳ [Chatprofiles] Focus fired but not ready — skipping');
        loadChatList();
        return;
      }

      console.log('👁️ [Chatprofiles] Screen FOCUSED — uid:', userId);
      ChatSocketService.cancelDisconnect();

      ChatSocketService.setChatCallback('chatProfiles', parsedData => {
        const { event, data } = parsedData;
        const currentUserId = userIdRef.current; // ✅ Always fresh, never stale

        // ── TYPING ──────────────────────────────────────────────────────────
        if (event === 'TYPING') {
          const { fromUserId, toUserId, isTyping } = data;
          if (String(toUserId) === String(currentUserId)) {
            if (String(toUserId) === String(userId)) {
              setItems(prev =>
                prev.map(u =>
                  String(u.userId) === String(fromUserId) ? { ...u, isTyping } : u,
                ),
              );

              if (isTyping) {
                clearTimeout(typingTimeoutsRef.current[fromUserId]);
                typingTimeoutsRef.current[fromUserId] = setTimeout(() => {
                  setItems(prev =>
                    prev.map(u =>
                      String(u.userId) === String(fromUserId)
                        ? { ...u, isTyping: false }
                        : u,
                    ),
                  );
                }, 3000);
              } else {
                clearTimeout(typingTimeoutsRef.current[fromUserId]);
              }
            }
          }

        }

        // ── CHAT_LIST_UPDATE ─────────────────────────────────────────────────
        if (event === 'CHAT_LIST_UPDATE') {
          console.log('📨 CHAT_LIST_UPDATE messageStatus:', data.messageStatus, 'for userId:', data.userId);

          setItems(prev => {
            const exists = prev.find(u => u.userId === data.userId);

            if (
              exists?.latestMessage === 'This message was deleted' &&
              exists?.latestMsgTime === data.latestMsgTime
            ) {
              return prev;
            }

            // ✅ Infer who sent the latest message
            const inferredSenderId = data.receiverUnreadCount > 0
              ? data.userId              // other person sent it
              : userIdRef.current;       // you sent it

            const updated = exists
              ? prev.map(u =>
                u.userId === data.userId
                  ? {
                    ...u,
                    ...data,
                    MessageStatus: data.messageStatus,        // ✅ normalize casing
                    latestMsgSenderId: inferredSenderId,       // ✅ track sender
                  }
                  : u,
              )
              : [{
                ...data,
                MessageStatus: data.messageStatus,
                latestMsgSenderId: inferredSenderId,
              }, ...prev];

            return [...updated].sort(
              (a, b) => new Date(b.latestMsgTime) - new Date(a.latestMsgTime),
            );
          });
        }
        if (event === 'CHAT_LIST_MSG_STATUS') {
          console.log('📨 CHAT_LIST_MSG_STATUS full data:', JSON.stringify(data, null, 2));

          const { chatSenderId, chatReceiverId, status } = data;

          const otherUserId =
            String(chatSenderId) === String(currentUserId)
              ? String(chatReceiverId)
              : String(chatSenderId);

          setItems(prev =>
            prev.map(u =>
              String(u.userId) === otherUserId
                ? { ...u, MessageStatus: status }   // ✅ uppercase
                : u,
            ),
          );
        }

        // ── NEW_MESSAGE ──────────────────────────────────────────────────────
        if (event === 'NEW_MESSAGE') {
          const isIncoming = String(data.chatReceiverId) === String(currentUserId); // ✅
          const otherUserId = isIncoming
            ? String(data.chatSenderId)
            : String(data.chatReceiverId);

          setItems(prev => {
            const exists = prev.find(u => String(u.userId) === otherUserId);
            if (!exists) return prev; // return unchanged; loadChatList called below

            const latestMessage =
              data.chatType === 'LOCATION'
                ? (data.locationAddress || data.message || 'Location')
                : data.mediaUrl
                  ? 'Photo'
                  : data.message;

            return prev
              .map(u =>
                String(u.userId) === otherUserId
                  ? {
                    ...u,
                    latestMessage,
                    latestMsgTime: data.chatCreatedOn || data.timeStamp,
                    latestMsgSenderId: data.chatSenderId, // ✅ Track sender for tick
                    MessageStatus: isIncoming ? 'DELIVERED' : 'SENT',
                  }
                  : u,
              )
              .sort((a, b) => new Date(b.latestMsgTime) - new Date(a.latestMsgTime));
          });

          setItems(prev => {
            const exists = prev.find(u => String(u.userId) === otherUserId);
            if (!exists) loadChatList();
            return prev;
          });
        }

        // ── MESSAGE_READ / MESSAGE_READ_BULK ─────────────────────────────────
        if (event === 'MESSAGE_READ' || event === 'MESSAGE_READ_BULK') {
          const senderId = data?.chatSenderId || data?.senderId;
          if (senderId) {
            setItems(prev =>
              prev.map(u =>
                String(u.userId) === String(senderId)
                  ? { ...u, receiverUnreadCount: 0, MessageStatus: 'READ' }
                  : u,
              ),
            );
          }
        }

        // ── DELETE_MESSAGE ───────────────────────────────────────────────────
        if (event === 'DELETE_MESSAGE') {
          const { deletedForEveryone, chatSenderId, chatReceiverId } = data;
          const otherUserId =
            String(chatSenderId) === String(currentUserId)  // ✅ No longer stale
              ? String(chatReceiverId)
              : String(chatSenderId);

          if (deletedForEveryone) {
            setItems(prev =>
              prev.map(u =>
                String(u.userId) === otherUserId
                  ? { ...u, latestMessage: 'This message was deleted', MessageStatus: null }
                  : u,
              ),
            );
          }
        }

      });

      if (!ChatSocketService.isConnected()) {
        console.log('🔌 [Chatprofiles] Socket not active — connecting');
        ChatSocketService.connect(sessionToken, userId);
      } else {
        console.log('⚠️ [Chatprofiles] Socket already active — skipping connect');
      }

      return () => {
        console.log('👋 [Chatprofiles] Screen BLURRED — clearing chatProfiles callback only');
        ChatSocketService.clearChatCallback('chatProfiles');
        Object.values(typingTimeoutsRef.current).forEach(clearTimeout);
        typingTimeoutsRef.current = {};
        setItems(prev => prev.map(u => ({ ...u, isTyping: false })));
        setSearch('');
        setShowClearButton(false);
        isSearchingRef.current = false;
      };
    }, [userId, sessionToken, loadChatList]),
  );


  // ─── Online status via AppState ───────────────────────────────────────────
  const updateOnlineStatus = async onlineStatus => {
    try {
      await privateAPI.post('/chat/updateOnlineStatus', { userId, onlineStatus });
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

    return () => subscription?.remove();
  }, [userId]);


  // ─── Helpers ──────────────────────────────────────────────────────────────
  const getChatTime = date => {
    const messageTime = moment(date);
    const now = moment();

    if (messageTime.isSame(now, 'day')) return messageTime.format('h:mm A');
    if (messageTime.isSame(now.clone().subtract(1, 'day'), 'day')) return 'Yesterday';
    return messageTime.format('DD-MM-YYYY');
  };

  const handleDeleteChat = async receiverId => {
    try {
      const chatSenderId = await getUserId();
      await ChatServices.deleteChatProfile(chatSenderId, receiverId);

      const updatedItems = items.filter(item => item.userId !== receiverId);
      setItems(updatedItems);

      if (!isSearchingRef.current) {
        setFilteredItems(updatedItems);
      } else {
        const lowerText = search.toLowerCase();
        setFilteredItems(
          updatedItems.filter(item =>
            item.userName?.toLowerCase().includes(lowerText) ||
            item.userType?.toLowerCase().includes(lowerText),
          ),
        );
      }
    } catch (error) {
      console.error('Delete chat error:', error);
    }
  };

  const handleProfilePress = () => {
    if (userId) navigation.navigate('ProfileRoot', { userId });
  };


  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <View style={styles.screen}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <FontAwesome name="arrow-left" size={22} color={theme.color} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.color }]}>Converse</Text>
      </View>

      {/* Call History */}
      <TouchableOpacity onPress={() => navigation.navigate('History')} style={styles.historyBtn}>
        <Text style={styles.historyText}>Call History</Text>
      </TouchableOpacity>

      {/* Profile + Search bar */}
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
          {userType === 'Industry User' && (
            <View style={styles.reviewBox}>
              <Text style={styles.reviewText}>{review?.toFixed(1) || '0.0'}</Text>
              <FastImage source={Images.star} style={styles.starIcon} resizeMode="contain" />
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.inputField}>
          <TextInput
            placeholder="Search chats..."
            placeholderTextColor="gray"
            value={search}
            style={styles.textInput}
            onChangeText={handleLocalSearch}
          />
          <FontAwesome name="search" size={20} color={theme.iconColor} style={styles.searchIcon} />
          {showClearButton && (
            <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
              <Ionicons name="close-circle" size={22} color="#666" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Chat List */}
      <FlatList
        data={filteredItems}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        keyExtractor={(item, index) => item.userId?.toString() || index.toString()}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={loading ? <SkeletonList count={10} /> : null}
        ListEmptyComponent={
          !loading && (
            <View style={styles.textcontainer}>
              <Text>{search ? 'No matching chats' : 'No chats found'}</Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => {
              setItems(prev =>
                prev.map(u =>
                  u.userId === item.userId ? { ...u, receiverUnreadCount: 0 } : u,
                ),
              );
              navigation.navigate('ChatScreen', { data: item });
            }}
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
            <View style={[styles.avatarcontainer, { borderBottomColor: theme.borderBottomColor }]}>

              {/* Left: avatar + name + message preview */}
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

                  {item.isTyping ? (
                    <Text style={[styles.messageText, { color: 'green', fontStyle: 'italic' }]}>
                      Typing...
                    </Text>
                  ) : item?.latestMessage === 'Photo' ? (
                    <View style={styles.messageRow}>
                      <FontAwesome name="photo" size={20} color="black" />
                    </View>
                  ) : item?.latestMessage === 'This message was deleted' ? (
                    // ✅ FIX 2: Render deleted message preview with italic style
                    <Text style={[styles.messageText, { color: '#888', fontStyle: 'italic' }]}>
                      🚫 This message was deleted
                    </Text>
                  ) : (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      {console.log('🎯 RENDER TICK:', item.userName, '| MessageStatus:', item.MessageStatus, '| latestMsgSenderId:', item.latestMsgSenderId, '| myId:', userId)}

                      <MessageTick
                        status={item.MessageStatus}
                        isSender={String(item.latestMsgSenderId) === String(userId)}
                      />
                      <TruncateText
                        text={item.latestMessage || ''}
                        clickable={false}
                        maxLength={30}
                        fontSize={12}
                        style={[
                          styles.messageText,
                          item.receiverUnreadCount > 0 && styles.latestmessagebold,
                        ]}
                      />
                    </View>
                  )}
                </View>
              </View>

              {/* Right: time + unread badge */}
              <View>
                {item.latestMsgTime != null && (
                  <View style={styles.timeColumn}>
                    <Text style={styles.time}>{getChatTime(item.latestMsgTime)}</Text>
                    {item.receiverUnreadCount > 0 && (
                      <Text style={styles.unreadBadge}>{item.receiverUnreadCount}</Text>
                    )}
                  </View>
                )}
              </View>

            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  listContent: {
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
    borderWidth: 1,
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
    textAlign: 'center',
    width: 20,
    height: 20,
    borderRadius: 20,
    overflow: 'hidden',
  },
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingHorizontal: 12,
  },
  profileContainer: {
    width: 50,
    height: 50,
    borderRadius: 5,
    borderWidth: 1,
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
    paddingHorizontal: 7,
    paddingVertical: 2,
    position: 'absolute',
    top: 40,
    left: 3,
    zIndex: 1,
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
    position: 'relative',
  },
  textInput: {
    width: '100%',
    borderRadius: 8,
    paddingLeft: 40,
    fontSize: 18,
    borderWidth: 2,
    borderColor: '#757575',
  },
  searchIcon: {
    position: 'absolute',
    left: 10,
    top: 15,
  },
  clearButton: {
    position: 'absolute',
    right: 12,
    top: 14,
    zIndex: 10,
  },
  subprofile: {
    backgroundColor: '#ccc',
  },
  textcontainer: {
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
  historyBtn: {
    padding: 12,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  historyText: {
    fontSize: 16,
    color: '#00a2e8',
    fontWeight: '500',
  },
});
