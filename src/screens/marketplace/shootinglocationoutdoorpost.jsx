// import PhotoEditor from '@baronha/react-native-photo-editor';
import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { pick, types } from '@react-native-documents/picker';
import {
  default as Icons,
  default as MaterialDesignIcons,
} from '@react-native-vector-icons/material-design-icons';
import { useNavigation } from '@react-navigation/native';
import { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { createThumbnail } from 'react-native-create-thumbnail';
import ImagePicker from 'react-native-image-crop-picker';
import { TextInput } from 'react-native-paper';
import RNPickerSelect from 'react-native-picker-select';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import Video from 'react-native-video';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';
const outdoorOptions = ['Highway', 'Narrow Street', 'Hilly Terrain'];

const Timing = ['Merto', 'Buses', 'Texis Near Location'];

const Insurance = ['Distance', 'Estimated Travel Time'];

const Legal = ['Hotels', 'Lodges', 'Guesthouses For Cast', 'Crew'];

const Noise = ['Restaurants', 'Fast Food', 'Catering Option'];

const Emergency = [
  'Hospital',
  'Nearest Police Station',
  'Fire Station Proximity',
  'Clinic Availability',
];

const LocationInfoForm = ({ route }) => {
  const navigation = useNavigation();
  const { selectedId, selectedTypeId } = route.params; // 👈 receiving param
  console.log('selectedId-LocationInfoForm', selectedId, selectedTypeId);
  const [licenseStatus, setLicenseStatus] = useState(''); // 'allowed' or 'not_allowed'
  const [crewSize, setCrewSize] = useState('');
  const [description, setDescription] = useState('');
  const [selectedRoadAccess, setSelectedRoadAccess] = useState([]);
  const [selectedPublicTransport, setSelectedPublicTransport] = useState([]);
  const [selectedNearestAirport, setSelectedNearestAirport] = useState([]);
  const [selectedAccommodation, setSelectedAccommodation] = useState([]);
  const [selectedFood, setSelectedFood] = useState([]);
  const [selectedEmergency, setSelectedEmergency] = useState([]);

  const { backgroundColor, color } = useContext(ThemeContext);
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
      description.trim() !== '' &&
      licenseStatus !== '' &&
      crewSize.trim() !== '' &&
      selectedMedia.length > 0 &&
      selectedRoadAccess.length > 0 &&
      selectedPublicTransport.length > 0 &&
      selectedNearestAirport.length > 0 &&
      selectedAccommodation.length > 0 &&
      selectedFood.length > 0 &&
      selectedEmergency.length > 0 &&
      searchText?.trim() &&
      location.trim() &&
      typeLocation.trim();

    setIsNextDisabled(!allFieldsFilled);
  }, [
    link,
    description,
    licenseStatus,
    crewSize,
    selectedMedia,
    selectedRoadAccess,
    selectedPublicTransport,
    selectedNearestAirport,
    selectedAccommodation,
    selectedFood,
    selectedEmergency,
    searchText,
    location,
    typeLocation,
  ]);

  const [industryList, setIndustryList] = useState([]);
  const [searchText, setSearchText] = useState('');
  console.log('searchText', industryList);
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

  // const handleSearch = (text) => {
  //   setSearchText(text);
  //   const filtered = industryList.filter((item) =>
  //     item.industryName.toLowerCase().includes(text.toLowerCase())
  //   );
  //   setFilteredList(filtered);
  // };

  const handleSearch = text => {
    setSearchText(text);

    if (text.trim() === '') {
      setFilteredList([]);
      return;
    }

    const filtered = industryList.filter(item =>
      item.industryName.toLowerCase().includes(text.toLowerCase()),
    );
    setFilteredList(filtered);
  };

  const handleSelect = item => {
    setSelectedIndustry(item);
    setSearchText(item.industryName);
    setFilteredList([]);
  };

  const selectFromGallery = async () => {
    try {
      const res = await pick({
        type: [types.images, types.video],
        allowMultiSelection: true,
      });

      if (res) {
        const mediaWithThumbnails = await Promise.all(
          res.map(async item => {
            if (item.type.includes('video')) {
              try {
                const thumbnail = await createThumbnail({ url: item.uri });
                return { ...item, thumbnail: thumbnail.path };
              } catch (error) {
                console.log('Failed to generate thumbnail:', error);
                return item;
              }
            } else {
              return item;
            }
          }),
        );
        setSelectedMedia(mediaWithThumbnails);
      }
    } catch (err) {
      if (err?.code === 'DOCUMENT_PICKER_CANCELED') {
        // User canceled the picker, no problem
      } else {
        console.log('Error picking media file:', err);
      }
    }
  };
  const openCamera = () => {
    ImagePicker.openCamera({
      mediaType: 'photo',
      compressImageQuality: 1,
    })
      .then(image => {
        let generateName = image.path.split('/')[image.path.split('/')?.length - 1];
        setSelectedMedia(prevMedia => [
          ...prevMedia,
          { uri: 'file://' + image.path, type: image.mime, name: generateName },
        ]);
        console.log('images', {
          uri: 'file://' + image.path,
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

  const handleCropFirst = async imagePath => {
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
  //         uri: "file://" + result, // keep consistent
  //       };
  //       setSelectedMedia(updatedMedia);
  //     }
  //   } catch (e) {
  //     console.log("Edit cancelled or failed:", e);
  //   }
  // };

  const handleVideoToggle = index => {
    setPlayingIndex(prev => (prev === index ? null : index));
  };

  const renderItem = ({ item, index }) => {
    if (!item.uri) {
      return null; // Do not render anything if there's no image or video
    }
    const isVideo = item.type.includes('video'); // Check if the item is a video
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
                  <View
                    style={{
                      width: '100%',
                      height: '100%',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Text>Loading thumbnail...</Text>
                  </View>
                )}
                <View style={styles.playIconContainer}>
                  <Icons name="play-arrow" size={50} color="#fff" />
                </View>
              </>
            )}
          </TouchableOpacity>
        ) : (
          <FastImage source={{ uri: item.uri }} style={styles.postImageFull} />
        )}
        <View style={styles.topIcons}>
          {!isVideo && (
            <TouchableOpacity
              // onPress={() => handleEditImage(index)}
              style={styles.editImageIcon}
            >
              <Text style={{ color: 'white' }}>Edit</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => handleRemoveImage(index)} style={styles.removeImageIcon}>
            <Text style={{ color: 'white' }}>X</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      setIsLoading(true); // Show loading

      const storedUserId = await AsyncStorage.getItem('userId');
      const userId = parseInt(storedUserId, 10);
      const industryId = selectedIndustry?.id;

      const propertyDetails = {
        userId,
        industryId,
        typesId: selectedTypeId,
        categoryId: selectedId,
        locationLink: link,
        typeLocation,
        location,
        description,
        numberOfPeopleAllowed: parseInt(crewSize, 10),
        roadAccessAndCondition: selectedRoadAccess,
        publicTransport: selectedPublicTransport,
        nearestAirportOrRailway: selectedNearestAirport,
        accommodationNearby: selectedAccommodation,
        foodAndCatering: selectedFood,
        emergencyServicesNearby: selectedEmergency,
        govtLicenseAndPermissions: licenseStatus,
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
        },
      );

      console.log('✅ Upload successful:', response.data);
      Alert.alert('Success', 'Property details uploaded successfully!', [
        {
          text: 'OK',
          onPress: () =>
            navigation.navigate('ShootingLocationList', {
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
      <Text style={styles.heading}>📍 Location Information</Text>
      <Text style={styles.subText}>
        We’ll use this information to confirm the location’s identity and make sure it qualifies as
        one of the best outdoor shooting spots.
      </Text>

      <Text style={[styles.heading, { color }]}>Photo & Video References *</Text>
      <View style={styles.textBox}>
        <Text style={[styles.subText, { color }]}>
          High-quality photos and videos help showcase the property's best features. Capture clear
          day and night views, indoor and outdoor shots, and use 360-degree tours or drone footage
          for a better experience.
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
            <MaterialDesignIcons name="camera-alt" size={30} color="#00A2E8" />
          </TouchableOpacity>

          <TouchableOpacity onPress={selectFromGallery} style={styles.iconWrapper}>
            <MaterialDesignIcons name="photo-library" size={30} color="#00A2E8" />
          </TouchableOpacity>
        </View>
      </View>
      <Text style={[styles.label, { color }]}>Location Name *</Text>
      <TextInput
        mode="outlined"
        label="Location Name *"
        value={location}
        onChangeText={setLocation}
        activeOutlineColor="#00A2E8"
        style={{
          marginTop: 8,
          marginBottom: 12,
          width: responsiveWidth(80),
          backgroundColor: 'lightgray',
          // ensures text starts at the top
        }}
      />
      <Text style={[styles.label, { color }]}>Type of location *</Text>
      <TextInput
        mode="outlined"
        label="Type of location *"
        value={typeLocation}
        onChangeText={settypeLocation}
        activeOutlineColor="#00A2E8"
        style={{
          marginTop: 8,
          marginBottom: 12,
          width: responsiveWidth(80),
          backgroundColor: 'lightgray',
          // ensures text starts at the top
        }}
      />
      {/* Link Field */}
      <Text style={[styles.label, { color }]}>Link (Paste Here) *</Text>
      <TextInput
        mode="outlined"
        label="Paste Link *"
        value={link}
        onChangeText={setLink}
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        activeOutlineColor="#00A2E8"
        style={{
          marginTop: 8,
          marginBottom: 12,
          width: responsiveWidth(80),
          backgroundColor: 'lightgray',
        }}
      />
      <Text style={[styles.label, { color }]}>Write Description *</Text>
      <TextInput
        mode="outlined"
        label="Description *"
        value={description}
        onChangeText={setDescription}
        multiline={true}
        // numberOfLines={4} // optional: controls initial height
        activeOutlineColor="#00A2E8"
        style={{
          marginTop: 8,
          marginBottom: 12,
          width: responsiveWidth(80),
          backgroundColor: 'lightgray',
          textAlignVertical: 'top', // ensures text starts at the top
        }}
      />

      <Text style={styles.label}>Govt License & Permissions</Text>
      <View style={styles.pickerContainer}>
        <RNPickerSelect
          placeholder={{
            label: 'Select *',
            value: '',
          }}
          value={licenseStatus}
          onValueChange={setLicenseStatus}
          items={[
            { label: 'Required', value: 'Required' },
            { label: 'Not Required', value: 'Not Required', color: 'Not Required' },
          ]}
          style={pickerSelectStyles}
        />
      </View>
      <Text style={[styles.label, { color }]}>Number of People Allowed *</Text>
      <View style={styles.pickerContainer}>
        <RNPickerSelect
          placeholder={{
            label: 'Select *',
            value: '',
          }}
          value={crewSize}
          onValueChange={setCrewSize}
          items={[
            { label: '50 People', value: '50 People' },
            { label: '100 People', value: '100 People' },
            { label: '200 People', value: '200 People' },
          ]}
          style={pickerSelectStyles}
        />
      </View>

      <Text style={styles.label}>Search Industry *</Text>

      <TextInput
        mode="outlined"
        label="Type to search industry...*"
        value={searchText}
        onChangeText={handleSearch}
        activeOutlineColor="#00A2E8"
        style={{
          marginTop: 8,
          marginBottom: 12,
          width: responsiveWidth(80),
          backgroundColor: 'lightgray',
        }}
      />

      {filteredList.length > 0 && (
        <FlatList
          data={filteredList}
          keyExtractor={item => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.suggestionItem} onPress={() => handleSelect(item)}>
              <Text style={styles.suggestionText}>{item.industryName}</Text>
            </TouchableOpacity>
          )}
        />
      )}

      <Text style={[styles.heading, { color }]}>Accessibility & Transportation</Text>
      <View style={styles.textBox}>
        <Text style={[styles.subText, { color }]}>
          Accessibility and transportation ensure that everyone, including people with disabilities,
          can move safely and easily. This includes wheelchair-friendly transport, ramps, clear
          signage, and efficient public transit. A well-planned system improves connectivity and
          convenience for all.
        </Text>
      </View>

      <Text style={[styles.label, { color }]}>Road Access & Condition *</Text>
      {outdoorOptions.map((feature, index) => (
        <TouchableOpacity
          key={index}
          style={styles.optionContainer}
          onPress={() => toggleFeature(feature, selectedRoadAccess, setSelectedRoadAccess)}
        >
          <MaterialDesignIcons
            name={selectedRoadAccess.includes(feature) ? 'check-box' : 'check-box-outline-blank'}
            size={24}
            color="#00A2E8"
          />
          <Text style={[styles.optionText, { color }]}>{feature}</Text>
        </TouchableOpacity>
      ))}

      <Text style={[styles.label, { color }]}>Public Transport Availability *</Text>
      {Timing.map((feature, index) => (
        <TouchableOpacity
          key={index}
          style={styles.optionContainer}
          onPress={() =>
            toggleFeature(feature, selectedPublicTransport, setSelectedPublicTransport)
          }
        >
          <MaterialDesignIcons
            name={
              selectedPublicTransport.includes(feature) ? 'check-box' : 'check-box-outline-blank'
            }
            size={24}
            color="#00A2E8"
          />
          <Text style={[styles.optionText, { color }]}>{feature}</Text>
        </TouchableOpacity>
      ))}

      <Text style={[styles.label, { color }]}>Nearest Airport/Railway Station *</Text>
      {Insurance.map((feature, index) => (
        <TouchableOpacity
          key={index}
          style={styles.optionContainer}
          onPress={() => toggleFeature(feature, selectedNearestAirport, setSelectedNearestAirport)}
        >
          <MaterialDesignIcons
            name={
              selectedNearestAirport.includes(feature) ? 'check-box' : 'check-box-outline-blank'
            }
            size={24}
            color="#00A2E8"
          />
          <Text style={[styles.optionText, { color }]}>{feature}</Text>
        </TouchableOpacity>
      ))}
      <Text style={[styles.label, { color }]}>Accommodation Nearby *</Text>
      {Legal.map((feature, index) => (
        <TouchableOpacity
          key={index}
          style={styles.optionContainer}
          onPress={() => toggleFeature(feature, selectedAccommodation, setSelectedAccommodation)}
        >
          <MaterialDesignIcons
            name={selectedAccommodation.includes(feature) ? 'check-box' : 'check-box-outline-blank'}
            size={24}
            color="#00A2E8"
          />
          <Text style={[styles.optionText, { color }]}>{feature}</Text>
        </TouchableOpacity>
      ))}

      <Text style={[styles.label, { color }]}>Food & Catering Services Nearby *</Text>
      {Noise.map((feature, index) => (
        <TouchableOpacity
          key={index}
          style={styles.optionContainer}
          onPress={() => toggleFeature(feature, selectedFood, setSelectedFood)}
        >
          <MaterialDesignIcons
            name={selectedFood.includes(feature) ? 'check-box' : 'check-box-outline-blank'}
            size={24}
            color="#00A2E8"
          />
          <Text style={[styles.optionText, { color }]}>{feature}</Text>
        </TouchableOpacity>
      ))}

      <Text style={[styles.label, { color }]}>Emergency Services Nearby *</Text>
      {Emergency.map((feature, index) => (
        <TouchableOpacity
          key={index}
          style={styles.optionContainer}
          onPress={() => toggleFeature(feature, selectedEmergency, setSelectedEmergency)}
        >
          <MaterialDesignIcons
            name={selectedEmergency.includes(feature) ? 'check-box' : 'check-box-outline-blank'}
            size={24}
            color="#00A2E8"
          />
          <Text style={[styles.optionText, { color }]}>{feature}</Text>
        </TouchableOpacity>
      ))}

      {isLoading && <ActivityIndicator size="large" color="#00A2E8" style={{ marginTop: 10 }} />}

      <TouchableOpacity
        style={[styles.submitButton, { backgroundColor: isNextDisabled ? '#ccc' : '#00A2E8' }]}
        onPress={handleSubmit}
        disabled={isNextDisabled}
      >
        <Text style={styles.submitText}>Submit</Text>
      </TouchableOpacity>
    </ScrollView>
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
    color: 'black',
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
    backgroundColor: '#00A2E8',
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
    fontWeight: 'bold',
    marginBottom: 5,
    color: 'black',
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    color: 'gray',
  },
  optionText: {
    fontSize: 16,
    marginLeft: 8,
    color: 'gray',
  },
  pickerContainer: {
    borderWidth: 0.5,
    width: responsiveWidth(80),
    borderRadius: 3,
    backgroundColor: 'lightgray',
    marginTop: 5,
    marginBottom: 15,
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
    // borderWidth: 1,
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
    color: 'black', // Ensures selected text is black
  },
  inputAndroid: {
    fontSize: 16,
    padding: 10,
    color: 'black', // Ensures selected text is black
  },
  placeholder: {
    color: 'black', // Ensures placeholder text is also black
  },
};
