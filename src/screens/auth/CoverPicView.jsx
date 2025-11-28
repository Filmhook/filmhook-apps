import React from 'react';
import {
  View,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Text,
} from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';

const PhotoViewerScreenCover = ({ route }) => {
  const { photos: initialPhotos, index } = route.params;
  const [photos, setPhotos] = React.useState(initialPhotos);
  const [currentIndex, setCurrentIndex] = React.useState(index);
  const [editingIndex, setEditingIndex] = React.useState(null);

  const handleCrop = photoIndex => {
    const photo = photos[photoIndex];
    const photoPath =
      typeof photo.path === 'string' ? photo.path : Image.resolveAssetSource(photo.path).uri;

    ImagePicker.openCropper({
      path: photoPath,
      width: 300,
      height: 400,
    })
      .then(image => {
        const updatedPhotos = [...photos];
        updatedPhotos[photoIndex] = { path: image.path };
        setPhotos(updatedPhotos);
        setEditingIndex(null); // Reset editing state
      })
      .catch(error => {
        console.log('Crop error:', error);
      });
  };

  const handleDelete = photoIndex => {
    const updatedPhotos = photos.filter((_, index) => index !== photoIndex);
    setPhotos(updatedPhotos);
    if (photoIndex === currentIndex) {
      setCurrentIndex(prevIndex => (prevIndex > 0 ? prevIndex - 1 : 0));
    }
    setEditingIndex(null); // Reset editing state
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollView}
        onScroll={event => {
          const scrolledIndex = Math.floor(
            event.nativeEvent.contentOffset.x / Dimensions.get('window').width,
          );
          setCurrentIndex(scrolledIndex);
        }}
        scrollEventThrottle={16}
      >
        {photos.map((photo, index) => (
          <View key={index} style={styles.imageContainer}>
            <Image
              source={typeof photo.path === 'string' ? { uri: photo.path } : photo.path}
              style={styles.image}
            />
            {editingIndex === index ? (
              <View style={styles.editOptions}>
                <TouchableOpacity onPress={() => handleCrop(index)} style={styles.optionButton}>
                  <Text style={styles.optionText}>Crop</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(index)} style={styles.optionButton}>
                  <Text style={styles.optionText}>Delete</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity style={styles.editButton} onPress={() => setEditingIndex(index)}>
                <Text style={styles.editButtonText}>Edit</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const window = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageContainer: {
    width: window.width,
    height: window.height * 0.7,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  editButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 5,
    borderRadius: 5,
  },
  editButtonText: {
    color: 'white',
  },
  editOptions: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 5,
    padding: 10,
  },
  optionButton: {
    marginBottom: 5,
  },
  optionText: {
    color: 'white',
  },
  thumbnailContainer: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    height: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  thumbnailWrapper: {
    padding: 5,
  },
  selectedThumbnail: {
    borderColor: 'blue',
    borderWidth: 2,
  },
  thumbnail: {
    width: 80,
    height: 80,
    resizeMode: 'cover',
  },
});

export default PhotoViewerScreenCover;
