// VideoPlayerModal.js
import React from 'react';
import { Modal, View, StyleSheet, Button } from 'react-native';
import Video from 'react-native-fast-video';

const VideoPlayerModal = ({ visible, onClose, videoFile }) => {
  return (
    <Modal
      visible={visible}
      transparent={false}
      onRequestClose={onClose}
      animationType="slide"
      hardwareAccelerated={true} // Enable hardware acceleration
    >
      <View style={styles.modalContainer}>
        <Video
          source={{ uri: videoFile.filePath }}
          style={styles.fullScreenVideo}
          resizeMode="contain"
          controls
          autoPlay
          onEnd={onClose}
          onError={error => {
            console.error('Video error:', error);
            Alert.alert('Error', 'Failed to load video');
          }}
        />
        <Button title="Close" onPress={onClose} />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'black', // Ensure the background is black for full-screen video
  },
  fullScreenVideo: {
    width: '100%',
    height: '100%',
  },
});

export default VideoPlayerModal;
