// import PhotoEditor from '@baronha/react-native-photo-editor';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert, FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
// import DocumentPicker from 'react-native-document-picker';
import FastImage from '@d11/react-native-fast-image';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import ImagePicker from 'react-native-image-crop-picker';
import { TextInput } from "react-native-paper";
import RNPickerSelect from 'react-native-picker-select';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import Video from 'react-native-video';
import privateAPI from '../../../api/privateAPI';
import { ThemeContext } from '../../../theme/ThemeProvider';
const LocationInfoForm = ({ route }) => {
  const navigation = useNavigation();
  const { selectedId, selectedTypeId } = route.params;
  const [licenseStatus, setLicenseStatus] = useState('');
  const [crewSize, setCrewSize] = useState("");
  const [description, setDescription] = useState('');
  const [propertyName, setPropertyName] = useState('');
  const [governmentPermission, setGovernmentPermission] = useState('');
  const [publicPermission, setPublicPermission] = useState('');
  const [prevShooting, setPrevShooting] = useState('')
  const [prevShootingDesc, setPrevShootingDesc] = useState('');

  const { backgroundColor, color } = useContext(ThemeContext)
  const toggleFeature = (feature, selectedArray, setSelectedArray) => {
    if (selectedArray.includes(feature)) {
      setSelectedArray(selectedArray.filter(item => item !== feature));
    } else {
      setSelectedArray([...selectedArray, feature]);
    }
  };

  const [typeLocation, settypeLocation] = useState('');
  const [location, setLocation] = useState('');
  const [link, setLink] = useState('');
  const [selectedMedia, setSelectedMedia] = useState([]);
  const [playingIndex, setPlayingIndex] = useState(null);
  const [isNextDisabled, setIsNextDisabled] = useState(true);

  useEffect(() => {
    const allFieldsFilled =
      link.trim() !== '' &&
      propertyName.trim() !== '' &&
      description.trim() !== '' &&
      selectedMedia.length > 0 &&
      searchText?.trim() &&
      location.trim()

    setIsNextDisabled(!allFieldsFilled);
  }, [
    link,
    description,
    licenseStatus,
    selectedMedia,
    searchText,
    location,
  ]);

  const [industryList, setIndustryList] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [filteredList, setFilteredList] = useState([]);
  const [selectedIndustry, setSelectedIndustry] = useState(null);
  useEffect(() => {
    fetchIndustries();
  }, []);

  const fetchIndustries = async () => {
    try {
      const response = await privateAPI.post('/user/getIndustryByCountry', {
        countryIds: [78],
      });

      const industries = response?.data?.data?.[0]?.industryList || [];
      setIndustryList(industries);
    } catch (error) {
      console.error('Failed to fetch industries:', error);
    }
  };

  const handleSearch = (text) => {
    setSearchText(text);

    if (text.trim() === "") {
      setFilteredList([]);
      return;
    }

    const filtered = industryList.filter((item) =>
      item.industryName.toLowerCase().includes(text.toLowerCase())
    );
    setFilteredList(filtered);
  };

  const handleSelect = (item) => {
    setSelectedIndustry(item);
    setSearchText(item.industryName);
    setFilteredList([]);
  };

  // const selectFromGallery = async () => {
  //   try {
  //     const res = await DocumentPicker.pick({
  //       type: [DocumentPicker.types.images, DocumentPicker.types.video],
  //       allowMultiSelection: true,
  //     });

  //     if (res) {
  //       const mediaWithThumbnails = await Promise.all(
  //         res.map(async (item) => {
  //           if (item.type.includes('video')) {
  //             // Generate thumbnail for the video
  //             try {
  //               const thumbnail = await createThumbnail({ url: item.uri });
  //               return { ...item, thumbnail: thumbnail.path };
  //             } catch (error) {
  //               console.log('Failed to generate thumbnail:', error);
  //               return item;
  //             }
  //           } else {
  //             return item;
  //           }
  //         })
  //       );
  //       setSelectedMedia(mediaWithThumbnails);
  //     }
  //   } catch (err) {
  //     if (DocumentPicker.isCancel(err)) {
  //       // User canceled the picker, no problem
  //     } else {
  //       console.log('Error picking media file:', err);
  //     }
  //   }
  // };

  const openCamera = () => {
    ImagePicker.openCamera({
      mediaType: 'photo',
      compressImageQuality: 1,
    })
      .then(image => {
        let generateName =
          image.path.split('/')[image.path.split('/')?.length - 1];
        setSelectedMedia(prevMedia => [
          ...prevMedia,
          { uri: "file://" + image.path, type: image.mime, name: generateName },
        ]);
        console.log('images', {
          uri: "file://" + image.path,
          type: image.mime,
          name: generateName,
        });
      })
      .catch(error => {
        console.log('ImagePicker Error: ', error);
      });
  };

  const handleRemoveImage = index => {
    const updatedMedia = selectedMedia.filter((_, i) => i !== index);
    setSelectedMedia(updatedMedia);
    if (updatedMedia.length === 0) {
      setIsNextDisabled(true);
    }
  };

  const handleCropFirst = async (imagePath) => {
    const cropped = await ImagePicker.openCropper({
      path: imagePath,
      freeStyleCropEnabled: true,
      hideBottomControls: false,
      cropperActiveWidgetColor: '#25D366',
    });
    return cropped.path;
  };


  // const handleEditImage = async (index) => {
  //   try {
  //     const originalPath = selectedMedia[index].uri.replace("file://", "");
  //     const croppedPath = await handleCropFirst(originalPath);

  //     const result = await PhotoEditor.open({
  //       path: croppedPath,
  //       colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00'],
  //     });

  //     if (result) {
  //       console.log("Edited image:", result);
  //       const updatedMedia = [...selectedMedia];
  //       updatedMedia[index] = {
  //         ...updatedMedia[index],
  //         uri: "file://" + result,
  //       };
  //       setSelectedMedia(updatedMedia);
  //     }
  //   } catch (e) {
  //     console.log("Edit cancelled or failed:", e);
  //   }
  // };

  const handleVideoToggle = (index) => {
    setPlayingIndex(prev => (prev === index ? null : index));
  };

  const renderItem = ({ item, index }) => {
    if (!item.uri) {
      return null;
    }
    const isVideo = item.type.includes('video');
    const isPlaying = playingIndex === index;
    return (
      <View style={styles.postImageFullView}>
        {isVideo ? (
          <TouchableOpacity
            style={styles.thumbnailContainer}
            onPress={() => handleVideoToggle(index)}
            activeOpacity={1}
          >
            {isPlaying ? (
              <Video
                source={{ uri: item.uri }}
                style={styles.postImageFull}
                resizeMode="cover"
                paused={false}
                repeat
                controls={true}
              />
            ) : (
              <>
                {item.thumbnail ? (
                  <FastImage
                    source={{ uri: item.thumbnail }}
                    style={styles.postImageFull}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={{ width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' }}>
                    <Text>Loading thumbnail...</Text>
                  </View>
                )}
                <View style={styles.playIconContainer}>
                  <MaterialIcons name="play-arrow" size={50} color="#fff" />
                </View>
              </>
            )}
          </TouchableOpacity>
        ) : (
          <FastImage
            source={{ uri: item.uri }}
            style={styles.postImageFull}
          />
        )}
        <View style={styles.topIcons}>
          {!isVideo && (
            <TouchableOpacity
              onPress={() => handleEditImage(index)}
              style={styles.editImageIcon}>
              <Text style={{ color: 'white' }}>Edit</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => handleRemoveImage(index)}
            style={styles.removeImageIcon}>
            <Text style={{ color: 'white' }}>X</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      setIsLoading(true);

      const storedUserId = await AsyncStorage.getItem('userId');
      const userId = parseInt(storedUserId, 10);
      const industryId = selectedIndustry?.id;
      console.log("propertyName", propertyName)
      const propertyDetails = {
        userId,
        industryId,
        typesId: selectedTypeId,
        categoryId: selectedId,
        locationLink: link,
        location,
        description,
        governmentPermission: governmentPermission,
        publicPermission: publicPermission,
        shootingHeldDescription: prevShootingDesc,
        propertyName:propertyName,
      };
      const formData = new FormData();
      formData.append('propertyDetails', {
        name: 'propertyDetails',
        type: 'application/json',
        string: JSON.stringify(propertyDetails),
      });

      selectedMedia.forEach((file, index) => {
        formData.append('images', {
          uri: file.uri,
          type: file.type,
          name: file.name || `media_${index}`,
        });
      });

      const response = await privateAPI.post(
        '/api/shooting-location/savePropertyDetails',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      console.log('✅ Upload successful:', response.data);
      Alert.alert('Success', 'Property details uploaded successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.navigate('ShootingLocationPage', {
            selectedIndIds: industryId,
          }),
        },
      ]);

    } catch (error) {
      console.error('❌ Upload failed:', error);
      Alert.alert('Error', 'Upload failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Profile Information</Text>
      <Text style={styles.subText}>
        This information will be used to verify your identity and confirm your eligibility as seller.
      </Text>

      <Text style={[styles.label, { color }]}>Suggest a name to your property</Text>
      <TextInput
        mode="outlined"
        label="Your Property Name..."
        onChangeText={(text) => {
          setPropertyName(text.charAt(0).toUpperCase() + text.slice(1));
        }}
        activeOutlineColor="#00A2E8"
        style={{
          marginTop: 8,
          width: '100%',
          backgroundColor: '#eee',
        }}
      />
      <Text style={{ fontSize: 12, marginBottom: 10, color: 'black' }}>For Example: "XYZ Shooting House"</Text>

      <Text style={[styles.label, { color }]}>Enter the full address of your property</Text>
      <TextInput
        mode="outlined"
        label="Mention the full address"
        value={location}
        onChangeText={setLocation}
        activeOutlineColor="#00A2E8"
        style={{
          marginTop: 8,
          width: '100%',
          backgroundColor: '#eee  ',
        }}
      />
      <Text style={{ fontSize: 12, marginBottom: 10, color: 'black' }}>For Example: "Chennai, Tamil Nadu, India"</Text>

      <TextInput
        mode="outlined"
        label="Paste the google map Link"
        value={link}
        onChangeText={setLink}
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        activeOutlineColor="#00A2E8"
        style={{
          marginTop: 8,
          marginBottom: 12,
          width: '100%',
          backgroundColor: '#eee',
        }}
      />

      <Text style={styles.label}>Select to which Industry do your property belong to, according to the state</Text>
      <TextInput
        mode="outlined"
        label="Enter the property location for shooting.."
        value={searchText}
        onChangeText={handleSearch}
        activeOutlineColor='#00A2E8'
        style={{
          marginTop: 8,
          width: '100%',
          backgroundColor: '#eee',
        }}
      />

      {
        filteredList.length > 0 && (
          <FlatList
            data={filteredList}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.suggestionItem}
                onPress={() => handleSelect(item)}
              >
                <Text style={styles.suggestionText}>{item.industryName}</Text>
              </TouchableOpacity>
            )}
          />
        )
      }

      <Text style={{ color: 'black', fontSize: 12 }}>For Example: "Kollywood"</Text>

      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <Text style={styles.label}>Shooting held Previously</Text>
          <View style={styles.pickerContainer1}>
            <RNPickerSelect
              placeholder={{
                label: 'Select *',
                value: '',
              }}
              value={prevShooting}
              onValueChange={setPrevShooting}
              items={[
                { label: 'Yes', value: 'Yes', },
                { label: 'No', value: 'No', color: 'Not Required', },
              ]}
              style={pickerSelectStyles}
            />
          </View>
        </View>
        {prevShooting === 'Yes' && (
          <TextInput
            mode="outlined"
            label="Description on number of movie name list"
            value={prevShootingDesc}
            onChangeText={setPrevShootingDesc}
            multiline
            activeOutlineColor="#00A2E8"
            style={{
              marginTop: 8,
              marginBottom: 12,
              width: '100%',
              backgroundColor: '#eee',
              textAlignVertical: 'top',
            }}
          />
        )}
      </View>

      <Text style={[styles.heading, { color }]}>Photo & Video References *</Text>
      <View style={styles.textBox}>
        <Text style={[styles.subText, { color }]}>
          High-quality photos and videos help showcase the property's best features. Capture clear day and night views,
          indoor and outdoor shots, and use 360-degree tours or drone footage for a better experience.
        </Text>
      </View>

      <View style={styles.subcontainer}>
        {selectedMedia.length > 0 && (
          <View style={styles.imageContainer}>
            {selectedMedia.length === 1 ? (
              renderItem({ item: selectedMedia[0], index: 0 })
            ) : (
              <FlatList
                data={selectedMedia}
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
            <MaterialIcons name="camera-alt" size={30} color="#00A2E8" />
          </TouchableOpacity>

          <TouchableOpacity 
          // onPress={selectFromGallery} 
          style={styles.iconWrapper}
          >
            <MaterialIcons name="photo-library" size={30} color="#00A2E8" />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={[styles.label, { color }]}>Write Description</Text>
      <TextInput
        mode="outlined"
        label="Describe about the property"
        value={description}
        onChangeText={setDescription}
        multiline={true}
        numberOfLines={4}
        activeOutlineColor="#00A2E8"
        style={{
          marginTop: 8,
          marginBottom: 12,
          width: '100%',
          backgroundColor: '#eee',
          textAlignVertical: 'top',
        }}
      />


      {isLoading && <ActivityIndicator size="large" color="#00A2E8" style={{ marginTop: 10 }} />}


      <TouchableOpacity
        style={[
          styles.submitButton,
          { backgroundColor: isNextDisabled ? '#ccc' : '#00A2E8' },
        ]}
        onPress={handleSubmit}
        disabled={isNextDisabled}
      >
        <Text style={styles.submitText}>Submit</Text>
      </TouchableOpacity>

    </ScrollView >
  );
};

export default LocationInfoForm;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: "black"
  },
  subText: {
    fontSize: 14,
    marginBottom: 20,
    color: '#666',
  },

  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 8,
    marginTop: 5,
  },
  optionGroup: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  optionButton: {
    borderWidth: 1,
    borderColor: '#aaa',
    padding: 10,
    borderRadius: 6,
    flex: 1,
    alignItems: 'center',
  },
  selected: {
    backgroundColor: '#4A80F0',
    borderColor: '#4A80F0',
  },
  submitButton: {
    marginTop: 30,
    // backgroundColor: "#00A2E8",
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitText: {
    color: 'white',
    fontWeight: 'bold',
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
    color: "black"
  },
  suggestionItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  suggestionText: {
    fontSize: 16,
    color: '#333',
  },
  optionContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    color: "gray"
  },
  optionText: {
    fontSize: 16,
    marginLeft: 8,
    color: "gray"
  },
  pickerContainer: {
    borderWidth: 0.5,
    width: responsiveWidth(80),
    borderRadius: 3,
    backgroundColor: 'lightgray',
    marginTop: 5,
    marginBottom: 15,
  },
  pickerContainer1: {
    borderWidth: 0.5,
    width: responsiveWidth(30),
    borderRadius: 3,
    backgroundColor: "#eee",
    marginTop: 5,
    marginBottom: 15,
    height: 40,
    justifyContent: "center",
  },

  postImageFullView: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
  },
  thumbnailContainer: {
    position: 'relative',
  },
  postImageFull: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
  },
  playIconContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -25 }, { translateY: -25 }],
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
  subcontainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(2),
  },
  imageContainer: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
    borderRadius: responsiveWidth(2),
    borderColor: '#ccc',
    overflow: 'hidden',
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
});

const pickerSelectStyles = {
  inputIOS: {
    fontSize: 16,
    padding: 10,
    color: "black",
  },
  inputAndroid: {
    fontSize: 16,
    padding: 10,
    color: "black",
    height: '100%'
  },
  placeholder: {
    color: "black",
  },
};