import { pick, types } from '@react-native-documents/picker';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { createThumbnail } from 'react-native-create-thumbnail';
import ImageCropPicker from 'react-native-image-crop-picker';
import * as Progress from 'react-native-progress';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Video from 'react-native-video';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
// import PhotoEditor from '@baronha/react-native-photo-editor';
import RadioButton from './../../components/RadioButton';

// const RadioButton = ({ label, value, selectedOption, onSelect, color }) => (
//   <TouchableOpacity style={styles.radioButtonContainer} onPress={() => onSelect(value)}>
//     <Text style={[styles.radioText, { color: color }]}>{label}</Text>
//     <View style={[styles.radioCircle, { borderColor: color }]}>
//       {selectedOption === value && <View style={styles.selectedRb} />}
//     </View>
//   </TouchableOpacity>
// );

const ActionButton = () => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [websiteURL, setWebsiteURL] = useState('');
  const [visitTypes, setVisitTypes] = useState([]);
  const [isdescription, setDescription] = useState('');
  const navigation = useNavigation();
  const route = useRoute();
  const { imageUrls = [], description = '', id = null, promotionId = null } = route.params || {};
  const { color } = useContext(ThemeContext);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    privateAPI
      .get('/promote/getWebsiteCategories')
      .then(res => {
        if (res.data && Array.isArray(res.data.websiteCategories)) {
          setCategories(res.data.websiteCategories);
        } else {
          setCategories([]);
        }
      })
      .catch(err => console.error(err));
  }, []);

  const fetchVisitTypes = async categoryId => {
    try {
      const response = await privateAPI.get(`/promote/category/${categoryId}`);
      if (response.status === 200) {
        setVisitTypes(response.data || []);
      } else {
        Alert.alert('Error', 'Failed to fetch visit types.');
      }
    } catch (error) {
      console.error('API call error:', error);
      Alert.alert('Error', 'Failed to load visit types.');
    }
  };

  const handleCategorySelect = item => {
    setSelectedCategory(item);
    setVisible(false);
    fetchVisitTypes(item.categoryId);
  };

  // Function to handle the Next button press
  const handleNextPress = async () => {
    if (!websiteURL.trim()) {
      Alert.alert('Error', 'Please enter a valid website URL');
      return;
    }
    if (!selectedOption) {
      Alert.alert('Error', 'Please select an action button');
      return;
    }

    try {
      const requestBody = {
        promoteId: promotionId,
        selectOption: selectedOption,
        webSiteLink: websiteURL.trim(),
      };

      const response = await privateAPI.post('/promote/selectPromoteOption', requestBody);
      if (response.status === 200) {
        navigation.navigate('PromatePhoto', {
          imageUrls: imageUrls,
          description: description,
          promotionId: promotionId,
          id: id,
          websiteURL: websiteURL.trim(),
          action: selectedOption,
        });
      } else {
        Alert.alert('Error', 'Failed to submit the promotion option.');
      }
    } catch (error) {
      console.error('API call error:', error);
      Alert.alert('Error', 'Failed to submit the promotion option.');
    }
  };

  const [uploads, setUploads] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);

  const pickFile = async () => {
    try {
      const res = await pick({
        type: [types.images, types.video],
        allowMultiSelection: false,
      });

      let file = {
        uri: res[0].uri,
        name: res[0].name,
        size: (res[0].size / (1024 * 1024)).toFixed(2) + 'MB',
        type: res[0].type,
        progress: 0,
      };

      if (file.type.startsWith('image')) {
        // Step 1: Crop
        const croppedImage = await ImageCropPicker.openCropper({
          path: file.uri,
          freeStyleCropEnabled: true,
          hideBottomControls: false,
          cropperActiveWidgetColor: '#25D366',
        });

        file = {
          ...file,
          uri: croppedImage.path,
          width: croppedImage.width,
          height: croppedImage.height,
          mime: croppedImage.mime,
        };

        // Step 2: Edit (if needed)
        // await handleEditImage(file);
      } else if (file.type.startsWith('video')) {
        // Step 1: Generate thumbnail
        try {
          const thumb = await createThumbnail({
            url: file.uri,
            timeStamp: 1000,
          });
          file.thumbnail = thumb.path || thumb.uri;
        } catch (thumbErr) {
          console.warn('Thumbnail generation failed:', thumbErr);
          file.thumbnail = null;
        }

        // Step 2: Add video to state
        setSelectedFile(file);
        setUploads(prev => [...prev, file]);

        // Step 3: Fake progress
        simulateUploadProgress(file);
      }
    } catch (err) {
      if (err?.code === 'DOCUMENT_PICKER_CANCELED') {
        console.log('User cancelled');
      } else {
        console.error('File picking error:', err);
      }
    }
  };

  // const handleEditImage = async (media) => {
  //   try {
  //     if (!media) return;

  //     const originalPath = media.uri.replace("file://", "");

  //     const result = await PhotoEditor.open({
  //       path: originalPath,
  //       colors: ["#ff0000", "#00ff00", "#0000ff", "#ffff00"],
  //     });

  //     if (result) {
  //       const updatedMedia = {
  //         ...media,
  //         uri: "file://" + result,
  //         progress: 0,
  //       };

  //       setSelectedFile(updatedMedia);
  //       setUploads((prev) => [...prev, updatedMedia]);

  //       // Start fake progress for edited image
  //       simulateUploadProgress(updatedMedia);
  //     }
  //   } catch (e) {
  //     console.log("Edit cancelled or failed:", e);
  //   }
  // };

  const simulateUploadProgress = file => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += 0.1;
      if (progress >= 1) {
        clearInterval(interval);
        progress = 1;
      }
      setUploads(prev => prev.map(u => (u.name === file.name ? { ...u, progress } : u)));
    }, 400);
  };

  const [fullImage, setFullImage] = useState(null);
  const [fullVideo, setFullVideo] = useState(null);
  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.fileItem}
      onPress={
        () => (item.type.startsWith('image') ? setFullImage(item.uri) : setFullVideo(item.uri)) // 👈 open video modal
      }
    >
      {item.type.startsWith('image') ? (
        <Image source={{ uri: item.uri }} style={styles.filePreview} />
      ) : (
        <View>
          <Image source={{ uri: item.thumbnail }} style={styles.filePreview} />
          {/* Play MaterialDesignIcons Overlay */}
          <View style={styles.playIconContainer}>
            <Text style={styles.playIcon}>▶</Text>
          </View>
        </View>
      )}

      <View style={styles.view}>
        <Text numberOfLines={1} style={styles.fileName}>
          {item.name}
        </Text>
        <Text style={styles.fileSize}>{item.size}</Text>
        <Progress.Bar
          progress={item.progress}
          width={null}
          color="#007bff"
          height={6}
          borderRadius={4}
          borderWidth={0}
        />
      </View>
      {item.progress === 1 && <MaterialDesignIcons name='check' color="green" size={16} />}
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Upload Logo Section */}
      <View style={styles.titleRow}>
        <Text style={styles.title}>
          Upload media (video & image) that represents your business story{' '}
          <MaterialDesignIcons name="info-outline" size={16} color="#007bff" />
        </Text>
      </View>

      {/* Upload Drop Box */}
      <TouchableOpacity style={styles.uploadBox} onPress={pickFile}>
        {selectedFile ? (
          selectedFile.type.startsWith('image') ? (
            <Image
              source={{ uri: selectedFile.uri }}
              style={styles.uploadImage}
              resizeMode="cover"
            />
          ) : selectedFile.type.startsWith('video') ? (
            selectedFile.thumbnail ? (
              <View style={styles.thumbnailContainer}>
                <Image
                  source={{ uri: selectedFile.thumbnail }}
                  style={styles.thumbnailImage}
                  resizeMode="cover"
                />
                {/* Always show Play MaterialDesignIcons overlay */}
                <View style={styles.playIconContainerbox}>
                  <View style={styles.playCircle}>
                    <Text style={styles.playTriangle}>▶</Text>
                  </View>
                </View>
              </View>
            ) : (
              <View style={styles.thumbnailLoader}>
                <Text style={styles.thumbnailLoaderText}>Generating thumbnail...</Text>
              </View>
            )
          ) : null
        ) : (
          <>
            <Image source={Images.gallery} style={styles.image} />
            <Text style={styles.uploadText}>Drop your image & video here</Text>
            <Text style={styles.supportText}>Supports PNG, JPG, JPEG, WEBP, MP4</Text>
          </>
        )}
      </TouchableOpacity>

      {/* File List with Progress */}
      <FlatList
        data={uploads}
        renderItem={renderItem}
        keyExtractor={item => item.name}
        style={styles.flatList}
        scrollEnabled={false}
      />

      {/* Website input */}
      <View style={styles.inputContainer}>
        <Text style={[styles.label, { color: color }]}>Website</Text>
        <TextInput
          style={[styles.input, { color: color }]}
          placeholder="Paste your URL here"
          placeholderTextColor={color}
          value={websiteURL}
          onChangeText={setWebsiteURL}
        />
      </View>

      {/* Description */}
      <View style={styles.inputContainer}>
        <Text style={[styles.label, { color: color }]}>Description</Text>
        <TextInput
          style={[styles.input, { color: color }]}
          placeholder="Type Here"
          placeholderTextColor={color}
          value={isdescription}
          onChangeText={setDescription}
          multiline
        />
      </View>

      <Text style={[styles.actionButtonTitle, { color: color }]}>
        Choose Your Website Action Button
      </Text>

      {/* Category selector */}
      <Text style={styles.label}>Select Category</Text>
      <TouchableOpacity style={styles.selector} onPress={() => setVisible(true)}>
        <Text style={styles.selectorText}>
          {selectedCategory ? selectedCategory.categoryName : 'Select Promote Categories'}
        </Text>
      </TouchableOpacity>

      {/* Radio buttons */}
      <View style={styles.radioGroup}>
        <Text style={styles.label}>Select Visit Type</Text>
        {Array.isArray(visitTypes) &&
          visitTypes.map(item => (
            <RadioButton
              key={item.visitPageId}
              label={item.data}
              value={item.visitPageId}
              selectedOption={selectedOption}
              onSelect={setSelectedOption}
              color={color}
            />
          ))}
      </View>

      {/* Next button */}
      <TouchableOpacity
        style={[
          styles.nextButton,
          (!websiteURL.trim() || !selectedOption) && styles.disabledButton,
        ]}
        onPress={handleNextPress}
        disabled={!websiteURL.trim() || !selectedOption}
      >
        <Text style={styles.nextButtonText}>Next</Text>
      </TouchableOpacity>

      {/* Modal */}
      <Modal visible={visible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <FlatList
              data={categories}
              keyExtractor={item => item.categoryId.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.option} onPress={() => handleCategorySelect(item)}>
                  <Text style={styles.optionText}>{item.categoryName}</Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity style={styles.closeButton} onPress={() => setVisible(false)}>
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      {/* Fullscreen Image Modal */}
      <Modal
        visible={!!fullImage}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setFullImage(null)}
      >
        <View style={styles.fullImageOverlay}>
          <TouchableOpacity style={styles.fullImageClose} onPress={() => setFullImage(null)}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
          <Image source={{ uri: fullImage }} style={styles.fullImage} resizeMode="contain" />
        </View>
      </Modal>
      {/* Fullscreen Video Modal */}
      <Modal
        visible={!!fullVideo}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setFullVideo(null)}
      >
        <View style={styles.fullImageOverlay}>
          <TouchableOpacity style={styles.fullImageClose} onPress={() => setFullVideo(null)}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
          <Video
            source={{ uri: fullVideo }}
            style={styles.fullImage}
            controls={true}
            resizeMode="contain"
          />
        </View>
      </Modal>
    </ScrollView>
  );
};

