import { Feather } from '@react-native-vector-icons/feather';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  View,
} from 'react-native';

import RNFS from 'react-native-fs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Images } from '../../constants/assetsImports';
import { ChatServices } from '../../hooks/services';

const AllUserList = () => {
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [messagesToForward, setMessagesToForward] = useState([]);
  const [sent, setSent] = useState(true); // Start as true, set to false when sending
  const [forwardCaption, setForwardCaption] = useState('');
  const route = useRoute();
  const navigation = useNavigation();
  const [filteredUsers, setFilteredUsers] = useState([]); // 👈 Add this
  const [searchQuery, setSearchQuery] = useState(''); // 👈 Add this

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await ChatServices.getAllUsers();
        setUsers(res);
        setFilteredUsers(res); // 👈 Initialize filtered users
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

  // Helper function to convert file extension to proper MIME type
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
    };

    return typeMap[fileType] || 'application/octet-stream';
  };

  // Toggle user selection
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
        let mediaUriCache = {}; // 👈 cache per fileId

        for (const user of selectedUsers) {
          let captionSent = false;

          // Handle text message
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

          // Handle media
          if (actualMessage.chatFiles?.length > 0) {
            for (const file of actualMessage.chatFiles) {
              if (file.filePath) {
                let mediaUri = mediaUriCache[file.fileId];

                if (!mediaUri) {
                  // Only download once per file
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

                allPromises.push(
                  ChatServices.saveMessage({
                    chatReceiverId: user.userId,
                    message: !captionSent && forwardCaption ? forwardCaption : '',
                    media: {
                      uri: mediaUri,
                      name: file.fileName || 'forwarded_media',
                      type: getMediaType(file.fileType),
                    },
                  }),
                );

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

  // Check if user is selected
  const isUserSelected = userId => {
    return selectedUsers.find(u => u.userId === userId) !== undefined;
  };

  // Get preview text for the messages being forwarded
  const getForwardPreview = () => {
    if (messagesToForward.length === 0) return '';

    if (messagesToForward.length === 1) {
      const message = messagesToForward[0];
      const actualMessage = message.originalMessage || message;

      if (actualMessage.message && actualMessage.message.trim()) {
        return actualMessage.message.length > 50
          ? actualMessage.message.substring(0, 50) + '...'
          : actualMessage.message;
      } else if (actualMessage.chatFiles && actualMessage.chatFiles.length > 0) {
        return actualMessage.chatFiles[0].fileType === '.webm' ? '📹 Video' : '📷 Photo';
      }
    }

    return `${messagesToForward.length} messages`;
  };

  return (
    <SafeAreaProvider>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 50}
      >
        <FlatList
          keyExtractor={item => item.userId.toString()}
          data={filteredUsers}
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.headerContainer}>
              <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                <Feather name="arrow-left" size={24} color="black" />
              </TouchableOpacity>
              <Text style={styles.headerText}>Forward To...</Text>

              {/* 👇 Add Search Bar */}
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
          <View style={styles.sendButtonContainer}>
            {/* Selected Users List */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingRight: 10 }}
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

            {/* Send Button */}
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
    </SafeAreaProvider>
  );
};

export default AllUserList;

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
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
    color: 'black',
    marginBottom: 10,
  },
  previewContainer: {
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 8,
    marginTop: 5,
  },
  previewText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  selectedCountText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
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
    backgroundColor: '#E3F2FD',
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
    color: 'black',
    textAlign: 'left',
    fontWeight: '500',
  },
  userType: {
    fontSize: 14,
    color: '#666',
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
    paddingBottom: 15,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.15,
    shadowRadius: 3.5,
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
  sendButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButtonText: {
    color: '#888888',
  },
  receiverNames: {
    fontSize: 14,
    color: 'white',
    fontWeight: '500',
  },
  forwardingText: {
    fontSize: 12,
    color: 'white',
    opacity: 0.8,
    marginTop: 2,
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
});
