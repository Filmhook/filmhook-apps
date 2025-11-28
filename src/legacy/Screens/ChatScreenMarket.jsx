import React, { useEffect, useState, useRef } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
  ToastAndroid,
  ImageBackground,
  NativeEventEmitter,
  RefreshControl,
  NativeModules,
  ActivityIndicator,
  Dimensions,
  AppState,
} from 'react-native';
import { isValidFile, showEditor, closeEditor } from 'react-native-video-trim';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AntDesign } from '@react-native-vector-icons/ant-design';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { useRoute } from '@react-navigation/native';
import privateAPI from '../api/privateAPI';
import EmojiPicker from 'rn-emoji-keyboard';
import moment from 'moment';
import { formatDate } from '../utlis';
import { EvilIcons } from '@react-native-vector-icons/evil-icons';
import ImagePicker from 'react-native-image-crop-picker';
import Modal from 'react-native-modal';
// import { ZegoSendCallInvitationButton } from '@zegocloud/zego-uikit-prebuilt-call-rn';
import RenderVideo from './RenderVideo';
const { width, height } = Dimensions.get('window');
import ImageZoomViewer from 'react-native-image-zoom-viewer';
import ImageCropPicker from 'react-native-image-crop-picker';
import { useNavigation } from '@react-navigation/native';
import { PERMISSIONS, request, RESULTS } from 'react-native-permissions';
import Icon from '@react-native-vector-icons/material-design-icons';
import { Platform, Alert } from 'react-native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import NetInfo from '@react-native-community/netinfo';
import { Images } from '../../src/constants/assetsImports';

