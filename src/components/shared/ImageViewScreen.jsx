import React from 'react';
import { View, Image, Button, StyleSheet, ToastAndroid } from 'react-native';
import privateAPI from '../../api/privateAPI';

const ImageViewScreen = ({ route, navigation }) => {
  const { image, username } = route?.params;
  console.log(image, username);
  const SaveImage = async () => {
    try {
      const content = '';
      const formData = new FormData();
      formData.append('chatReceiverId', username);
      formData.append('message', content);
      formData.append('files', {
        name: image.name,
        type: image.mime,
        uri: image.uri.startsWith('file://') ? image.uri : `file://${image.uri}`,
      });

      const res = await privateAPI.post('/chat/saveMessage', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      ToastAndroid.show(res?.data?.data, ToastAndroid.SHORT);
      console.log('Sending Msg', res?.data);
      navigation.goBack();
    } catch (error) {
      console.log('Error', error);
    }
  };

  return (
    <View style={styles.container}>
      <Image source={{ uri: image.uri }} style={styles.image} resizeMode="contain" />
      <Button title="Save Image" onPress={SaveImage} style={styles.saveButton} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '80%',
  },
  saveButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
  },
});

export default ImageViewScreen;
