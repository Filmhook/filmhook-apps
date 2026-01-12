import { Feather } from '@react-native-vector-icons/feather';
import React from 'react';
import { Modal, StyleSheet } from 'react-native';
import ImageViewer from 'react-native-image-zoom-viewer';
import { Pressable, View } from '../../components/themed';

const ProfilePicFullView = ({ route, navigation }) => {
  const { imageUrl } = route.params;
  const images = [{ url: imageUrl }];

  return (
    <Modal visible={true} transparent={true}>
      <View style={styles.closeButtonContainer}>
        <Pressable
          style={styles.closeButton}
          onPress={() => navigation.goBack()}
        >
          <Feather name="x" color="#00a2e8" size={30} />
        </Pressable>
      </View>
      <ImageViewer
        imageUrls={images}
        enableSwipeDown={true}
        onSwipeDown={() => navigation.goBack()}
        backgroundColor="#000000"
        renderIndicator={() => null}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 1,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 5,
    borderWidth: 2,
    borderColor: "rgba(0,0,0, 0.1)",
    backgroundColor: "#ffffff"
  },
});

export default ProfilePicFullView;
