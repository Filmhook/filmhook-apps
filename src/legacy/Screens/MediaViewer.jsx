import { Feather } from '@react-native-vector-icons/feather';
import React from 'react';
import { Dimensions, Modal, StyleSheet, TouchableOpacity } from 'react-native';
import ImageViewer from 'react-native-image-zoom-viewer';
import RenderVideo from './RenderVideo';

const { width, height } = Dimensions.get('window');

const MediaViewer = ({ visible, onClose, media }) => {
  if (!media?.uri) return null;

  if (media.type === 'image') {
    return (
      <Modal visible={visible} transparent={false} animationType="fade" onRequestClose={onClose}
        statusBarTranslucent={true}
        windowSoftInputMode="adjustNothing"
      >
        <TouchableOpacity
          style={styles.closeButton}
          onPress={onClose}
          activeOpacity={0.7}
        >
          <Feather name="x" size={25} color="#00a2e8" />
        </TouchableOpacity>
        <ImageViewer
          imageUrls={[{ url: media.uri }]}
          enableSwipeDown
          onSwipeDown={onClose}
          backgroundColor="black"
          renderIndicator={() => null}
          renderHeader={() => (
            <TouchableOpacity style={styles.closeButton} onPress={onClose} activeOpacity={0.7}>
              <Feather name="x" size={25} color="#00a2e8" />
            </TouchableOpacity>
          )}
        />

      </Modal>
    );
  }
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.modalContainer} onPress={onClose} activeOpacity={1}>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Feather name="x" size={25} color="red" />
        </TouchableOpacity>
        <RenderVideo
          itemFile={{ filePath: media.uri }}
          style={styles.renderVideo}
          resizeMode="contain"
          repeat
        />
      </TouchableOpacity>
    </Modal>
  );
};

export default MediaViewer;

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 1000,
    backgroundColor: 'white',
    width: 40,
    height: 40,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  renderVideo: {
    width,
    height: height * 0.8,
  },
});
