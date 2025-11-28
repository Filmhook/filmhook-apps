import React from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
import Video from 'react-native-fast-video';
import { useNavigation } from '@react-navigation/native';

const PreviewScreen = ({ route }) => {
  const navigation = useNavigation();
  const { selectedMedia, userId, setShouldFetchMessages } = route.params; // Get setShouldFetchMessages from params

  const handleSend = () => {
    navigation.navigate('ChatScreen', { selectedMedia, userId });
    if (setShouldFetchMessages) {
      setShouldFetchMessages(true); // Set shouldFetchMessages to true after sending
    }
  };

  return (
    <View style={styles.container}>
      {/* Display Image, Video, or Document */}
      {selectedMedia.type.startsWith('image/') ? (
        <Image source={{ uri: selectedMedia.uri }} style={styles.media} />
      ) : selectedMedia.type.startsWith('video/') ? (
        <Video
          source={{ uri: selectedMedia.uri }}
          style={styles.media}
          controls={true}
          resizeMode="contain"
        />
      ) : (
        <Text style={styles.docText}>Document: {selectedMedia.name}</Text>
      )}

      {/* Cancel Button */}
      <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
        <Text style={styles.buttonText}>Cancel</Text>
      </TouchableOpacity>

      {/* Send Button */}
      <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
        <Text style={styles.buttonText}>Send</Text>
      </TouchableOpacity>
    </View>
  );
};

export default PreviewScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  media: {
    width: '100%',
    height: '80%',
  },
  docText: {
    color: 'white',
    fontSize: 18,
    marginTop: 20,
    textAlign: 'center',
  },
  cancelButton: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: 'red',
    borderRadius: 50,
    padding: 10,
  },
  sendButton: {
    position: 'absolute',
    bottom: 50,
    backgroundColor: 'green',
    borderRadius: 10,
    padding: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
});