export default ActionButton;

const styles = StyleSheet.create({
    view: { flex: 1, marginLeft: 10 },
  text: { color: 'white', fontSize: 18 },
  flatList: { marginTop: 15 },
  image: { width: 60, height: 60 },
  thumbnailLoaderText: { color: 'gray' },
  thumbnailLoader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  thumbnailImage: { width: '100%', height: '100%', borderRadius: 8 },
  thumbnailContainer: { flex: 1, width: '100%', height: '100%' },
  uploadImage: { width: '100%', height: '100%', borderRadius: 8 },
  container: {
    flex: 1,
    padding: responsiveWidth(5),
    paddingBottom: 20
  },
  title: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: responsiveHeight(2),
  },
  subTitle: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#333',
    marginBottom: responsiveHeight(2),
  },
  inputContainer: {
    marginBottom: responsiveHeight(3),
  },
  label: {
    fontSize: responsiveFontSize(2),
    color: '#333',
    marginBottom: responsiveHeight(1),
    fontWeight: '800',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: responsiveFontSize(2),
    color: '#333',
    maxHeight: 100,
  },
  actionButtonTitle: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: responsiveHeight(2),
  },
  radioGroup: {
    marginBottom: responsiveHeight(4),
  },
  radioButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
  },
  radioText: {
    fontSize: responsiveFontSize(2),
    color: '#333',
    flex: 1,
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedRb: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#00A2E8',
  },
  nextButton: {
    backgroundColor: '#00A2E8',
    paddingVertical: responsiveHeight(2),
    borderRadius: 5,
    alignItems: 'center',
  },
  nextButtonText: {
    fontSize: responsiveFontSize(2.2),
    color: '#fff',
    fontWeight: 'bold',
  },
  disabledButton: {
    backgroundColor: '#a0a0a0', // Disabled button color
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  uploadBox: {
    borderWidth: 1.6,
    borderColor: '#007bff',
    borderStyle: 'dashed',
    borderRadius: 8,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9f9f9',
    overflow: 'hidden',
  },
  uploadText: {
    marginTop: 10,
    fontSize: 14,
    color: 'gray',
    textAlign: 'center',
  },
  supportText: {
    fontSize: 12,
    color: 'gray',
    marginTop: 4,
    textAlign: 'center',
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    marginBottom: 10,
    backgroundColor: '#fafafa',
  },
  filePreview: {
    width: 50,
    height: 50,
    borderRadius: 6,
  },
  videoPreview: {
    width: 50,
    height: 50,
    borderRadius: 6,
    backgroundColor: '#007bff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoPreviewBox: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#007bff',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  fileName: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  fileSize: {
    fontSize: 12,
    color: 'gray',
    marginBottom: 4,
  },

  selector: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 12,
    marginBottom: 10,
  },
  selectorText: { fontSize: 16, color: '#333' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    maxHeight: '70%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
  },
  option: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  optionText: { fontSize: 15, color: '#111' },
  closeButton: {
    backgroundColor: '#00A2E8',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 10,
  },
  closeButtonText: { color: '#fff', fontWeight: 'bold' },
  fullImageOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: {
    width: '90%',
    height: '80%',
  },
  fullImageClose: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 2,
  },
  playIconContainer: {
    position: 'absolute',
    top: '30%',
    left: '40%',
    // backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 20,
    padding: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playIconContainerbox: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -25 }, { translateY: -25 }],
    justifyContent: 'center',
    alignItems: 'center',
  },
  playIcon: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  playCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.9)', // white circle
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },

  playTriangle: {
    color: 'black',
    fontSize: 28,
    fontWeight: 'bold',
    marginLeft: 3, // shift to center triangle
  },
});
