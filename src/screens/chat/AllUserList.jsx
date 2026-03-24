import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  ToastAndroid,
} from 'react-native';

import RNFS from 'react-native-fs';
import privateAPI from '../../api/privateAPI'; // 👈 ADD THIS for FormData
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ChatServices } from '../../hooks/services';
import { ThemeContext } from '../../theme/ThemeProvider';
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';

const AllUserList = () => {
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [messagesToForward, setMessagesToForward] = useState([]);
  const [sent, setSent] = useState(true);
  const [forwardCaption, setForwardCaption] = useState('');
  const route = useRoute();
  const navigation = useNavigation();
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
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

  const theme = useContext(ThemeContext);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await ChatServices.getAllUsers();
        setUsers(res);
        setFilteredUsers(res);
      } catch (error) {
        console.log('Error getting users', error);
      }
    };

    const { forwardMessages } = route.params;

    if (Array.isArray(forwardMessages)) {
      setMessagesToForward(forwardMessages);
      console.log('Messages to forward:', forwardMessages.length);
    } else {
      setMessagesToForward([forwardMessages]);
    }

    fetchUsers();
  }, [route.params]);

  const handleSearch = text => {
    setSearchQuery(text);
    if (text.trim() === '') {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter(user =>
        user.userName.toLowerCase().includes(text.toLowerCase()),
      );
      setFilteredUsers(filtered);
    }
  };

  const getMediaType = fileType => {
    const typeMap = {
      '.webp': 'image/webp',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webm': 'video/webm',
      '.mp4': 'video/mp4',
      '.mov': 'video/quicktime',
      '.avi': 'video/x-msvideo',
      // ✅ audio types
      '.mp3': 'audio/mpeg',
      '.m4a': 'audio/mp4',
      '.aac': 'audio/aac',
      '.ogg': 'audio/ogg',
      '.wav': 'audio/wav',
    };
    return typeMap[fileType] || 'application/octet-stream';
  };

  const toggleUserSelection = user => {
    setSelectedUsers(prevSelected => {
      const isAlreadySelected = prevSelected.find(u => u.userId === user.userId);
      if (isAlreadySelected) {
        return prevSelected.filter(u => u.userId !== user.userId);
      } else {
        if (prevSelected.length >= 5) {
          ToastAndroid.show(
            'You can only forward the message to up to 5 users.',
            ToastAndroid.LONG,
          );
          return prevSelected;
        }
        return [...prevSelected, user];
      }
    });
  };

  // 👈 FULLY FIXED: Location + Text + Media forwarding
  const sendMessageToSelectedUsers = async () => {
    if (selectedUsers.length === 0) {
      ToastAndroid.show(
        'Please select at least one user to forward the message',
        ToastAndroid.SHORT,
      );
      return;
    }

    try {
      setSent(false);
      const allPromises = [];

      for (const message of messagesToForward) {
        const actualMessage = message.originalMessage || message;
        let captionSent = false;
        let mediaUriCache = {};

        console.log('🔍 Forwarding message:', {
          messageType: actualMessage.messageType,
          chatType: actualMessage.chatType,
          latitude: actualMessage.latitude,
          longitude: actualMessage.longitude,
          locationAddress: actualMessage.locationAddress,
          message: actualMessage.message,
        });

        for (const user of selectedUsers) {
          // 👈 FIXED LOCATION HANDLING - FormData like native send
          if (actualMessage.messageType === 'location' || actualMessage.chatType === 'LOCATION') {
            if (!actualMessage.latitude || !actualMessage.longitude) {
              console.warn('⚠️ Missing lat/lng, sending as text');
              allPromises.push(
                ChatServices.saveMessage({
                  chatReceiverId: user.userId,
                  message: actualMessage.locationAddress || actualMessage.message || '📍 Location',
                })
              );
              continue;
            }

            const formData = new FormData();
            formData.append('chatReceiverId', user.userId);
            formData.append('chatType', 'LOCATION');
            formData.append('latitude', actualMessage.latitude.toString());
            formData.append('longitude', actualMessage.longitude.toString());
            formData.append('locationAddress', actualMessage.locationAddress || actualMessage.message || 'Location');

            if (!captionSent && forwardCaption.trim()) {
              formData.append('message', forwardCaption.trim());
            }

            allPromises.push(
              privateAPI.post('/chat/saveMessage', formData, {
                headers: {
                  'Content-Type': 'multipart/form-data',
                },
              })
            );

            captionSent = true;
            continue;
          }

          // 👈 TEXT HANDLING
          if (
            actualMessage.message &&
            actualMessage.message.trim() &&
            actualMessage.message !== 'This message was deleted'
          ) {
            allPromises.push(
              ChatServices.saveMessage({
                chatReceiverId: user.userId,
                message: !captionSent && forwardCaption ? forwardCaption : actualMessage.message,
                media: null,
              }),
            );
            captionSent = true;
          }

          // 👈 MEDIA HANDLING
          if (actualMessage.chatFiles?.length > 0) {
            for (const file of actualMessage.chatFiles) {
              if (file.filePath) {
                let mediaUri = mediaUriCache[file.fileId];

                if (!mediaUri) {
                  if (file.filePath.startsWith('http')) {
                    const fileExt = file.filePath.split('.').pop();
                    const uniqueName = `${file.fileId}_${Date.now()}.${fileExt}`;
                    const localPath = `${RNFS.CachesDirectoryPath}/${uniqueName}`;

                    try {
                      const result = await RNFS.downloadFile({
                        fromUrl: file.filePath,
                        toFile: localPath,
                      }).promise;

                      if (result.statusCode === 200) {
                        mediaUri = `file://${localPath}`;
                        mediaUriCache[file.fileId] = mediaUri;
                      } else {
                        console.warn('Download failed, skipping:', result.statusCode);
                        continue;
                      }
                    } catch (e) {
                      console.warn('Download failed:', e);
                      continue;
                    }
                  } else {
                    mediaUri = file.filePath;
                  }
                }

                // ✅ Detect voice message and send with VOICECHAT chatType
                const isVoice =
                  actualMessage.chatType === 'VOICECHAT' ||
                  file.fileType?.toLowerCase().includes('audio') ||
                  file.fileName?.toLowerCase().includes('voicechat');

                if (isVoice) {
                  // ✅ Use same logic as handleVoiceSend in ChatScreen
                  allPromises.push(
                    ChatServices.saveMessage({
                      chatReceiverId: user.userId,
                      message: '',
                      chatType: 'VOICECHAT',
                      media: {
                        uri: mediaUri,
                        name: file.fileName || 'voice.mp4',
                        type: 'audio/mp4',
                      },
                    })
                  );
                } else {
                  allPromises.push(
                    ChatServices.saveMessage({
                      chatReceiverId: user.userId,
                      message: !captionSent && forwardCaption ? forwardCaption : '',
                      media: {
                        uri: mediaUri,
                        name: file.fileName || 'forwarded_media',
                        type: getMediaType(`.${file.filePath.split('.').pop()}`), // ✅ extract ext with dot
                      },
                    })
                  );
                }

                captionSent = true;
              }
            }
          }

        }
      }

      console.log(`Created ${allPromises.length} promises for forwarding`);
      await Promise.all(allPromises);

      setSelectedUsers([]);
      ToastAndroid.show(
        `${messagesToForward.length} message(s) forwarded successfully!`,
        ToastAndroid.LONG,
      );
      setSent(true);
      navigation.goBack();
    } catch (error) {
      console.error('Error forwarding messages:', error);
      ToastAndroid.show('Error forwarding message. Please try again.', ToastAndroid.SHORT);
      setSent(true);
    }
  };

  const isUserSelected = userId => {
    return selectedUsers.find(u => u.userId === userId) !== undefined;
  };

  // 👈 UPDATED: Location preview
  const getForwardPreview = () => {
    if (messagesToForward.length === 0) return '';

    if (messagesToForward.length === 1) {
      const message = messagesToForward[0];
      const actualMessage = message.originalMessage || message;

      // ✅ Voice message
      if (actualMessage.chatType === 'VOICECHAT') {
        return '🎤 Voice Message';
      }

      // ✅ Location
      if (actualMessage.messageType === 'location' || actualMessage.chatType === 'LOCATION') {
        return '📍 Location';
      }

      // ✅ Text message
      if (actualMessage.message && actualMessage.message.trim()) {
        return actualMessage.message.length > 50
          ? actualMessage.message.substring(0, 50) + '...'
          : actualMessage.message;
      }

      // ✅ Media
      if (actualMessage.chatFiles && actualMessage.chatFiles.length > 0) {
        const fileType = actualMessage.chatFiles[0].fileType?.toLowerCase() ?? '';
        if (fileType.includes('webm') || fileType.includes('video')) return '📹 Video';
        if (fileType.includes('audio')) return '🎤 Voice Message';
        return '📷 Photo';
      }
    }

    return `${messagesToForward.length} messages`;
  };


  // 👈 REST OF YOUR UI (unchanged)
  return (
    <KeyboardAvoidingView
      style={[styles.keyboardAvoidingView, { backgroundColor: theme.backgroundColor }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
    >
      <FlatList
        keyExtractor={item => item.userId.toString()}
        data={filteredUsers}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerContainer}>
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <Feather name="arrow-left" size={24} color={theme.color} />
            </TouchableOpacity>
            <Text style={styles.headerText}>Forward To...</Text>
            <View style={styles.searchContainer}>
              <Feather name="search" size={20} color="#666" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search users..."
                placeholderTextColor="#999"
                value={searchQuery}
                onChangeText={handleSearch}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => handleSearch('')}>
                  <MaterialDesignIcons name="close" size={20} color="#666" />
                </TouchableOpacity>
              )}
            </View>

            {messagesToForward.length > 0 && (
              <View style={styles.previewContainer}>
                <Text style={styles.previewText}>{getForwardPreview()}</Text>
              </View>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.userListContainer,
              isUserSelected(item.userId) && styles.selectedUserContainer,
            ]}
            onPress={() => toggleUserSelection(item)}
          >
            <View style={styles.ProPicContainer}>
              <Image
                source={item.profilePicUrl ? { uri: item.profilePicUrl } : Images.profile3d}
                style={styles.ProPic}
              />
              {item.userType === 'Industry User' && item.adminReview && (
                <View style={styles.review}>
                  <Text style={styles.reviewText}>{item.adminReview?.toFixed(1)}</Text>
                  <Image source={Images.star} style={styles.star} resizeMode="cover" />
                </View>
              )}
            </View>
            <View style={styles.userInfo}>
              <Text
                style={[styles.userName, isUserSelected(item.userId) && styles.selectedUserText]}
              >
                {item.userName}
              </Text>
              <Text
                style={[styles.userType, isUserSelected(item.userId) && styles.selectedUserText]}
              >
                {item.userType}
              </Text>
            </View>
            {isUserSelected(item.userId) && (
              <View style={styles.selectedIndicator}>
                <Text style={styles.checkMark}>✓</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      />

      {selectedUsers.length > 0 && (
        <View style={[styles.sendButtonContainer, Platform.OS === 'android' && isKeyboardOpen && styles.androidKeyboardOpen,]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            {selectedUsers.map(user => (
              <Text key={user.userId} style={styles.receiverNameChip}>
                {user.userName}
              </Text>
            ))}
          </ScrollView>

          {messagesToForward.some(msg => {
            const m = msg.originalMessage || msg;
            return m.chatFiles?.length > 0;
          }) && (
              <TextInput
                placeholder="Add a message..."
                placeholderTextColor="#999"
                value={forwardCaption}
                onChangeText={setForwardCaption}
                style={styles.captionInput}
                multiline
              />
            )}
          <TouchableOpacity
            style={[styles.sendButton, !sent && styles.disabledButton]}
            onPress={sendMessageToSelectedUsers}
            disabled={!sent}
          >
            {!sent ? (
              <ActivityIndicator size="small" color="#00a2e8" />
            ) : (
              <MaterialDesignIcons name="send" color="#00a2e8" size={25} />
            )}
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  );
};

export default AllUserList;

const styles = StyleSheet.create({
  container: {
    padding: 14,
    paddingBottom: 100,
  },
  headerContainer: {
    marginBottom: 20,
  },
  backButton: {
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  headerText: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
  },
  previewContainer: {
    padding: 10,
    borderRadius: 8,
    marginTop: 5,
    backgroundColor: '#f0f0f0',
  },
  previewText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  userListContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  selectedUserContainer: {
  },
  ProPicContainer: {
    width: 60,
    height: 60,
    backgroundColor: 'white',
    borderRadius: 30,
    position: 'relative',
  },
  ProPic: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    borderRadius: 30,
  },
  review: {
    position: 'absolute',
    bottom: -5,
    left: 7,
    backgroundColor: 'black',
    paddingHorizontal: 7,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewText: {
    color: 'white',
    fontSize: 12,
  },
  star: {
    width: 15,
    height: 15,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    textAlign: 'left',
    fontWeight: '500',
  },
  userType: {
    fontSize: 14,
    marginTop: 2,
  },
  selectedUserText: {
    color: '#007AFF',
    fontWeight: '600',
  },
  selectedIndicator: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkMark: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  sendButtonContainer: {
    backgroundColor: '#00a2e8',
    padding: 15,
    paddingBottom: Platform.OS === 'android' ? 10 : 10,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.15,
    shadowRadius: 3.5,
  },
  androidKeyboardOpen: {
    marginBottom: 30,
  },
  receiverNameChip: {
    backgroundColor: '#fff',
    color: '#00a2e8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    fontWeight: '500',
    fontSize: 13,
  },
  captionInput: {
    backgroundColor: '#f1f1f1',
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    color: '#000',
    fontSize: 14,
    width: '80%',
    maxHeight: 80,
  },
  sendButton: {
    position: 'absolute',
    bottom: 5,
    right: 20,
    backgroundColor: 'white',
    padding: 14,
    borderRadius: 50,
    elevation: 3,
  },
  disabledButton: {
    backgroundColor: '#f0f0f0',
    opacity: 0.7,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'lightgray',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    paddingVertical: 0,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
});
