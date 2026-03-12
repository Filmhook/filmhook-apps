import { useNavigation, useRoute } from '@react-navigation/native';
// import { ZegoSendCallInvitationButton } from '@zegocloud/zego-uikit-prebuilt-call-rn';
import Clipboard from '@react-native-clipboard/clipboard';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import moment from 'moment';
import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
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
import { check, PERMISSIONS, request, RESULTS } from 'react-native-permissions';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Video from 'react-native-video';
import EmojiPicker from 'rn-emoji-keyboard';
import { ChatServices, UserServices } from '../../hooks/services';
import RenderVideo from '../../legacy/Screens/RenderVideo';
import { formatDate, getUserId } from '../../utils/utils';
// import PhotoEditor from '@baronha/react-native-photo-editor';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import MediaViewer from '../../../src/legacy/Screens/MediaViewer';
import privateAPI from '../../api/privateAPI';
import { CALL_STATUS } from '../../call/CallState';
import { Pressable, Text, TextInput, TouchableOpacity, } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { useCall } from '../../context/CallContext';
import { ThemeContext } from '../../theme/ThemeProvider';
const ChatScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [mediaLoading, setMediaLoading] = useState(false);
  const [longPressOpen, setLongPressOpen] = useState(false);
  const [content, setContent] = useState('');
  const [chatMessageStatus, setChatMessageStatus] = useState([]);
  const [imagePickerModalVisible, setImagePickerModalVisible] = useState(false);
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
  const [userDetails, setUserDetails] = useState([])
  const [isInteracting, setIsInteracting] = useState(false);
  const [processingAction, setProcessingAction] = useState(false);
  const [scrollDisabled, setScrollDisabled] = useState(false);
  const [userActionActive, setUserActionActive] = useState(false);

  const { data } = route?.params || {};
  const username = data?.userId || '';
  const receiverProfilePic = data?.profilePicUrl || '';
  const userType = data?.userType || '';
  const adminReview = data?.adminReview || '';

  useEffect(() => {
    (async () => {
      try {
        const UID = await getUserId();
        const parsedUID = Number(UID);

        if (!parsedUID) {
          console.warn('⚠️ UID not found in storage');
          return;
        }

        setUid(parsedUID);
        console.log('✅ LOGGED IN UID READY:', parsedUID);
      } catch (err) {
        console.error('❌ Failed to load UID', err);
      }
    })();
  }, []);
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
        Alert.alert(
          "Call Failed",
          "Backend returned error"
        );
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
        // 🔵 Remote
        remoteName: receiverName,
        remoteAvatar: receiverPic,

        // 🟢 Local
        localName: localName,
        localAvatar: localAvatar,

        isCaller: true,
      });

    } catch (error) {
      console.log("❌ API ERROR:", error.response?.data || error.message);

      Alert.alert(
        "API Error",
        JSON.stringify(error.response?.data || error.message)
      );
    }
  };

  const startVideoCall = async () => {
    const localName = await AsyncStorage.getItem('username');
    const localAvatar = await AsyncStorage.getItem('profilePic');
    if (!uid) {
      Alert.alert('Please wait');
      return;
    }

    const startRes = await privateAPI.post('/api/call/start', {
      callerId: uid,
      receiverId: Number(username),
      callType: 'video',
    });

    const { channelName, receiverName, receiverPic, rtcToken } =
      startRes.data.data;

    setCallState({
      status: CALL_STATUS.OUTGOING,
      type: 'video',
      channel: channelName,
      token: rtcToken,
      localUid: uid,
      remoteUid: Number(username),
      // 🔵 Remote
      remoteName: receiverName,
      remoteAvatar: receiverPic,

      // 🟢 Local
      localName: localName,
      localAvatar: localAvatar,
      isCaller: true,
    });
  };

  useEffect(() => {
    if (!uid || !username) return;

    const getUserDetails = async () => {
      try {
        const response = await UserServices.getUsersById(username);
        setUserDetails(response.data);
        console.log('👤 USER DETAILS:', response.data);
      } catch (error) {
        console.error('❌ getUserDetails error', error);
      }
    };

    getUserDetails();
  }, [uid, username]);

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

      setChatMessageStatus(prev => {
        const combined = isLoadMore
          ? [...prev, ...newMessages]
          : newMessages;
        const unique = Array.from(
          new Map(combined.map(item => [item.chatId, item])).values()
        );

        return unique;

      });

    } catch (error) {
      console.log("getAllMessages error:", error);
    } finally {
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, [username, pageNo, pageSize]);

  const pollLatestMessages = useCallback(async () => {
    try {
      const latestMessages = await ChatServices.getMessagesByUserId({
        chatReceiverId: username,
        pageNo: 1,
        pageSize,
      });

      setChatMessageStatus(prev => {
        const filteredPrev = prev.filter(msg => !msg.isSending);

        const merged = [...latestMessages, ...filteredPrev];

        const unique = Array.from(
          new Map(merged.map(item => [
            `${item.chatSenderId}-${item.message}-${item.chatCreatedOn}`,
            item
          ])).values()
        );

        return unique;
      });

    } catch (err) {
      console.log('Polling error:', err);
    }
  }, [username, pageSize]);

  useEffect(() => {
    const interval = setInterval(() => {
      pollLatestMessages();
    }, 3000);

    return () => clearInterval(interval);
  }, [pollLatestMessages]);

  const [editingMessageId, setEditingMessageId] = useState(null);

  const saveMessages = async (type = 'text') => {
    if (sendingType) return;

    setSendingType(type);

    try {
      if (editingMessageId) {
        if (!editContent.trim()) return;

        await ChatServices.updateMessage(editingMessageId, {
          message: editContent.trim(),
        });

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

      if (!selectedMedia && !content.trim()) return;

      const newMessage = {
        chatId: Date.now(),
        chatSenderId: uid,
        chatReceiverId: username,
        message: content,
        chatCreatedOn: new Date().toISOString(),

        chatFiles: selectedMedia
          ? [
            {
              filePath: selectedMedia.uri,
              fileType: selectedMedia.type.includes('video') ? '.mp4' : '.jpg',
              fileName: selectedMedia.name,
            },
          ]
          : [],

        replyToMessage: replyingTo || null,
        senderRead: true,
        receiverRead: false,
        isSending: true,
      };

      // 🔹 IMMEDIATE UI UPDATE (FAST)
      setChatMessageStatus(prev => [newMessage, ...prev]);

      // 🔹 RESET UI INPUTS
      setContent('');
      setSelectedMedia(null);
      setIsModalVisible(false);
      setReplyingTo(null);

      // 🔹 API CALL
      await ChatServices.saveMessage({
        chatReceiverId: username,
        message: content,
        media: selectedMedia,
        replyToMessageId: replyingTo?.chatId || null,
      });


    } catch (err) {
      console.log('SaveMessages Error:', err.message);

      setChatMessageStatus(prev =>
        prev.filter(msg => !msg.isSending)
      );
    } finally {
      setSendingType(null);
    }
  };

  const handleDeleteMessage = async (deleteType, closeModalFn) => {
    try {
      const idsToDelete = selectedMessages.map(m => m.chatId);

      // 🔹 API calls
      for (const id of idsToDelete) {
        await ChatServices.deleteMessageById(id, uid, deleteType);
      }

      // 🔹 OPTIMISTIC UI UPDATE (THIS is the key)
      setChatMessageStatus(prev =>
        prev.filter(msg => !idsToDelete.includes(msg.chatId))
      );

      setSelectedMessages([]);
    } catch (e) {
      console.error("Delete Error:", e);
      Alert.alert('Error', 'Delete failed');
    } finally {
      closeModalFn();
      setConfirmModal(false);
      setProcessingAction(false);
      setScrollDisabled(false);
      setUserActionActive(false);
    }
  };

  const handleMedia = async (media) => {
    try {
      // Check if media is video
      const isVideo =
        media.mime.startsWith('video/') ||
        media.mime.includes('mp4') ||
        media.mime.includes('webm') ||
        media.mime.includes('mov');

      if (isVideo) {
        const formattedMedia = {
          uri: media.path,
          type: media.mime,
          name: media.path.split('/').pop(),
        };

        setSelectedMedia(formattedMedia);
        setIsModalVisible(true);
        return;
      }
      if (media.mime.startsWith('image/')) {
        const cropped = await ImageCropPicker.openCropper({
          path: media.path,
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
          cropperToolbarWidgetPadding: 30,
          cropperToolbarHeight: 100,
          enableRotationGesture: true,
        });

        const formattedMedia = {
          uri: cropped.path,
          type: cropped.mime,
          name: cropped.path.split('/').pop(),
        };

        setSelectedMedia(formattedMedia);
        setIsModalVisible(true);
      }
    } catch (error) {
      if (error.code === 'E_PICKER_CANCELLED') {
        console.log('User cancelled operation.');
      } else {
        console.log('Media Handling Error:', error);
      }
    }
  };

  const openCamera = () => {
    ImageCropPicker.openCamera({
      mediaType: 'any',
      freeStyleCropEnabled: true,
      hideBottomControls: true,
    })
      .then((media) => {
        handleMedia(media);
      })
      .catch((error) => {
        if (error.code === 'E_PICKER_CANCELLED') {
          console.log('Camera operation was cancelled.');
        } else {
          console.log('Camera Error: ', error);
        }
      });
  };

  const openGallery = () => {
    ImageCropPicker.openPicker({
      mediaType: 'any',
      multiple: false,
      freeStyleCropEnabled: true,
      hideBottomControls: true,
    })
      .then((media) => {
        handleMedia(media);
      })
      .catch((error) => {
        if (error.code === 'E_PICKER_CANCELLED') {
          console.log('ImagePicker operation was cancelled.');
        } else {
          console.log('ImagePicker Error: ', error);
        }
      });
  };
  const openCameraWithPermission = async () => {
    const permission =
      Platform.OS === 'ios'
        ? PERMISSIONS.IOS.CAMERA
        : PERMISSIONS.ANDROID.CAMERA;

    let status = await check(permission);

    if (status === RESULTS.DENIED) {
      status = await request(permission);
    }

    if (status === RESULTS.GRANTED || status === RESULTS.LIMITED) {
      openCamera(); // ✅ your existing function
      return;
    }

    if (status === RESULTS.BLOCKED) {
      Alert.alert(
        'Camera Permission Blocked',
        'Please enable camera permission from settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]
      );
    }
  };

  const getGalleryPermission = () => {
    if (Platform.OS === 'ios') {
      return PERMISSIONS.IOS.PHOTO_LIBRARY;
    }

    if (Platform.Version >= 33) {
      return PERMISSIONS.ANDROID.READ_MEDIA_IMAGES;
    }

    return PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;
  };

  const openGalleryWithPermission = async () => {
    const permission = getGalleryPermission();

    let status = await check(permission);

    if (status === RESULTS.DENIED) {
      status = await request(permission);
    }

    if (status === RESULTS.GRANTED || status === RESULTS.LIMITED) {
      openGallery();
      return;
    }

    if (status === RESULTS.BLOCKED) {
      Alert.alert(
        'Gallery Permission Blocked',
        'Please enable gallery access from settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]
      );
    }
  };

  const selectMedia = async (type) => {
    if (type === 'camera') {
      openCameraWithPermission();
    } else if (type === 'gallery') {
      openGalleryWithPermission();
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
    setTimeout(() => setIsInteracting(false), 500);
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
    if (Platform.OS === 'ios') {
      return true;
    }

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
        console.log('Requesting permissions:', permissions);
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
          console.log(`Permission ${permission}:`, result);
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
              {
                text: 'Open Settings',
                onPress: () => {

                  Linking.openSettings();
                }
              }
            ]
          );
          return false;
        }

        return true;

      }

      else if (androidVersion >= 30) {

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

        console.log('READ_EXTERNAL_STORAGE result:', granted);

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert(
            'Permission Required',
            'Please enable storage permissions in app settings to download files.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Open Settings',
                onPress: () => Linking.openSettings()
              }
            ]
          );
          return false;
        }
        return true;
      }

      else {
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
              {
                text: 'Open Settings',
                onPress: () => Linking.openSettings()
              }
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
          [
            {
              text: 'OK',
              onPress: () => console.log('Download completed to app directory')
            }
          ]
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

      const isVideo = fileExtension.includes('mp4') ||
        fileExtension.includes('mov') ||
        fileExtension.includes('avi') ||
        fileExtension.includes('webm') ||
        urlLower.includes('.mp4') ||
        urlLower.includes('.mov') ||
        urlLower.includes('.webm');

      fileType = isVideo ? 'video' : 'image';
    }

    if (!mediaUrl) {
      Alert.alert('Error', 'No media to download');
      return;
    }
    const timestamp = new Date().getTime();
    const chatFile = longPressedMessage.chatFiles[0];
    const extension = chatFile.fileType || (fileType === 'video' ? '.mp4' : '.jpg');

    const finalFileName = fileName || `downloaded_${fileType}_${timestamp}${extension}`;

    Alert.alert('Download Started', `Downloading ${fileType}...`);

    try {

      if (Platform.OS === 'android' && Platform.Version >= 30) {
        console.log('Attempting app-specific directory download...');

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

      let downloadPath;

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
          {
            text: 'Retry',
            onPress: () => handleDownloadMedia()
          },
          {
            text: 'Cancel',
            style: 'cancel'
          }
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
        return messageActions
          .filter((a) => a.label !== "Edit")
        // .concat({
        //   label: "Report",
        //   icon: <Ionicons name="flag-outline" size={20} color="red" />,
        // });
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
    // { label: "Pin", icon: <MaterialIcons name="push-pin" size={20} color="#333" /> },
    { label: "Delete", icon: <Ionicons name="trash" size={20} color="red" /> },
  ];

  const mediaActions = [
    { label: "Reply", icon: <Ionicons name="return-up-back" size={20} color="#333" /> },
    { label: "Forward", icon: <Ionicons name="arrow-redo" size={20} color="#333" /> },
    // { label: "Pin", icon: <MaterialIcons name="push-pin" size={20} color="#333" /> },
    { label: "Delete", icon: <Ionicons name="trash" size={20} color="red" /> },
    // { label: "Mark as Unseen", icon: <Ionicons name="eye-off" size={20} color="#333" /> },
    // { label: "Save", icon: <Ionicons name="download-outline" size={20} color="#333" /> },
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
    setUserActionActive(true);
    setProcessingAction(true);
    setScrollDisabled(true);
    setActionModalVisible(false);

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
  const closeImagePickerModal = () => setImagePickerModalVisible(false);
  const openEmojiPicker = () => setOpenEmojiKeyboard(true);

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

    const sortedDates = Object.keys(groupedMessages)
      .sort((a, b) => new Date(b) - new Date(a));

    sortedDates.forEach(date => {
      const msgs = [...groupedMessages[date]].sort(
        (a, b) => new Date(b.chatCreatedOn) - new Date(a.chatCreatedOn)
      );

      msgs.forEach(msg => {
        items.push({
          type: 'message',
          ...msg,
        });
      });
      items.push({
        type: 'date',
        id: `date-${date}`,
        date,
      });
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
            <Image
              source={{ uri: item.storyMediaUrl }}
              style={styles.storyReplyThumb}
            />

            <View style={styles.storyReplyMeta}>
              <Text style={styles.storyReplyIcon}>📷</Text>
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
                      {item.replyToMessage.mediaType === ".webm" || item.replyToMessage.mediaType === ".mp4" ? (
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
              item.chatFiles[0].fileType === '.webm' ? (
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


            <Text style={styles.timestamp}>
              {moment(item.chatCreatedOn).format('h:mm A')}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const renderTextMessage = (item) => {
    const isSelected = isMessageSelected(item);
    const isSender = item.chatSenderId?.toString() === uid?.toString();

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
              handleMessageLongPress(item)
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
            <Text style={styles.Timestamp}>
              {moment(item.chatCreatedOn).format('h:mm A')}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };


  const MemoTextMessage = React.memo(renderTextMessage);
  const MemoMediaMessage = React.memo(renderMediaMessage);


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
      <View
        style={[
          styles.MessageTextView,
          isSender ? styles.alignEnd : styles.alignStart,
        ]}
      >
        {(item?.chatFiles?.length > 0 && item?.chatFiles[0]?.filePath) ||
          item?.replyToMessage?.mediaUrl ? (
          <MemoMediaMessage {...item} />
        ) : (
          <MemoTextMessage {...item} />
        )}
      </View>
    );
  }, [theme.color, uid]);


  const renderProfileImage = (profilePic, style, defaultImage) => (
    <Image
      source={
        profilePic?.trim()
          ? { uri: profilePic }
          : defaultImage
      }
      style={style}
      resizeMode="cover"
    />
  );
  const [loggedInUserId, setLoggedInUserId] = useState(null);
  useEffect(() => {
    const getUserId = async () => {
      const id = await AsyncStorage.getItem("userId");
      setLoggedInUserId(Number(id));
    };
    getUserId();
  }, []);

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
          {/* <Text>{data?.profilePicUrl}</Text> */}
          <Text style={styles.UsernameText}>{data?.userName}</Text>
          {renderRatingBadge()}
        </TouchableOpacity>
      </View>
      {/* RIGHT SIDE (CALL BUTTONS) */}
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
        {/* <TouchableOpacity onPress={() => {
          setCallState({
            status: CALL_STATUS.ACCEPTED,
            type: 'audio',
            channel: 'test_group_channel_123',
            token: null,      // AudioCall will fetch it
            localUid: uid,    // your logged in uid
            isCaller: true,
            remoteName: 'Test Call',
            remoteAvatar: null,
          });
        }}>
          <Text>🧪 Join Test Call</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => {
          setCallState({
            status: CALL_STATUS.ACCEPTED,
            type: 'video',
            channel: 'test_group_video_channel_123',
            token: null,
            localUid: uid,
            isCaller: true,
            remoteName: 'Test Video Call',
            remoteAvatar: null,
            localName: null,
            localAvatar: null,
          });
        }}>
          <Text>🎥 Join Test Video Call</Text>
        </TouchableOpacity> */}
        <View
          style={[
            styles.inputBarContainer,
            Platform.OS === 'android' && isKeyboardOpen && styles.androidKeyboardOpen,
            { backgroundColor: theme.backgroundColor } // ✅ FIX
          ]}
        >
          <View style={styles.inputRow}>

            {/* Input Bubble */}
            <View style={[styles.inputBubble, { backgroundColor: theme.inputBackgroundColor }]}>
              <TouchableOpacity onPress={openEmojiPicker}>
                <Image source={Images.happy} style={styles.emojiIcon} />
              </TouchableOpacity>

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
                disabled={sendingType === 'text'}
              >
                <Image source={Images.sendicon3dlight} style={styles.sendIcon} />
              </TouchableOpacity>
            </View>

            {/* Media Buttons */}
            <View style={styles.mediaButtons}>
              <TouchableOpacity onPress={() => selectMedia('camera')}>
                <Image source={Images.cameralight} style={styles.mediaIcon} />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => selectMedia('gallery')}>
                <Image source={Images.gallery} style={styles.mediaIcon} />
              </TouchableOpacity>
            </View>

          </View>
        </View>
        <Modal
          transparent
          visible={actionModalVisible}
          animationType="fade"
          onRequestClose={() => {
            setActionModalVisible(false);
          }}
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
                    <Text style={styles.actionText}>
                      {action.label}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </Pressable>
        </Modal>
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
            onClose={closeImageModal}
            media={{
              type: 'image',
              uri: selectedImageUri,
            }}
          />
        )}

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
                    <Image
                      source={{ uri: selectedMedia.uri }}
                      style={styles.mediaContent}
                    />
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

              <TouchableOpacity style={styles.sendButton} onPress={() => saveMessages('media')}
                disabled={sendingType === 'media'}>
                {sendingType === 'media' || mediaLoading ? (
                  <ActivityIndicator size="small" color="#000" />
                ) : (
                  <MaterialDesignIcons name="send" size={24} color="#000" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <Modal
          isVisible={confirmModal}
          onBackdropPress={() => {
            setConfirmModal(false);
          }}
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
    </KeyboardAvoidingView >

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
    // backgroundColor: 'white',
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
  emojiIcon: {
    width: 40,
    height: 40,
    marginRight: 6,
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
  sendIcon: {
    width: 32,
    height: 32,
  },
  mediaButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
    gap: 6,
    alignSelf: "center"
  },
  mediaIcon: {
    width: 38,
    height: 38,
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
    borderRadius: 18, padding: 8, maxWidth: 280, marginVertical: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 1.41, elevation: 2,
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
});

export default ChatScreen;