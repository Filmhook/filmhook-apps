import React, { useEffect, useState } from 'react';
import { Image } from 'react-native';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
  FlatList,
} from 'react-native';
import * as Progress from 'react-native-progress';
import { pick, types } from '@react-native-documents/picker';
import { Images } from '../../../../src/constants/assetsImports';
import ImageCropPicker from 'react-native-image-crop-picker';
import { responsiveFontSize, responsiveHeight } from 'react-native-responsive-dimensions';
import privateAPI from '../../../api/privateAPI';
// import PhotoEditor from '@baronha/react-native-photo-editor';
import { Modal } from 'react-native';
import Video from 'react-native-video';
import { createThumbnail } from 'react-native-create-thumbnail';
const SocialMediaOptions = () => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedAction, setSelectedAction] = useState(null);

  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [landlineNumber, setLandlineNumber] = useState('');
  const [tollFreeNumber, setTollFreeNumber] = useState('');

  const [whatsAppCategories, setWhatsAppCategories] = useState([]);
  const [visitTypes, setVisitTypes] = useState([]);
  useEffect(() => {
    privateAPI
      .get('/promote/getWhatsAppCategories')
      .then(res => {
        if (res.data && Array.isArray(res.data.whatsappCategories)) {
          setWhatsAppCategories(res.data.whatsappCategories);
        } else {
          setWhatsAppCategories([]);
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
    setSelectedOption(item.categoryId); // use categoryId instead of id
    fetchVisitTypes(item.categoryId);
  };
  // Action Options mapping
  const actionOptions = {
    7: [
      'Contact Us',
      'Message Now',
      'Chat With Us',
      'Get in Touch',
      'Send Message',
      'Start Chat',
      'Talk to Us',
    ],
    8: ['Call Now', 'Request a Callback', 'Contact Sales', 'Speak with Support'],
    9: ['Call Landline', 'Reach Office', 'Customer Desk'],
    10: ['Call Toll-Free', 'Helpline', 'Support Hotline'],
  };

  const isNextButtonEnabled =
    (selectedOption === 7 && whatsappNumber.trim() !== '') ||
    (selectedOption === 8 && phoneNumber.trim() !== '') ||
    (selectedOption === 9 && landlineNumber.trim() !== '') ||
    (selectedOption === 10 && tollFreeNumber.trim() !== '');

  const handleNextPress = () => {
    let value = '';
    if (selectedOption === 7) value = whatsappNumber;
    if (selectedOption === 8) value = phoneNumber;
    if (selectedOption === 9) value = landlineNumber;
    if (selectedOption === 10) value = tollFreeNumber;

    alert(`Selected Option: ${selectedOption}\nValue: ${value}\nAction: ${selectedAction}`);
  };
  const [isdescription, setDescription] = useState('');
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

        // Step 2: Edit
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
          {/* Play Icon Overlay */}
          <View style={styles.playIconContainer}>
            <Text style={styles.playIcon}>▶</Text>
          </View>
        </View>
      )}

      <View style={{ flex: 1, marginLeft: 10 }}>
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
      {item.progress === 1 && <Text style={{ color: 'green' }}>✔</Text>}
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 20 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Upload Drop Box */}
      <TouchableOpacity style={styles.uploadBox} onPress={pickFile}>
        {selectedFile ? (
          selectedFile.type.startsWith('image') ? (
            <Image
              source={{ uri: selectedFile.uri }}
              style={{ width: '100%', height: '100%', borderRadius: 8 }}
              resizeMode="cover"
            />
          ) : selectedFile.type.startsWith('video') ? (
            selectedFile.thumbnail ? (
              <View style={{ flex: 1, width: '100%', height: '100%' }}>
                <Image
                  source={{ uri: selectedFile.thumbnail }}
                  style={{ width: '100%', height: '100%', borderRadius: 8 }}
                  resizeMode="cover"
                />
                {/* Always show Play Icon overlay */}
                <View style={styles.playIconContainerbox}>
                  <View style={styles.playCircle}>
                    <Text style={styles.playTriangle}>▶</Text>
                  </View>
                </View>
              </View>
            ) : (
              <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: 'gray' }}>Generating thumbnail...</Text>
              </View>
            )
          ) : null
        ) : (
          <>
            <Image source={Images.gallery} style={{ width: 60, height: 60 }} />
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
        style={{ marginTop: 15 }}
        scrollEnabled={false}
      />
      <View style={styles.inputContainer}>
        <Text style={[styles.label]}>Description</Text>
        <TextInput
          style={[styles.input]}
          placeholder="Type Here"
          value={isdescription}
          onChangeText={setDescription}
          multiline
        />
      </View>
      <Text style={styles.title}>Connect with Promotion – Grow your reach, grow your business</Text>

      {whatsAppCategories.map(item => (
        <TouchableOpacity
          key={item.categoryId}
          style={styles.radioContainer}
          onPress={() => handleCategorySelect(item)}
        >
          <Text style={styles.radioLabel}>{item.categoryName}</Text>
          <View style={styles.radioCircle}>
            {selectedOption === item.categoryId && <View style={styles.selectedRb} />}
          </View>
        </TouchableOpacity>
      ))}

      {/* Dynamic Inputs */}
      {selectedOption === 7 && (
        <>
          <Text style={styles.sectionTitle}>WhatsApp Advertising Options</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter WhatsApp Number"
            keyboardType="phone-pad"
            value={whatsappNumber}
            onChangeText={setWhatsappNumber}
          />
        </>
      )}

      {selectedOption === 8 && (
        <>
          <Text style={styles.sectionTitle}>Phone Number Advertising Options</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter Phone Number"
            keyboardType="phone-pad"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
          />
        </>
      )}

      {selectedOption === 9 && (
        <>
          <Text style={styles.sectionTitle}>Landline Number Advertising Options</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter Landline Number"
            keyboardType="phone-pad"
            value={landlineNumber}
            onChangeText={setLandlineNumber}
          />
        </>
      )}

      {selectedOption === 10 && (
        <>
          <Text style={styles.sectionTitle}>Toll-Free Number Advertising Options</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter Toll-Free Number"
            keyboardType="phone-pad"
            value={tollFreeNumber}
            onChangeText={setTollFreeNumber}
          />
        </>
      )}

      {selectedOption && visitTypes.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Choose Action</Text>
          {visitTypes.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={styles.radioContainer}
              onPress={() => setSelectedAction(action.data)} // depends on your API field
            >
              <Text style={styles.radioLabel}>{action.data}</Text>
              <View style={styles.radioCircle}>
                {selectedAction === action.data && <View style={styles.selectedRb} />}
              </View>
            </TouchableOpacity>
          ))}
        </>
      )}

      <Modal
        visible={!!fullImage}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setFullImage(null)}
      >
        <View style={styles.fullImageOverlay}>
          <TouchableOpacity style={styles.fullImageClose} onPress={() => setFullImage(null)}>
            <Text style={{ color: 'white', fontSize: 18 }}>✕</Text>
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
            <Text style={{ color: 'white', fontSize: 18 }}>✕</Text>
          </TouchableOpacity>
          <Video
            source={{ uri: fullVideo }}
            style={styles.fullImage}
            controls={true}
            resizeMode="contain"
          />
        </View>
      </Modal>
      {/* Next Button */}
      <TouchableOpacity
        style={[
          styles.nextButton,
          {
            backgroundColor: isNextButtonEnabled && selectedAction ? '#00A2E8' : '#999',
          },
        ]}
        disabled={!isNextButtonEnabled || !selectedAction}
        onPress={handleNextPress}
      >
        <Text style={styles.nextButtonText}>Next</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default SocialMediaOptions;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
  radioContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  radioLabel: { fontSize: 16 },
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
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginVertical: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 15,
  },
  nextButton: { padding: 15, borderRadius: 5, alignItems: 'center', marginBottom: 60 },
  nextButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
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
  inputContainer: {
    marginBottom: responsiveHeight(3),
  },
  label: {
    fontSize: responsiveFontSize(2),
    color: '#333',
    marginBottom: responsiveHeight(1),
    fontWeight: '800',
  },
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
