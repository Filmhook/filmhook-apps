import AsyncStorage from '@react-native-async-storage/async-storage';
import Clipboard from '@react-native-clipboard/clipboard';
import Feather from '@react-native-vector-icons/feather';
import FontAwesome from '@react-native-vector-icons/fontawesome';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import moment from 'moment';
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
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
import FileViewer from 'react-native-file-viewer';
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
import AudioMessageBubble from '../../components/AudioMessageBubble';
import LocationPreviewModal from '../../components/LocationPreviewModal';
import StoryUploadCamera from '../../components/StoryUploadCamera';
import { Pressable, Text, TextInput } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { setCallStateGlobal } from '../../context/CallContext';
import { ChatServices } from '../../hooks/services';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import ChatSocketService from '../../utils/ChatSocketService';
import { formatDate, getUserId } from '../../utils/utils';
import SmartImage, { extractImageMeta } from './../../components/SmartImage';
import TypingBubble from './../../components/TypingBubble';
import VoiceRecorderButton from './../../components/VoiceRecorderScreen';
import { decryptMessage, encryptMessage } from './../../utils/crypto';

const getAvatarColor = (name = '') => {
  const colors = [
    '#eae4e4', '#e91e63', '#9c27b0', '#572f9c',
    '#6674c5', '#2196f3', '#03a9f4', '#00bcd4',
    '#009688', '#4caf50', '#8bc34a', '#cddc39',
    '#ffc107', '#ff9800', '#ff5722'
  ];

  if (!name) return '#03a9f4';

  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }

  return colors[sum % colors.length];
};

const getTextColor = (bgColor = '#03a9f4') => {
  const color = bgColor.replace('#', '');

  const r = parseInt(color.substring(0, 2), 16) || 0;
  const g = parseInt(color.substring(2, 4), 16) || 0;
  const b = parseInt(color.substring(4, 6), 16) || 0;

  const darken = (val) => Math.max(0, val - 80);

  return `rgb(${darken(r)}, ${darken(g)}, ${darken(b)})`;
};

const getInitial = (name) => {
  if (!name || name.trim() === '') return '?';
  return name.trim().charAt(0).toUpperCase();
};
const STATUS_RANK = { SENT: 1, DELIVERED: 2, READ: 3, PLAYED: 4 };

// Replace these two lines at the top:

const upgradeStatus = (current, incoming) => {
  const currentRank = STATUS_RANK[current] ?? 0;
  const incomingRank = STATUS_RANK[incoming] ?? 0;
  return incomingRank > currentRank ? incoming : current;
};

