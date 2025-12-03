import FastImage from '@d11/react-native-fast-image';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import React, { useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { createThumbnail } from 'react-native-create-thumbnail';
import ImagePicker from 'react-native-image-crop-picker';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import Video from 'react-native-video';
const { width } = Dimensions.get('window');

const MediaUploader = () => {
  const [mediaFiles, setMediaFiles] = useState([]);
  const [playingIndex, setPlayingIndex] = useState(null);

  const selectFromGallery = async () => {
    try {
      const files = await ImagePicker.openPicker({
        cropping: false,
        multiple: true,
        mediaType: 'any',
      });

      if (files && Array.isArray(files)) {
        const selectedMedia = await Promise.all(
          files.map(async file => {
            const base = {
              uri: file.path,
              type: file.mime,
              name: file.path.split('/').pop(),
            };

            if (file.mime.startsWith('video/')) {
              const thumbnailPath = await generateVideoThumbnail(file.path);
              return {
                ...base,
                thumbnail: thumbnailPath,
                isVideo: true,
              };
            }

            return {
              ...base,
              isVideo: false,
            };
          }),
        );

        setMediaFiles(selectedMedia);
      }
    } catch (error) {
      console.log('Gallery selection error:', error);
    }
  };

  const openCamera = async () => {
    try {
      const file = await ImagePicker.openCamera({
        cropping: false,
        mediaType: 'photo',
      });

      if (file) {
        const formatted = {
          uri: file.path,
          type: file.mime,
          name: file.path.split('/').pop(),
        };
        setMediaFiles(prev => [...prev, formatted]);
      }
    } catch (error) {
      console.log('Camera error:', error);
    }
  };

  const handleRemove = index => {
    const updated = mediaFiles.filter((_, i) => i !== index);
    setMediaFiles(updated);
  };

  const handleEditImage = index => {
    const current = mediaFiles[index];
    if (!current.type.startsWith('image')) return;

    ImagePicker.openCropper({
      path: current.uri,
      cropping: true,
      freeStyleCropEnabled: true,
      cropperToolbarTitle: 'Crop Image',
    })
      .then(edited => {
        const updated = [...mediaFiles];
        updated[index] = {
          ...updated[index],
          uri: edited.path,
        };
        setMediaFiles(updated);
      })
      .catch(error => console.log('Crop cancelled:', error));
  };

  const generateVideoThumbnail = async videoUri => {
    try {
      const { path } = await createThumbnail({ url: videoUri });
      return path;
    } catch (error) {
      console.error('Thumbnail generation failed', error);
    }
  };

  const renderItem = ({ item, index }) => {
    const isPlaying = playingIndex === index;

    return (
      <View style={styles.postImageFullView}>
        {item.isVideo ? (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => setPlayingIndex(isPlaying ? null : index)}
          >
            {isPlaying ? (
              <Video
                source={{ uri: item.uri }}
                style={styles.video}
                resizeMode="cover"
                paused={!isPlaying}
                repeat={false}
              />
            ) : (
              <Image source={{ uri: item.thumbnail }} style={styles.video} resizeMode="cover" />
            )}

            <View style={styles.playPauseOverlay}>
              <Text style={styles.playPauseIcon}>{isPlaying ? '⏸️' : '▶️'}</Text>
            </View>
          </TouchableOpacity>
        ) : (
          <FastImage source={{ uri: item.uri }} style={styles.postImageFull} resizeMode="cover" />
        )}

        <View style={styles.topIcons}>
          {!item.isVideo && (
            <TouchableOpacity onPress={() => handleEditImage(index)} style={styles.editImageIcon}>
              <Text style={{ color: 'white' }}>Edit</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity onPress={() => handleRemove(index)} style={styles.removeImageIcon}>
            <Text style={{ color: 'white' }}>X</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <ScrollView>
      <View style={styles.container}>
        <Text style={styles.heading}>Shoot Location Post</Text>

        {mediaFiles.length > 0 && (
          <View style={styles.imageContainer}>
            {mediaFiles.length === 1 ? (
              renderItem({ item: mediaFiles[0], index: 0 })
            ) : (
              <FlatList
                data={mediaFiles}
                renderItem={renderItem}
                keyExtractor={(item, index) => item.uri || index.toString()}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
              />
            )}
          </View>
        )}

        <View style={styles.buttonContainer}>
          <TouchableOpacity onPress={openCamera} style={styles.iconWrapper}>
            <MaterialDesignIcons name="camera-alt" size={30} color="#3e56c4" />
          </TouchableOpacity>

          <TouchableOpacity onPress={selectFromGallery} style={styles.iconWrapper}>
            <MaterialDesignIcons name="photo-library" size={30} color="#3e56c4" />
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(2),
  },
  heading: {
    color: 'black',
    fontWeight: '900',
    fontSize: responsiveWidth(6),
  },
  imageContainer: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
    borderRadius: responsiveWidth(2),
    // borderWidth: 1,
    borderColor: '#ccc',
    overflow: 'hidden',
  },
  postImageFullView: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
  },
  postImageFull: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
  },
  topIcons: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
  },
  editImageIcon: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 5,
    borderRadius: 5,
    marginRight: 10,
  },
  removeImageIcon: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 5,
    borderRadius: 5,
  },
  uploadContainer: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    marginBottom: responsiveHeight(2),
  },
  iconWrapper: {
    padding: responsiveHeight(1),
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: responsiveWidth(5),
  },
  video: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
    // backgroundColor: 'black',
  },
  playPauseOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -20 }, { translateY: -20 }],
    zIndex: 2,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 30,
    padding: 10,
  },

  playPauseIcon: {
    fontSize: 24,
    color: 'white',
  },
});

export default MediaUploader;