const ChatScreenMarket = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const [mediaLoading, setMediaLoading] = useState(false);
  const [msgId, setMsgId] = useState(null);
  const [delMsgUser, setDelMsgUser] = useState(null);
  const [longPressOpen, setLongPressOpen] = useState(false);
  const scrollViewRef = useRef(null);
  const [scrollCount, setScrollCount] = useState(1);
  const [targetId, setTargetId] = useState(3);
  const [content, setContent] = useState('');
  const [chatMessageStatus, setChatMessageStatus] = useState([]);
  const [imagePickerModalVisible, setImagePickerModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [uid, setUid] = useState(null);
  const [openEmojiKeyboard, setOpenEmojiKeyboard] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [pageNo, setPageNo] = useState(1);
  const [videoPause, setVideoPause] = useState(true);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [isImageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImageUri, setSelectedImageUri] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const { userId, profilePicUrl, marketType, userName } = route.params;

  useEffect(() => {
    GETAsyncStorage();
    fetchMessages();
    // Registers listeners for messaging.
  }, []);

  const GETAsyncStorage = async () => {
    const UID = await AsyncStorage.getItem('id');
    // const loginUserName = await AsyncStorage.getItem('username');
    setUid(parseInt(UID));
    // await loginCallInvitation(UID, loginUserName, navigation, receiverProfilePic);
  };

  const scrollToBottom = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: true });
    }
  };

  const fetchMessages = async (senderId, receiverId, token) => {
    const url = '/marketPlaceChat/getMessageByUserIdAndMarketType';

    try {
      const senderId = await AsyncStorage.getItem('userId');
      const response = await privateAPI.post(url, {
        marketPlaceSenderId: senderId,
        marketPlaceReceiverId: userId,
        marketType: marketType,
      });

      if (response.data.status === 1) {
        setChatMessageStatus(response.data.data.messages?.reverse());
        setError(null);
      } else {
        setError(response.data.message);
      }
    } catch (err) {
      setError('Error fetching messages');
      console.error('API request error:', err);
    } finally {
      setLoading(false);
    }
  };

  const selectMedia = async type => {
    const requestCameraPermission = async () => {
      const result = await request(
        Platform.OS === 'ios' ? PERMISSIONS.IOS.CAMERA : PERMISSIONS.ANDROID.CAMERA,
      );

      if (result === RESULTS.GRANTED) {
        openCamera();
      } else {
        Alert.alert(
          'Camera Permission Required',
          'This app needs access to your camera to take photos and videos.',
          [{ text: 'OK' }],
        );
      }
    };

    const openCamera = () => {
      ImageCropPicker.openCamera({
        mediaType: 'any', // Allowing any media type
        freeStyleCropEnabled: true,
        hideBottomControls: true,
      })
        .then(media => {
          handleMedia(media); // Handle media (image or video)
        })
        .catch(error => {
          if (error.code === 'E_PICKER_CANCELLED') {
            console.log('Camera operation was cancelled.');
          } else {
            console.log('Camera Error: ', error);
          }
        });
    };

    const openGallery = () => {
      ImageCropPicker.openPicker({
        mediaType: 'any', // Allowing any media type
        multiple: false,
        freeStyleCropEnabled: true,
        hideBottomControls: true,
      })
        .then(media => {
          handleMedia(media); // Handle media (image or video)
        })
        .catch(error => {
          if (error.code === 'E_PICKER_CANCELLED') {
            console.log('ImagePicker operation was cancelled.');
          } else {
            console.log('ImagePicker Error: ', error);
          }
        });
    };

    const handleMedia = media => {
      if (media.mime.startsWith('image/')) {
        cropImage(media);
      } else {
        // Handle video directly without cropping
        const formattedMedia = {
          uri: media.path,
          type: media.mime,
          name: media.path.split('/').pop(),
        };
        setSelectedMedia(formattedMedia);
        setIsModalVisible(true);
      }
    };

    const cropImage = media => {
      ImageCropPicker.openCropper({
        path: media.path,
        freeStyleCropEnabled: true,
        hideBottomControls: false,
        cropperActiveWidgetColor: '#25D366',
      })
        .then(croppedMedia => {
          const formattedMedia = {
            uri: croppedMedia.path,
            type: croppedMedia.mime,
            name: croppedMedia.path.split('/').pop(),
          };
          setSelectedMedia(formattedMedia);
          setIsModalVisible(true);
        })
        .catch(error => {
          if (error.code === 'E_PICKER_CANCELLED') {
            console.log('Cropping operation was cancelled.');
          } else {
            console.log('Cropping Error: ', error);
          }
        });
    };

    if (type === 'camera') {
      requestCameraPermission();
    } else if (type === 'gallery') {
      openGallery();
    }
  };

  const handleEmojiSelect = emoji => {
    setContent(content + emoji.emoji);
  };

  const handleCloseEmojiPicker = () => {
    setOpenEmojiKeyboard(false);
  };

  const groupedMessages = chatMessageStatus.reduce((acc, item) => {
    const date = formatDate(item.marketPlaceCreatedOn);
    if (!acc[date]) acc[date] = [];
    acc[date].push(item);
    return acc;
  }, {});

  const handleDeleteMessage = async () => {
    try {
      const res = await privateAPI.post('/chat/deleteByChatId', {
        chatId: msgId,
      });
      console.log('handleDeleteMessage Deleted Success !', msgId);
      setLongPressOpen(false);
      GetAllMessages();
    } catch (e) {
      console.log('Error handleDeleteMessage - ', e);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);

    fetchMessages();
    setRefreshing(false);
  };

  const handleImagePress = uri => {
    setSelectedImageUri(uri);
    setImageModalVisible(true);
  };

  const handleImageLongPress = item => {
    if (item.chatReceiverId !== uid) return;
    setDelMsgUser(item?.marketPlaceReceiverId);
    setMsgId(item?.marketPlaceChatId);
    setLongPressOpen(true);
  };

  const SaveMessages = async () => {
    console.log('savemessage');
    try {
      // Check if there's a message or media to send
      if (!selectedMedia && !content.trim()) {
        console.log('No content or media to send');
        return;
      }
      console.log('savemessage');
      const formData = new FormData();
      formData.append('marketPlaceReceiverId', userId);

      // Append the message content if it exists and is not just whitespace
      if (content.trim()) {
        formData.append('message', content.trim());
      }
      formData.append('marketType', marketType);
      // Append the selected media if it exists
      if (selectedMedia) {
        setMediaLoading(true);
        formData.append('files', {
          name: selectedMedia.name,
          type: selectedMedia.type,
          uri: selectedMedia.uri.startsWith('file://')
            ? selectedMedia.uri
            : `file://${selectedMedia.uri}`,
        });
      }

      // Make the API call to send the message
      const res = await privateAPI.post('/marketPlaceChat/saveMarketPlaceChat', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Scroll to the bottom of the chat
      scrollToBottom();

      // Clear the content and selected media after sending
      setContent('');
      setSelectedMedia(null);
      setIsModalVisible(false); // Close the modal after sending the message
      // Refresh the messages
      fetchMessages();

      // Stop the media loading indicator
      setMediaLoading(false);
    } catch (error) {
      console.log('SaveMessages Error:', error.response?.data || error.message);
    }
  };

  if (uid) {
    return (
      <View style={styles.WholeScreen}>
        <View style={styles.WholeContentView}>
          <ImageBackground
            source={Images.chat_bg}
            style={{ flex: 1, justifyContent: 'center' }}
            resizeMode="cover"
          >
            <View style={styles.TopBar}>
              <View
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
              >
                <Ionicons
                  name="arrow-back"
                  size={25}
                  color="black"
                  style={{ right: 10 }}
                  onPress={() => navigation.goBack()}
                />
                <Image
                  source={profilePicUrl ? { uri: profilePicUrl } : Images.userprofile}
                  style={{ width: 40, height: 40, borderRadius: 50, marginRight: 10 }}
                  resizeMode="cover"
                />
                <Text style={styles.UsernameText}>{userName}</Text>
              </View>
              <View style={styles.TopBarRightIcons}>
                <ZegoSendCallInvitationButton
                  invitees={[
                    {
                      userID: userId.toString(),
                      userName: userName,
                    },
                  ]}
                  isVideoCall={false}
                  resourceID={'zego_call'}
                />
                <ZegoSendCallInvitationButton
                  invitees={[{ userID: userId.toString(), userName: userName }]}
                  isVideoCall={true}
                  resourceID={'zego_call'}
                />
              </View>
            </View>

            <ScrollView
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
              ref={scrollViewRef}
              style={styles.ScrollView}
            >
              {Object.entries(groupedMessages).map(([date, messages], inx) => (
                <View key={inx}>
                  <Text style={styles.DateHeader}>{date}</Text>
                  {messages.map((item, itemInx) => (
                    <View
                      key={itemInx}
                      style={[
                        styles.MessageTextView,
                        {
                          justifyContent:
                            item.marketPlaceReceiverId === userId ? 'flex-end' : 'flex-start',
                        },
                      ]}
                    >
                      {item?.chatFiles?.length > 0 && item?.chatFiles[0]?.filePath ? (
                        <View style={{ flexDirection: 'row' }}>
                          {item.marketPlaceReceiverId !== userId && (
                            <Image
                              source={
                                item?.senderProfilePic
                                  ? { uri: item?.senderProfilePic }
                                  : Images.userprofile
                              }
                              style={{
                                width: 30,
                                height: 30,
                                borderRadius: 50,
                                marginTop: 10,
                                marginRight: 10,
                              }}
                              resizeMode="cover"
                            />
                          )}

                          <View>
                            {item?.chatFiles[0] &&
                              (item.chatFiles[0]?.fileType === '.mp4' ? (
                                <RenderVideo
                                  onLongPress={() => handleImageLongPress(item)}
                                  style={{
                                    marginTop: 10,
                                    marginBottom: 13,
                                    width: 250,
                                    height: 250,
                                    borderWidth: 1,
                                    borderColor: '#333',
                                    borderRadius: 10,
                                  }}
                                  resizeMode="cover"
                                  itemFile={item.chatFiles[0]}
                                  paused={videoPause}
                                />
                              ) : (
                                <TouchableOpacity
                                  onPress={() => handleImagePress(item.chatFiles[0].filePath)}
                                  onLongPress={() => handleImageLongPress(item)}
                                >
                                  <Image
                                    source={{ uri: item.chatFiles[0].filePath }}
                                    style={{
                                      width: 250,
                                      height: 250,
                                      borderWidth: 1,
                                      borderColor: '#333',
                                      borderRadius: 10,
                                      marginVertical: 10,
                                    }}
                                    resizeMode="cover"
                                  />
                                </TouchableOpacity>
                              ))}

                            <Text style={styles.Timestamp1}>
                              {moment(item.marketPlaceCreatedOn).format('h:mm A')}
                            </Text>

                            <Modal
                              visible={isImageModalVisible}
                              transparent={true}
                              onRequestClose={() => setImageModalVisible(false)}
                              style={styles.modalfullview}
                            >
                              <View style={styles.modalBackground}>
                                <TouchableOpacity
                                  style={styles.closeButton}
                                  onPress={() => setImageModalVisible(false)}
                                >
                                  <Text style={styles.closeButtonText}>Close</Text>
                                </TouchableOpacity>
                                <ImageZoomViewer
                                  imageUrls={[{ url: selectedImageUri }]}
                                  enableSwipeDown
                                  onSwipeDown={() => setImageModalVisible(false)}
                                  style={styles.imageViewer}
                                />
                              </View>
                            </Modal>
                          </View>

                          {item.marketPlaceReceiverId === userId && (
                            <Image
                              source={
                                item?.senderProfilePic
                                  ? { uri: item?.senderProfilePic }
                                  : Images.userprofile
                              }
                              style={{
                                width: 30,
                                height: 30,
                                borderRadius: 50,
                                marginTop: 10,
                                marginLeft: 5,
                              }}
                              resizeMode="cover"
                            />
                          )}
                        </View>
                      ) : (
                        <View style={{ flexDirection: 'row' }}>
                          {item.marketPlaceReceiverId !== userId && (
                            <Image
                              source={
                                item?.senderProfilePic
                                  ? { uri: item?.senderProfilePic }
                                  : Images.userprofile
                              }
                              style={{ width: 30, height: 30, borderRadius: 50, marginRight: 10 }}
                              resizeMode="cover"
                            />
                          )}

                          <Text
                            onLongPress={() => {
                              if (item.marketPlaceReceiverId !== userId) return;
                              setMsgId(item?.marketPlaceChatId);
                              setLongPressOpen(true);
                            }}
                            style={[
                              styles.MessageText,
                              {
                                borderTopRightRadius:
                                  item.marketPlaceReceiverId === userId ? 0 : 10,
                                borderTopLeftRadius: item.marketPlaceReceiverId === userId ? 10 : 0,
                                backgroundColor:
                                  item.marketPlaceReceiverId === userId ? '#4052db' : '#4f5054',
                              },
                            ]}
                          >
                            {item.message}
                            <Text style={styles.Timestamp}>
                              {' '}
                              {moment(item.marketPlaceCreatedOn).format('h:mm A')}
                            </Text>
                          </Text>

                          {item.marketPlaceReceiverId === userId && (
                            <Image
                              source={
                                item?.senderProfilePic
                                  ? { uri: item?.senderProfilePic }
                                  : Images.userprofile
                              }
                              style={{
                                width: 30,
                                height: 30,
                                borderRadius: 50,
                                marginTop: 5,
                                marginLeft: 5,
                              }}
                              resizeMode="cover"
                            />
                          )}
                        </View>
                      )}
                    </View>
                  ))}
                </View>
              ))}
            </ScrollView>

            <View style={styles.MessageEnteringView}>
              <TouchableOpacity onPress={() => setOpenEmojiKeyboard(true)}>
                <Image source={Images.pngwing} style={{ height: 25, width: 25 }} color="blue" />
              </TouchableOpacity>
              <TextInput
                multiline
                style={styles.MessageInput}
                placeholder="Message..."
                placeholderTextColor={'grey'}
                onChangeText={text => setContent(text)}
                value={content}
              />

              <Modal
                style={{ justifyContent: 'center', alignItems: 'center' }}
                isVisible={mediaLoading}
                onBackdropPress={() => setImagePickerModalVisible(false)}
              >
                <ActivityIndicator />
              </Modal>

              <Modal
                style={{ justifyContent: 'center', alignItems: 'center' }}
                isVisible={longPressOpen}
                onBackdropPress={() => setImagePickerModalVisible(false)}
              >
                <View
                  style={{
                    backgroundColor: '#ffffff',
                    padding: 10,
                    borderRadius: 10,
                    width: '80%',
                    height: 'auto',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <TouchableOpacity
                    style={{
                      padding: 1,
                      justifyContent: 'center',
                      alignItems: 'center',
                      alignSelf: 'flex-end',
                    }}
                    onPress={() => setLongPressOpen(false)}
                  >
                    <AntDesign name="close" size={18} color="black" />
                  </TouchableOpacity>
                  <TouchableOpacity style={{ padding: 10 }} onPress={handleDeleteMessage}>
                    <Text style={styles.textModal}>Delete Message</Text>
                  </TouchableOpacity>
                </View>
              </Modal>

              {/*        long press modal */}
              <Modal
                style={{ justifyContent: 'center', alignItems: 'center' }}
                isVisible={longPressOpen}
                onBackdropPress={() => setImagePickerModalVisible(false)}
              >
                <View
                  style={{
                    backgroundColor: '#ffffff',
                    padding: 10,
                    borderRadius: 10,
                    width: '80%',
                    height: 'auto',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <TouchableOpacity
                    style={{
                      padding: 1,
                      justifyContent: 'center',
                      alignItems: 'center',
                      alignSelf: 'flex-end',
                    }}
                    onPress={() => setLongPressOpen(false)}
                  >
                    <AntDesign name="close" size={18} color="black" />
                  </TouchableOpacity>
                  <TouchableOpacity style={{ padding: 10 }} onPress={handleDeleteMessage}>
                    <Text style={styles.textModal}>Delete Message</Text>
                  </TouchableOpacity>
                </View>
              </Modal>

              {openEmojiKeyboard && (
                <EmojiPicker
                  onEmojiSelected={handleEmojiSelect}
                  open={openEmojiKeyboard}
                  onClose={handleCloseEmojiPicker}
                />
              )}

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'center',
                  right: '5%',
                  gap: 5,
                  // borderWidth:2
                }}
              >
                <TouchableOpacity style={styles.SendBTN} onPress={SaveMessages}>
                  <Icon name="send" size={34} color="#1042ad" />
                </TouchableOpacity>

                <Modal
                  visible={isModalVisible}
                  transparent={true}
                  animationType="slide"
                  onRequestClose={() => setIsModalVisible(false)}
                >
                  <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                      <TouchableOpacity
                        style={styles.closeButtonp}
                        onPress={() => setIsModalVisible(false)}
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

                      <TouchableOpacity style={styles.sendButton} onPress={SaveMessages}>
                        <Icon name="send" size={24} color="#000" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </Modal>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  width: responsiveWidth(20),
                  justifyContent: 'space-around',
                }}
              >
                <View style={styles.iconContainer}>
                  <TouchableOpacity
                    style={styles.touchableIcon}
                    onPress={() => selectMedia('camera')}
                  >
                    <EvilIcons name="camera" size={35} color={'blue'} />
                  </TouchableOpacity>
                </View>
                <View style={styles.iconContainer}>
                  <TouchableOpacity
                    style={styles.touchableIcon}
                    onPress={() => selectMedia('gallery')}
                  >
                    <EvilIcons name="image" size={35} color={'blue'} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ImageBackground>
        </View>
      </View>
    );
  }
};

