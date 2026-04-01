import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert, Dimensions, FlatList,
  KeyboardAvoidingView, Platform,
  StyleSheet
} from 'react-native';
import { default as ImageCropPicker, default as ImagePicker } from 'react-native-image-crop-picker';
import { TextInput } from "react-native-paper";
import RNPickerSelect from 'react-native-picker-select';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import Video from 'react-native-video';
import { createThumbnail } from 'react-native-video-processing';
import privateAPI from '../../../api/privateAPI';
import { ScrollView, Text, TouchableOpacity, View } from '../../../components/themed';
import { ThemeContext } from '../../../theme/ThemeProvider';
const LocationInfoForm = ({ route }) => {
  const navigation = useNavigation();
  const { selectedId, selectedTypeId } = route.params;
  const licenseStatus = '';
  // const [crewSize, setCrewSize] = useState("");
  const [description, setDescription] = useState('');
  const [propertyName, setPropertyName] = useState('');
  const governmentPermission = '';
  const publicPermission = '';
  const [prevShooting, setPrevShooting] = useState('')
  const [prevShootingDesc, setPrevShootingDesc] = useState('');

  const { color } = useContext(ThemeContext)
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
    propertyName
  ]);

  const [industryList, setIndustryList] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [filteredList, setFilteredList] = useState([]);
  const [selectedIndustry, setSelectedIndustry] = useState(null);
  const theme = useContext(ThemeContext);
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

  const selectFromGallery = useCallback(async () => {
    try {
      const res = await ImagePicker.openPicker({
        mediaType: 'any',
        multiple: true,
        includeBase64: false,
      });

      if (!res?.length) return;

      setIsLoading(true);
      const mediaWithThumbnails = await Promise.all(
        res.map(async (item) => {
          if (item.mime?.includes('video')) {
            try {
              const { path } = await createThumbnail({
                url: item.path,  // item.path, not item.uri
                time: 0,
                quality: 0.8,
              });
              return {
                ...item,
                uri: `file://${item.path}`,  // Standardize URI
                thumbnail: path
              };
            } catch (error) {
              console.warn('Thumbnail failed:', error);
              return {
                ...item,
                uri: `file://${item.path}`,
                thumbnail: null
              };
            }
          }
          return {
            ...item,
            uri: `file://${item.path}`,
            thumbnail: null
          };
        })
      );

      setSelectedMedia(prev => [...prev, ...mediaWithThumbnails]);
    } catch (err) {
      if (err.code === 'E_PICKER_CANCELLED') {
        // User cancelled - silent
      } else {
        console.error('Picker error:', err);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const openCamera = () => {
    ImageCropPicker.openCamera({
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


  const handleEditImage = async (index) => {
    try {
      const originalPath = selectedMedia[index].uri.replace("file://", "");

      const editedImage = await ImagePicker.openCropper({
        path: originalPath,
        width: 1024,
        height: 1024,
        freeStyleCropEnabled: true,
        hideBottomControls: false,
        cropperActiveWidgetColor: '#25D366',
        compressImageQuality: 0.8,
        compressImageMaxWidth: 1024,
        compressImageMaxHeight: 1024,
      });

      if (editedImage) {
        const updatedMedia = [...selectedMedia];
        updatedMedia[index] = {
          ...updatedMedia[index],
          uri: "file://" + editedImage.path,
          width: editedImage.width,
          height: editedImage.height,
          size: editedImage.size,
          mime: editedImage.mime,
        };
        setSelectedMedia(updatedMedia);
      }
    } catch (e) {
      if (e.code !== 'E_PICKER_CANCELLED') {
        console.log("Edit failed:", e);
      }
    }
  };

  const handleVideoToggle = (index) => {
    setPlayingIndex(prev => (prev === index ? null : index));
  };

  const renderItem = ({ item, index }) => {
    if (!item?.uri) {
      return <View style={styles.postImageFullView}><Text>No media</Text></View>;
    }
    const isVideo = item.mime?.includes('video') || false;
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
                  <View style={styles.loadingBox}>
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
        <View style={[styles.topIcons]}>
          {!isVideo && (
            <TouchableOpacity
              onPress={() => handleEditImage(index)}
              style={styles.editImageIcon}>
              <Text style={styles.whiteText}>Edit</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => handleRemoveImage(index)}
            style={styles.removeImageIcon}>
            <Text style={styles.whiteText}>X</Text>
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
        propertyName: propertyName,
      };
      const formData = new FormData();
      formData.append('propertyDetails', {
        name: 'propertyDetails',
        type: 'application/json',
        string: JSON.stringify(propertyDetails),
      });

      selectedMedia.forEach((file, index) => {
        const mediaType = file.mime ||
          (file.uri && file.uri.toLowerCase().includes('video') ? 'video/mp4' : 'image/jpeg');

        const mediaName = file.name || file.fileName || `media_${index}.jpg`;

        console.log('📤 Uploading:', { uri: file.uri, type: mediaType, name: mediaName });

        formData.append('images', {
          uri: file.uri,
          type: mediaType,
          name: mediaName
        });
      });

      await privateAPI.post(
        '/api/shooting-location/savePropertyDetails',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      Alert.alert('Success', 'Property details uploaded successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.navigate('ShootingLocation', {
            selectedIndIds: industryId,
            fromPropertyDetails: true,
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
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
      >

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
          textColor={theme.color}
          style={[
            styles.propertyInput,
            { backgroundColor: theme.backgroundColorSecondary }
          ]}
          activeOutlineColor="#00A2E8"
          theme={{
            colors: {
              text: theme.color,
              placeholder: theme.placeholder,
              primary: '#00A2E8',
              onSurfaceVariant: theme.color,
            }
          }}
        />
        <Text style={styles.textBlack}>For Example: "XYZ Shooting House"</Text>

        <Text style={[styles.label, { color }]}>Enter the full address of your property</Text>
        <TextInput
          mode="outlined"
          label="Mention the full address"
          value={location}
          onChangeText={setLocation}
          textColor={theme.color}
          style={[
            styles.propertyInput,
            { backgroundColor: theme.backgroundColorSecondary }
          ]}
          activeOutlineColor="#00A2E8"
          theme={{
            colors: {
              text: theme.color,
              placeholder: theme.placeholder,
              primary: '#00A2E8',
              onSurfaceVariant: theme.color,
            }
          }}
        />
        <Text style={styles.textBlack}>For Example: "Chennai, Tamil Nadu, India"</Text>

        <TextInput
          mode="outlined"
          label="Paste the google map Link"
          value={link}
          onChangeText={setLink}
          keyboardType="url"
          autoCapitalize="none"
          autoCorrect={false}
          textColor={theme.color}
          style={[
            styles.propertyInput,
            { backgroundColor: theme.backgroundColorSecondary }
          ]}
          activeOutlineColor="#00A2E8"
          theme={{
            colors: {
              text: theme.color,
              placeholder: theme.placeholder,
              primary: '#00A2E8',
              onSurfaceVariant: theme.color,
            }
          }}
        />

        <Text style={styles.label}>Select to which Industry do your property belong to, according to the state</Text>
        <TextInput
          mode="outlined"
          label="Enter the property location for shooting.."
          value={searchText}
          onChangeText={handleSearch}
          textColor={theme.color}
          style={[
            styles.propertyInput,
            { backgroundColor: theme.backgroundColorSecondary }
          ]}
          activeOutlineColor="#00A2E8"
          theme={{
            colors: {
              text: theme.color,
              placeholder: theme.placeholder,
              primary: '#00A2E8',
              onSurfaceVariant: theme.color,
            }
          }}
        />

        {filteredList.length > 0 && (
          <View style={styles.suggestionsContainer}>
            {filteredList.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.suggestionItem}
                onPress={() => handleSelect(item)}
              >
                <Text style={styles.suggestionText}>
                  {item.industryName}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}


        <Text style={styles.exampleText}>For Example: "Kollywood"</Text>

        <View>
          <View style={styles.rowContainer}>
            <Text style={styles.label}>Shooting held Previously</Text>
            <View style={[styles.pickerContainer1, { borderColor: theme.borderColor }]}>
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
              textColor={theme.color}
              style={[
                styles.propertyInput,
                { backgroundColor: theme.backgroundColorSecondary }
              ]}
              activeOutlineColor="#00A2E8"
              theme={{
                colors: {
                  text: theme.color,
                  placeholder: theme.placeholder,
                  primary: '#00A2E8',
                  onSurfaceVariant: theme.color,
                }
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
                  keyExtractor={(item, index) => `media-${index}-${item.uri?.slice(-12) || 'empty'}`}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  // CRITICAL for pagingEnabled
                  getItemLayout={(data, index) => ({
                    length: Dimensions.get('window').width,
                    offset: Dimensions.get('window').width * index,
                    index
                  })}
                  initialNumToRender={1}
                  maxToRenderPerBatch={1}
                  windowSize={3}
                  removeClippedSubviews={false}
                />
              )}
            </View>
          )}

          <View style={styles.buttonContainer}>
            <TouchableOpacity onPress={openCamera} style={styles.iconWrapper}>
              <MaterialIcons name="camera-alt" size={30} color="#00A2E8" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.iconWrapper}
              onPress={selectFromGallery}
            >
              <MaterialIcons name="photo-library" size={30} color="#00A2E8" />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.label}>Write Description</Text>
        <TextInput
          mode="outlined"
          label="Describe about the property"
          value={description}
          onChangeText={setDescription}
          multiline={true}
          numberOfLines={4}
          textColor={theme.color}
          style={[
            styles.propertyInput,
            { backgroundColor: theme.backgroundColorSecondary }
          ]}
          activeOutlineColor="#00A2E8"
          theme={{
            colors: {
              text: theme.color,
              placeholder: theme.placeholder,
              primary: '#00A2E8',
              onSurfaceVariant: theme.color,
            }
          }}
        />

        {isLoading && <ActivityIndicator size="large" color="#00A2E8" style={styles.activityContainer} />}

        <TouchableOpacity
          style={[
            styles.submitButton,
            isNextDisabled && styles.nextBtnDisable
          ]}
          onPress={handleSubmit}
          disabled={isNextDisabled}
        >
          <Text style={styles.submitText}>Submit</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>

  );
};

export default LocationInfoForm;


const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  propertyInput: {
    marginTop: 8,
    width: '100%',
  },
  whiteText: {
    color: 'white'
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  activityContainer: {
    marginTop: 10
  },
  subText: {
    fontSize: 14,
    marginBottom: 20,
  },
  submitButton: {
    marginTop: 30,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#00A2E8'
  },
  nextBtnDisable: {
    marginTop: 30,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#ccc'
  },
  submitText: {
    color: 'white',
    fontWeight: 'bold',
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
  },
  suggestionItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  suggestionText: {
    fontSize: 16,
  },
  pickerContainer1: {
    borderWidth: 0.5,
    width: responsiveWidth(30),
    borderRadius: 3,
    marginTop: 5,
    marginBottom: 15,
    height: 50,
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
     backgroundColor:"transparent"
  },
  editImageIcon: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 5,
    borderRadius: 5,
    marginRight: 10,
  },
  loadingBox: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center'
  },
  removeImageIcon: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 5,
    borderRadius: 5,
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
  textBlack: {
    fontSize: 12,
    marginBottom: 10,
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%'
  },
  exampleText: {
    fontSize: 12
  }
});

const pickerSelectStyles = {
  inputIOS: {
    fontSize: 16,
    padding: 10,
    height: '100%'
  },
  inputAndroid: {
    fontSize: 16,
    padding: 10,
    height: '100%'
  },
};