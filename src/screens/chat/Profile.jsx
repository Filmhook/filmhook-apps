import { useFocusEffect, useNavigation } from '@react-navigation/native';
import moment from 'moment';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  StyleSheet
} from 'react-native';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import Ionicons from '@react-native-vector-icons/ionicons';
import privateAPI from '../../api/privateAPI';
import { SkeletonList } from '../../components/SkeletonLoader';
import TruncateText from '../../components/TruncateText';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { useOnlineStatus } from '../../context/OnlineStatusContext';
import { ChatServices, UserServices } from '../../hooks/services';
import eventEmitter from '../../legacy/Screens/EventEmitter';
import { ThemeContext } from '../../theme/ThemeProvider';
import ChatSocketService from '../../utils/ChatSocketService';
import { decryptMessage } from '../../utils/crypto'; // adjust path as needed
import { getUserId } from '../../utils/utils';

const getAvatarColor = (name = '') => {
  const colors = [
    '#eae4e4', '#e91e63', '#9c27b0', '#572f9c',
    '#6674c5', '#2196f3', '#03a9f4', '#00bcd4',
    '#009688', '#4caf50', '#8bc34a', '#cddc39',
    '#ffc107', '#ff9800', '#ff5722'
  ];

  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }

  return colors[sum % colors.length];
};

const getTextColor = (bgColor) => {
  const color = bgColor.replace('#', '');
  const r = parseInt(color.substring(0, 2), 16);
  const g = parseInt(color.substring(2, 4), 16);
  const b = parseInt(color.substring(4, 6), 16);

  return `rgb(${Math.max(0, r - 80)}, ${Math.max(0, g - 80)}, ${Math.max(0, b - 80)})`;
};


const safeDecrypt = (message, nonce, isEncrypted) => {
  // ✅ Treat as encrypted if nonce exists, even if isEncrypted flag is absent
  const shouldDecrypt = isEncrypted || !!nonce;
  if (!shouldDecrypt || !nonce || !message) return message;
  try {
    const result = decryptMessage(message, nonce);
    if (result?.startsWith('❌')) return message;
    return result;
  } catch {
    return message;
  }
};


const MessageTick = ({ status, isSender }) => {
  if (!isSender) return null;
  if (status === 'READ')
    return <Ionicons name="checkmark-done" size={18} color="#00a2e8" style={{ marginTop: 3 }} />;
  if (status === 'DELIVERED')
    return <Ionicons name="checkmark-done" size={18} color="#888" style={{ marginTop: 3 }} />;
  return <Ionicons name="checkmark" size={18} color="#888" style={{ marginTop: 3 }} />;
};