export default ChatScreenMarket;

const styles = StyleSheet.create({
  WholeScreen: {
    flex: 1,
  },
  WholeContentView: {
    flex: 1,
    justifyContent: 'center',
  },
  TopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    backgroundColor: '#adc2ed',
    paddingVertical: 10,
  },
  TopBarRightIcons: {
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  UsernameText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  ScrollView: {
    flex: 1,
    padding: 10,
    marginTop: 15,
    marginBottom: 10,
  },
  MessageEnteringView: {
    width: '75%',
    // height: 60,
    flexDirection: 'row',
    // justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderColor: '#cdd4cf',
    borderWidth: 4,
    // paddingVertical: 1,
    bottom: 5,
    // alignSelf: 'center',
    borderRadius: 20,
    backgroundColor: 'white',
    marginLeft: responsiveWidth(3),
  },
  MessageInput: {
    color: 'black',
    fontSize: 17,
    width: '80%',
    borderRadius: 5,
    paddingLeft: 15,
    paddingVertical: 10,
    maxHeight: 100, // Limit the height to approximately 5 lines
    overflow: 'scroll',
  },

  SendBTN: {
    justifyContent: 'center',
    alignItems: 'center',
    // borderWidth:1,
    right: responsiveWidth(1),
    // top: responsiveHeight(0.4),
    paddingLeft: responsiveWidth(4),
  },

  SendBTNText: {
    color: 'white',
    fontSize: 15,
  },

  MessageTextView: {
    flexDirection: 'row',
    width: '100%',
  },
  MessageText: {
    color: 'white',
    fontSize: 16,
    backgroundColor: 'lightblue',
    marginBottom: 10,
    padding: 7,
    paddingHorizontal: 15,
    borderRadius: 10,
    borderTopLeftRadius: 0,
  },
  Timestamp: {
    fontSize: 10,
    color: 'white',
    alignSelf: 'flex-end',
    marginTop: 2,
  },
  Timestamp1: {
    fontSize: 10,
    color: 'gray',
    alignSelf: 'flex-end',
    top: -12,
    right: 5,
  },
  DateHeader: {
    textAlign: 'center',
    marginVertical: 1,
    fontSize: 14,
    color: 'gray',
  },
  textModal: {
    fontSize: 14,
    color: '#000',
    fontWeight: 'bold',
  },

  modalfullview: {
    margin: 0,
  },
  modalBackground: {
    backgroundColor: '#F3F3F3',
    height: '100%',
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 1,
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 20,
  },
  closeButtonText: {
    color: '#000',
    fontWeight: 'bold',
  },
  imageViewer: {
    width: width,
    height: height,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%', // Make the modal content take up 90% of the screen width
    height: '80%', // Make the modal content take up 80% of the screen height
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
    zIndex: 1, // Ensure the close button stays on top
    width: responsiveWidth(6),
    height: responsiveHeight(2.5),
    backgroundColor: 'red',
    borderRadius: responsiveHeight(1),
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonTextp: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white', // Red color for the close button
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
    // justifyContent:"center",
    // alignItems:"center"
  },
  sendButtonText: {
    color: 'white',
    fontSize: 16,
  },
  iconContainer: {
    backgroundColor: 'white',
    height: responsiveHeight(4),
    width: responsiveWidth(9.5),
    borderRadius: responsiveHeight(3),
    // justifyContent: "center", // Center vertically
    alignItems: 'center', // Center horizontally
  },
  touchableIcon: {
    // justifyContent: "center", // Center vertically
    alignItems: 'center', // Center horizontally
    width: '100%', // Ensure the TouchableOpacity takes up the full width
    height: '100%', // Ensure the TouchableOpacity takes up the full height
  },
});