const formatVideoDuration = (seconds) => {
  if (!seconds || isNaN(seconds)) return '0:00';
  const totalSecs = Math.floor(seconds);
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const ChatScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [longPressOpen, setLongPressOpen] = useState(false);
  const [content, setContent] = useState('');
  const [chatMessageStatus, setChatMessageStatus] = useState([]);
  const [uid, setUid] = useState(null);
  const [openEmojiKeyboard, setOpenEmojiKeyboard] = useState(false);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize] = useState(10);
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
  const [isTyping, setIsTyping] = useState(false);
  const [longPressedItem, setLongPressedItem] = useState(null);
  const [highlightedMessageId, setHighlightedMessageId] = useState(null);
  const [mediaModalVisible, setMediaModalVisible] = useState(false);
  const [selectedMediaItem, setSelectedMediaItem] = useState(null);
  const [filePreviewVisible, setFilePreviewVisible] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const [caption, setCaption] = useState('');
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [voiceloading, setVoiceLoading] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);

  const typingTimeoutRef = useRef(null);
  const messagesRef = useRef(chatMessageStatus);
  const locationSelectedRef = useRef(false);
  const typingPublishTimeoutRef = useRef(null);
  const isCurrentlyTyping = useRef(false);
  const flatListRef = useRef(null);
  const isEditingRef = useRef(false);
  const selectedMediaRef = useRef(null);
  const tempToRealIdRef = useRef({});
  const flatListDataRef = useRef([]);
  const itemOffsets = useRef({});

  const updateSelectedMedia = (media) => {
    selectedMediaRef.current = media;
    setSelectedMedia(media);
  };

  useEffect(() => {
    flatListDataRef.current = flatListData;
  }, [flatListData]);


  const { data } = route?.params || {};
  const username = data?.userId || '';
  const userType = data?.userType || '';
  const adminReview = data?.adminReview || '';

  const isAudioFile = (fileType = '', fileName = '') => {
    const t = (fileType + fileName).toLowerCase();
    return (
      t.includes('audio') ||
      t.includes('mp3') ||
      t.includes('m4a') ||
      t.includes('ogg') ||
      t.includes('wav') ||
      t.includes('aac') ||
      t.includes('voicechat')
    );
  };

  const getFileTypeFromPath = (filePath) => {
    if (!filePath) return 'unknown';
    const ext = filePath.split('.').pop().toLowerCase().split('?')[0]; 

    if (['mp3', 'm4a', 'ogg', 'wav', 'aac'].includes(ext)) return 'audio';
    if (['mp4', 'webm', 'mov', 'avi', 'mkv'].includes(ext)) return 'video';
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(ext)) return 'image';
    if (['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv', 'zip', 'rar'].includes(ext)) return 'file';

    return 'unknown';
  };


  const isAudioMessage = (item) => {
    if (!item?.chatFiles?.length) return false;
    const file = item.chatFiles[0];


    // ✅ chatType is the most reliable signal
    if (item.chatType === 'VOICECHAT') return true;

    const fileType = (file.fileType ?? '').toLowerCase();
    const fileName = (file.fileName ?? '').toLowerCase();

    // ✅ Exclude actual video files first
    if (fileType.startsWith('video/') && !fileType.includes('mp4')) return false;

    return (
      fileType.startsWith('audio/') ||
      fileName.includes('voice_') ||
      fileName.endsWith('.mp3') ||
      fileName.endsWith('.m4a') ||
      fileName.endsWith('.ogg') ||
      fileName.endsWith('.wav') ||
      fileName.endsWith('.aac')
    );
  };


  const isVideo = (fileType) => {
    if (!fileType) return false;
    const lower = fileType.toLowerCase();
    return lower.includes('video') || lower.includes('webm');
  };
  // ── FIX 1: Add messageStatus: 'SENT' when patching temp bubble ──────────────
  const handleVoiceSend = async (filePath) => {
    if (!filePath) return;

    const tempId = `temp-voice-${Date.now()}`;
    const fileName = filePath.split('/').pop();

    const optimisticMessage = {
      chatId: tempId,
      chatSenderId: uid,
      chatReceiverId: Number(username),
      message: '',
      chatCreatedOn: new Date().toISOString(),
      chatFiles: [{
        filePath,
        fileType: 'audio/mp4',
        fileName,
      }],
      chatType: 'VOICECHAT',
      messageType: 'media',
      senderRead: true,
      receiverRead: false,
      isSending: true,
    };

    setChatMessageStatus(prev => [optimisticMessage, ...prev]);
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    console.log(username, filePath, "++++++++response +++++++++++")

    try {
      const response = await ChatServices.saveMessage({
        chatReceiverId: username,
        message: '',
        chatType: 'VOICECHAT',
        media: { uri: `file://${filePath}`, type: 'audio/mp4', name: fileName },
        replyToMessageId: null,
      });
      const realChatId = response?.data?.data?.chatId ?? response?.data?.chatId;

      // 👇 Store tempId → realChatId mapping so MESSAGE_DELIVERED can find it
      //    even if WS fires before or after this state patch
      if (realChatId) {
        tempToRealIdRef.current[tempId] = realChatId;

        // Clean up mapping after 10s to avoid memory leak
        setTimeout(() => {
          delete tempToRealIdRef.current[tempId];
        }, 10000);
      }

      setChatMessageStatus(prev =>
        prev.map(m => {
          if (m.chatId !== tempId) return m;

          // 👇 upgradeStatus: if MESSAGE_DELIVERED already arrived and patched
          //    this temp bubble to DELIVERED, don't downgrade it back to SENT
          const existingRank = STATUS_RANK[m.messageStatus] ?? 0;
          return {
            ...m,
            chatId: realChatId || tempId,
            isSending: false,
            messageStatus: existingRank > STATUS_RANK['SENT']
              ? m.messageStatus  // keep higher status (e.g. DELIVERED)
              : 'SENT',
          };
        })
      );
    } catch (err) {
      console.log('Voice send error:', err.message);
      // Clean up mapping on failure too
      delete tempToRealIdRef.current[tempId];
      setChatMessageStatus(prev =>
        prev.filter(m => m.chatId !== tempId)
      );
    }
  };


  const openFile = async (filePath, fileName, fileType) => {
    try {
      let localPath = filePath;

      // Download remote file first
      if (filePath?.startsWith('http') || filePath?.startsWith('https')) {
        const ext = fileName?.split('.').pop() ?? 'bin';
        const safeName = fileName ?? `file_${Date.now()}.${ext}`;
        const destPath = `${RNFS.CachesDirectoryPath}/${safeName}`;
        const alreadyCached = await RNFS.exists(destPath);
        if (!alreadyCached) {
          ToastAndroid.show('Opening file...', ToastAndroid.SHORT);
          const result = await RNFS.downloadFile({ fromUrl: filePath, toFile: destPath }).promise;
          if (result.statusCode !== 200) {
            Alert.alert('Error', 'Failed to download file.');
            return;
          }
        }
        localPath = destPath;
      }

      // Strip file:// prefix — FileViewer needs absolute path
      const absolutePath = localPath.replace('file://', '');

      await FileViewer.open(absolutePath, {
        showOpenWithDialog: true,  // shows "Open with" chooser if multiple apps
      });

    } catch (error) {
      console.error('File open error:', error);
      Alert.alert('No App Found', 'No app is installed to open this file type.');
    }
  };


  const getMimeType = (fileType = '', fileName = '') => {
    const t = (fileType + fileName).toLowerCase();

    if (t.includes('pdf')) return 'application/pdf';
    if (t.includes('docx')) return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    if (t.includes('doc')) return 'application/msword';
    if (t.includes('xlsx')) return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    if (t.includes('xls')) return 'application/vnd.ms-excel';
    if (t.includes('pptx')) return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
    if (t.includes('ppt')) return 'application/vnd.ms-powerpoint';
    if (t.includes('zip')) return 'application/zip';
    if (t.includes('rar')) return 'application/x-rar-compressed';
    if (t.includes('csv')) return 'text/csv';
    if (t.includes('txt') || t.includes('plain')) return 'text/plain';

    return '*/*';
  };

  const getFileIconAndColor = (fileType = '', fileName = '') => {
    const t = (fileType + fileName).toLowerCase();

    if (t.includes('pdf'))
      return { icon: 'file-pdf-box', color: '#E53935', label: 'PDF' };
    if (t.includes('doc') || t.includes('word'))
      return { icon: 'file-document', color: '#1565C0', label: 'DOC' };
    if (t.includes('xls') || t.includes('excel') || t.includes('csv'))
      return { icon: 'google-spreadsheet', color: '#2E7D32', label: 'XLS' };
    if (t.includes('ppt') || t.includes('powerpoint'))
      return { icon: 'presentation', color: '#E65100', label: 'PPT' };
    if (t.includes('zip') || t.includes('rar') || t.includes('tar'))
      return { icon: 'folder-zip', color: '#6A1B9A', label: 'ZIP' };
    if (t.includes('txt') || t.includes('plain'))
      return { icon: 'file-document', color: '#00838F', label: 'TXT' };

    return { icon: 'insert-drive-file', color: '#546E7A', label: 'FILE' };
  };

  const renderFileMessage = (item) => {
    const isSelected = isMessageSelected(item);
    const isSender = item.chatSenderId?.toString() === uid?.toString();
    const file = item?.chatFiles?.[0];
    if (!file) return null;

    const { icon, color, label } = getFileIconAndColor(file.fileType, file.fileName);

    const displayName = file.fileName ?? 'Unknown File';
    const shortName =
      displayName.length > 30 ? displayName.substring(0, 27) + '...' : displayName;
    if (item.isDeletedForEveryone) {
      return (
        <View
          style={[
            styles.textMessageContainer,
            isSender ? styles.senderContainer : styles.receiverContainer,
          ]}
        >
          <View
            style={[
              styles.messageBubble,
              isSender ? styles.outgoingMessage : styles.incomingMessage,
              { flexDirection: 'row', alignItems: 'center', gap: 6 },
            ]}
          >
            <Ionicons name="ban-outline" size={14} color="#999" />
            <Text style={styles.deletedMessageText}>This message was deleted</Text>
          </View>
        </View>
      );
    }
    const fileSizeText = file.fileSize
      ? file.fileSize >= 1024 * 1024
        ? `${(file.fileSize / (1024 * 1024)).toFixed(1)} MB`
        : `${(file.fileSize / 1024).toFixed(1)} KB`
      : null;

    return (
      <View
        style={[
          styles.textMessageContainer,
          isSender ? styles.senderContainer : styles.receiverContainer,
          isSelected && styles.selectedMessage,
          String(longPressedItem?.chatId) === String(item.chatId) &&
          styles.longPressHighlight,
          { marginVertical: 5 }
        ]}
      >
        <Pressable
          onPress={() => {
            if (isSelectionMode || selectedMessages.length > 0) {
              toggleMessageSelection(item);
            } else {
              openFile(file.filePath, file.fileName, file.fileType);
            }
          }}
          onLongPress={() => handleMessageLongPress(item)}
          style={[
            styles.fileBubble,
            isSender ? styles.outgoingMessage : styles.incomingMessage,
          ]}
        >
          <View style={[styles.fileIconBlock, { backgroundColor: color }]}>
            <MaterialDesignIcons name={icon} size={26} color="#fff" />
            <Text style={styles.fileExtLabel}>{label}</Text>
          </View>

          <View style={styles.fileTextBlock}>
            <Text style={[styles.fileName]} numberOfLines={2}>
              {shortName}
            </Text>
            {fileSizeText && (
              <Text style={styles.fileSize}>{fileSizeText}</Text>
            )}
          </View>
          <View
            style={[
              styles.messageFooter,
              { justifyContent: isSender ? 'flex-end' : 'flex-start' },
            ]}
          >
            <Text style={styles.timestamp}>
              {moment(item.chatCreatedOn || item.timeStamp).format('h:mm A')}
            </Text>
            {renderTicks(item)}
          </View>
        </Pressable>
      </View>
    );
  };

  useEffect(() => {
    messagesRef.current = chatMessageStatus;
  }, [chatMessageStatus]);

  const renderTicks = (item) => {

    if (item.isDeletedForEveryone) return null;

    if (String(item.chatSenderId) !== String(uid)) return null;

    // Blue double tick — receiver has read it
    if (item.receiverRead === true) {
      return <Ionicons name="checkmark-done-sharp" color="#00a2e8" size={20} />;
    }

    // Grey double tick — DELIVERED
    if (item.messageStatus === "DELIVERED") {
      return <Ionicons name="checkmark-done" color="grey" size={20} />;
    }

    // Single grey tick — SENT
    if (item.messageStatus === "SENT") {
      return <Ionicons name="checkmark" color="grey" size={20} />;
    }

    // Clock/spinner — still sending
    if (item.isSending) {
      return <Ionicons name="time-outline" color="grey" size={13} />;
    }

    // Fallback
    return <Ionicons name="checkmark" color="#00a2e8" size={15} />;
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

  const scrollToMessage = useCallback((chatId) => {
    if (!chatId) return;
    const id = String(chatId);

    // ✅ Prefer exact offset — no index math needed
    const offset = itemOffsets.current[id];
    if (offset != null) {
      flatListRef.current?.scrollToOffset({ offset, animated: true });
      setHighlightedMessageId(id);
      setTimeout(() => setHighlightedMessageId(null), 1500);
      return;
    }

    // ✅ Fallback: find index in list
    const data = flatListDataRef.current;
    if (!data?.length) return;

    const index = data.findIndex(
      item => item.type === 'message' && String(item.chatId) === id
    );

    if (index === -1) {
      console.log('[scrollToMessage] Message not in rendered list, chatId:', id);
      return;
    }

    try {
      flatListRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.5 });
    } catch (e) {
      console.log('[scrollToMessage] scrollToIndex error:', e.message);
    }

    setHighlightedMessageId(id);
    setTimeout(() => setHighlightedMessageId(null), 1500);
  }, []);


  useFocusEffect(
    useCallback(() => {
      if (!uid || !sessionToken) {
        console.log('⏳ [ChatScreen] Focus fired but uid/sessionToken not ready — skipping WS setup');
        return;
      }

      console.log('👁️ [ChatScreen] Screen FOCUSED — uid:', uid, '| otherUser:', username);
      console.log('🔍 [ChatScreen] Socket currently active?', ChatSocketService.isConnected());

      ChatSocketService.setChatCallback('chatScreen', async (parsedData) => {
        console.log('🔔 [WS EVENT]', parsedData.event, JSON.stringify(parsedData.data));

        // ── NEW_MESSAGE ──────────────────────────────────────────────────────
        if (parsedData.event === 'MESSAGE_STATUS') {
          const { chatId, messageStatus, replyToMessage } = parsedData.data; // ✅ extract it

          setChatMessageStatus(prev =>
            prev.map(m => {
              if (String(m.chatId) === String(chatId)) {
                return {
                  ...m,
                  messageStatus: upgradeStatus(m.messageStatus, messageStatus),
                  // ✅ Only patch replyToMessage if the server actually sent one
                  ...(replyToMessage && { replyToMessage }),
                };
              }
              if (String(m.chatId).startsWith('temp-') && messageStatus === 'SENT') {
                return {
                  ...m,
                  messageStatus: upgradeStatus(m.messageStatus, messageStatus),
                  ...(replyToMessage && { replyToMessage }),
                };
              }
              return m;
            })
          );
        }

        // ── MESSAGE_READ ─────────────────────────────────────────────────────
        if (parsedData.event === 'MESSAGE_READ') {
          const chatId = parsedData?.data?.chatId;
          const receiverRead = parsedData?.data?.receiverRead;
          console.log('✅ [MESSAGE_READ] chatId:', chatId, '| receiverRead:', receiverRead);

          if (!chatId || !receiverRead) return;

          setChatMessageStatus(prev =>
            prev.map(m => {
              if (String(m.chatId) === String(chatId)) return { ...m, receiverRead: true };
              if (String(m.chatId).startsWith('temp-')) return { ...m, chatId: chatId, receiverRead: true, isSending: false };
              return m;
            })
          );
        }

        // ── TYPING ───────────────────────────────────────────────────────────
        if (parsedData.event === 'TYPING') {
          const { fromUserId, toUserId, isTyping: typing } = parsedData.data || {};
          if (String(toUserId) === String(uid) && String(fromUserId) === String(username)) {
            setIsTyping(typing);
            if (typing) {
              clearTimeout(typingTimeoutRef.current);
              typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 3000);
            } else {
              clearTimeout(typingTimeoutRef.current);
            }
          }
        }

        // ── DELETE_MESSAGE ───────────────────────────────────────────────────
        if (parsedData.event === 'DELETE_MESSAGE') {
          const { chatId, chatIds, deleteType } = parsedData.data;

          const idsToRemove = new Set(
            (chatIds ?? (chatId ? [chatId] : [])).map(String)
          );

          if (idsToRemove.size === 0) return;
          if (deleteType === 'everyone') {
            setChatMessageStatus(prev =>
              prev.map(m => {
                // Patch the deleted message itself
                if (idsToRemove.has(String(m.chatId))) {
                  return { ...m, isDeletedForEveryone: true, message: null, chatFiles: [] };
                }
                // ✅ Also patch replyToMessage inside OTHER messages that reference it
                if (m.replyToMessage && idsToRemove.has(String(m.replyToMessage.chatId))) {
                  return {
                    ...m,
                    replyToMessage: {
                      ...m.replyToMessage,
                      isDeletedForEveryone: true,
                      message: null,
                      mediaUrl: null,
                    },
                  };
                }
                return m;
              })
            );
          } else {
            setChatMessageStatus(prev =>
              prev.filter(m => !idsToRemove.has(String(m.chatId)))
            );
          }

          // ✅ Clear selection if deleted messages were selected
          setSelectedMessages(prev =>
            prev.filter(m => !idsToRemove.has(String(m.chatId)))
          );

          return;
        }

        // ── MESSAGE_READ_BULK ────────────────────────────────────────────────
        if (parsedData.event === 'MESSAGE_READ_BULK') {
          const { chatIds } = parsedData.data || {};
          console.log('🟢 [MESSAGE_READ_BULK] received — chatIds:', JSON.stringify(chatIds));

          setChatMessageStatus(prev =>
            prev.map(m => {
              if (chatIds?.length && chatIds.map(String).includes(String(m.chatId))) return { ...m, receiverRead: true };
              if (chatIds?.length && String(m.chatId).startsWith('temp-')) return { ...m, receiverRead: true };
              if (!chatIds?.length && String(m.chatSenderId) === String(uid)) return { ...m, receiverRead: true };
              return m;
            })
          );
        }

        // ── MESSAGE_STATUS ───────────────────────────────────────────────────
        // 🛡️ upgradeStatus prevents downgrading DELIVERED → SENT
        if (parsedData.event === 'MESSAGE_STATUS') {
          const { chatId, messageStatus } = parsedData.data;
          setChatMessageStatus(prev =>
            prev.map(m => {
              if (String(m.chatId) === String(chatId))
                return { ...m, messageStatus: upgradeStatus(m.messageStatus, messageStatus) };
              if (String(m.chatId).startsWith('temp-') && messageStatus === 'SENT')
                return { ...m, messageStatus: upgradeStatus(m.messageStatus, messageStatus) };
              return m;
            })
          );
          return;
        }

        // ── VOICECHAT_PLAYED ─────────────────────────────────────────────────
        // 🛡️ upgradeStatus ensures PLAYED never downgrades to a lower status
        if (parsedData.event === 'VOICECHAT_PLAYED') {
          const { chatId, messageStatus } = parsedData.data;
          console.log('⚠️ [VOICECHAT_PLAYED] chatId:', chatId, '| messageStatus:', messageStatus);
          setChatMessageStatus(prev =>
            prev.map(m =>
              String(m.chatId) === String(chatId)
                ? { ...m, messageStatus: upgradeStatus(m.messageStatus, messageStatus) }
                : m
            )
          );
          return;
        }

        // ── MESSAGE_DELIVERED ────────────────────────────────────────────────
        // 🛡️ upgradeStatus prevents overwriting READ/PLAYED back to DELIVERED
        if (parsedData.event === 'MESSAGE_DELIVERED') {
          const { chatId } = parsedData.data;
          console.log('📦 [MESSAGE_DELIVERED] chatId:', chatId);

          setChatMessageStatus(prev => {
            const exactMatch = prev.some(m => String(m.chatId) === String(chatId));

            if (exactMatch) {
              return prev.map(m =>
                String(m.chatId) === String(chatId)
                  ? { ...m, messageStatus: upgradeStatus(m.messageStatus, 'DELIVERED') }
                  : m
              );
            }

            // 👇 Check if any temp bubble maps to this realChatId
            const mappedTempId = Object.keys(tempToRealIdRef.current).find(
              tempId => String(tempToRealIdRef.current[tempId]) === String(chatId)
            );

            if (mappedTempId) {
              console.log('🔁 [MESSAGE_DELIVERED] Matched via tempId map:', mappedTempId, '→', chatId);
              return prev.map(m =>
                String(m.chatId) === String(mappedTempId) || String(m.chatId) === String(chatId)
                  ? { ...m, chatId: chatId, messageStatus: upgradeStatus(m.messageStatus, 'DELIVERED') }
                  : m
              );
            }

            // Last resort fallback for unresolved temp bubbles
            console.log('⚠️ [MESSAGE_DELIVERED] No match — applying to temp bubble (last resort)');
            return prev.map(m => {
              if (
                String(m.chatId).startsWith('temp-') &&
                String(m.chatSenderId) === String(uid) &&
                String(m.chatReceiverId) === String(username)
              ) {
                return { ...m, chatId: chatId, messageStatus: upgradeStatus(m.messageStatus, 'DELIVERED') };
              }
              return m;
            });
          });
          return;
        }

        // ── CHAT_LIST_UPDATE ─────────────────────────────────────────────────
        // 🛡️ upgradeStatus prevents CHAT_LIST_UPDATE from downgrading DELIVERED → SENT
        if (parsedData.event === 'CHAT_LIST_UPDATE') {
          const { messageStatus } = parsedData.data;
          if (!messageStatus) return;

          setChatMessageStatus(prev =>
            prev.map(msg =>
              String(msg.chatSenderId) === String(uid)
                ? { ...msg, messageStatus: upgradeStatus(msg.messageStatus, messageStatus) }
                : msg
            )
          );
          return;
        }
      });

      console.log('🔌 [ChatScreen] Calling ChatSocketService.connect()');
      ChatSocketService.connect(sessionToken, uid);




      return () => {
        console.log('👋 [ChatScreen] Screen BLURRED — disconnecting socket & clearing callback');
        ChatSocketService.clearChatCallback('chatScreen');
        ChatSocketService.disconnect();
        clearTimeout(typingTimeoutRef.current);
        clearTimeout(typingPublishTimeoutRef.current);
        if (isCurrentlyTyping.current) {
          sendTypingEvent(false);
          isCurrentlyTyping.current = false;
        }
      };
    }, [uid, sessionToken, username])
  );

  useEffect(() => {
    console.log('📖 [ChatScreen] Socket ready — calling markAllAsRead');
    privateAPI.post('/chat/markAllRead', {
      senderId: Number(username),
      receiverId: uid,
    })
      .then(() => {
        console.log('✅ [markAllAsRead] Success');
        setChatMessageStatus(prev =>
          prev.map(m =>
            String(m.chatSenderId) === String(username)
              ? { ...m, receiverRead: true }
              : m
          )
        );
      })
      .catch(e => console.log('❌ [markAllAsRead] Error:', e?.response?.data || e));
  }, [])

  // Separate effect: sync receiverRead from REST periodically
  useEffect(() => {
    if (!uid || !username) return;

    const syncReadStatus = async () => {
      try {
        const msgs = await ChatServices.getMessagesByUserId({
          chatReceiverId: username,
          pageNo: 1,
          pageSize: 20,
        });
        console.log(msgs[0].message, msgs[0].chatType, "==================Messages================")
        if (!msgs || !msgs.length) return;

        const readMap = {};
        msgs.forEach(m => {
          readMap[String(m.chatId)] = m.receiverRead === true || m.receiverRead === 1;
        });

        setChatMessageStatus(prev => {
          const hasChanges = prev.some(
            m => !m.receiverRead && readMap[String(m.chatId)] === true
          );
          if (!hasChanges) return prev;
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

  // const { setCallState } = useCall();

  // const startVoiceCall = async () => {
  //   const localName = await AsyncStorage.getItem('username');
  //   const localAvatar = await AsyncStorage.getItem('profilePic');
  //   if (!uid) {
  //     Alert.alert('Please wait');
  //     return;
  //   }

  //   try {
  //     const startRes = await privateAPI.post('/api/call/start', {
  //       callerId: uid,
  //       receiverId: Number(username),
  //       callType: 'voice',
  //     });

  //     console.log("🔥 FULL BACKEND RESPONSE:", JSON.stringify(startRes.data, null, 2));

  //     if (
  //       data?.message === 'User is busy' ||
  //       data?.data?.status?.toLowerCase().includes('busy')
  //     ) {
  //       setCallState(prev => ({
  //         ...prev,
  //         status: CALL_STATUS.USER_BUSY,
  //         isCaller: true,
  //         remoteName: data.data?.receiverName,
  //         remoteAvatar: data.data?.receiverPic,
  //         channel: data.data?.channelName,
  //         token: data.data?.rtcToken,
  //       }));
  //       return;
  //     }

  //     if (!startRes?.data) {
  //       Alert.alert("Server Error", "No response from server");
  //       return;
  //     }

  //     if (startRes.data.status !== 1) {
  //       Alert.alert("Call Failed", "Backend returned error");
  //       return;
  //     }

  //     const { channelName, receiverName, receiverPic, rtcToken } =
  //       startRes.data.data;

  //     setCallState({
  //       status: CALL_STATUS.OUTGOING,
  //       type: 'audio',
  //       channel: channelName,
  //       token: rtcToken,
  //       localUid: uid,
  //       remoteUid: Number(username),
  //       remoteName: receiverName,
  //       remoteAvatar: receiverPic,
  //       localName: localName,
  //       localAvatar: localAvatar,
  //       isCaller: true,
  //     });

  //   } catch (error) {
  //     console.log("❌ API ERROR:", error.response?.data || error.message);
  //     Alert.alert("API Error", JSON.stringify(error.response?.data || error.message));
  //   }
  // };


  const startVoiceCall = async () => {
    if (voiceloading) return;

    setVoiceLoading(true);

    try {
      const res = await privateAPI.post('/api/call/start', {
        callerId: uid,
        receiverId: Number(username),
        callType: 'voice',
      });

      const response = res.data;
      const data = response.data;

      console.log('CALL API RESPONSE:', response);

      // 🔥 BUSY CASE
      if (response.message === 'User is busy') {

        setCallStateGlobal({
          status: 'BUSY', // 🔥 IMPORTANT
          remoteName: data.receiverName,
          remoteAvatar: data.receiverPic,
        });

        navigation.navigate('VoiceCall');
        return;
      }

      // ✅ NORMAL CALL
      if (response.status === 1) {
        setCallStateGlobal({
          status: 'OUTGOING',
          channel: data.channelName,
          token: data.rtcToken,
          remoteName: data.receiverName,
          remoteAvatar: data.receiverPic,
          remoteUserId: Number(username),
          uid: uid,
          isCaller: true,
          type: 'voice',
        });

        navigation.navigate('VoiceCall');
      }

    } catch (e) {
      console.log('CALL ERROR:', e?.response?.data || e.message);
    } finally {
      setVoiceLoading(false);
    }
  };

  // const startVideoCall = async () => {
  //   const localName = await AsyncStorage.getItem('username');
  //   const localAvatar = await AsyncStorage.getItem('profilePic');
  //   if (!uid) {
  //     Alert.alert('Please wait');
  //     return;
  //   }

  //   try {
  //     const startRes = await privateAPI.post('/api/call/start', {
  //       callerId: uid,
  //       receiverId: Number(username),
  //       callType: 'video',
  //     });

  //     if (!startRes?.data?.data) {
  //       Alert.alert('Call Failed', 'No response from server');
  //       return;
  //     }

  //     const { channelName, receiverName, receiverPic, rtcToken } = startRes.data.data;

  //     setCallState({
  //       status: CALL_STATUS.OUTGOING,
  //       type: 'video',
  //       channel: channelName,
  //       token: rtcToken,
  //       localUid: uid,
  //       remoteUid: Number(username),
  //       remoteName: receiverName,
  //       remoteAvatar: receiverPic,
  //       localName: localName,
  //       localAvatar: localAvatar,
  //       isCaller: true,
  //       autoStartVideo: true,
  //     });
  //   } catch (error) {
  //     console.log('❌ Video call error:', error.response?.data || error.message);
  //     Alert.alert('Call Failed', JSON.stringify(error.response?.data || error.message));
  //   }
  // };

  const startVideoCall = async () => {
    console.log("Start Video call")
    if (videoLoading) return;

    setVideoLoading(true);

    try {
      const res = await privateAPI.post('/api/call/start', {
        callerId: uid,
        receiverId: Number(username),
        callType: 'video', // 🔥 CHANGE HERE
      });

      const response = res.data;
      const data = response.data;

      console.log('📞 VIDEO CALL API RESPONSE:', response);

      // BUSY CASE    
      if (response.message === 'User is busy') {

        setCallStateGlobal({
          status: 'BUSY',
          remoteName: data.receiverName,
          remoteAvatar: data.receiverPic,
          type: 'video', // 🔥 ADD THIS
        });

        navigation.navigate('VoiceCall');
        return;
      }


      // ✅ NORMAL VIDEO CALL

      if (response.status === 1) {
        setCallStateGlobal({
          status: 'OUTGOING',
          channel: data.channelName,
          token: data.rtcToken,

          remoteName: data.receiverName,
          remoteAvatar: data.receiverPic,

          remoteUserId: Number(username),
          uid: uid,
          isCaller: true,

          type: 'video', // 🔥 IMPORTANT
        });

        navigation.navigate('VoiceCall');
      }

    } catch (e) {
      console.log('❌ VIDEO CALL ERROR:', e?.response?.data || e.message);
    } finally {
      setVideoLoading(false);
    }
  };

  const markAllAsRead = useCallback(async () => {
    try {
      console.log("📤 Marking ALL messages read");
      console.log("Sender id ", username, "Receiver id :", uid);
      const res = await privateAPI.post(
        "/chat/markAllRead",
        {
          senderId: Number(username),
          receiverId: uid,
        },
      );
      console.log(res.data, "=================================");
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
    console.log("Before mark all");
    if (!uid) return;
    markAllAsRead();
    console.log("After mark all");
  }, [uid, markAllAsRead]);

  const handleCameraMediaSelected = async (mediaArray) => {
    setShowCameraModal(false);
    const media = mediaArray[0];
    if (!media) return;

    // ── Video: no crop needed ────────────────────────────────────────────────
    const isVideo =
      media.type?.startsWith('video') || media.type?.includes('webm');

    if (isVideo) {
      updateSelectedMedia({
        uri: media.uri,
        type: media.type,
        name: media.name || `chat${Date.now()}.webm`,
      });
      setIsModalVisible(true);
      return;
    }

    // ── Image: crop → extract metadata → send ───────────────────────────────
    try {
      const cropped = await ImageCropPicker.openCropper({
        path: media.uri,
        freeStyleCropEnabled: true,
        hideBottomControls: false,
        cropperStatusBarColor: '#25D366',  // ✅ # prefix required
        cropperToolbarColor: '#25D366',  // ✅
        cropperToolbarWidgetColor: '#ffffff',  // ✅
        cropperActiveWidgetColor: '#25D366',  // ✅
        cropperCircleOverlay: false,
        cropping: true,
        width: 1080,
        height: 1080,
        enableRotationGesture: true,
      });

      // Extract EXIF dims before sending so SmartImage skips getSize at render
      const meta = await extractImageMeta(cropped.path);

      updateSelectedMedia({
        uri: cropped.path,
        type: cropped.mime,
        name: cropped.path.split('/').pop(),
        imageWidth: meta.imageWidth,
        imageHeight: meta.imageHeight,
      });
      setIsModalVisible(true);

    } catch (error) {
      if (error.code === 'E_PICKER_CANCELLED') {
        console.log('User cancelled crop.');
      } else {
        console.log('Crop error', error);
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

      const mappedMessages = newMessages.map(msg => {
        // ✅ Decrypt top-level message
        let decryptedMessage = msg.message;
        if (msg.isEncrypted && msg.nonce && msg.message) {
          decryptedMessage = decryptMessage(msg.message, msg.nonce);
        }

        // ✅ Decrypt nested reply preview
        let replyToMessage = msg.replyToMessage ?? null;
        if (replyToMessage?.isEncrypted && replyToMessage?.nonce && replyToMessage?.message) {
          replyToMessage = {
            ...replyToMessage,
            message: decryptMessage(replyToMessage.message, replyToMessage.nonce),
            isEncrypted: false,
          };
        }

        return {
          ...msg,
          message: msg.chatType === 'LOCATION'
            ? (msg.locationAddress || msg.message)
            : decryptedMessage,
          replyToMessage,
          isEncrypted: false,  // already decrypted — prevent double-decrypt
          messageType: msg.chatType === 'LOCATION' ? 'location' : msg.messageType,
          latitude: msg.latitude ?? null,
          longitude: msg.longitude ?? null,
          locationAddress: msg.locationAddress || msg.message || null,
          receiverRead: msg.receiverRead === true || msg.receiverRead === 1,
          senderRead: msg.senderRead === true || msg.senderRead === 1,
        };
      });

      setChatMessageStatus(prev => {
        if (isLoadMore) {
          const prevMap = new Map(prev.map(m => [String(m.chatId), m]));
          mappedMessages.forEach(m => {
            const key = String(m.chatId);
            if (!prevMap.has(key)) {
              prevMap.set(key, m);
            } else {
              const existing = prevMap.get(key);
              prevMap.set(key, { ...m, receiverRead: existing.receiverRead || m.receiverRead });
            }
          });
          return Array.from(prevMap.values());
        } else {
          const prevMap = new Map(prev.map(m => [String(m.chatId), m]));
          return mappedMessages.map(m => {
            const existing = prevMap.get(String(m.chatId));
            return {
              ...m,
              receiverRead: existing?.receiverRead === true ? true
                : (m.receiverRead === true || m.receiverRead === 1),
            };
          });
        }
      });

    } catch (error) {
      console.log('getAllMessages error:', error);
    } finally {
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, [username, pageNo, pageSize]);

  const [editingMessageId, setEditingMessageId] = useState(null);

  const sendTypingEvent = useCallback((typing) => {
    ChatSocketService.sendMessage('/app/typing', {
      fromUserId: uid,
      toUserId: Number(username),
      isTyping: typing,
    });
  }, [uid, username]);

  useEffect(() => {
    isEditingRef.current = !!editingMessage;
  }, [editingMessage]);

  const handleTyping = useCallback((text) => {
    setContent(text);

    if (!isCurrentlyTyping.current) {
      isCurrentlyTyping.current = true;
      sendTypingEvent(true);
    }
    clearTimeout(typingPublishTimeoutRef.current);
    typingPublishTimeoutRef.current = setTimeout(() => {
      isCurrentlyTyping.current = false;
      sendTypingEvent(false);
    }, 2000);
  }, [sendTypingEvent]);

  const saveMessages = async (type = 'text') => {
    const mediaToSend = selectedMediaRef.current;
    if (!editingMessageId && !mediaToSend && !content.trim()) return;

    setSendingType(type);

    try {
      // ─── EDIT MODE ───────────────────────────────────────────
      if (editingMessageId) {
        if (!content.trim()) return;

        const { encrypted, nonce } = encryptMessage(content.trim());

        await ChatServices.updateMessage(editingMessageId, {
          message: encrypted,
          nonce,
          isEncrypted: true,
        });

        setChatMessageStatus(prev =>
          prev.map(msg =>
            msg.chatId === editingMessageId
              ? { ...msg, message: content.trim(), isEdited: true }
              : msg
          )
        );
        setEditingMessageId(null);
        setEditingMessage(null);
        setEditContent('');
        setContent('');
        return;
      }

      // ─── SEND MODE ───────────────────────────────────────────
      const textToSend = type === 'media' ? caption : content; // ✅ use caption for media

      let messageToSend = '';
      let encryptionMeta = null;

      if (textToSend && textToSend.trim().length > 0) { // ✅ was: content → now textToSend
        const result = encryptMessage(textToSend.trim());
        if (result) {
          messageToSend = result.encrypted;
          encryptionMeta = { nonce: result.nonce };
        } else {
          console.warn('Encryption failed, falling back to plaintext');
          messageToSend = textToSend.trim();
        }
      }

      const replyToSend = replyingTo;
      const isAudio =
        mediaToSend?.type?.includes('audio') ||
        mediaToSend?.name?.startsWith('voice_') ||
        mediaToSend?.name?.endsWith('.mp3') ||
        mediaToSend?.name?.endsWith('.m4a') ||
        mediaToSend?.name?.endsWith('.ogg') ||
        mediaToSend?.name?.endsWith('.wav') ||
        mediaToSend?.name?.endsWith('.aac');

      const isVideo =
        !isAudio && (
          mediaToSend?.type?.includes('video') ||
          mediaToSend?.name?.endsWith('.webm') ||
          mediaToSend?.name?.endsWith('.mp4')
        );

      const isImage =
        mediaToSend?.type?.includes('image') ||
        mediaToSend?.type?.includes('webp') ||
        mediaToSend?.type?.includes('jpeg') ||
        mediaToSend?.type?.includes('jpg') ||
        mediaToSend?.type?.includes('png');

      const isDocument = mediaToSend && !isAudio && !isVideo && !isImage;

      const chatType = isAudio
        ? 'VOICECHAT'
        : isDocument
          ? 'FILE'
          : isVideo
            ? 'VIDEO'
            : isImage
              ? 'IMAGE'
              : 'TEXT';

      const optimisticChatFiles = mediaToSend
        ? [{
          filePath: mediaToSend.uri,
          fileType: mediaToSend.type ?? 'application/octet-stream',
          fileName: mediaToSend.name,
          fileSize: mediaToSend.size ?? null,
          duration: mediaToSend.duration ?? null,   // ← add this

        }]
        : [];

      const messageType = isDocument ? 'file' : mediaToSend ? 'media' : 'text';
      const tempId = `temp-${Date.now()}`;

      const optimisticMessage = {
        chatId: tempId,
        chatSenderId: uid,
        chatReceiverId: Number(username),
        message: textToSend,        // ✅ was: content → now textToSend (shows caption in bubble)
        isEncrypted: !!encryptionMeta,
        nonce: encryptionMeta?.nonce ?? null,
        chatCreatedOn: new Date().toISOString(),
        chatFiles: optimisticChatFiles,
        replyToMessage: replyToSend || null,
        messageType,
        chatType,
        senderRead: true,
        receiverRead: false,
        isSending: true,
      };

      setChatMessageStatus(prev => [optimisticMessage, ...prev]);
      flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
      setTimeout(() => flatListRef.current?.scrollToOffset({ offset: 0, animated: true }), 150);

      setContent('');
      setCaption('');                 // ✅ clear caption after send
      updateSelectedMedia(null);
      setIsModalVisible(false);
      setReplyingTo(null);
      clearTimeout(typingPublishTimeoutRef.current);
      if (isCurrentlyTyping.current) {
        isCurrentlyTyping.current = false;
        sendTypingEvent(false);
      }

      const response = await ChatServices.saveMessage({
        chatReceiverId: username,
        message: messageToSend,      // ✅ encrypted caption or encrypted text
        media: mediaToSend,
        replyToMessageId: replyToSend?.chatId || null,
        nonce: encryptionMeta,
        chatType,
      });

      const realChatId = response?.data?.data?.chatId ?? response?.data?.chatId;

      const STATUSRANK = { SENT: 1, DELIVERED: 2, READ: 3, PLAYED: 4 };
      setChatMessageStatus(prev =>
        prev.map(m => {
          if (m.chatId !== tempId) return m;
          const existingRank = STATUSRANK[m.messageStatus] ?? 0;
          return {
            ...m,
            chatId: realChatId || tempId,
            isSending: false,
            messageStatus:
              existingRank > STATUSRANK['SENT'] ? m.messageStatus : 'SENT',
          };
        })
      );

    } catch (err) {
      console.log('SaveMessages Error:', err.message);
      setChatMessageStatus(prev =>
        prev.filter(m => !String(m.chatId).startsWith('temp-'))
      );
    } finally {
      setSendingType(null);
      setTimeout(() => flatListRef.current?.scrollToOffset({ offset: 0, animated: true }), 100);
    }
  };


  const handleDeleteMessage = async (deleteType, closeModalFn) => {
    try {
      const idsToDelete = selectedMessages.map(m => m.chatId);
      if (idsToDelete.length === 0) return;

      await ChatServices.deleteMessageById({ chatIds: idsToDelete, userId: uid, deleteType });
      const idSet = new Set(idsToDelete.map(String));

      if (deleteType === 'everyone') {
        setChatMessageStatus(prev =>
          prev.map(m => {
            if (idSet.has(String(m.chatId))) {
              return { ...m, isDeletedForEveryone: true, message: null, chatFiles: [] };
            }
            // ✅ Same patch for nested replyToMessage
            if (m.replyToMessage && idSet.has(String(m.replyToMessage.chatId))) {
              return {
                ...m,
                replyToMessage: {
                  ...m.replyToMessage,
                  isDeletedForEveryone: true,
                  message: null,
                  mediaUrl: null,
                },
              };
            }
            return m;
          })
        );
      } else {
        setChatMessageStatus(prev => prev.filter(m => !idSet.has(String(m.chatId))));
        // ✅ NEW: clear reply pointers for "delete for me"
        setChatMessageStatus(prev =>
          prev.map(m => {
            if (m.replyToMessage && idSet.has(String(m.replyToMessage.chatId))) {
              return { ...m, replyToMessage: null };
            }
            return m;
          })
        );
      }

      setSelectedMessages([]);
      setIsSelectionMode(false);
    } catch (e) {
      console.error('Delete Error', e);
      Alert.alert('Error', 'Delete failed');
    } finally {
      closeModalFn?.();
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
      const next = isSelected
        ? prev.filter((msg) => msg.chatId !== item.chatId)
        : [...prev, item];

      // ✅ auto-exit selection mode when all deselected
      if (next.length === 0) setIsSelectionMode(false);
      return next;
    });
  };

  const [keyboardVerticalOffset, setKeyboardVerticalOffset] = useState(Platform.OS === 'ios' ? 60 : 0);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardVerticalOffset(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVerticalOffset(0);
    });
    const willHideSub = Keyboard.addListener('keyboardWillHide', () => {
      setKeyboardVerticalOffset(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
      willHideSub.remove();
      setKeyboardVerticalOffset(0);
    };
  }, []);

  const handleMessageLongPress = (item) => {
    setIsSelectionMode(true);
    setSelectedMessages((prev) => {
      const already = prev.some((m) => m.chatId === item.chatId);
      return already ? prev : [...prev, item];
    });
    // ✅ do NOT open actionModalVisible here — toolbar handles it
  };

  const cancelSelection = () => {
    setIsSelectionMode(false);
    setSelectedMessages([]);
    setLongPressedItem(null);
    setLongPressedMessage(null);
  };

  const handleMediaLongPress = (item) => {
    setIsSelectionMode(true);
    setSelectedMessages((prev) => {
      const already = prev.some((m) => m.chatId === item.chatId);
      return already ? prev : [...prev, item];
    });
    // keep these so forward/download still works if needed later
    setLongPressedItem(item);
    setLongPressedMessage(item);
  };


  const handleReplyPress = () => {
    if (!liveLongPressed) return;

    const replyItem = { ...liveLongPressed };

    // ✅ Decrypt so reply preview bubble shows plaintext, not ciphertext
    if (replyItem.isEncrypted && replyItem.nonce && replyItem.message) {
      replyItem.message = decryptMessage(replyItem.message, replyItem.nonce);
      replyItem.isEncrypted = false;
    }

    setReplyingTo(replyItem);
    setActionModalVisible(false);
    setLongPressedItem(null);
    setLongPressedMessage(null);
  };
  const handleAction = (action) => {
    if (action === 'Copy') {
      handleCopyMessage();
      return;
    }
    if (action === 'Reply') {
      handleReplyPress();
      return;
    }
    if (action === 'Forward') {
      handleSharePress();
      setActionModalVisible(false);
      setLongPressedItem(null);
      return;
    }
    if (action === 'Delete') {
      handleDeletePress();
      setActionModalVisible(false);
      setLongPressedItem(null);
      return;
    }
    if (action === 'Edit') {
      if (String(liveLongPressed?.chatId).startsWith('temp-')) {
        Alert.alert('Cannot edit', 'Message is still sending.');
        return;
      }
      setContent(liveLongPressed.message);
      setEditingMessage(liveLongPressed);
      setEditingMessageId(liveLongPressed.chatId);
      setActionModalVisible(false);
      setLongPressedItem(null);
      setLongPressedMessage(null);
      return;
    }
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
    if (modalType === 'message') {
      const isSender = liveLongPressed?.chatSenderId === uid;
      const isVoice = liveLongPressed?.chatType === 'VOICECHAT';

      // Hide Copy and Edit for voice messages
      if (isVoice) {
        return messageActions.filter(a => a.label !== 'Edit' && a.label !== 'Copy');
      }

      if (isSender) {
        const messageTime = new Date(liveLongPressed?.chatCreatedOn);
        const now = new Date();
        const diffInHours = (now - messageTime) / (1000 * 60 * 60);
        if (diffInHours > 1) {
          return messageActions.filter(a => a.label !== 'Edit');
        }
        return messageActions;
      } else {
        return messageActions.filter(a => a.label !== 'Edit');
      }
    }

    if (modalType === 'media') {
      const hasMediaFiles =
        liveLongPressed?.chatFiles &&
        liveLongPressed.chatFiles.length > 0 &&
        liveLongPressed.chatFiles[0].filePath;
      if (hasMediaFiles) {
        return mediaActions;
      } else {
        return mediaActions.filter(action => action.label !== 'Save');
      }
    }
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
    if (!liveLongPressed?.message) return;
    Clipboard.setString(liveLongPressed.message);
    ToastAndroid.show('Message copied to clipboard', ToastAndroid.SHORT);
    setActionModalVisible(false);
    setLongPressedItem(null);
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

  const handleMediaPress = (mediaUri, isVideo = false) => {
    if (selectedMessages.length > 0) return;
    Keyboard.dismiss();
    setSelectedMediaItem({ uri: mediaUri, isVideo });
    setMediaModalVisible(true);
  };

  const handleDeletePress = () => {
    if (selectedMessages.length === 0 && liveLongPressed) {
      setSelectedMessages([liveLongPressed]);
      setLongPressOpen(true);
    }
  };

  const handleSharePress = () => {
    // ✅ helper to resolve the correct chatType per message
    const resolveChatType = (msg) => {
      if (msg.messageType === 'location') return 'LOCATION';
      if (msg.chatType === 'VOICECHAT') return 'VOICECHAT'; // ✅ preserve voice
      return msg.chatType;
    };

    if (selectedMessages.length > 0) {
      navigation.navigate('AllUserList', {
        forwardMessages: selectedMessages.map(msg => ({
          ...msg,
          latitude: msg.latitude,
          longitude: msg.longitude,
          locationAddress: msg.locationAddress ?? msg.message,
          chatType: resolveChatType(msg), // ✅
        })),
        sourceScreen: 'ChatScreen',
      });
    } else if (liveLongPressed) {
      navigation.navigate('AllUserList', {
        forwardMessages: {
          ...liveLongPressed,
          latitude: liveLongPressed.latitude,
          longitude: liveLongPressed.longitude,
          locationAddress: liveLongPressed.locationAddress ?? liveLongPressed.message,
          chatType: resolveChatType(liveLongPressed), // ✅
        },
        sourceScreen: 'ChatScreen',
      });
    }
    setActionModalVisible(false);
    setLongPressedItem(null);
  };

  const isValidImage =
    data?.profilePicUrl &&
    data?.profilePicUrl.trim() !== '' &&
    data?.profilePicUrl !== 'null';

  const avatarBg = getAvatarColor(data?.userName);
  const avatarTextColor = getTextColor(avatarBg);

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
    updateSelectedMedia(null);
  };

  const handleConfirmModal = () => {
    setLongPressOpen(false);
    setConfirmModal(true);
  };

  const handleCancel = () => {
    setLongPressOpen(false);
    setSelectedMessages([]);
    setIsSelectionMode(false);  // ✅ add this
  };

  const groupedMessages = chatMessageStatus.reduce((acc, item) => {
    const date = formatDate(item.chatCreatedOn);
    if (!acc[date]) acc[date] = [];
    acc[date].push(item);
    return acc;
  }, {});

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
        if (seenChatIds.has(key)) return;
        seenChatIds.add(key);
        items.push({ type: 'message', ...msg });
      });
      items.push({ type: 'date', id: `date-${date}`, date });
    });

    return items;
  }, [groupedMessages]);

  const liveLongPressed = useMemo(() => {
    if (!longPressedMessage) return null;
    const live = chatMessageStatus.find(
      m => String(m.chatId) === String(longPressedMessage.chatId)
    );
    return live ?? longPressedMessage;
  }, [longPressedMessage, chatMessageStatus]);

  const renderStoryReply = (item) => {
    if (item.replyType !== "story") return null;
    return (
      <View style={styles.storyReplyOuter}>
        <Text style={styles.storyReplyTitle}>Replied to your story</Text>
        <View style={styles.storyReplyContainer}>
          <View style={styles.storyReplyRow}>
            <Image
              source={{ uri: item.storyMediaUrl }}
              style={[
                styles.storyReplyThumb,                         // always apply base style
                !item.storyStatus && styles.storyReplyThumbBlur // optional dim overlay style
              ]}
              blurRadius={item.storyStatus ? 0 : 10}
            />

            <View style={styles.storyReplyMeta}>
              <Feather name='camera' size={20} color={theme.color} />
              <Text style={styles.storyReplyType}>Photo</Text>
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
      if (!fileType) return false;
      const lowerType = fileType.toLowerCase();
      return (
        lowerType.includes('video') ||
        lowerType.includes('webm') ||
        lowerType.includes('mp4')
      );
    };

    if (item.isDeletedForEveryone) {
      return (
        <View
          style={[
            styles.textMessageContainer,
            isSender ? styles.senderContainer : styles.receiverContainer,
          ]}
        >
          <View
            style={[
              styles.messageBubble,
              isSender ? styles.outgoingMessage : styles.incomingMessage,
              { flexDirection: 'row', alignItems: 'center', gap: 6 },
            ]}
          >
            <Ionicons name="ban-outline" size={14} color="#999" />
            <Text style={styles.deletedMessageText}>This message was deleted</Text>
          </View>
        </View>
      );
    }

    return (
      <View
        style={[
          styles.mediaMessageContainer,
          isSender ? styles.senderContainer : styles.receiverContainer,
          isSelected && styles.selectedMessage
        ]}
      >
        <Pressable
          activeOpacity={1}
          onLongPress={() => handleMediaLongPress(item)}
          delayLongPress={300}
          onPress={() => {
            if (isSelectionMode || selectedMessages.length > 0) {  // ✅ added isSelectionMode
              toggleMessageSelection(item);  // ✅ call toggleMessageSelection directly, not handleMessagePress
            }
          }}
        >
          <View
            style={[
              styles.messageBubblevideo,
              isSender ? styles.senderBubble : styles.receiverBubble
            ]}
          >
            {item.isDeletedForEveryone ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="ban-outline" size={14} color="#999" />
                <Text style={styles.deletedMessageText}>This message was deleted</Text>
              </View>
            ) : (
              <>
                {item.replyToMessage && (
                  <Pressable onPress={() => scrollToMessage(item.replyToMessage.chatId)}>
                    <Text>{item.userId}</Text>
                    <View style={styles.replyBlock}>
                      <Text style={styles.replySender}>
                        {item.replyToMessage.chatSenderId === uid
                          ? 'You'
                          : item.replyToMessage.userAccountName}
                      </Text>

                      {item.replyToMessage.isDeletedForEveryone ? (
                        // ✅ Deleted state
                        <Text style={[styles.replyText, { fontStyle: 'italic', color: '#999' }]}>
                          🚫 This message was deleted
                        </Text>
                      ) : (
                        // ✅ Normal content — THIS closing </> was MISSING in your code
                        <>
                          {item.replyToMessage.chatType === 'VOICECHAT' ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                              <Ionicons name="mic" size={13} color="#00a2e8" />
                              <Text style={[styles.replyText, { color: '#00a2e8' }]}>Voice message</Text>
                            </View>
                          ) : item.replyToMessage.mediaUrl ? (
                            <View style={styles.mediaReplyContainer}>
                              <Image
                                source={{ uri: item.replyToMessage.mediaUrl }}
                                style={styles.replyThumbnail}
                                resizeMode="cover"
                              />
                              <View style={styles.mediaTypeBadge}>
                                {isVideo(item.replyToMessage.mediaType) ? (
                                  <>
                                    <Ionicons name="videocam" size={13} color={theme.color} />
                                    <Text style={styles.mediaTypeLabel}>Video</Text>
                                  </>
                                ) : (
                                  <>
                                    <Ionicons name="image" size={13} color={theme.color} />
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
                        </>
                      )}
                    </View>
                  </Pressable>
                )}
              </>
            )}
            {item?.chatFiles?.length > 0 ? (
              item.isDeletedForEveryone ? (
                // ✅ Deleted state — show placeholder instead of media
                <View style={styles.deletedMediaPlaceholder}>
                  <Ionicons name="ban-outline" size={18} color="#999" />
                  <Text style={[styles.deletedText, { marginLeft: 6 }]}>This message was deleted</Text>
                </View>
              ) :
                isVideo(item.chatFiles[0].fileType) ? (
                  <Pressable
                    onPress={() => {
                      if (isSelectionMode || selectedMessages.length > 0) {
                        toggleMessageSelection(item);
                      } else {
                        handleMediaPress(item.chatFiles[0].filePath, true);
                      }
                    }}
                    onLongPress={() => handleMediaLongPress(item)}
                    delayLongPress={300}
                  >
                    <View style={{
                      width: responsiveWidth(65),  // videos stay at max width since we can't measure before load
                      height: responsiveHeight(25),
                      borderRadius: 12,
                      overflow: 'hidden',
                      backgroundColor: '#000',
                      minWidth: responsiveWidth(30),  // ← add min
                    }}>
                      {item.chatFiles[0]?.thumbnailPath ? (
                        <Image
                          source={{ uri: item.chatFiles[0].thumbnailPath }}
                          style={{ width: '100%', height: '100%' }}
                          resizeMode="cover"
                        />
                      ) : (
                        // Fallback if thumbnailPath is missing
                        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                          <Ionicons name="videocam" size={36} color="rgba(255,255,255,0.4)" />
                        </View>
                      )}

                      {/* Play icon overlay */}
                      <View style={[styles.playIconOverlay, { position: 'absolute' }]}>
                        <Ionicons name="play" size={25} color="white" />
                      </View>

                      {/* Duration badge */}
                      {item.chatFiles[0]?.duration != null && (
                        <View style={styles.durationBadge}>
                          <Text style={styles.durationText}>
                            {formatVideoDuration(item.chatFiles[0].duration)}
                          </Text>
                        </View>
                      )}
                    </View>
                  </Pressable>
                ) : (
                  <Pressable
                    onPress={() => {
                      if (isSelectionMode || selectedMessages.length > 0) {
                        toggleMessageSelection(item);
                      } else {
                        handleMediaPress(item.chatFiles[0].filePath, false);
                      }
                    }}
                    onLongPress={() => handleMediaLongPress(item)}
                  >
                    <SmartImage
                      uri={item.chatFiles[0].filePath}
                      imageWidth={item.chatFiles[0].imageWidth}    // present for freshly sent images
                      imageHeight={item.chatFiles[0].imageHeight}  // absent for old server messages → lazy fallback
                      resolution={2}
                    />
                  </Pressable>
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
        </Pressable>
      </View>
    );
  };

  const renderAudioMessage = (item) => {
    const isSelected = isMessageSelected(item);
    const isSender = item.chatSenderId?.toString() === uid?.toString();
    const file = item.chatFiles[0];

    if (item.isDeletedForEveryone) {
      return (
        <View
          style={[
            styles.textMessageContainer,
            isSender ? styles.senderContainer : styles.receiverContainer,
          ]}
        >
          <View
            style={[
              styles.messageBubble,
              isSender ? styles.outgoingMessage : styles.incomingMessage,
              { flexDirection: 'row', alignItems: 'center', gap: 6 },
            ]}
          >
            <Ionicons name="ban-outline" size={14} color="#999" />
            <Text style={styles.deletedMessageText}>This message was deleted</Text>
          </View>
        </View>
      );
    }

    return (
      <View
        style={[
          styles.textMessageContainer,
          isSender ? styles.senderContainer : styles.receiverContainer,
          isSelected && styles.selectedMessage,
          String(longPressedItem?.chatId) === String(item.chatId) && styles.longPressHighlight,
        ]}
      >
        <Pressable
          onLongPress={() => handleMessageLongPress(item)}
          delayLongPress={300}
          onPress={() => {
            if (isSelectionMode || selectedMessages.length > 0) {
              toggleMessageSelection(item);
            }
          }}
        >
          <AudioMessageBubble
            filePath={file.filePath}
            duration={file.duration ?? 0}
            isSender={isSender}
            timestamp={moment(item.chatCreatedOn || item.timeStamp).format('h:mm A')}
            ticks={renderTicks(item)}
            chatId={!isSender ? item.chatId : undefined}
            onPlayed={() => {
              // ✅ Immediately mark as PLAYED in local state for receiver's own view
              setChatMessageStatus(prev =>
                prev.map(m =>
                  String(m.chatId) === String(item.chatId)
                    ? { ...m, messageStatus: 'PLAYED' }
                    : m
                )
              );
            }}
            iconColor={isSender && item.messageStatus === 'PLAYED' ? '#00a2e8' : undefined}
          />

        </Pressable>
      </View>
    );
  };

  const renderTextMessage = (item) => {
    const isSelected = isMessageSelected(item);
    const isSender = item.chatSenderId?.toString() === uid?.toString();

    if (item.isDeletedForEveryone) {
      return (
        <View
          style={[
            styles.textMessageContainer,
            isSender ? styles.senderContainer : styles.receiverContainer,
          ]}
        >
          <View
            style={[
              styles.messageBubble,
              isSender ? styles.outgoingMessage : styles.incomingMessage,
              { flexDirection: 'row', alignItems: 'center', gap: 6 },
            ]}
          >
            <Ionicons name="ban-outline" size={14} color="#999" />
            <Text style={styles.deletedMessageText}>This message was deleted</Text>
          </View>
        </View>
      );
    }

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
          <Pressable
            onPress={() => {
              if (isSelectionMode || selectedMessages.length > 0) {
                toggleMessageSelection(item);
              } else {
                openInMaps();
              }
            }}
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
                {renderTicks(item)}
              </Text>
            </View>
          </Pressable>
          <View style={styles.receiverContainer}>
            {isTyping && <TypingBubble />}
          </View>
        </View>
      );
    }

    return (
      <View
        style={[
          styles.textMessageContainer,
          isSelected && styles.selectedMessage,
          isSender ? styles.senderContainer : styles.receiverContainer,
          String(longPressedItem?.chatId) === String(item.chatId) && styles.longPressHighlight,
          String(item.chatId) === highlightedMessageId && styles.highlightedMessage,
        ]}
      >
        <Pressable
          disabled={item.isDeletedForEveryone}
          onPress={() => {
            if (isSelectionMode || selectedMessages.length > 0) {
              toggleMessageSelection(item);
            }
          }}
          onLongPress={() => handleMessageLongPress(item)}
          delayLongPress={300}
          style={[
            styles.messageBubble,
            isSender ? styles.outgoingMessage : styles.incomingMessage,
          ]}
        >
          {item.replyToMessage && (
            <Pressable
              // ✅ Disable scroll-to if the original message was deleted
              onPress={() => {
                if (!item.replyToMessage.isDeletedForEveryone) {
                  scrollToMessage(item.replyToMessage.chatId);
                }
              }}
            >
              <View style={styles.replyBlock}>

                {item.replyToMessage.isDeletedForEveryone ? (
                  // ✅ DELETED — show ONLY this, nothing else
                  <Text style={[styles.replyText, { fontStyle: 'italic', color: '#999' }]}>
                    🚫 This message was deleted
                  </Text>
                ) : (
                  // ✅ NOT deleted — show sender + content normally
                  <>
                    <Text style={styles.replySender}>
                      {item.replyToMessage.chatSenderId === uid
                        ? 'You'
                        : item.replyToMessage.userAccountName}
                    </Text>

                    {item.replyToMessage.chatType === 'VOICECHAT' ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Ionicons name="mic" size={13} color="#00a2e8" />
                        <Text style={[styles.replyText, { color: '#00a2e8' }]}>Voice message</Text>
                      </View>
                    ) : item.replyToMessage.mediaUrl ? (
                      <View style={styles.mediaReplyContainer}>
                        <Image
                          source={{ uri: item.replyToMessage.mediaUrl }}
                          style={styles.replyThumbnail}
                          resizeMode="cover"
                        />
                        <View style={styles.mediaTypeBadge}>
                          {isVideo(item.replyToMessage.mediaType) ? (
                            <>
                              <Ionicons name="videocam" size={13} color={theme.color} />
                              <Text style={styles.mediaTypeLabel}>Video</Text>
                            </>
                          ) : (
                            <>
                              <Ionicons name="image" size={13} color={theme.color} />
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
                  </>
                )}

              </View>
            </Pressable>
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
        </Pressable>
      </View>
    );
  };

  const renderItem = useCallback(({ item, index }) => {
    if (item.type === 'date') {
      return <Text style={[styles.DateHeader, { color: theme.color }]}>{item.date}</Text>;
    }

    const isSender = item.chatSenderId === uid;

    return (
      <View
        style={[styles.MessageTextView, isSender ? styles.alignEnd : styles.alignStart]}
        onLayout={(e) => {
          // Store the y offset keyed by chatId
          itemOffsets.current[String(item.chatId)] = e.nativeEvent.layout.y;
        }}
      >
        {isAudioMessage(item)
          ? renderAudioMessage(item)
          : (() => {
            const fileType = item?.chatFiles?.[0]?.fileType?.toLowerCase() ?? '';
            const hasFile = item?.chatFiles?.length > 0 && item?.chatFiles?.[0]?.filePath;
            const isVideoFile = fileType.includes('video') || fileType.includes('webm') || fileType.includes('mp4');
            const isImageFile = fileType.includes('image') || fileType.includes('webp') ||
              fileType.includes('jpeg') || fileType.includes('jpg') || fileType.includes('png');
            const isFileMessage = hasFile && !isVideoFile && !isImageFile;
            const isMediaMessage = hasFile && (isVideoFile || isImageFile);

            return isFileMessage
              ? renderFileMessage(item)
              : isMediaMessage
                ? renderMediaMessage(item)
                : renderTextMessage(item);
          })()}
      </View>
    );
  }, [theme.color, uid, chatMessageStatus, longPressedItem, highlightedMessageId, isSelectionMode, selectedMessages]);

  const renderRatingBadge = () => {
    if (userType.toLowerCase() !== 'industry user') return null;

    return (
      <View style={styles.ratingBadge}>
           <Image
          source={Images.star}
          style={styles.starIcon}
          resizeMode="contain"
        />
        <Text style={styles.ratingText}>
          {Number(adminReview ?? 0).toFixed(1)}
        </Text>
     
      </View>
    );
  };

  const renderTopBar = () => {
    if (isSelectionMode && selectedMessages.length > 0) {
      const isSingleSelection = selectedMessages.length === 1;
      const singleMsg = isSingleSelection ? selectedMessages[0] : null;
      const isSender = singleMsg ? String(singleMsg.chatSenderId) === String(uid) : false;
      const isVoice = singleMsg?.chatType === 'VOICECHAT';
      const isText = singleMsg && !singleMsg.chatFiles?.length && singleMsg.messageType !== 'location';
      const isDeleted = singleMsg?.isDeletedForEveryone;

      const canReply = isSingleSelection && !isDeleted;
      const canCopy = isSingleSelection && isText && !isVoice && !isDeleted;
      const canEdit = isSingleSelection && isSender && isText && !isVoice && !isDeleted && (() => {
        const diff = (new Date() - new Date(singleMsg.chatCreatedOn)) / (1000 * 60 * 60);
        return diff <= 1;
      })();

      return (
        <View style={[styles.TopBar, { backgroundColor: theme.backgroundColor }]}>
          {/* Cancel */}
          <Pressable onPress={cancelSelection} hitSlop={10}>
            <Ionicons name="close" size={24} color={theme.color} />
          </Pressable>

          {/* Count */}
          <Text style={[styles.UsernameText, { color: theme.color }]}>
            {selectedMessages.length} selected
          </Text>

          {/* Actions */}
          <View style={styles.topBarRight}>

            {/* Reply — single message only */}
            {canReply && (
              <Pressable
                style={styles.callIconBtn}
                onPress={() => {
                  const replyItem = { ...singleMsg };
                  if (replyItem.isEncrypted && replyItem.nonce && replyItem.message) {
                    replyItem.message = decryptMessage(replyItem.message, replyItem.nonce);
                    replyItem.isEncrypted = false;
                  }
                  setReplyingTo(replyItem);
                  cancelSelection();
                }}
              >
                <Ionicons name="return-up-back" size={22} color={theme.color} />
              </Pressable>
            )}

            {/* Copy — single text message only */}
            {canCopy && (
              <Pressable
                style={styles.callIconBtn}
                onPress={() => {
                  Clipboard.setString(singleMsg.message);
                  ToastAndroid.show('Message copied', ToastAndroid.SHORT);
                  cancelSelection();
                }}
              >
                <Ionicons name="copy-outline" size={22} color={theme.color} />
              </Pressable>
            )}

            {/* Edit — single own text message within 1 hour */}
            {canEdit && (
              <Pressable
                style={styles.callIconBtn}
                onPress={() => {
                  setContent(singleMsg.message);
                  setEditingMessage(singleMsg);
                  setEditingMessageId(singleMsg.chatId);
                  cancelSelection();
                }}
              >
                <Ionicons name="create-outline" size={22} color={theme.color} />
              </Pressable>
            )}

            {/* Forward */}
            <Pressable onPress={handleSharePress} style={styles.callIconBtn}>
              <Ionicons name="arrow-redo" size={22} color={theme.color} />
            </Pressable>

            {/* Delete */}
            <Pressable onPress={() => setLongPressOpen(true)} style={styles.callIconBtn}>
              <Ionicons name="trash" size={22} color="red" />
            </Pressable>

          </View>
        </View>
      );
    }

    return (
      <View style={[styles.TopBar, { backgroundColor: theme.backgroundColor }]}>
        <View style={styles.topBarLeft}>
          <FontAwesome
            name="arrow-left"
            size={22}
            color={theme.color}
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          />
          <Pressable onPress={navigateToUserProfile} style={styles.profileSection}>

            <View style={styles.profileContainer}>
              {isValidImage ? (
                <Image
                  source={{ uri: data?.profilePicUrl }}
                  style={styles.profileImage}
                />
              ) : (
                <View style={[styles.initialAvatar, { backgroundColor: avatarBg }]}>
                  <Text style={[styles.initialText, { color: avatarTextColor }]}>
                    {getInitial(data?.userName)}
                  </Text>
                </View>
              )}
            </View>
            <Text style={styles.UsernameText}>{data?.userName}</Text>
            {renderRatingBadge()}
          </Pressable>
        </View>
        <View style={styles.topBarRight}>
          <Pressable onPress={startVoiceCall} style={styles.callIconBtn}>
            <Image source={Images.Fh_Call_Icon_2026} style={styles.icon} resizeMode="cover" />
          </Pressable>
          <Pressable onPress={startVideoCall} style={styles.callIconBtn}>
            <Image source={Images.Fh_VideoCall_Icon_2026} style={styles.icon} resizeMode="cover" />
          </Pressable>
        </View>
      </View>
    );
  };
  if (!uid) return null;

  return (
    <KeyboardAvoidingView
      style={[styles.keyboardAvoidingView, { backgroundColor: theme.backgroundColor }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 40}
    >
      <ImageBackground
        source={theme.chat_bg}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        {renderTopBar()}

        <FlatList
          ref={flatListRef}
          data={flatListData}
          keyExtractor={(item) =>
            item.type === 'date' ? `date-${item.date}` : `msg-${item.chatId}`
          }
          renderItem={renderItem}
          inverted
          maintainVisibleContentPosition={{
            minIndexForVisible: 1,
            autoscrollToTopThreshold: 20,
          }}
          initialNumToRender={50}
          maxToRenderPerBatch={30}
          windowSize={21}
          removeClippedSubviews
          updateCellsBatchingPeriod={50}
          keyboardShouldPersistTaps="handled"
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.15}
          contentContainerStyle={styles.scrollContent}
          onScrollToIndexFailed={(info) => {
            if (info.index < 0) return;
            flatListRef.current?.scrollToOffset({
              offset: info.averageItemLength * info.index,
              animated: false,
            });
            setTimeout(() => {
              const safeIndex = Math.min(info.index, flatListDataRef.current.length - 1);
              if (safeIndex < 0) return;
              flatListRef.current?.scrollToIndex({
                index: safeIndex,
                animated: true,
                viewPosition: 0.5,
              });
            }, 300);
          }}
          extraData={[chatMessageStatus, replyingTo, longPressedItem, highlightedMessageId, isSelectionMode, selectedMessages]}
        />

        {replyingTo && (
          <View style={styles.replyPreview}>
            <View style={globals.fdColumn}>
              {/* Sender name */}
              <Text style={styles.replyingToText}>
                Replying to {replyingTo.chatSenderId === uid ? 'You' : replyingTo.userAccountName}
              </Text>

              {/* Message preview text — hide for voice messages */}
              {replyingTo.chatType !== 'VOICECHAT' && replyingTo.message ? (
                <Text style={styles.replyMessageText} numberOfLines={1}>
                  {replyingTo.message}
                </Text>
              ) : null}
            </View>

            {/* Right side: media/voice preview + close button */}
            <View style={styles.replyRightContainer}>
              {replyingTo.chatType === 'VOICECHAT' ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 }}>
                  <Ionicons name="mic" size={14} color="#00a2e8" />
                  <Text style={[styles.replyMessageText, { color: '#00a2e8' }]}>
                    Voice message
                  </Text>
                </View>
              ) : replyingTo.chatFiles?.length > 0 ? (
                <Image
                  source={{ uri: replyingTo.chatFiles[0].filePath }}
                  style={styles.replyThumbnail}
                />
              ) : null}

              {/* Close button — always rendered, outside conditionals */}
              <Pressable onPress={() => setReplyingTo(null)} hitSlop={8}>
                <Ionicons name="close" size={40} color="black" />
              </Pressable>
            </View>
          </View>
        )}

        <View>
          {isTyping && <TypingBubble />}
        </View>

        <View
          style={[
            styles.inputBarContainer,
            { backgroundColor: theme.backgroundColor }
          ]}
        >
          {editingMessage && (
            <View style={styles.replyPreview}>
              <Ionicons name="create-outline" size={16} color="#00a2e8" />
              <Text style={styles.replyingToText}>  Editing message</Text>
              <Text style={styles.replyMessageText} numberOfLines={1}>
                {editingMessage.message}
              </Text>
              <Pressable onPress={() => {
                setEditingMessage(null);
                setEditingMessageId(null);
                setEditContent('');
                setContent('');
              }}>
                <Ionicons name="close" size={20} color="red" />
              </Pressable>
            </View>
          )}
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
                value={content}
                onChangeText={handleTyping}
                onBlur={() => {
                  if (Platform.OS === 'android') setKeyboardVerticalOffset(0);
                }}
              />
              {/* ✅ Shows send icon when text OR media is ready */}
              {content.trim().length > 0 || selectedMedia ? (
                <Pressable
                  style={styles.stdButton}
                  onPress={() => saveMessages('text')}  // ✅ arrow wrapper — not saveMessages()
                // disabled={!!sendingType}
                >
                  {sendingType ? (
                    <ActivityIndicator size="small" color="#00a2e8" />
                  ) : (
                    <Feather name="send" size={25} color="#00a2e8" />
                  )}
                </Pressable>
              ) : (
                <VoiceRecorderButton onSend={handleVoiceSend} onCancel={() => { }} />
              )}
            </View>
          </View>
        </View>

        {/* Action modal */}
        <Modal
          transparent
          visible={actionModalVisible}
          animationType="fade"
          onRequestClose={() => {
            setActionModalVisible(false);
            setLongPressedItem(null);
          }}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => {
              setActionModalVisible(false);
              setLongPressedItem(null);
            }}
          >
            <View style={styles.modalContentformodel}>
              {getActions()?.map((action) => (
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
              {selectedMessages.every(msg => String(msg.chatSenderId) === String(uid)) && (
                <Pressable onPress={handleConfirmModal}>
                  <Text style={styles.subtextModal}>Delete for everyone</Text>
                </Pressable>
              )}
              <Pressable onPress={() => handleDeleteMessage("me", () => setLongPressOpen(false))}>
                <Text style={styles.subtextModal}>Delete for me</Text>
              </Pressable>
              <Pressable onPress={handleCancel}>
                <Text style={styles.subtextModal}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        {isImageModalVisible && selectedImageUri && (
          <MediaViewer
            visible={isImageModalVisible}
            onClose={closeImageModal}
            media={{ type: 'image', uri: selectedImageUri }}
          />
        )}

        {/* Media preview modal */}
        <Modal
          visible={isModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={closeMediaModal}
          style={{ margin: 0 }}
        >
          <View style={[styles.modalContainer, { backgroundColor: theme.backgroundColor }]}>
            <View style={styles.modalContent}>
              {selectedMedia && (
                <View style={styles.mediaContainer}>
                  {selectedMedia.type.startsWith('image/') ? (
                    <Image source={{ uri: selectedMedia.uri }} style={styles.mediaContent} resizeMode='cover' />
                  ) : selectedMedia.type.startsWith('video/') ? (
                    <Video
                      source={{ uri: selectedMedia.uri }}
                      style={styles.mediaContent}
                      controls={true}
                      resizeMode="contain"
                    />
                  ) : (
                    <Text>Unsupported media type</Text>
                  )}
                </View>
              )}
              <View style={styles.captionContainer}>
                <TextInput
                  placeholder="Enter description..."
                  style={{ width: "90%", padding: 10, borderRadius: 10 }}
                  value={caption}
                  onChangeText={setCaption}
                  multiline
                />
                <Pressable
                  style={styles.sendButton}
                  onPress={() => {
                    saveMessages('media');
                    setCaption(''); // clear after send
                  }}
                  disabled={!!sendingType}
                >
                  {sendingType === 'media' ? (
                    <ActivityIndicator size="small" color="#000" />
                  ) : (
                    <MaterialDesignIcons name="send" size={24} color="#000" />
                  )}
                </Pressable>
              </View>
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
              <Pressable onPress={() => handleDeleteMessage("everyone", () => setConfirmModal(false))}>
                <Text style={styles.cancelButtonText}>Yes</Text>
              </Pressable>
              <Pressable
                style={styles.cancelButton}
                onPress={() => setConfirmModal(false)}
              >
                <Text style={styles.cancelButtonText}>No</Text>
              </Pressable>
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
        showFilesOption={true}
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
        onFileSelected={(files) => {
          const file = files?.[0];
          if (!file) return;
          setShowCameraModal(false);
          setPendingFile({ uri: file.uri, type: file.type, name: file.name, size: file.size ?? null });
          setFilePreviewVisible(true);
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

          const tempId = `temp-location-${Date.now()}`;
          const optimisticLocation = {
            chatId: tempId,
            chatSenderId: uid,
            chatReceiverId: Number(username),
            chatType: 'LOCATION',
            messageType: 'location',
            message: address,
            locationAddress: address,
            latitude,
            longitude,
            chatCreatedOn: new Date().toISOString(),
            chatFiles: [],
            senderRead: true,
            receiverRead: false,
            isSending: true,
          };
          setChatMessageStatus(prev => [optimisticLocation, ...prev]);

          try {
            const formData = new FormData();
            formData.append('chatReceiverId', username);
            formData.append('chatType', 'LOCATION');
            formData.append('latitude', latitude.toString());
            formData.append('longitude', longitude.toString());
            formData.append('locationAddress', address);

            const response = await privateAPI.post('/chat/saveMessage', formData, {
              headers: { 'Content-Type': 'multipart/form-data' },
            });

            const realChatId = response?.data?.data?.chatId ?? response?.data?.chatId;
            // ✅ FIX 1 applied here too: messageStatus: 'SENT' on location messages
            setChatMessageStatus(prev =>
              prev.map(m =>
                m.chatId === tempId
                  ? { ...m, chatId: realChatId || tempId, isSending: false, messageStatus: 'SENT' }
                  : m
              )
            );
          } catch (err) {
            console.log('Location send error:', err);
            setChatMessageStatus(prev => prev.filter(m => m.chatId !== tempId));
            Alert.alert('Error', 'Failed to send location.');
          }
        }}
      />

      {/* Unified media viewer modal */}
      <Modal
        visible={mediaModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setMediaModalVisible(false)}
        style={globals.m_0}
      >
        <View style={styles.mediaModalOverlay}>
          <Pressable
            style={styles.mediaModalClose}
            onPress={() => setMediaModalVisible(false)}
            hitSlop={20}
          >
            <Ionicons name="close" size={28} color="white" />
          </Pressable>

          <View style={styles.mediaModalContent}>
            {selectedMediaItem?.isVideo ? (
              <Video
                source={{ uri: selectedMediaItem.uri }}
                style={styles.mediaModalVideo}
                resizeMode="contain"
                repeat={true}
                controls={true}
                paused={false}
                onError={(e) => console.log('Video error:', e)}
              />
            ) : (
              <Image
                source={{ uri: selectedMediaItem?.uri || '' }}
                style={styles.mediaModalImage}
                resizeMode="contain"
              />
            )}
          </View>
        </View>
      </Modal>

      {/* File Preview Modal */}
      <Modal
        visible={filePreviewVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFilePreviewVisible(false)}
        style={globals.m_0}
      >
        <View style={styles.filePreviewOverlay}>
          <View style={styles.filePreviewHeader}>
            <Pressable
              onPress={() => {
                setFilePreviewVisible(false);
                setPendingFile(null);
              }}
              hitSlop={12}
            >
              <Ionicons name="close" size={26} color="#fff" />
            </Pressable>
            <Text style={styles.filePreviewTitle}>Send File</Text>
            <View style={{ width: 26 }} />
          </View>

          <View style={styles.filePreviewBody}>
            {(() => {
              if (!pendingFile) return null;
              const { icon, color, label } = getFileIconAndColor(pendingFile.type, pendingFile.name);
              const shortName = pendingFile.name?.length > 36
                ? pendingFile.name.substring(0, 33) + '...'
                : pendingFile.name;
              const sizeText = pendingFile.size
                ? pendingFile.size >= 1024 * 1024
                  ? `${(pendingFile.size / (1024 * 1024)).toFixed(1)} MB`
                  : `${(pendingFile.size / 1024).toFixed(1)} KB`
                : null;

              return (
                <View style={styles.filePreviewCard}>
                  <View style={[styles.filePreviewIconBlock, { backgroundColor: color }]}>
                    <MaterialDesignIcons name={icon} size={54} color="#fff" />
                    <Text style={styles.filePreviewExtLabel}>{label}</Text>
                  </View>
                  <Text style={styles.filePreviewName}>{shortName}</Text>
                  {sizeText && <Text style={styles.filePreviewSize}>{sizeText}</Text>}
                </View>
              );
            })()}
          </View>

          <View style={styles.filePreviewFooter}>
            <Pressable
              style={styles.filePreviewSendBtn}
              onPress={() => {
                if (!pendingFile) return;
                updateSelectedMedia(pendingFile);
                setFilePreviewVisible(false);
                setPendingFile(null);
                setTimeout(() => saveMessages('media'), 50);
              }}
            >
              <Feather name="send" size={22} color="#fff" />
            </Pressable>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  profileContainer: {
    width: 40,
    height: 40,
    borderRadius: 5,
    borderColor: "#ccc",
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveWidth(3),
  },

  profileImage: {
    width: '100%',
    height: '100%',
  },

  initialAvatar: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',

    alignItems: 'center',
  },

  initialText: {
    fontSize: 18,
    fontWeight: 'bold',
  },

  captionContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    width: "100%",
    marginTop: 10
  },
  scrollContent: {
    flexGrow: 1,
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
  icon: {
    width: 30,
    height: 30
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
    borderRadius: 4,
    backgroundColor: "#545454",
    position: 'absolute',
    top: responsiveHeight(3.5),
    left: -0.5,
    paddingHorizontal: 6.5,
    paddingVertical: 2,
  },
  ratingText: {
    color: '#ffffff',
    fontSize: responsiveFontSize(1.4),
    fontWeight: '800',
    marginRight: responsiveWidth(0.1),
  },
  starIcon: {
    width: responsiveWidth(2.5),
    height: responsiveWidth(2.5),
     transform: [{ translateX: -2 }],  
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
    padding: 2,
    paddingBottom: 8,
    maxWidth: responsiveWidth(70),
    marginVertical: 6,
    backgroundColor: "#fff"
  },
  messageBubble: {
    position: 'relative',
    borderRadius: 8,
    paddingTop: 6,
    paddingBottom: 10,
    paddingHorizontal: 10,
    maxWidth: '78%',
    marginVertical: 4,
  },
  senderBubble: {
    backgroundColor: "#fff",
    borderTopRightRadius: 0,
    borderTopLeftRadius: 14,
  },
  receiverBubble: {
    backgroundColor: "#fff",
    borderTopRightRadius: 14,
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

  videoContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    position: "relative"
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
    justifyContent: 'flex-start',
    gap: 10
  },

  storyReplyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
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
    width: '100%',
    height: '100%',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    padding: 12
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
    // position: 'absolute',
    // bottom: 0,
    // right: 10,
    padding: 10,
    backgroundColor: 'lightblue',
    borderRadius: 5,
    width: "10%",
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
    justifyContent: "space-between",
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
    width: "40%",
    height: 50,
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

  deletedMessageText: {
    color: '#000000',
    fontStyle: 'italic',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  locationBubble: {
    maxWidth: '75%',
    borderRadius: 5,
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
    gap: 7,
    marginTop: 2,
    position: "absolute",
    bottom: "5%",
    right: "5%",
  },
  longPressHighlight: {
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    borderRadius: 8,
  },
  highlightedMessage: {
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
  },
  mediaModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaModalClose: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 1000,
    padding: 10,
  },
  mediaModalContent: {
    flex: 1,
    width: '100%',
    // justifyContent: 'center',
    // alignItems: 'center',
    // paddingTop: 60,
  },
  mediaModalVideo: {
    width: '100%',
    height: '100%',
  },
  mediaModalImage: {
    width: '100%',
    height: '100%',
    maxHeight: '90%',
  },
  playIconOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -18 }, { translateY: -18 }],
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 8,
  },
  fileBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    maxWidth: responsiveWidth(72),
    minWidth: responsiveWidth(52),
    gap: 10,
  },
  fileIconBlock: {
    width: 46,
    height: 52,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
    gap: 3,
  },
  fileExtLabel: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  fileTextBlock: {
    flex: 1,
    justifyContent: 'center',
    gap: 3,
  },
  fileName: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    color: '#999',
  },
  fileSize: {
    fontSize: 11,
    color: '#999',
  },
  filePreviewOverlay: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    justifyContent: 'space-between',
  },
  filePreviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 16,
  },
  filePreviewTitle: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  filePreviewBody: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  filePreviewCard: {
    alignItems: 'center',
    backgroundColor: '#2b2b2b',
    borderRadius: 20,
    padding: 32,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 10,
  },
  filePreviewIconBlock: {
    width: 100,
    height: 110,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    gap: 6,
  },
  filePreviewExtLabel: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  filePreviewName: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 6,
  },
  filePreviewSize: {
    color: '#888',
    fontSize: 13,
  },
  filePreviewFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: Platform.OS === 'ios' ? 36 : 20,
    paddingTop: 12,
    gap: 10,
  },
  filePreviewSendBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#00a2e8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 0,
    right: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  durationText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  storyReplyThumb: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },
  storyReplyThumbBlur: {
    opacity: 0.6,  // optionally dim it further
  },
  replyRightContainer: {
    flexDirection: "row",
    alignItems: 'center',
    justifyContent: "flex-end",
    gap: 8,
  }
});

export default ChatScreen;