import AsyncStorage from '@react-native-async-storage/async-storage';
import Clipboard from '@react-native-clipboard/clipboard';
import Feather from '@react-native-vector-icons/feather';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import moment from 'moment';
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  ImageBackground,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  NativeModules,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  ToastAndroid, View
} from 'react-native';
import RNFS from 'react-native-fs';
import ImageCropPicker from 'react-native-image-crop-picker';
import Modal from 'react-native-modal';
import ParsedText from 'react-native-parsed-text';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Video from 'react-native-video';
import EmojiPicker from 'rn-emoji-keyboard';
import MediaViewer from '../../../src/legacy/Screens/MediaViewer';
import privateAPI from '../../api/privateAPI';
import { CALL_STATUS } from '../../call/CallState';
import LocationPreviewModal from '../../components/LocationPreviewModal';
import StoryUploadCamera from '../../components/StoryUploadCamera';
import { Pressable, Text, TextInput, TouchableOpacity, } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { useCall } from '../../context/CallContext';
import { ChatServices } from '../../hooks/services';
import RenderVideo from '../../legacy/Screens/RenderVideo';
import { ThemeContext } from '../../theme/ThemeProvider';
import ChatSocketService from '../../utils/ChatSocketService';
import { formatDate, getUserId } from '../../utils/utils';



const ChatScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [longPressOpen, setLongPressOpen] = useState(false);
  const [content, setContent] = useState('');
  const [chatMessageStatus, setChatMessageStatus] = useState([]);
  const [uid, setUid] = useState(null);
  const [openEmojiKeyboard, setOpenEmojiKeyboard] = useState(false);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize] = useState(20);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [isImageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImageUri, setSelectedImageUri] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [sendingType, setSendingType] = useState(null);
  const [confirmModal, setConfirmModal] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [showLocationPreview, setShowLocationPreview] = useState(false);
  const [locationPreviewData, setLocationPreviewData] = useState(null);
  const [sessionToken, setSessionToken] = useState(null);
  const messagesRef = useRef(chatMessageStatus);
  const locationSelectedRef = useRef(false);
  // Tracks MESSAGE_READ events that arrive before the temp bubble is patched with a real chatId
  const pendingReadReceipts = useRef(new Set());

  const { data } = route?.params || {};
  const username = data?.userId || '';
  const userType = data?.userType || '';
  const adminReview = data?.adminReview || '';

  useEffect(() => {
    messagesRef.current = chatMessageStatus;
  }, [chatMessageStatus]);

  const renderTicks = (item) => {
    if (String(item.chatSenderId) !== String(uid)) return null;

    if (item.receiverRead === true) {
      return <Text style={[styles.tick, styles.tickRead]}>✓✓</Text>;
    }

    return <Text style={[styles.tick, styles.tickSent]}>✓</Text>;
  };

  useEffect(() => {
    (async () => {
      try {
        const UID = await getUserId();
        const parsedUID = Number(UID);
        if (!parsedUID) return;

        setUid(parsedUID);

        const token = await AsyncStorage.getItem('token');
        setSessionToken(token);

      } catch (err) {
        console.error('❌ Failed to load UID', err);
      }
    })();
  }, []);


  useEffect(() => {
    if (!uid || !sessionToken) return;

    // Register callback BEFORE connecting so no frames are missed
    ChatSocketService.setChatCallback(async (parsedData) => {
      console.log('🔔 WS EVENT:', parsedData.event, JSON.stringify(parsedData.data));

      // 🔵 NEW MESSAGE — this is the ONLY place messages are added to state
      if (parsedData.event === 'NEW_MESSAGE') {
        const chat = parsedData.data;

        // ── DEBUG: log every field so we can see exactly what the server sends back ──
        console.log('📨 NEW_MESSAGE raw:', JSON.stringify(chat));
        console.log('📨 chatSenderId:', chat.chatSenderId, typeof chat.chatSenderId);
        console.log('📨 chatReceiverId:', chat.chatReceiverId, typeof chat.chatReceiverId);
        console.log('📨 local uid:', uid, typeof uid);
        console.log('📨 local username (other person):', username, typeof username);
        console.log('📨 isOwnMessage?', String(chat.chatSenderId) === String(uid));
        console.log('📨 isOtherMessage?', String(chat.chatSenderId) === String(username));

        // Show message if it belongs to this conversation (either direction)
        const isRelevant =
          (String(chat.chatSenderId) === String(uid) && String(chat.chatReceiverId) === String(username)) ||
          (String(chat.chatSenderId) === String(username) && String(chat.chatReceiverId) === String(uid));

        console.log('📨 isRelevant:', isRelevant);

        if (!isRelevant) return;

        // Build chatFiles from flat WS fields
        const chatFiles = chat.mediaUrl
          ? [{
            filePath: chat.mediaUrl,
            fileType: chat.mediaType || '.webp',
            fileName: chat.mediaUrl.split('/').pop(),
          }]
          : [];

        const normalized = {
          ...chat,
          chatFiles,
          chatCreatedOn: chat.chatCreatedOn || chat.timeStamp,
          messageType: chat.chatType === 'LOCATION'
            ? 'location'
            : (chatFiles.length > 0 ? 'media' : 'text'),
          isSending: false,
          senderRead: true,
          receiverRead: false,
        };

        setChatMessageStatus(prev => {
          // Deduplicate by chatId — never add the same message twice
          const exists = prev.some(m => String(m.chatId) === String(normalized.chatId));
          if (exists) return prev;
          return [normalized, ...prev];
        });

        // Auto read receipt if I am the receiver
        if (String(chat.chatReceiverId) === String(uid)) {
          try {
            await privateAPI.post('/chat/chat/markRead', { chatId: chat.chatId });
            console.log('📤 Read receipt sent for', chat.chatId);
          } catch (e) {
            console.log('❌ Read receipt error:', e);
          }
        }
      }

      // 🔵 MESSAGE_READ — single message read by receiver
      if (parsedData.event === 'MESSAGE_READ') {
        const chatId = parsedData?.data?.chatId;
        const receiverRead = parsedData?.data?.receiverRead;
        console.log('MESSAGE_READ chatId:', chatId, 'receiverRead:', receiverRead);

        if (!chatId || !receiverRead) return;

        setChatMessageStatus(prev =>
          prev.map(m => {
            // Match by real chatId — for messages loaded from REST API
            if (String(m.chatId) === String(chatId)) {
              return { ...m, receiverRead: true };
            }
            // Match temp bubble — API returns plain string so realChatId is always
            // undefined, meaning the optimistic bubble still has temp-xxx id when
            // MESSAGE_READ arrives. Safe since only 1 in-flight message at a time.
            if (String(m.chatId).startsWith('temp-')) {
              return { ...m, chatId: chatId, receiverRead: true, isSending: false };
            }
            return m;
          })
        );
      }

      // 🔥 BULK READ — receiver opened chat, mark all sender messages as read
      if (parsedData.event === 'MESSAGE_READ_BULK') {
        const { chatIds } = parsedData.data || {};
        console.log('🟢 MESSAGE_READ_BULK received:', JSON.stringify(parsedData.data));

        setChatMessageStatus(prev =>
          prev.map(m => {
            // Match by specific chatIds if server sent them
            if (chatIds?.length && chatIds.map(String).includes(String(m.chatId))) {
              return { ...m, receiverRead: true };
            }
            // Also match temp bubbles in case chatId not yet patched
            if (chatIds?.length && String(m.chatId).startsWith('temp-')) {
              return { ...m, receiverRead: true };
            }
            // Fallback: if no chatIds sent, mark ALL my sent messages as read
            if (!chatIds?.length && String(m.chatSenderId) === String(uid)) {
              return { ...m, receiverRead: true };
            }
            return m;
          })
        );
      }
    });

    // Connect AFTER callback is registered so no frames are missed
    ChatSocketService.connect(sessionToken, uid);

    // Mark all as read when opening this chat
    privateAPI.post('/chat/markAllRead', {
      senderId: Number(username),
      receiverId: uid,
    }).catch(e => console.log('❌ markAllAsRead error:', e));

    return () => {
      ChatSocketService.clearChatCallback();
    };
  }, [uid, sessionToken, username]);

  // Separate effect: sync receiverRead from REST periodically
  // Kept outside WS useEffect so it never causes the WS callback to cycle
  useEffect(() => {
    if (!uid || !username) return;

    const syncReadStatus = async () => {
      try {
        const msgs = await ChatServices.getMessagesByUserId({
          chatReceiverId: username,
          pageNo: 1,
          pageSize: 20,
        });
        if (!msgs || !msgs.length) return;

        const readMap = {};
        msgs.forEach(m => {
          readMap[String(m.chatId)] = m.receiverRead === true || m.receiverRead === 1;
        });

        setChatMessageStatus(prev => {
          const hasChanges = prev.some(
            m => !m.receiverRead && readMap[String(m.chatId)] === true
          );
          if (!hasChanges) return prev; // avoid unnecessary re-render
          return prev.map(m =>
            !m.receiverRead && readMap[String(m.chatId)] === true
              ? { ...m, receiverRead: true }
              : m
          );
        });
      } catch (e) {
        console.log('❌ syncReadStatus error:', e.message);
      }
    };

    const syncTimeout = setTimeout(syncReadStatus, 3000);
    const syncInterval = setInterval(syncReadStatus, 10000);

    return () => {
      clearTimeout(syncTimeout);
      clearInterval(syncInterval);
    };
  }, [uid, username]);


  const theme = useContext(ThemeContext);

  const { setCallState } = useCall();

  const startVoiceCall = async () => {
    const localName = await AsyncStorage.getItem('username');
    const localAvatar = await AsyncStorage.getItem('profilePic');
    if (!uid) {
      Alert.alert('Please wait');
      return;
    }

    try {
      const startRes = await privateAPI.post('/api/call/start', {
        callerId: uid,
        receiverId: Number(username),
        callType: 'voice',
      });

      console.log("🔥 FULL BACKEND RESPONSE:", JSON.stringify(startRes.data, null, 2));

      if (!startRes?.data) {
        Alert.alert("Server Error", "No response from server");
        return;
      }

      if (startRes.data.status !== 1) {
        Alert.alert("Call Failed", "Backend returned error");
        return;
      }

      if (!startRes.data.data) {
        Alert.alert("Call Failed", "Backend returned empty data");
        return;
      }

      const { channelName, receiverName, receiverPic, rtcToken } =
        startRes.data.data;

      setCallState({
        status: CALL_STATUS.OUTGOING,
        type: 'audio',
        channel: channelName,
        token: rtcToken,
        localUid: uid,
        remoteUid: Number(username),
        remoteName: receiverName,
        remoteAvatar: receiverPic,
        localName: localName,
        localAvatar: localAvatar,
        isCaller: true,
      });

    } catch (error) {
      console.log("❌ API ERROR:", error.response?.data || error.message);
      Alert.alert("API Error", JSON.stringify(error.response?.data || error.message));
    }
  };

  const startVideoCall = async () => {
    const localName = await AsyncStorage.getItem('username');
    const localAvatar = await AsyncStorage.getItem('profilePic');
    if (!uid) {
      Alert.alert('Please wait');
      return;
    }

    try {
      const startRes = await privateAPI.post('/api/call/start', {
        callerId: uid,
        receiverId: Number(username),
        callType: 'video',
      });

      if (!startRes?.data?.data) {
        Alert.alert('Call Failed', 'No response from server');
        return;
      }

      const { channelName, receiverName, receiverPic, rtcToken } = startRes.data.data;

      setCallState({
        status: CALL_STATUS.OUTGOING,
        type: 'video',
        channel: channelName,
        token: rtcToken,
        localUid: uid,
        remoteUid: Number(username),
        remoteName: receiverName,
        remoteAvatar: receiverPic,
        localName: localName,
        localAvatar: localAvatar,
        isCaller: true,
        autoStartVideo: true,
      });
    } catch (error) {
      console.log('❌ Video call error:', error.response?.data || error.message);
      Alert.alert('Call Failed', JSON.stringify(error.response?.data || error.message));
    }
  };

  const markAllAsRead = useCallback(async () => {
    try {
      console.log("📤 Marking ALL messages read");
      await privateAPI.post(
        "/chat/markAllRead",
        {
          senderId: Number(username),
          receiverId: uid,
        },
      );
      // Immediately mark all messages from the other person as read in local state
      // so the sender sees double ticks without waiting for WS bounce
      setChatMessageStatus(prev =>
        prev.map(m =>
          String(m.chatSenderId) === String(username)
            ? { ...m, receiverRead: true }
            : m
        )
      );
    } catch (e) {
      console.log("❌ MarkALL error:", e.response?.data || e);
    }
  }, [username, uid]);

  useEffect(() => {
    if (!uid) return;
    markAllAsRead();
  }, [uid, markAllAsRead]);


  const handleCameraMediaSelected = async (mediaArray) => {
    setShowCameraModal(false);

    const media = mediaArray[0];
    if (!media) return;

    const isVideo =
      media.type?.startsWith('video/') ||
      media.type?.includes('webm');

    if (isVideo) {
      const formattedMedia = {
        uri: media.uri,
        type: media.type,
        name: media.name || `chat_${Date.now()}.webm`,
      };
      setSelectedMedia(formattedMedia);
      setIsModalVisible(true);
      return;
    }

    try {
      const cropped = await ImageCropPicker.openCropper({
        path: media.uri,
        freeStyleCropEnabled: true,
        hideBottomControls: false,
        cropperStatusBarColor: '#25D366',
        cropperToolbarColor: '#25D366',
        cropperToolbarWidgetColor: '#ffffff',
        cropperActiveWidgetColor: '#25D366',
        cropperCircleOverlay: false,
        cropping: true,
        width: 1080,
        height: 1080,
        enableRotationGesture: true,
      });

      const formattedMedia = {
        uri: cropped.path,
        type: cropped.mime,
        name: cropped.path.split('/').pop(),
      };
      setSelectedMedia(formattedMedia);
      setIsModalVisible(true);
    } catch (error) {
      if (error.code === 'E_PICKER_CANCELLED') {
        console.log('User cancelled crop.');
      } else {
        console.log('Crop error:', error);
      }
    }
  };

  const handleUrlPress = (url) => {
    Linking.openURL(url).catch(err => console.error('Failed to open URL:', err));
  };

  useEffect(() => {
    setPageNo(1);
  }, [username]);

  const handleLoadMore = useCallback(() => {
    if (loadingMore || refreshing) return;
    setPageNo(prev => prev + 1);
  }, [loadingMore, refreshing]);

  const getAllMessages = useCallback(async (isLoadMore = false) => {
    try {
      if (isLoadMore) setLoadingMore(true);
      const newMessages = await ChatServices.getMessagesByUserId({
        chatReceiverId: username,
        pageNo,
        pageSize,
      });

      const mappedMessages = newMessages.map(msg => ({
        ...msg,
        messageType: msg.chatType === 'LOCATION' ? 'location' : msg.messageType,
        latitude: msg.latitude || null,
        longitude: msg.longitude || null,
        message: msg.chatType === 'LOCATION' ? (msg.locationAddress || msg.message) : msg.message,
        receiverRead: msg.receiverRead === true || msg.receiverRead === 1,
        senderRead: msg.senderRead === true || msg.senderRead === 1,
      }));

      setChatMessageStatus(prev => {
        if (isLoadMore) {
          // Merge: server version wins for existing chatIds, append new ones
          const prevMap = new Map(prev.map(m => [String(m.chatId), m]));
          mappedMessages.forEach(m => {
            const key = String(m.chatId);
            if (!prevMap.has(key)) {
              prevMap.set(key, m);
            } else {
              // Keep local receiverRead=true if already marked, else use server value
              const existing = prevMap.get(key);
              prevMap.set(key, {
                ...m,
                receiverRead: existing.receiverRead || m.receiverRead,
              });
            }
          });
          return Array.from(prevMap.values());
        } else {
          // Fresh load — but preserve receiverRead=true from any existing WS updates
          const prevMap = new Map(prev.map(m => [String(m.chatId), m]));
          return mappedMessages.map(m => {
            const existing = prevMap.get(String(m.chatId));
            return {
              ...m,
              receiverRead: (existing?.receiverRead || m.receiverRead),
            };
          });
        }
      });

    } catch (error) {
      console.log("getAllMessages error:", error);
    } finally {
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, [username, pageNo, pageSize]);

  const [editingMessageId, setEditingMessageId] = useState(null);

  // ── SEND / EDIT ────────────────────────────────────────────────────────────
  // No optimistic update: we fire the API and let the WS echo add the message.
  const saveMessages = async (type = 'text') => {
    if (sendingType) return;
    setSendingType(type);

    try {
      // ── EDIT MODE ──────────────────────────────────────────
      if (editingMessageId) {
        if (!editContent.trim()) return;

        await ChatServices.updateMessage(editingMessageId, {
          message: editContent.trim(),
        });

        // Update the message text locally (edit is not echoed via WS in most setups)
        setChatMessageStatus(prev =>
          prev.map(msg =>
            msg.chatId === editingMessageId
              ? { ...msg, message: editContent.trim(), isEdited: true }
              : msg
          )
        );

        setEditingMessageId(null);
        setEditingMessage(null);
        setEditContent('');
        setContent('');
        return;
      }

      // ── SEND MODE ──────────────────────────────────────────
      if (!selectedMedia && !content.trim()) return;

      // Snapshot inputs before resetting
      const messageToSend = content;
      const mediaToSend = selectedMedia;
      const replyToSend = replyingTo;

      // ── OPTIMISTIC UPDATE (sender only) ──────────────────────
      // Server never echoes NEW_MESSAGE back to the sender,
      // so we add a temp bubble immediately for instant feedback.
      const tempId = `temp-${Date.now()}`;
      const optimisticMessage = {
        chatId: tempId,
        chatSenderId: uid,
        chatReceiverId: Number(username),
        message: messageToSend,
        chatCreatedOn: new Date().toISOString(),
        chatFiles: mediaToSend
          ? [{
              filePath: mediaToSend.uri,
              fileType: mediaToSend.type?.includes('video') ? '.webm' : '.webp',
              fileName: mediaToSend.name,
            }]
          : [],
        replyToMessage: replyToSend || null,
        messageType: mediaToSend ? 'media' : 'text',
        senderRead: true,
        receiverRead: false,
        isSending: true,   // shows clock tick while in-flight
      };

      setChatMessageStatus(prev => [optimisticMessage, ...prev]);

      // Reset inputs immediately so the user can type again
      setContent('');
      setSelectedMedia(null);
      setIsModalVisible(false);
      setReplyingTo(null);

      // Fire API
      const response = await ChatServices.saveMessage({
        chatReceiverId: username,
        message: messageToSend,
        media: mediaToSend,
        replyToMessageId: replyToSend?.chatId || null,
      });
      console.log('📦 saveMessage response:', JSON.stringify(response?.data));

      // API returns plain string — fetch the latest message to get real chatId
      // Use a ref to capture tempId so the async fetch closure always has the right value
      const capturedTempId = tempId;
      const fetchRealChatId = async () => {
        try {
          const latest = await ChatServices.getMessagesByUserId({
            chatReceiverId: username,
            pageNo: 1,
            pageSize: 5, // fetch 5 to handle rapid sends
          });

          // Find the message that matches our optimistic content
          const saved = latest?.find(m =>
            String(m.chatSenderId) === String(uid) &&
            String(m.chatReceiverId) === String(username)
          ) || latest?.[0];

          const realChatId = saved?.chatId;
          console.log('📦 realChatId from fetch:', realChatId, 'receiverRead:', saved?.receiverRead);

          if (realChatId) {
            setChatMessageStatus(prev => {
              // Check if MESSAGE_READ already replaced this temp bubble
              const tempStillExists = prev.some(m => m.chatId === capturedTempId);
              if (!tempStillExists) return prev; // already handled by MESSAGE_READ
              return prev.map(m =>
                m.chatId === capturedTempId
                  ? {
                      ...m,
                      chatId: realChatId,
                      isSending: false,
                      receiverRead: saved.receiverRead === true || saved.receiverRead === 1,
                    }
                  : m
              );
            });
          } else {
            setChatMessageStatus(prev =>
              prev.map(m => m.chatId === capturedTempId ? { ...m, isSending: false } : m)
            );
          }
        } catch (e) {
          console.log('❌ fetchRealChatId error:', e.message);
          setChatMessageStatus(prev =>
            prev.map(m => m.chatId === capturedTempId ? { ...m, isSending: false } : m)
          );
        }
      };

      fetchRealChatId();

    } catch (err) {
      console.log('SaveMessages Error:', err.message);
      // Remove the failed optimistic bubble
      setChatMessageStatus(prev =>
        prev.filter(m => !String(m.chatId).startsWith('temp-'))
      );
    } finally {
      setSendingType(null);
    }
  };


  const handleDeleteMessage = async (deleteType, closeModalFn) => {
    try {
      const idsToDelete = selectedMessages.map(m => m.chatId);

      for (const id of idsToDelete) {
        await ChatServices.deleteMessageById(id, uid, deleteType);
      }

      // Remove deleted messages from state
      const idSet = new Set(idsToDelete.map(String));
      setChatMessageStatus(prev =>
        prev.filter(msg => !idSet.has(String(msg.chatId)))
      );

      setSelectedMessages([]);
    } catch (e) {
      console.error("Delete Error:", e);
      Alert.alert('Error', 'Delete failed');
    } finally {
      closeModalFn();
      setConfirmModal(false);
    }
  };


  const isMessageSelected = (item) => {
    return selectedMessages.some(msg => msg.chatId === item.chatId);
  };

  const [replyingTo, setReplyingTo] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [selectedMessages, setSelectedMessages] = useState([]);
  const [actionModalVisible, setActionModalVisible] = useState(false);
  const [longPressedMessage, setLongPressedMessage] = useState(null);
  const [modalType, setModalType] = useState(null);

  const toggleMessageSelection = (item) => {
    setSelectedMessages((prev) => {
      const isSelected = prev.some((msg) => msg.chatId === item.chatId);
      if (isSelected) {
        return prev.filter((msg) => msg.chatId !== item.chatId);
      } else {
        return [...prev, item];
      }
    });
  };

  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const showSub = Keyboard.addListener('keyboardDidShow', () =>
      setIsKeyboardOpen(true)
    );
    const hideSub = Keyboard.addListener('keyboardDidHide', () =>
      setIsKeyboardOpen(false)
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const handleMessageLongPress = (item) => {
    setLongPressedMessage(item);
    setModalType("message");
    setActionModalVisible(true);
  };

  const handleMediaLongPress = (item) => {
    setLongPressedMessage(item);
    setModalType("media");
    setActionModalVisible(true);
  };

  const handleRepliedMediaLongPress = (message) => {
    console.log('Replied Media Long Pressed:', message);
    setLongPressedMessage(message);
    setModalType('media');
    setActionModalVisible(true);
  };

  const handleAction = (action) => {
    if (action === "Forward") {
      handleSharePress();
      setActionModalVisible(false);
      return;
    }
    if (action === "Delete") {
      handleDeletePress();
      setActionModalVisible(false);
      return;
    }
    if (action === "Copy") {
      handleCopyMessage();
      return;
    }
    if (action === "Edit") {
      setEditContent(longPressedMessage.message);
      setEditingMessage(longPressedMessage);
      setEditingMessageId(longPressedMessage.chatId);
      setActionModalVisible(false);
      return;
    }
    if (action === "Reply") {
      setReplyingTo(longPressedMessage);
      setActionModalVisible(false);
      return;
    }
    if (action === "Save") {
      handleDownloadMedia();
      setActionModalVisible(false);
      return;
    }
    setActionModalVisible(false);
  };

  const scanFile = (filePath) => {
    if (Platform.OS === 'android') {
      try {
        const { MediaScannerModule } = NativeModules;
        if (MediaScannerModule && MediaScannerModule.scanFile) {
          MediaScannerModule.scanFile(filePath);
        } else {
          console.log("MediaScannerModule not linked, file will still be available in Downloads.");
        }
      } catch (e) {
        console.log("Media scanner error:", e);
      }
    }
  };

  const downloadToPublicDirectory = async (mediaUrl, fileName, fileType) => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission Required',
            message: 'App needs access to your storage to download files',
            buttonPositive: 'OK',
          }
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert('Permission Denied', 'Cannot save file without storage permission.');
          return false;
        }
      }

      const filmhooksDir = `${RNFS.DownloadDirectoryPath}/Filmhooks`;
      const dirExists = await RNFS.exists(filmhooksDir);
      if (!dirExists) {
        await RNFS.mkdir(filmhooksDir);
      }

      const downloadPath = `${filmhooksDir}/${fileName}`;
      const downloadOptions = {
        fromUrl: mediaUrl,
        toFile: downloadPath,
        background: true,
        discretionary: true,
        progress: (res) => {
          const progress = (res.bytesWritten / res.contentLength) * 100;
          console.log(`Download Progress: ${progress.toFixed(2)}%`);
        },
      };

      const response = await RNFS.downloadFile(downloadOptions).promise;

      if (response.statusCode === 200) {
        scanFile(downloadPath);
        Alert.alert(
          'Success',
          `${fileType.charAt(0).toUpperCase() + fileType.slice(1)} saved to Downloads/Filmhooks`,
          [{ text: 'OK' }]
        );
        return true;
      } else {
        throw new Error(`Download failed with status: ${response.statusCode}`);
      }
    } catch (error) {
      console.error('Public directory download error:', error);
      throw error;
    }
  };

  const requestMediaDownloadPermission = async (fileType) => {
    if (Platform.OS === 'ios') return true;

    try {
      const androidVersion = Platform.Version;
      console.log('Android Version:', androidVersion);

      if (androidVersion >= 33) {
        const permissions = [];

        if (fileType === 'video' || fileType.includes('video')) {
          permissions.push(PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO);
        } else {
          permissions.push(PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES);
        }

        const results = {};
        for (const permission of permissions) {
          const result = await PermissionsAndroid.request(permission, {
            title: `${fileType.charAt(0).toUpperCase() + fileType.slice(1)} Access Required`,
            message: `This app needs access to your ${fileType}s to download them.`,
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Deny',
            buttonPositive: 'Allow',
          });
          results[permission] = result;
        }

        const allGranted = Object.values(results).every(
          result => result === PermissionsAndroid.RESULTS.GRANTED
        );

        if (!allGranted) {
          Alert.alert(
            'Permission Required',
            `To download ${fileType}s, please manually enable ${fileType} permissions in app settings.`,
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Linking.openSettings() }
            ]
          );
          return false;
        }
        return true;

      } else if (androidVersion >= 30) {
        let granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
          {
            title: 'Storage Access Required',
            message: 'This app needs access to your storage to download files.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Deny',
            buttonPositive: 'Allow',
          }
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert(
            'Permission Required',
            'Please enable storage permissions in app settings to download files.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Linking.openSettings() }
            ]
          );
          return false;
        }
        return true;

      } else {
        const permissions = [
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        ];

        const granted = await PermissionsAndroid.requestMultiple(permissions);
        const allGranted = permissions.every(
          permission => granted[permission] === PermissionsAndroid.RESULTS.GRANTED
        );

        if (!allGranted) {
          Alert.alert(
            'Permission Required',
            'Please enable storage permissions in app settings to download files.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Linking.openSettings() }
            ]
          );
          return false;
        }
        return true;
      }
    } catch (err) {
      console.error('Permission request error:', err);
      return false;
    }
  };

  const downloadToAppDirectory = async (mediaUrl, fileName, fileType) => {
    try {
      const appDownloadsDir = `${RNFS.ExternalDirectoryPath}/Downloads`;
      const dirExists = await RNFS.exists(appDownloadsDir);
      if (!dirExists) {
        await RNFS.mkdir(appDownloadsDir);
      }

      const downloadPath = `${appDownloadsDir}/${fileName}`;
      const downloadOptions = {
        fromUrl: mediaUrl,
        toFile: downloadPath,
        background: true,
        discretionary: true,
        progress: (res) => {
          const progress = (res.bytesWritten / res.contentLength) * 100;
          console.log(`Download Progress: ${progress.toFixed(2)}%`);
        },
      };

      const response = await RNFS.downloadFile(downloadOptions).promise;

      if (response.statusCode === 200) {
        Alert.alert(
          'Download Complete',
          `${fileType.charAt(0).toUpperCase() + fileType.slice(1)} saved to app downloads folder.`,
          [{ text: 'OK', onPress: () => console.log('Download completed to app directory') }]
        );
        return true;
      } else {
        throw new Error(`Download failed with status: ${response.statusCode}`);
      }
    } catch (error) {
      console.error('App directory download error:', error);
      throw error;
    }
  };

  const handleDownloadMedia = async () => {
    console.log('longPressedMessage:', longPressedMessage);

    if (!longPressedMessage) {
      Alert.alert('Error', 'No message selected');
      return;
    }

    let mediaUrl = null;
    let fileType = 'image';
    let fileName = null;

    if (longPressedMessage.chatFiles && longPressedMessage.chatFiles.length > 0) {
      const chatFile = longPressedMessage.chatFiles[0];
      mediaUrl = chatFile.filePath;
      fileName = chatFile.fileName;

      const fileExtension = chatFile.fileType?.toLowerCase() || '';
      const urlLower = chatFile.filePath?.toLowerCase() || '';
      const isVideo = fileExtension.includes('webm') || urlLower.includes('.webm');
      fileType = isVideo ? 'video' : 'image';
    }

    if (!mediaUrl) {
      Alert.alert('Error', 'No media to download');
      return;
    }

    const timestamp = new Date().getTime();
    const chatFile = longPressedMessage.chatFiles[0];
    const extension = chatFile.fileType || (fileType === 'video' ? '.webm' : '.webp');
    const finalFileName = fileName || `downloaded_${fileType}_${timestamp}${extension}`;

    Alert.alert('Download Started', `Downloading ${fileType}...`);

    try {
      if (Platform.OS === 'android' && Platform.Version >= 30) {
        try {
          await downloadToAppDirectory(mediaUrl, finalFileName, fileType);
          return;
        } catch (error) {
          console.log('App directory download failed, trying with permissions:', error);
        }
      }

      const hasPermission = await requestMediaDownloadPermission(fileType);
      if (!hasPermission) {
        console.log('Permission not granted');
        return;
      }

      if (Platform.OS === 'android') {
        try {
          await downloadToPublicDirectory(mediaUrl, finalFileName, fileType);
          return;
        } catch (error) {
          console.log('Public dir download failed, fallback to app dir:', error);
        }
      }

      const downloadOptions = {
        fromUrl: mediaUrl,
        toFile: finalFileName,
        background: true,
        discretionary: true,
        progress: (res) => {
          const progress = (res.bytesWritten / res.contentLength) * 100;
          console.log(`Download Progress: ${progress.toFixed(2)}%`);
        },
      };

      const response = await RNFS.downloadFile(downloadOptions).promise;

      if (response.statusCode === 200) {
        Alert.alert(
          'Success',
          `${fileType.charAt(0).toUpperCase() + fileType.slice(1)} saved successfully!`,
          [{ text: 'OK' }]
        );
      } else {
        throw new Error(`Download failed with status: ${response.statusCode}`);
      }

    } catch (error) {
      console.error('Download error:', error);
      Alert.alert(
        'Download Error',
        'Failed to download the file. Please try again.',
        [
          { text: 'Retry', onPress: () => handleDownloadMedia() },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
    }
  };

  const getActions = () => {
    if (modalType === "message") {
      const isSender = longPressedMessage?.chatSenderId === uid;

      if (isSender) {
        const messageTime = new Date(longPressedMessage?.chatCreatedOn);
        const now = new Date();
        const diffInMs = now - messageTime;
        const diffInHours = diffInMs / (1000 * 60 * 60);

        if (diffInHours > 1) {
          return messageActions.filter((a) => a.label !== "Edit");
        }
        return messageActions;
      } else {
        return messageActions.filter((a) => a.label !== "Edit");
      }
    }

    if (modalType === "media") {
      const hasMediaFiles = longPressedMessage?.chatFiles &&
        longPressedMessage.chatFiles.length > 0 &&
        longPressedMessage.chatFiles[0].filePath;

      if (hasMediaFiles) {
        return mediaActions;
      } else {
        return mediaActions.filter(action => action.label !== "Save");
      }
    }
    return [];
  };

  const messageActions = [
    { label: "Reply", icon: <Ionicons name="return-up-back" size={20} color="#333" /> },
    { label: "Edit", icon: <Ionicons name="create-outline" size={20} color="#333" /> },
    { label: "Forward", icon: <Ionicons name="arrow-redo" size={20} color="#333" /> },
    { label: "Copy", icon: <Ionicons name="copy-outline" size={20} color="#333" /> },
    { label: "Delete", icon: <Ionicons name="trash" size={20} color="red" /> },
  ];

  const mediaActions = [
    { label: "Reply", icon: <Ionicons name="return-up-back" size={20} color="#333" /> },
    { label: "Forward", icon: <Ionicons name="arrow-redo" size={20} color="#333" /> },
    { label: "Delete", icon: <Ionicons name="trash" size={20} color="red" /> },
  ];

  const handleCopyMessage = () => {
    if (!longPressedMessage) return;

    if (longPressedMessage.message) {
      Clipboard.setString(longPressedMessage.message);
      ToastAndroid.show("Message copied to clipboard", ToastAndroid.SHORT);
      setActionModalVisible(false);
    }
  };

  const handleMessagePress = (item) => {
    if (selectedMessages.length > 0) {
      toggleMessageSelection(item);
    }
  };

  const handleEmojiSelect = (emoji) => {
    setContent(content + emoji.emoji);
  };

  const handleCloseEmojiPicker = () => {
    setOpenEmojiKeyboard(false);
  };

  const handleImagePress = (uri) => {
    if (selectedMessages.length > 0) return;
    Keyboard.dismiss();
    setSelectedImageUri(uri);
    setImageModalVisible(true);
  };

  const handleDeletePress = () => {
    if (selectedMessages.length === 0 && longPressedMessage) {
      setSelectedMessages([longPressedMessage]);
    }
    setLongPressOpen(true);
  };

  const handleSharePress = () => {
    if (selectedMessages.length > 0) {
      navigation.navigate("AllUserList", {
        forwardMessages: selectedMessages,
        sourceScreen: "ChatScreen",
      });
    } else if (longPressedMessage) {
      navigation.navigate("AllUserList", {
        forwardMessages: [longPressedMessage],
        sourceScreen: "ChatScreen",
      });
    }
  };

  const navigateToUserProfile = () => {
    navigation.navigate('ProfileRoot', {
      userId: data?.userId,
      userName: data?.userName,
      currentReview: data?.adminReview,
      CurrentUserType: data?.userType,
      currentProfile: data?.profilePicUrl,
    });
  };

  const closeImageModal = () => {
    setImageModalVisible(false);
    setSelectedImageUri(null);
  };

  const closeLongPressModal = () => {
    setLongPressOpen(false);
  };

  const closeMediaModal = () => {
    setIsModalVisible(false);
    setSelectedMedia(null);
  };

  const handleConfirmModal = () => {
    setLongPressOpen(false);
    setConfirmModal(true);
  };

  const handleCancel = () => {
    setLongPressOpen(false);
    setSelectedMessages([]);
  };

  const groupedMessages = chatMessageStatus.reduce((acc, item) => {
    const date = formatDate(item.chatCreatedOn);
    if (!acc[date]) acc[date] = [];
    acc[date].push(item);
    return acc;
  }, {});

  const onRefresh = () => {
    setRefreshing(true);
    setPageNo(1);
  };

  useEffect(() => {
    getAllMessages(pageNo > 1);
  }, [pageNo, getAllMessages]);

  const flatListData = useMemo(() => {
    const items = [];
    const seenChatIds = new Set();

    const sortedDates = Object.keys(groupedMessages)
      .sort((a, b) => new Date(b) - new Date(a));

    sortedDates.forEach(date => {
      const msgs = [...groupedMessages[date]].sort(
        (a, b) => new Date(b.chatCreatedOn) - new Date(a.chatCreatedOn)
      );

      msgs.forEach(msg => {
        const key = String(msg.chatId);
        if (seenChatIds.has(key)) return; // skip duplicates
        seenChatIds.add(key);
        items.push({ type: 'message', ...msg });
      });
      items.push({ type: 'date', id: `date-${date}`, date });
    });

    return items;
  }, [groupedMessages]);

  const renderStoryReply = (item) => {
    if (item.replyType !== "story") return null;

    return (
      <View style={styles.storyReplyOuter}>
        <Text style={styles.storyReplyTitle}>Replied to your story</Text>
        <View style={styles.storyReplyContainer}>
          <View style={styles.storyReplyRow}>
            <Image source={{ uri: item.storyMediaUrl }} style={styles.storyReplyThumb} />
            <View style={styles.storyReplyMeta}>
              <Text style={styles.storyReplyIcon}>📷</Text>
              <Text style={styles.storyReplyType}>Photo</Text>
            </View>
            <View style={styles.messageFooter}>
              <Text style={styles.timestamp}>
                {moment(item.chatCreatedOn || item.timeStamp).format('h:mm A')}
              </Text>
              {renderTicks(item)}
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderMediaMessage = (item) => {
    if (
      (!item?.chatFiles?.length || !item?.chatFiles[0]?.filePath) &&
      !item?.replyToMessage?.mediaUrl
    ) return null;

    const isSelected = isMessageSelected(item);
    const isSender = item.chatSenderId?.toString() === uid?.toString();

    const isVideo = (fileType) => {
      const t = fileType?.toLowerCase() || '';
      return t.includes('webm');
    };

    return (
      <View
        style={[
          styles.mediaMessageContainer,
          isSender ? styles.senderContainer : styles.receiverContainer,
          isSelected && styles.selectedMessage
        ]}
      >
        <TouchableOpacity
          activeOpacity={1}
          onLongPress={() => handleMediaLongPress(item)}
          delayLongPress={300}
          onPress={() => {
            if (selectedMessages.length > 0) {
              handleMessagePress(item);
            }
          }}
        >
          <View
            style={[
              styles.messageBubblevideo,
              isSender ? styles.senderBubble : styles.receiverBubble
            ]}
          >
            {item.replyToMessage && (
              <View style={styles.replyBlock}>
                <Text style={styles.replySender}>
                  {item.replyToMessage.chatSenderId === uid ? "You" : item.replyToMessage.userAccountName}
                </Text>

                {item.replyToMessage.mediaUrl ? (
                  <View style={styles.mediaReplyContainer}>
                    <Image
                      source={{ uri: item.replyToMessage.mediaUrl }}
                      style={styles.replyThumbnail}
                      resizeMode="cover"
                    />
                    <View style={styles.mediaTypeBadge}>
                      {isVideo(item.replyToMessage.mediaType) ? (
                        <>
                          <Text style={styles.videoIcon}>▶</Text>
                          <Text style={styles.mediaTypeLabel}>Video</Text>
                        </>
                      ) : (
                        <>
                          <Text style={styles.photoIcon}>📷</Text>
                          <Text style={styles.mediaTypeLabel}>Photo</Text>
                        </>
                      )}
                    </View>
                  </View>
                ) : item.replyToMessage.message ? (
                  <Text style={styles.replyText} numberOfLines={1}>
                    {item.replyToMessage.message}
                  </Text>
                ) : null}
              </View>
            )}

            {item?.chatFiles?.length > 0 ? (
              isVideo(item.chatFiles[0].fileType) ? (
                <TouchableOpacity
                  onPress={() => {
                    if (selectedMessages.length > 0) {
                      handleMessagePress(item);
                    } else {
                      handleImagePress(item.chatFiles[0].filePath);
                    }
                  }}
                  onLongPress={() => handleMediaLongPress(item)}
                  delayLongPress={300}
                >
                  <View style={styles.videoContainer}>
                    <RenderVideo
                      style={styles.media}
                      resizeMode="cover"
                      itemFile={item.chatFiles[0]}
                      showMuteIcon={false}
                    />
                  </View>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={() => {
                    if (selectedMessages.length > 0) {
                      handleMessagePress(item);
                    } else {
                      handleImagePress(item.chatFiles[0].filePath);
                    }
                  }}
                  onLongPress={() => handleMediaLongPress(item)}
                  activeOpacity={1}
                >
                  <Image
                    source={{ uri: item.chatFiles[0].filePath }}
                    style={styles.media}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              )
            ) : null}

            {!!item.message && (
              <Text style={styles.captionText}>{item.message}</Text>
            )}

            <View style={styles.messageFooter}>
              <Text style={styles.timestamp}>
                {moment(item.chatCreatedOn || item.timeStamp).format('h:mm A')}
              </Text>
              {renderTicks(item)}
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const renderTextMessage = (item) => {
    const isSelected = isMessageSelected(item);
    const isSender = item.chatSenderId?.toString() === uid?.toString();

    if (item.messageType === 'location') {
      const openInMaps = () => {
        const query = (item.latitude && item.longitude)
          ? `${item.latitude},${item.longitude}`
          : encodeURIComponent(item.message);

        const url = Platform.select({
          ios: `maps:?q=${query}`,
          android: `geo:${query}?q=${query}`,
        });

        Linking.canOpenURL(url)
          .then((supported) => {
            if (supported) {
              Linking.openURL(url);
            } else {
              Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
            }
          })
          .catch(() => {
            Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
          });
      };

      return (
        <View
          style={[
            styles.textMessageContainer,
            isSelected && styles.selectedMessage,
            isSender ? styles.senderContainer : styles.receiverContainer,
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={openInMaps}
            onLongPress={() => handleMessageLongPress(item)}
            delayLongPress={300}
            style={[
              styles.locationBubble,
              isSender ? styles.outgoingMessage : styles.incomingMessage,
            ]}
          >
            <View style={styles.locationMapPreview}>
              <Image
                source={{
                  uri: `https://maps.googleapis.com/maps/api/staticmap?center=${item.latitude},${item.longitude}&zoom=15&size=300x150&maptype=roadmap&markers=color:red%7C${item.latitude},${item.longitude}&key=AIzaSyBgODGGAZDPgnGCEG31x3kOEtYaTTMz9rE`,
                }}
                style={styles.locationMapImage}
                resizeMode="cover"
              />
            </View>

            <View style={styles.locationInfo}>
              <Ionicons name="location-outline" size={16} color="#00a2e8" />
              <Text style={styles.locationAddress} numberOfLines={2}>
                {item.message}
              </Text>
            </View>

            <View style={styles.locationFooter}>
              <Text style={styles.locationTapHint}>Tap to open in Maps</Text>
              <Text style={styles.Timestamp}>
                {moment(item.chatCreatedOn).format('h:mm A')}
              </Text>
            </View>

            <View style={styles.messageFooter}>
              <Text style={styles.timestamp}>
                {moment(item.chatCreatedOn || item.timeStamp).format('h:mm A')}
              </Text>
              {renderTicks(item)}
            </View>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View
        style={[
          styles.textMessageContainer,
          isSelected && styles.selectedMessage,
          isSender ? styles.senderContainer : styles.receiverContainer
        ]}
      >
        <TouchableOpacity
          disabled={item.isDeletedForEveryone}
          onPress={() => {
            if (selectedMessages.length > 0) {
              handleMessagePress(item);
            } else if (item.chatFiles?.length > 0 && item.chatFiles[0]?.filePath) {
              handleImagePress(item.chatFiles[0].filePath);
            }
          }}
          onLongPress={() => {
            if (item.replyToMessage?.mediaUrl) {
              handleRepliedMediaLongPress(item);
            } else {
              handleMessageLongPress(item);
            }
          }}
          style={[
            styles.messageBubble,
            item.chatSenderId === uid
              ? styles.outgoingMessage
              : styles.incomingMessage,
            item.isDeletedForEveryone && styles.deletedMessageBubble,
          ]}
        >
          {item.replyToMessage && (
            <View style={styles.replyBlock}>
              <Text style={styles.replySender}>
                {item.replyToMessage.chatSenderId === uid ? "You" : item.replyToMessage.userAccountName}
              </Text>
              <Text style={styles.replyText} numberOfLines={1}>
                {item.replyToMessage.message}
              </Text>
            </View>
          )}
          <View>{renderStoryReply(item)}</View>
          <View style={styles.textContent}>
            <ParsedText
              style={styles.MessageText}
              parse={[
                {
                  type: 'url',
                  style: styles.urlText,
                  onPress: item.isDeletedForEveryone ? undefined : handleUrlPress,
                },
              ]}
            >
              {item.isDeletedForEveryone ? (
                <Text style={styles.deletedMessageText}>
                  This message was deleted
                </Text>
              ) : (
                item.message
              )}
            </ParsedText>
            {item.isEdited && (
              <Text style={styles.editedLabel}>edited</Text>
            )}
          </View>
          <View style={styles.messageFooter}>
            <Text style={styles.timestamp}>
              {moment(item.chatCreatedOn || item.timeStamp).format('h:mm A')}
            </Text>
            {renderTicks(item)}
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const renderItem = useCallback(({ item }) => {
    if (item.type === 'date') {
      return (
        <Text style={[styles.DateHeader, { color: theme.color }]}>
          {item.date}
        </Text>
      );
    }

    const isSender = item.chatSenderId === uid;

    return (
      <View style={[
        styles.MessageTextView,
        isSender ? styles.alignEnd : styles.alignStart,
      ]}>
        {(item?.chatFiles?.length > 0 && item?.chatFiles[0]?.filePath) ||
          item?.replyToMessage?.mediaUrl
          ? renderMediaMessage(item)
          : renderTextMessage(item)
        }
      </View>
    );
  }, [theme.color, uid, chatMessageStatus]);

  const renderRatingBadge = () => {
    if (userType.toLowerCase() !== 'industry user') return null;

    return (
      <View style={styles.ratingBadge}>
        <Text style={styles.ratingText}>
          {Number(adminReview ?? 0).toFixed(1)}
        </Text>
        <Image
          source={Images.star}
          style={styles.starIcon}
          resizeMode="contain"
        />
      </View>
    );
  };

  const renderNormalTopBar = () => (
    <View style={[styles.TopBar, { backgroundColor: theme.backgroundColor }]}>
      <View style={styles.topBarLeft}>
        <FontAwesome
          name="arrow-left"
          size={22}
          color={theme.color}
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        />
        <TouchableOpacity
          style={styles.profileSection}
          onPress={navigateToUserProfile}
        >
          <Image
            source={
              data?.profilePicUrl
                ? { uri: data.profilePicUrl }
                : Images.profile3d
            }
            style={styles.topBarProfilePic}
            resizeMode="cover"
          />
          <Text style={styles.UsernameText}>{data?.userName}</Text>
          {renderRatingBadge()}
        </TouchableOpacity>
      </View>
      <View style={styles.topBarRight}>
        <TouchableOpacity onPress={startVoiceCall} style={styles.callIconBtn}>
          <Ionicons name="call-outline" size={22} color={theme.color} />
        </TouchableOpacity>
        <TouchableOpacity onPress={startVideoCall} style={styles.callIconBtn}>
          <Ionicons name="videocam-outline" size={24} color={theme.color} />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (!uid) return null;

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoidingView}
      behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
    >
      <ImageBackground
        source={theme.chat_bg}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        {renderNormalTopBar()}

        <FlatList
          data={flatListData}
          keyExtractor={(item) =>
            item.type === 'date'
              ? `date-${item.date}`
              : `msg-${item.chatId}`
          }
          renderItem={renderItem}
          inverted
          maintainVisibleContentPosition={{
            minIndexForVisible: 1,
            autoscrollToTopThreshold: 20,
          }}
          initialNumToRender={20}
          maxToRenderPerBatch={20}
          windowSize={7}
          removeClippedSubviews
          updateCellsBatchingPeriod={50}
          keyboardShouldPersistTaps="handled"
          refreshing={refreshing}
          onRefresh={onRefresh}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.15}
          contentContainerStyle={styles.scrollContent}
          extraData={chatMessageStatus}
        />

        {replyingTo && (
          <View style={styles.replyPreview}>
            <Text style={styles.replyingToText}>
              Replying to {replyingTo.chatSenderId === uid ? "You" : replyingTo.userAccountName}
            </Text>
            {replyingTo.chatFiles?.length > 0 ? (
              <Image
                source={{ uri: replyingTo.chatFiles[0].filePath }}
                style={styles.replyThumbnail}
              />
            ) : (
              <Text style={styles.replyMessageText} numberOfLines={1}>
                {replyingTo.message}
              </Text>
            )}
            <TouchableOpacity onPress={() => setReplyingTo(null)}>
              <Ionicons name="close" size={20} color="red" />
            </TouchableOpacity>
          </View>
        )}

        <View
          style={[
            styles.inputBarContainer,
            Platform.OS === 'android' && isKeyboardOpen && styles.androidKeyboardOpen,
            { backgroundColor: theme.backgroundColor }
          ]}
        >
          <View style={styles.inputRow}>
            <View style={[styles.inputBubble, { backgroundColor: theme.inputBackgroundColor }]}>
              <Pressable onPress={() => setShowCameraModal(true)}>
                <Feather name="plus-circle" size={25} color="#00a2e8" />
              </Pressable>

              <TextInput
                style={styles.MessageInput}
                multiline
                placeholder={editingMessage ? 'Edit message...' : 'Message'}
                placeholderTextColor={theme.placeholderColor}
                value={editingMessage ? editContent : content}
                onChangeText={(text) =>
                  editingMessage ? setEditContent(text) : setContent(text)
                }
              />

              <TouchableOpacity
                style={styles.stdButton}
                onPress={() => saveMessages('text')}
                disabled={!!sendingType}
              >
                <Feather name='send' size={25} color="#00a2e8" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Action modal */}
        <Modal
          transparent
          visible={actionModalVisible}
          animationType="fade"
          onRequestClose={() => setActionModalVisible(false)}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setActionModalVisible(false)}
          >
            <View style={styles.modalContentformodel}>
              {getActions().map((action) => (
                <Pressable
                  key={action.label}
                  style={styles.actionButtonformodel}
                  onPress={() => handleAction(action.label)}
                >
                  <View style={styles.actionRow}>
                    {action.icon}
                    <Text style={styles.actionText}>{action.label}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </Pressable>
        </Modal>

        {/* Delete modal */}
        <Modal
          style={styles.centeredModal}
          isVisible={longPressOpen}
          onBackdropPress={closeLongPressModal}
        >
          <View style={styles.deleteModalContainer}>
            <Text style={styles.textModal}>
              Delete {selectedMessages.length} Message{selectedMessages.length > 1 ? 's' : ''}?
            </Text>
            <View style={styles.deleteOptionsContainer}>
              {selectedMessages.every(msg => msg.userId === uid) && (
                <TouchableOpacity onPress={handleConfirmModal}>
                  <Text style={styles.subtextModal}>Delete for everyone</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => handleDeleteMessage("me", () => setLongPressOpen(false))}>
                <Text style={styles.subtextModal}>Delete for me</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCancel}>
                <Text style={styles.subtextModal}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {isImageModalVisible && selectedImageUri && (
          <MediaViewer
            visible={isImageModalVisible}
            onClose={() => {
              setShowLocationPreview(false);
              setLocationPreviewData(null);
              locationSelectedRef.current = false;
            }}
            media={{ type: 'image', uri: selectedImageUri }}
          />
        )}

        {/* Media preview modal */}
        <Modal
          visible={isModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={closeMediaModal}
        >
          <View style={[styles.modalContainer, { backgroundColor: theme.backgroundColor }]}>
            <View style={styles.modalContent}>
              <TouchableOpacity
                style={[styles.closeButtonp, { backgroundColor: theme.backgroundColor }]}
                onPress={closeMediaModal}
              >
                <Text style={styles.closeButtonTextp}>X</Text>
              </TouchableOpacity>

              {selectedMedia && (
                <View style={styles.mediaContainer}>
                  {selectedMedia.type.startsWith('image/') ? (
                    <Image source={{ uri: selectedMedia.uri }} style={styles.mediaContent} />
                  ) : selectedMedia.type.startsWith('video/') ? (
                    <Video
                      source={{ uri: selectedMedia.uri }}
                      style={styles.mediaContent}
                      controls={true}
                      resizeMode="cover"
                    />
                  ) : (
                    <Text>Unsupported media type</Text>
                  )}
                </View>
              )}

              <TouchableOpacity
                style={styles.sendButton}
                onPress={() => saveMessages('media')}
                disabled={!!sendingType}
              >
                {sendingType === 'media' ? (
                  <ActivityIndicator size="small" color="#000" />
                ) : (
                  <MaterialDesignIcons name="send" size={24} color="#000" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Confirm delete-for-everyone modal */}
        <Modal
          isVisible={confirmModal}
          onBackdropPress={() => setConfirmModal(false)}
          style={styles.confirmModal}
        >
          <View style={styles.confirmModalContent}>
            <Text style={styles.confirmModalText}>
              Are you sure you want to delete {selectedMessages.length > 1 ? 'these messages' : 'this message'}?
            </Text>
            <View style={styles.confirmModalButtons}>
              <TouchableOpacity onPress={() => handleDeleteMessage("everyone", () => setConfirmModal(false))}>
                <Text style={styles.cancelButtonText}>Yes</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setConfirmModal(false)}
              >
                <Text style={styles.cancelButtonText}>No</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {openEmojiKeyboard && (
          <EmojiPicker
            onEmojiSelected={handleEmojiSelect}
            open={openEmojiKeyboard}
            onClose={handleCloseEmojiPicker}
          />
        )}
      </ImageBackground>

      <StoryUploadCamera
        visible={showCameraModal}
        onClose={() => {
          setShowCameraModal(false);
          locationSelectedRef.current = false;
        }}
        onMediaSelected={handleCameraMediaSelected}
        showLocationOption={true}
        onLocationSelected={({ latitude, longitude, address }) => {
          if (locationSelectedRef.current) return;
          locationSelectedRef.current = true;
          setShowCameraModal(false);
          setLocationPreviewData({ latitude, longitude, address });
          setShowLocationPreview(true);
        }}
      />

      <LocationPreviewModal
        visible={showLocationPreview}
        locationData={locationPreviewData}
        onClose={() => {
          setShowLocationPreview(false);
          setLocationPreviewData(null);
          locationSelectedRef.current = false;
        }}
        onSend={async ({ latitude, longitude, address }) => {
          setShowLocationPreview(false);
          setLocationPreviewData(null);
          locationSelectedRef.current = false;

          try {
            const formData = new FormData();
            formData.append('chatReceiverId', username);
            formData.append('chatType', 'LOCATION');
            formData.append('latitude', latitude.toString());
            formData.append('longitude', longitude.toString());
            formData.append('locationAddress', address);

            await privateAPI.post('/chat/saveMessage', formData, {
              headers: { 'Content-Type': 'multipart/form-data' },
            });
            // Location message will appear via WS NEW_MESSAGE echo
          } catch (err) {
            console.log('Location send error:', err);
            Alert.alert('Error', 'Failed to send location.');
          }
        }}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 12,
    paddingBottom: 10,
  },
  backgroundImage: {
    flex: 1,
  },
  TopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  callIconBtn: {
    marginLeft: 16,
    padding: 6,
  },
  backButton: {
    right: 10,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarProfilePic: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 10,
    resizeMode: "cover",
    borderWidth: 2,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: responsiveWidth(9),
    height: responsiveHeight(2.5),
    borderRadius: responsiveWidth(2),
    backgroundColor: '#000000',
    position: 'absolute',
    top: responsiveHeight(3.5),
    left: responsiveWidth(1.8),
    paddingHorizontal: responsiveWidth(0.5),
  },
  ratingText: {
    color: '#ffffff',
    fontSize: responsiveFontSize(1.4),
    fontWeight: '800',
    marginRight: responsiveWidth(0.5),
  },
  starIcon: {
    width: responsiveWidth(2.5),
    height: responsiveWidth(2.5),
  },
  UsernameText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  inputBarContainer: {
    paddingHorizontal: 10,
    paddingBottom: Platform.OS === 'android' ? 10 : 10,
    paddingTop: 6,
  },
  androidKeyboardOpen: {
    marginBottom: 30,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  inputBubble: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#cdd4cf',
    borderRadius: 15,
    paddingHorizontal: 10,
  },
  MessageInput: {
    flex: 1,
    fontSize: 16,
    paddingHorizontal: 10,
    maxHeight: 100,
  },
  stdButton: {
    paddingLeft: 6,
    justifyContent: 'center',
  },
  MessageTextView: {
    flexDirection: 'row',
    width: '100%',
  },
  alignEnd: {
    justifyContent: 'flex-end',
  },
  alignStart: {
    justifyContent: 'flex-start',
  },
  mediaMessageContainer: {
    flexDirection: 'row',
    width: "100%",
    paddingHorizontal: 10,
  },
  messageBubblevideo: {
    borderRadius: 18,
    padding: 8,
    maxWidth: 280,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  messageBubble: {
    position: 'relative',
    borderRadius: 16,
    paddingTop: 6,
    paddingBottom: 10,
    paddingHorizontal: 10,
    maxWidth: '78%',
    marginVertical: 4,
  },
  senderBubble: {
    backgroundColor: "white",
    borderTopRightRadius: 0,
    borderTopLeftRadius: 10,
  },
  receiverBubble: {
    backgroundColor: "#fff",
    borderTopRightRadius: 10,
    borderTopLeftRadius: 0,
  },
  outgoingMessage: {
    backgroundColor: '#e0e0e0',
    borderTopRightRadius: 4,
  },
  incomingMessage: {
    backgroundColor: '#91d8f8',
    borderTopLeftRadius: 4,
  },
  deletedMessageBubble: {
    backgroundColor: '#a8afe3ff',
    opacity: 0.6,
  },
  media: {
    width: 165,
    height: 129,
    borderRadius: 12,
    marginBottom: 6,
  },
  videoContainer: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  captionText: {
    fontSize: 14,
    color: '#000',
    marginBottom: 4,
    fontWeight: '500',
  },
  timestamp: {
    fontSize: 9,
    color: 'gray',
    alignSelf: 'flex-end',
  },
  textMessageContainer: {
    flexDirection: 'row',
    alignItems: "flex-start",
    width: "100%",
    paddingHorizontal: 12,
  },
  senderContainer: {
    justifyContent: "flex-end",
    alignSelf: "flex-end",
  },
  receiverContainer: {
    justifyContent: "flex-start",
    alignSelf: "flex-start",
  },
  storyReplyContainer: {
    backgroundColor: '#cfeeff',
    padding: 6,
    borderRadius: 6,
    marginBottom: 4,
    width: '100%',
  },
  storyReplyOuter: {
    width: '100%',
  },
  storyReplyTitle: {
    fontSize: 11,
    color: '#2b7dbf',
    marginBottom: 4,
    fontWeight: '500',
  },
  storyReplyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  storyReplyThumb: {
    width: 34,
    height: 34,
    borderRadius: 4,
  },
  storyReplyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  storyReplyIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  storyReplyType: {
    fontSize: 11,
    color: '#2b7dbf',
    fontWeight: '600',
  },
  textContent: {
    position: 'relative',
    flexDirection: 'column',
  },
  MessageText: {
    fontSize: 14,
    color: '#111',
    lineHeight: 20,
    paddingRight: 38,
    flexWrap: 'wrap',
  },
  urlText: {
    textDecorationLine: 'underline',
    color: '#ADD8E6',
  },
  editedLabel: {
    fontSize: 10,
    color: 'grey',
    marginLeft: 5,
  },
  Timestamp: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    fontSize: 8,
    color: '#6b7280',
  },
  DateHeader: {
    textAlign: 'center',
    marginVertical: 1,
    fontSize: 14,
  },
  centeredModal: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteModalContainer: {
    backgroundColor: '#ffffff',
    padding: 10,
    borderRadius: 10,
    width: '100%',
    height: 'auto',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  textModal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: "black"
  },
  subtextModal: {
    fontSize: 16,
    marginTop: 15,
    color: "black"
  },
  deleteOptionsContainer: {
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    backgroundColor: "#fff",
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    height: '80%',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  closeButtonp: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 1,
    width: responsiveWidth(6),
    height: responsiveHeight(2.5),
    borderRadius: responsiveHeight(1),
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonTextp: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  mediaContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  mediaContent: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  sendButton: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    padding: 10,
    backgroundColor: 'lightblue',
    borderRadius: 5,
  },
  confirmModal: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmModalContent: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 10,
    width: '80%',
    alignItems: 'center',
  },
  confirmModalText: {
    fontSize: 18,
    color: '#000',
    marginBottom: 20,
  },
  confirmModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    backgroundColor: "#ffffff"
  },
  cancelButton: {
    marginLeft: 20,
  },
  cancelButtonText: {
    color: '#000',
  },
  selectedMessage: {
    backgroundColor: "rgba(173, 216, 230, 0.3)",
    borderRadius: 10,
    padding: 5,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalContentformodel: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    width: 250,
  },
  actionButtonformodel: {
    paddingVertical: 12,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  actionText: {
    fontSize: 16,
    color: "#333",
    marginLeft: 10
  },
  replyPreview: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    backgroundColor: "#f1f1f1",
    borderLeftWidth: 3,
    borderLeftColor: "#00A2E8",
    borderRadius: 8,
    marginBottom: 5,
  },
  replyingToText: {
    fontWeight: "bold",
    color: "#333",
  },
  replyMessageText: {
    color: "#555",
    marginLeft: 5,
    flex: 1,
  },
  replyThumbnail: {
    width: 36,
    height: 36,
    borderRadius: 6,
    backgroundColor: '#000',
  },
  replyBlock: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderLeftWidth: 3,
    borderLeftColor: '#34B7F1',
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 6,
    marginBottom: 6,
    maxWidth: '100%',
    paddingRight: 60
  },
  replySender: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1e88e5',
  },
  replyText: {
    fontSize: 11,
    color: '#555',
  },
  mediaReplyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 4,
  },
  mediaTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mediaTypeLabel: {
    color: '#000000',
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 2,
  },
  photoIcon: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  videoIcon: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginRight: 2,
  },
  deletedMessageText: {
    color: '#000000',
    fontStyle: 'italic',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  locationBubble: {
    maxWidth: '75%',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  locationMapPreview: {
    width: 220,
    height: 120,
    backgroundColor: '#e8e8e8',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  locationMapImage: {
    width: '100%',
    height: '100%',
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 2,
    gap: 4,
  },
  locationAddress: {
    flex: 1,
    fontSize: 13,
    color: '#111',
    lineHeight: 18,
    fontWeight: '500',
  },
  locationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingBottom: 8,
    paddingTop: 2,
  },
  locationTapHint: {
    fontSize: 11,
    color: '#00a2e8',
    fontWeight: '500',
  },
  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  tick: {
    fontSize: 13,
    alignSelf: 'flex-end',
    marginTop: 2,
  },
  tickSent: {
    color: '#888888',
  },
  tickRead: {
    color: '#34B7F1',
  },
});

export default ChatScreen;