// ─── Chatprofiles ─────────────────────────────────────────────────────────────
export default function Chatprofiles() {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [search, setSearch] = useState('');
  const [showClearButton, setShowClearButton] = useState(false);
  const isSearchingRef = useRef(false);
  const navigation = useNavigation();
  const theme = useContext(ThemeContext);
  const [loading, setLoading] = useState(true);
  const [profilepic, setProfilepic] = useState(undefined);
  const [userId, setUserId] = useState(null);
  const [sessionToken, setSessionToken] = useState(null);
  const [review, setReview] = useState(0);
  const [userType, setUserType] = useState();
  const [refreshing, setRefreshing] = useState(false);
  const [userName, setUserName] = useState('');
  const typingTimeoutsRef = useRef({});
  const isReadyRef = useRef(false);
  const userIdRef = useRef(null);
  const hasMountedRef = useRef(false); // ✅ Prevents double fetch on first focus
  const { updateOnlineStatus } = useOnlineStatus();
  const isValidImage =
    profilepic &&
    profilepic.trim() !== '' &&
    profilepic !== 'null';

  const bgColor = getAvatarColor(userName);



  // ✅ Keep userIdRef in sync whenever userId changes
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

  // ✅ Set isReadyRef once userId + sessionToken are both available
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
        setUserName(response.data.name);
      } catch (error) {
        console.error('fetchUserDetails error:', error.message);
      }
    };

    fetchUserDetails();
  }, [userId]);

  // ─── applyAndSetChatList stored in ref so loadChatList stays stable ───────
  const applyAndSetChatListRef = useRef(null);
  applyAndSetChatListRef.current = (chatList) => {
    const normalized = chatList.map(item => ({
      ...item,
      // ✅ Decrypt latestMessage if encrypted
      nonce: item.nonce ?? item.messageNonce ?? null,          // ✅ adjust field name
      isEncrypted: item.isEncrypted ?? item.encrypted ?? false, // ✅
      latestMessage: item.chatType === 'LOCATION'
        ? (item.locationAddress || item.latestMessage)
        : item.chatType === 'VOICECHAT'
          ? '🎤 Voice message'
          : item.latestMessage === 'Photo'
            ? 'Photo'
            : item.latestMessage === 'This message was deleted'
              ? 'This message was deleted'
              : safeDecrypt(item.latestMessage, item.nonce, item.isEncrypted),
      MessageStatus: item.MessageStatus ?? item.messageStatus ?? null,
      latestMsgSenderId:
        item.latestMsgSenderId ??
        (item.receiverUnreadCount > 0 ? item.userId : userId),
    }));

    setItems(normalized);

    if (isSearchingRef.current && search.trim()) {
      const lower = search.toLowerCase();
      setFilteredItems(
        normalized.filter(
          item =>
            item.userName?.toLowerCase().includes(lower) ||
            item.userType?.toLowerCase().includes(lower),
        ),
      );
    } else {
      setFilteredItems(normalized);
    }
  };
  // ─── Load chat list from API — stable, no deps ───────────────────────────
  const loadChatList = useCallback(async () => {
    try {
      const response = await privateAPI.get('/chat/getAllUser');
      applyAndSetChatListRef.current?.(response.data || []);
    } catch (error) {
      console.log('Error fetching chat list', error);
    } finally {
      setLoading(false);
    }
  }, []); // ✅ Stable — never recreated

  // ─── Initial load on mount ────────────────────────────────────────────────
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

  const handleLocalSearch = useCallback(
    (text) => {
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
        items.filter(
          item =>
            item.userName?.toLowerCase().includes(lowerText) ||
            item.userType?.toLowerCase().includes(lowerText),
        ),
      );
    },
    [items],
  );

  // Keep filteredItems in sync when items or search changes
  useEffect(() => {
    if (isSearchingRef.current && search.trim()) {
      const lowerText = search.toLowerCase();
      setFilteredItems(
        items.filter(
          item =>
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
      applyAndSetChatListRef.current?.(response.data || []);
    } catch (error) {
      console.log('Error refreshing chat list', error);
    } finally {
      setRefreshing(false);
    }
  }, []);

  // ─── Socket + focus lifecycle ─────────────────────────────────────────────
  useFocusEffect(
    useCallback(() => {
      // ✅ Skip if userId/sessionToken not ready yet
      if (!isReadyRef.current) {
        console.log('⏳ [Chatprofiles] Focus fired but not ready — skipping');
        return;
      }

      // ✅ Skip reload on very first focus — useEffect already called loadChatList on mount
      if (!hasMountedRef.current) {
        hasMountedRef.current = true;
      } else {
        // Only reload when navigating BACK to the screen
        loadChatList();
      }

      console.log('👁️ [Chatprofiles] Screen FOCUSED — uid:', userId);
      ChatSocketService.cancelDisconnect();

      ChatSocketService.setChatCallback('chatProfiles', parsedData => {
        const { event, data } = parsedData;
        const currentUserId = userIdRef.current; // ✅ Always fresh

        // ── USER_ONLINE_STATUS ──────────────────────────────────────────────
        if (event === 'USER_ONLINE_STATUS') {
          const { userId: changedUserId, onlineStatus } = data;

          updateOnlineStatus(changedUserId, onlineStatus);

          setItems(prev =>
            prev.map(u =>
              String(u.userId) === String(changedUserId)
                ? { ...u, onlineStatus }
                : u,
            ),
          );
        }

        // ── TYPING ─────────────────────────────────────────────────────────
        if (event === 'TYPING') {
          const { fromUserId, toUserId, isTyping } = data;
          if (String(toUserId) === String(currentUserId)) {
            if (String(toUserId) === String(userIdRef.current)) {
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

        // ── CHAT_LIST_UPDATE ────────────────────────────────────────────────
        if (event === 'CHAT_LIST_UPDATE') {
          setItems(prev => {
            const exists = prev.find(u => u.userId === data.userId);

            if (
              exists?.latestMessage === 'This message was deleted' &&
              exists?.latestMsgTime === data.latestMsgTime
            ) {
              return prev;
            }

            // ✅ Decrypt incoming latestMessage from socket
            const decryptedLatestMessage =
              data.chatType === 'LOCATION'
                ? (data.locationAddress || data.latestMessage)
                : data.chatType === 'VOICECHAT'
                  ? '🎤 Voice message'
                  : data.latestMessage === 'Photo'
                    ? 'Photo'
                    : data.latestMessage === 'This message was deleted'
                      ? 'This message was deleted'
                      : safeDecrypt(
                        data.latestMessage,
                        data.nonce,
                        data.isEncrypted ?? !!data.nonce, // ✅ fallback to nonce presence
                      );

            const inferredSenderId =
              data.receiverUnreadCount > 0
                ? data.userId
                : userIdRef.current;

            const updated = exists
              ? prev.map(u =>
                u.userId === data.userId
                  ? {
                    ...u,
                    ...data,
                    latestMessage: decryptedLatestMessage, // ✅ use decrypted
                    MessageStatus: data.messageStatus,
                    latestMsgSenderId: inferredSenderId,
                  }
                  : u,
              )
              : [
                {
                  ...data,
                  latestMessage: decryptedLatestMessage, // ✅ use decrypted
                  MessageStatus: data.messageStatus,
                  latestMsgSenderId: inferredSenderId,
                },
                ...prev,
              ];

            return [...updated].sort(
              (a, b) => new Date(b.latestMsgTime) - new Date(a.latestMsgTime),
            );
          });
        }
        // ── CHAT_LIST_MSG_STATUS ────────────────────────────────────────────
        if (event === 'CHAT_LIST_MSG_STATUS') {
          console.log('📨 CHAT_LIST_MSG_STATUS full data:', JSON.stringify(data, null, 2));

          const { messageStatus, userId: targetUserId } = data;
          if (!targetUserId || !messageStatus) return;

          setItems(prev =>
            prev.map(u =>
              String(u.userId) === String(targetUserId)
                ? { ...u, MessageStatus: messageStatus.toUpperCase() }
                : u,
            ),
          );
        }

        // ── NEW_MESSAGE ─────────────────────────────────────────────────────
        if (event === 'NEW_MESSAGE') {
          const isIncoming = String(data.chatReceiverId) === String(currentUserId);
          const otherUserId = isIncoming
            ? String(data.chatSenderId)
            : String(data.chatReceiverId);

          setItems(prev => {
            const exists = prev.find(u => String(u.userId) === otherUserId);
            if (!exists) {
              loadChatList();
              return prev;
            }

            // ✅ Decrypt for preview
            const latestMessage =
              data.chatType === 'LOCATION'
                ? (data.locationAddress || data.message || 'Location')
                : data.chatType === 'VOICECHAT'
                  ? '🎤 Voice message'
                  : data.mediaUrl
                    ? 'Photo'
                    : safeDecrypt(data.message, data.nonce, data.isEncrypted);

            return prev
              .map(u =>
                String(u.userId) === otherUserId
                  ? {
                    ...u,
                    latestMessage,  // ✅ decrypted
                    latestMsgTime: data.chatCreatedOn || data.timeStamp,
                    latestMsgSenderId: data.chatSenderId,
                    MessageStatus: isIncoming ? 'DELIVERED' : 'SENT',
                  }
                  : u,
              )
              .sort((a, b) => new Date(b.latestMsgTime) - new Date(a.latestMsgTime));
          });
        }

        // ── MESSAGE_READ / MESSAGE_READ_BULK ────────────────────────────────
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

        // ── DELETE_MESSAGE ──────────────────────────────────────────────────
        if (event === 'DELETE_MESSAGE') {
          const { deletedForEveryone, chatSenderId, chatReceiverId } = data;
          const otherUserId =
            String(chatSenderId) === String(currentUserId)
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
          updatedItems.filter(
            item =>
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
          <MaterialIcons name="arrow-back" size={26} color={theme.color} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.color }]}>Converse</Text>
        <TouchableOpacity onPress={() => navigation.navigate('History')} style={styles.iconMoreContainer}>
          <FastImage source={Images.see_morelight} style={styles.iconImage} resizeMode="cover" />
        </TouchableOpacity>
      </View>


      {/* Profile + Search bar */}
      <View style={styles.container}>
        <TouchableOpacity
          activeOpacity={1}
          style={[styles.profileContainer, profilepic === undefined && styles.subprofile]}
          onPress={handleProfilePress}
        >
          {isValidImage ? (
            <Image
              source={{ uri: profilepic }}
              style={styles.profileImage}
            />
          ) : (
            <View style={[styles.initialAvatar, { backgroundColor: bgColor }]}>
              <Text
                style={[
                  styles.initialText,
                  { color: getTextColor(bgColor) }
                ]}
              >
                {userName?.charAt(0)?.toUpperCase() || '?'}
              </Text>
            </View>
          )}
          {/* {userType === 'Industry User' && (
            <View style={styles.reviewBox}>
              <Text style={styles.reviewText}>{review?.toFixed(1) || '0.0'}</Text>
              <FastImage source={Images.star} style={styles.starIcon} resizeMode="contain" />
            </View>
          )} */}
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
        renderItem={({ item }) => {
          const isItemImageValid =
            item?.profilePicUrl &&
            item.profilePicUrl.trim() !== '' &&
            item.profilePicUrl !== 'null';

          const itemBgColor = getAvatarColor(item.userName || 'User');
          return (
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
                    {isItemImageValid ? (
                      <FastImage
                        source={{ uri: item.profilePicUrl }}
                        style={styles.avatar}
                      />
                    ) : (
                      <View
                        style={[
                          styles.avatar,
                          {
                            backgroundColor: itemBgColor,
                            justifyContent: 'center',
                            alignItems: 'center',
                          },
                        ]}
                      >
                        <Text
                          style={{
                            color: getTextColor(itemBgColor),
                            fontWeight: 'bold',
                            fontSize: 18,
                          }}
                        >
                          {item.userName?.charAt(0)?.toUpperCase() || '?'}
                        </Text>
                      </View>
                    )}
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
                      <Text style={[styles.messageText, { color: '#888', fontStyle: 'italic' }]}>
                        🚫 This message was deleted
                      </Text>
                    ) : (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <MessageTick
                          status={item.MessageStatus}
                          isSender={String(item.senderId) === String(userId)}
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
          );
        }}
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
    backgroundColor: "#545454",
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
    marginLeft: 30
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
    backgroundColor: "#545454",
    borderRadius: 4,
    paddingHorizontal: 4,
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
paddingVertical: 10,
},
  backBtn: {
    padding: 6,
  },
  headerTitle: {
    fontSize: 22,
  fontWeight: '800',
  marginLeft: 10,   
  flex: 1,  
  },
  iconMoreContainer: {
    width: 18,
    height: 18,
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginRight: -5,
  },
  iconImage: {
    width: '100%',
    height: '100%',
  },
  initialAvatar: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
  },

  initialText: {
    fontSize: 22,
    fontWeight: 'bold',
  },
});