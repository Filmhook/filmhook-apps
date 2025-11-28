import React from 'react';
import { Pressable, Modal, View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import ImageViewer from 'react-native-image-zoom-viewer';
import { Feather } from '@react-native-vector-icons/feather';

const ProfilePicFullView = ({ route, navigation }) => {
  const { imageUrl } = route.params;

  const images = [{ url: imageUrl }];

  return (
    <Modal visible={true} transparent={true}>
      <View style={styles.closeButtonContainer}>
        {/* <Text style={styles.closeButtonText}>Close</Text> */}
        <Pressable
          style={{
            position: 'absolute',
            top: 40,
            right: 20,
            zIndex: 1,
            padding: 10,
            backgroundColor: 'white',
            borderRadius: 10,
          }}
          onPress={() => navigation.goBack()}
        >
          <Feather name="x" color="#00a2e8" size={30} />
        </Pressable>
      </View>
      <ImageViewer
        imageUrls={images}
        enableSwipeDown={true}
        onSwipeDown={() => navigation.goBack()}
        backgroundColor="#000"
        renderIndicator={() => null}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  closeButtonContainer: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 1,
  },
  closeButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 10,
    borderRadius: 5,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
  },
});

export default ProfilePicFullView;
