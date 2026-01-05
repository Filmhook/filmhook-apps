import { useNavigation, useRoute } from '@react-navigation/native';
// import { ZegoSendCallInvitationButton } from '@zegocloud/zego-uikit-prebuilt-call-rn';
import Clipboard from '@react-native-clipboard/clipboard';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import moment from 'moment';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageBackground,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  NativeModules,
  PermissionsAndroid,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  View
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
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import MediaViewer from '../../../src/legacy/Screens/MediaViewer';
import { Images } from '../../constants/assetsImports';
import globals from '../../styles/globalStyles';
const ChatScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [mediaLoading, setMediaLoading] = useState(false);
  const [longPressOpen, setLongPressOpen] = useState(false);
  const [scrollCount, setScrollCount] = useState(1);
  const [content, setContent] = useState('');
  const [chatMessageStatus, setChatMessageStatus] = useState([]);
  const [imagePickerModalVisible, setImagePickerModalVisible] = useState(false);
  const [uid, setUid] = useState(null);
  const [openEmojiKeyboard, setOpenEmojiKeyboard] = useState(false);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize] = useState(20);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [videoPause, setVideoPause] = useState(true);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [isImageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImageUri, setSelectedImageUri] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [sendingType, setSendingType] = useState(null);
  const [confirmModal, setConfirmModal] = useState(false);
  const [userDetails, setUserDetails] = useState([])
  const scrollViewRef = useRef(null);
  const [isInteracting, setIsInteracting] = useState(false);
  const [processingAction, setProcessingAction] = useState(false);
  const [scrollDisabled, setScrollDisabled] = useState(false);
  const [userActionActive, setUserActionActive] = useState(false); 

  const { data } = route?.params || {};
  const username = data?.userId || '';
  const receiverProfilePic = data?.profilePicUrl || '';
  const userType = data?.userType || '';
  const adminReview = data?.adminReview || '';

  const getAsyncStorage = async () => {
    const UID = await getUserId();
    setUid(parseInt(UID));
  };


  useEffect(() => {
    const getUserDetails = async () => {
      try {
        const response = await UserServices.getUsersById(username);
        setUserDetails(response.data);
        console.log(response.data, "=====================")
      } catch (error) {
        throw new error;
      }
    }
    getUserDetails();
    getAsyncStorage();
  }, [username])

  const handleUrlPress = (url) => {
    Linking.openURL(url).catch(err => console.error('Failed to open URL:', err));
  };

  const getAllMessages = useCallback(async (isLoadMore = false) => {
    try {
      if (isLoadMore) setLoadingMore(true);
      const newMessages = await ChatServices.getMessagesByUserId({
        chatReceiverId: username,
        pageNo,
        pageSize,
      });

      setChatMessageStatus(prev =>
        isLoadMore ? [...newMessages, ...prev] : [...newMessages]
      );


    } catch (error) {
      console.log("getAllMessages error:", error);
    } finally {
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, [username, pageNo, pageSize]);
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

        setEditingMessageId(null);
        setEditingMessage(null);
        setEditContent('');
        setContent('');
        getAllMessages();
        return;
      }

      if (!selectedMedia && !content.trim()) return;

      // 📎 MEDIA
      if (type === 'media') {
        setMediaLoading(true);
      }

      await ChatServices.saveMessage({
        chatReceiverId: username,
        message: content,
        media: selectedMedia,
        replyToMessageId: replyingTo?.chatId || null,
      });

      setContent('');
      setSelectedMedia(null);
      setIsModalVisible(false);
      setReplyingTo(null);

      safeScrollToBottom()
      getAllMessages();
    } catch (err) {
      console.log('SaveMessages Error:', err.message);
    } finally {
      setSendingType(null);
      setMediaLoading(false);
    }
  };


 const handleDeleteMessage = async (deleteType, closeModalFn) => {
    try {
      for (const message of selectedMessages) {
        await ChatServices.deleteMessageById(message.chatId, uid, deleteType);
      }
      setSelectedMessages([]);
      await getAllMessages();

    } catch (e) {
      console.error("Delete Error:", e);
      await getAllMessages();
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
      openGallery(); // ✅ your existing function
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

  // useEffect(() => {
  //   const showSub = Keyboard.addListener('keyboardDidShow', () => {
  //     requestAnimationFrame(() => {
  //       scrollViewRef.current?.scrollToEnd({ animated: true });
  //     });
  //   });

  //   return () => showSub.remove();
  // }, []);

  const onRefresh = () => {
    setRefreshing(true);
    setPageNo(1);
    getAllMessages(false);
  };

  useEffect(() => {
    getAllMessages(pageNo > 1);
  }, [pageNo, getAllMessages]);

  useEffect(() => {
    const timer = setTimeout(() => {
      safeScrollToBottom(false);  // ✅ Fixed
    }, 100);
    return () => clearTimeout(timer);
  }, [chatMessageStatus.length, safeScrollToBottom]); // ✅ No warning



  const scrollToBottom = (animated = true) => {
    if (userActionActive || scrollDisabled || processingAction) {
      console.log('🛑 Scroll blocked during delete');
      return;
    }
    if (scrollViewRef.current) {
      requestAnimationFrame(() => {
        scrollViewRef.current?.scrollToEnd({ animated });
      });
    }
  };


  const safeScrollToBottom = useCallback((animated = true) => {
    // Block scroll during user interaction/actions
    if (scrollDisabled || isInteracting || processingAction ||
      longPressOpen || confirmModal || actionModalVisible) {
      return;
    }

    if (scrollViewRef.current) {
      requestAnimationFrame(() => {
        scrollViewRef.current?.scrollToEnd({ animated });
      });
    }
  }, [scrollDisabled, isInteracting, processingAction, longPressOpen, confirmModal, actionModalVisible]);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => {
      if (!scrollDisabled) {
        safeScrollToBottom(true);
      }
    });
    return () => showSub?.remove();
  }, [safeScrollToBottom, scrollDisabled]);



  useEffect(() => {
    if (scrollCount === 2) {
      safeScrollToBottom();
    }

    if (processingAction || scrollDisabled) return;

    const chatInterval = setInterval(() => {
      getAllMessages();
      setScrollCount(c => c + 1);
    }, 1000);

    return () => clearInterval(chatInterval);
  }, [getAllMessages, scrollCount, username, pageNo, processingAction, scrollDisabled, safeScrollToBottom]);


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
  const renderStoryReply = (item) => {
    if (item.replyType !== "story") return null;

    const isMyReply = item.userId === loggedInUserId;

    const replyText = isMyReply
      ? "You replied to the story "
      : item.storyMediaType
        ? item.storyMediaType === ".webp"
          ? "Replied to your Story "
          : "Replied to your Story "
        : "Replied to your Story";

    return (
      <View style={styles.storyReplyContainer}>
        {item.storyMediaType === ".webp" ? (
          <View style={styles.storyPhotoContainer}>
            <Text style={styles.storyPhotoText}>{replyText}</Text>
            {item.storyMediaType && (
              <Image
                source={{ uri: item.storyMediaUrl }}
                style={styles.storyThumbnail}
                resizeMode="cover"
              />
            )}
          </View>
        ) : (
          <View style={styles.storyPhotoContainer}>
            <Text style={styles.storyPhotoText}>{replyText}</Text>
            {item.storyMediaType && (
              <RenderVideo
                showEye={false}
                style={styles.storyThumbnail}
                resizeMode="cover"
                itemFile={{
                  filePath: item.storyMediaUrl,
                  fileType: item.storyMediaType,
                }}
              />
            )}
          </View>
        )}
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
        {!isSender &&
          renderProfileImage(
            item?.senderProfilePic,
            styles.senderProfilePic,
            Images.profile3d
          )
        }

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
              styles.messageBubble,
              isSender ? styles.senderBubble : styles.receiverBubble
            ]}
          >

            {item.replyToMessage && (
              <View style={styles.replyBlock}>
                <Text style={styles.replySender}>
                  {item.replyToMessage.chatSenderId === uid ? "You" : item.replyToMessage.userAccountName}
                </Text>

                {item.replyToMessage.message ? (
                  <Text style={styles.replyText} numberOfLines={1}>
                    {item.replyToMessage.message}
                  </Text>
                ) : item.replyToMessage.mediaUrl ? (
                  item.replyToMessage.mediaType === ".webm" || item.replyToMessage.mediaType === ".mp4" ? (
                    <View style={styles.videoReplyContainer}>
                      <Image
                        source={{ uri: item.replyToMessage.mediaUrl }}
                        style={styles.replyThumbnail}
                        resizeMode="cover"
                      />
                      <View style={styles.videoIconOverlay}>
                        <Text style={styles.videoPlayIcon}>▶</Text>
                      </View>
                    </View>
                  ) : (
                    <Image
                      source={{ uri: item.replyToMessage.mediaUrl }}
                      style={styles.replyThumbnail}
                      resizeMode="cover"
                    />
                  )
                ) : null}

              </View>
            )}
            {item?.chatFiles?.length > 0 ? (
              item.chatFiles[0].fileType === '.webm' ? (
                // ✅ VIDEO: Wrap RenderVideo in clipping View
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
                      showEye={false}
                      style={styles.media}
                      resizeMode="cover"
                      itemFile={item.chatFiles[0]}
                      paused={videoPause}
                      pointerEvents="none"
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
        {isSender &&
          renderProfileImage(
            item?.senderProfilePic,
            styles.receiverProfilePic,
            Images.profile3d
          )
        }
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
        {!isSender &&
          renderProfileImage(
            item?.senderProfilePic,
            styles.senderProfilePicText,
            Images.profile3d
          )
        }
        <TouchableOpacity
          disabled={item.isDeletedForEveryone}
          onPress={() => {
            if (selectedMessages.length > 0) {
              handleMessagePress(item);
            } else {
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
        </TouchableOpacity>
        {isSender &&
          renderProfileImage(
            item?.senderProfilePic,
            styles.receiverProfilePicText,
            Images.profile3d
          )
        }
      </View>
    );
  };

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
    <View style={styles.TopBar}>
      <View style={styles.topBarLeft}>
        <Ionicons
          name="arrow-back"
          size={25}
          color={globals.textBlack}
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

      {/* <View style={styles.TopBarRightIcons}>
        <ZegoSendCallInvitationButton
          invitees={[
            {
              userID: data?.userId?.toString(),
              userName: data?.userName,
            },
          ]}
          isVideoCall={false}
          resourceID={'zego_call'}

        />
        <ZegoSendCallInvitationButton
          invitees={[{ userID: data?.userId?.toString(), userName: data?.userName }]}
          isVideoCall={true}
          resourceID={'zego_call'}
        />
      </View> */}
    </View>
  );

  if (!uid) return null;
  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoidingView}
      behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
    // keyboardVerticalOffset={0}
    // behavior="padding"
    >
      <ImageBackground
        source={Images.chat_bg}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        {renderNormalTopBar()}

        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          onContentSizeChange={() => {
            safeScrollToBottom(true);
          }}
          onLayout={() => {
            safeScrollToBottom(false);
          }}
        >

          {Object.entries(groupedMessages).map(([date, messages], inx) => (
            <View key={inx}>
              <Text style={styles.DateHeader}>{date}</Text>
              {messages.map((item, itemInx) => {
                const isDeleted = item.isDeletedForEveryone;
                return (
                  <View
                    key={itemInx}
                    style={[
                      styles.MessageTextView,
                      item.chatReceiverId === username
                        ? styles.alignEnd
                        : styles.alignStart,
                    ]}
                  >
                    {(item?.chatFiles?.length > 0 && item?.chatFiles[0]?.filePath) ||
                      item?.replyToMessage?.mediaUrl
                      ? renderMediaMessage(item)
                      : renderTextMessage({
                        ...item,
                        isDeletedForEveryone: isDeleted,
                      })}
                  </View>
                );
              })}
            </View>
          ))}
        </ScrollView>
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
          ]}
        >
          <View style={styles.MessageEnteringView}>
            <TouchableOpacity onPress={openEmojiPicker}>
              <Image
                source={Images.happy}
                style={styles.emojiIcon}
                color="blue"
              />
            </TouchableOpacity>

            <View style={styles.WholeScreen}>
              <TextInput
                style={styles.MessageInput}
                multiline
                onFocus={() => {
                  // Small delay scroll
                  setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 50);
                }}
                placeholder={editingMessage ? "Edit message..." : "Message..."}
                placeholderTextColor="grey"
                onChangeText={(text) => {
                  editingMessage ? setEditContent(text) : setContent(text);
                }}
                value={editingMessage ? editContent : content}
                keyboardShouldPersistTaps="handled"
                blurOnSubmit={false}
              />
            </View>
            <View style={styles.sendButtonContainer}>
              <TouchableOpacity
                style={styles.SendBTN}
                onPress={() => saveMessages('text')}
                disabled={sendingType === 'text'}
              >
                {sendingType === 'text' ? (
                  <ActivityIndicator size="small" color="#007AFF" />
                ) : (
                  <Image
                    source={Images.sendicon3dlight}
                    style={[
                      styles.sendIcon,
                      sendingType && styles.sendIconDisabled,
                    ]}
                  />
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.mediaButtonsContainer}>
              <View style={styles.iconContainer}>
                <TouchableOpacity
                  style={styles.touchableIcon}
                  onPress={() => selectMedia('camera')}
                >
                  <Image
                    source={Images.cameralight}
                    style={styles.cameraIcon}
                  />
                </TouchableOpacity>
              </View>
              <View style={styles.iconContainer}>
                <TouchableOpacity
                  style={styles.touchableIcon}
                  onPress={() => selectMedia('gallery')}
                >
                  <Image
                    source={Images.gallery}
                    style={styles.galleryIcon}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
        <Modal
          style={styles.centeredModal}
          isVisible={mediaLoading}
          onBackdropPress={closeImagePickerModal}
        >
          <ActivityIndicator />
        </Modal>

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
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <TouchableOpacity
                style={styles.closeButtonp}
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
  WholeScreen: {
    flex: 1,
  },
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
    backgroundColor: 'white',
    paddingVertical: 10,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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
    borderRadius: 50,
    marginRight: 10,
    backgroundColor: "white",
    resizeMode: "cover"
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: responsiveWidth(9),
    height: responsiveHeight(2.5),
    borderRadius: responsiveWidth(2),
    borderWidth: 1,
    borderColor: '#ffffff',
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
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  inputBarContainer: {
    paddingHorizontal: 10,
    paddingBottom: Platform.OS === 'android' ? 10 : 10,
    paddingTop: 6,
    backgroundColor: 'white',
  },
  androidKeyboardOpen: {
    marginBottom: 30,
  },
  MessageEnteringView: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderColor: '#cdd4cf',
    borderWidth: 2,
    borderRadius: 20,
    backgroundColor: 'white',
    width: "90%",
    left: 15,
    top: 0,
    marginBottom: 5,
  },
  emojiIcon: {
    height: 25,
    width: 25,
  },
  MessageInput: {
    flex: 1,
    color: '#000',
    fontSize: 16,
    paddingVertical: 10,
    paddingHorizontal: 10,
    maxHeight: 120,
  },
  sendButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    right: '5%',
    gap: 5,
  },
  SendBTN: {
    justifyContent: 'center',
    alignItems: 'center',
    right: responsiveWidth(1),
    paddingLeft: responsiveWidth(2),
  },
  sendIcon: {
    height: 38,
    width: 38,
  },
  sendIconDisabled: {
    opacity: 0.5,
  },
  mediaButtonsContainer: {
    flexDirection: 'row',
    width: responsiveWidth(20),
    justifyContent: 'space-around',
  },
  iconContainer: {
    backgroundColor: 'white',
    height: responsiveHeight(4),
    width: responsiveWidth(9.5),
    borderRadius: responsiveHeight(3),
    alignItems: 'center',
  },
  touchableIcon: {
    alignItems: 'center',
    width: '100%',
    height: '100%',
    top: responsiveHeight(0.1),
  },
  cameraIcon: {
    height: 30,
    width: 30,
  },
  galleryIcon: {
    height: 30,
    width: 30,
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
  messageBubble: {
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
  senderBubble: {
    backgroundColor: "white",
  },
  receiverBubble: {
    backgroundColor: "#fff",
  },
  outgoingMessage: {
    backgroundColor: '#ffffff',
    borderTopRightRadius: 0,
    borderTopLeftRadius: 10,
  },

  incomingMessage: {
    backgroundColor: '#d8eaf9',
    borderTopRightRadius: 10,
    borderTopLeftRadius: 0,
  },

  deletedMessageBubble: {
    backgroundColor: '#a8afe3ff',
    opacity: 0.6,
  },

  media: {
    width: 220,
    height: 220,
    borderRadius: 16,
    marginBottom: 6,
  },
  // ✅ NEW: Clipping container for video
  videoContainer: {
    borderRadius: 16,
    overflow: 'hidden',  // ← KEY: Clips RenderVideo
  },
  captionText: {
    fontSize: 14,
    color: '#000',
    marginBottom: 4,
    fontWeight: '500',
  },
  timestamp: {
    fontSize: 11,
    color: 'gray',
    alignSelf: 'flex-end',
  },
  senderProfilePic: {
    width: 30,
    height: 30,
    borderRadius: 50,
    marginTop: 10,
    marginRight: 10,
  },
  receiverProfilePic: {
    width: 30,
    height: 30,
    borderRadius: 50,
    marginTop: 10,
    marginLeft: 5,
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
  senderProfilePicText: {
    width: 30,
    height: 30,
    borderRadius: 50,
    marginRight: 10,

  },
  receiverProfilePicText: {
    width: 30,
    height: 30,
    borderRadius: 50,
    marginTop: 5,
    marginLeft: 5,
  },
  storyReplyContainer: {
    alignItems: 'center',
    justifyContent: "flex-end",
  },
  storyPhotoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  storyPhotoText: {
    color: "white",
    fontSize: 14,
  },
  storyThumbnail: {
    width: 50,
    height: 50,
    borderRadius: 10,
  },
  MessageText: {
    color: 'gray',
    fontSize: 16,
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
    fontSize: 10,
    color: 'gray',
    alignSelf: 'flex-end',
    marginTop: 2,
    paddingRight: 10,
  },
  DateHeader: {
    textAlign: 'center',
    marginVertical: 1,
    fontSize: 14,
    color: 'gray',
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
    color: '#000',
    fontWeight: 'bold',
  },
  subtextModal: {
    fontSize: 16,
    color: '#000',
    marginTop: 15,
  },
  deleteOptionsContainer: {
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-start",
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    height: '80%',
    backgroundColor: 'white',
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
    color: 'white',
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
    width: 40,
    height: 40,
    borderRadius: 6,
    marginTop: 4,
    backgroundColor: "#000"
  },
  replyBlock: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderLeftWidth: 3,
    borderLeftColor: "#34B7F1",
    padding: 5,
    borderRadius: 8,
    marginBottom: 5,
  },
  replySender: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#555",
  },
  replyText: {
    fontSize: 12,
    color: "#666",
  },
  videoReplyContainer: {
    position: "relative",
  },
  videoIconOverlay: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: [{ translateX: -10 }, { translateY: -10 }],
  },
  videoPlayIcon: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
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