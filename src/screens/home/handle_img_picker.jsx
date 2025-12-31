import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Swiper from 'react-native-swiper';
import Video from 'react-native-video';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import eventEmitter from '../../legacy/Screens/EventEmitter';
import { hardcodedLocations } from '../../utils/data';

export const MediaUploadModal = ({ visible, onClose, selectedMedia }) => {
  const [loading, setLoading] = useState(false);
  const [privateMode, setPrivateMode] = useState(true);
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [filteredLocations, setFilteredLocations] = useState([]);

  const handleLocationChange = text => {
    setLocation(text);
    if (text.length > 0) {
      const filtered = hardcodedLocations.filter(loc =>
        loc.toLowerCase().includes(text.toLowerCase()),
      );
      setFilteredLocations(filtered);
    } else {
      setFilteredLocations([]);
    }
  };

  const handleLocationSelect = selectedLocation => {
    setLocation(selectedLocation);
    setFilteredLocations([]);
  };

  const handleSubmit = async () => {
    if (selectedMedia.length === 0) {
      Alert.alert('Error', 'Please select a media file.');
      return;
    }

    setLoading(true); // Start loading

    const usertId = await AsyncStorage.getItem('userId');

    // Prepare form data
    const formData = new FormData();
    selectedMedia.forEach((media, index) => {
      formData.append(`files[${index}]`, {
        uri: media.uri,
        type: media.type,
        name: media.name,
      });
    });
    formData.append('userId', usertId);
    formData.append('description', description);
    formData.append('privateOrPublic', privateMode ? '1' : '0');
    formData.append('locationName', location);

    try {
      // Send POST request to the API endpoint
      const response = await privateAPI.post('user/post/savePost', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Handle success response
      console.log('Post API response:', response.data);
      Alert.alert('Success', 'Post submitted successfully!');
      onClose();
      eventEmitter.emit('refreshPostfeedContainer');
    } catch (error) {
      // Handle error
      console.log('Error submitting post:', error);
      Alert.alert('Error', 'Failed to submit post.');
    } finally {
      setLoading(false); // Stop loading
    }
  };

  return (
    <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={onClose}>
      <View
        style={styles.modalContainer}
      >
        <View
          style={styles.modalInnerContainer}
        >
          <Swiper style={styles.swiperContainer}>
            {selectedMedia.map((media, index) => (
              <View key={index} style={styles.swiperInner}>
                {media.type.startsWith('video/') ? (
                  <Video
                    source={{ uri: media.uri }}
                    style={styles.media}
                    resizeMode="contain"
                    paused={true}
                  />
                ) : (
                  <FastImage
                    source={{ uri: media.uri }}
                    style={styles.media}
                  />
                )}
              </View>
            ))}
          </Swiper>

          <TextInput
            placeholder="Description"
            placeholderTextColor={'black'}
            value={description}
            onChangeText={setDescription}
            style={styles.textInput}
            multiline={true}
          />

          <View style={{ marginTop: responsiveHeight(3) }}>
            <Text style={styles.textBlack}>Public or Private:</Text>
            <Switch
              value={privateMode}
              onValueChange={setPrivateMode}
              style={styles.switch}
            />
          </View>

          <TextInput
            placeholder="Location"
            placeholderTextColor={'black'}
            value={location}
            onChangeText={handleLocationChange}
            style={styles.textInput}
          />
          {filteredLocations.length > 0 && (
            <View style={styles.filteredLocations}>
              <FlatList
                data={filteredLocations}
                keyExtractor={item => item}
                renderItem={({ item }) => (
                  <TouchableWithoutFeedback onPress={() => handleLocationSelect(item)}>
                    <Text style={styles.textBlack}>{item}</Text>
                  </TouchableWithoutFeedback>
                )}
              />
            </View>
          )}

          <Pressable
            style={styles.button2}
            onPress={handleSubmit}
          >
            <Text style={styles.buttonText}>Submit Post</Text>
          </Pressable>
          {loading && <ActivityIndicator size="large" color="#0000ff" />}
        </View>
      </View>
    </Modal>
  );
};

const Handle_img_picker = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState([]);

  const handleCloseModal = () => {
    setModalVisible(false);
  };
  const navigation = useNavigation();
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => navigation.navigate('Postcontainer')}
        style={styles.button}
      >
        <FastImage
          source={Images.postlight}
          style={styles.image}
          resizeMode="stretch"
        />
      </TouchableOpacity>
      <View style={{ width: responsiveWidth(20), right: responsiveWidth(4) }}>
        <Text
          style={styles.postNew}
        >
          {t('PostNew')}
        </Text>
      </View>

      {/* <Button title="Open Gallery" onPress={handleOpenModal} /> */}
      <MediaUploadModal
        visible={modalVisible}
        onClose={handleCloseModal}
        selectedMedia={selectedMedia}
      />
    </View>
  );
};

export default Handle_img_picker;
const styles = StyleSheet.create({
  postNew: {
    textAlign: 'center',
    fontSize: responsiveFontSize(1.6),
    letterSpacing: 0.5,
    color: "black",
    fontWeight: 500,
  },
  image: { width: '87%', height: '87%', bottom: responsiveHeight(0.1) },
  button: {
    justifyContent: 'center',
    alignItems: 'center',
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    borderRadius: responsiveWidth(12),
    backgroundColor: '#ffffff',
    // bottom:responsiveHeight(0.5)
  },
  container: { flex: 1, right: responsiveWidth(2) },
  buttonText: { color: 'white', textAlign: 'center' },
  button2: { marginTop: 20, backgroundColor: 'blue', padding: 10, borderRadius: 5 },
  textBlack: { color: 'black', padding: 10 },
  filteredLocations: { borderWidth: 1, borderColor: 'gray', maxHeight: 100 },
  switch: { borderWidth: 1, bottom: responsiveHeight(3) },
  text: { color: 'black' },
  textInput: {
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'gray',
    padding: 5,
    color: 'black',
  },
  media: { width: '100%', height: '100%' },
  swiperInner: { flex: 1 },
  swiperContainer: { height: '100%' },
  modalInnerContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '80%',
    maxHeight: '80%',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
})