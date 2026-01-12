import { useState } from 'react';
import { Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { Images } from '../../constants/assetsImports';

export default function Profession_project() {
  const [selectedImages, setSelectedImages] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(null);
  const [currentTitle, setCurrentTitle] = useState('');
  const [showAllImages, setShowAllImages] = useState(false);

  const openImagePicker = () => {
    const options = {
      mediaType: 'photo',
      includeBase64: false,
      maxHeight: 300,
      maxWidth: 300,
    };

    launchImageLibrary(options, response => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.error) {
        console.log('Image picker error: ', response.error);
      } else {
        let imageUri = response.uri || response.assets?.[0]?.uri;
        setModalVisible(true);
        setCurrentImageIndex(selectedImages.length);
        setCurrentTitle('');
        setSelectedImages(prevImages => [
          ...prevImages,
          { uri: imageUri, title: '' },
        ]);
      }
    });
  };

  const addImageWithTitle = () => {
    if (currentTitle.trim() !== '') {
      const updatedImages = [...selectedImages];
      updatedImages[currentImageIndex] = {
        uri: updatedImages[currentImageIndex]?.uri || '',
        title: currentTitle,
      };
      setSelectedImages(updatedImages);
      setModalVisible(false);
    }
  };

  const renderImages = () => {
    const maxInitialImages = 3;
    const displayImages = showAllImages
      ? selectedImages
      : selectedImages.slice(0, maxInitialImages);
    const remainingImages = selectedImages.slice(maxInitialImages);

    return (
      <View style={styles.renderContainer}>
        {displayImages.map((image, index) => (
          <View key={index} style={styles.m5}>
            <Image
              source={{ uri: image.uri }}
              style={styles.image}
              resizeMode="contain"
            />
            <Text style={styles.m_neg5}>{image.title}</Text>
          </View>
        ))}
        {selectedImages.length > maxInitialImages && !showAllImages && (
          <TouchableOpacity
            style={styles.selectedImagesContainer}
            onPress={() => setShowAllImages(true)}
          >
            <Text style={styles.seeMore}>See More</Text>
          </TouchableOpacity>
        )}
        {showAllImages &&
          remainingImages.map((image, index) => (
            <View key={maxInitialImages + index} style={styles.m5}>
              <Image
                source={{ uri: image.uri }}
                style={styles.image}
                resizeMode="contain"
              />
              <Text style={styles.m_neg5}>{image.title}</Text>
            </View>
          ))}
        {showAllImages && (
          <TouchableOpacity
            style={styles.selectedImagesContainer}
            onPress={() => setShowAllImages(false)}
          >
            <Text style={styles.seeMore}>See Less</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };
  return (
    <ScrollView>
      <View>
        <View style={styles.titleContainer}>
          <Text style={styles.titleText}>
            Projects
          </Text>
        </View>
        <TouchableOpacity
          onPress={openImagePicker}
          style={styles.addProjectButton}
        >
          <Image
            source={Images.postlight}
            style={styles.projectImage}
          />
        </TouchableOpacity>
        {renderImages()}
      </View>
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedImages[currentImageIndex]?.uri && (
              <Image
                source={{ uri: selectedImages[currentImageIndex].uri }}
                style={styles.modalImage}
              />
            )}
            <TextInput
              placeholder="Project's Title Goes Here..."
              value={currentTitle}
              onChangeText={text => setCurrentTitle(text)}
              style={styles.titleInput}
            />
            <TouchableOpacity
              onPress={addImageWithTitle}
              style={styles.addButton}
            >
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  seeMore: { color: 'blue', fontWeight: 'bold', marginTop: 5 },
  selectedImagesContainer: { alignSelf: 'flex-end', marginRight: 15, marginTop: 5 },
  m_neg5: { marginTop: -5 },
  image: { width: 120, height: 180 },
  m5: { margin: 5 },
  renderContainer: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 10, marginLeft: 15 },
  titleContainer: {
    marginLeft: 10,
  },
  titleText: {
    fontSize: 25,
    color: '#323232',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  addProjectButton: {
    width: 130,
    height: 150,
    borderWidth: 1,
    marginLeft: 20,
    marginTop: 10,
    backgroundColor: '#F5F5F5',
  },
  projectImage: {
    width: 80,
    height: 80,
    alignSelf: 'center',
    top: 29,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    elevation: 5,
    width: '80%',
  },
  modalImage: {
    width: '100%',
    height: 200,
  },
  titleInput: {
    borderWidth: 1,
    borderRadius: 5,
    marginVertical: 10,
    padding: 5,
  },
  addButton: {
    backgroundColor: 'blue',
    borderRadius: 10,
    padding: 10,
    alignSelf: 'center',
  },
  addButtonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
})
