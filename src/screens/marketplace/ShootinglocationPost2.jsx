import React, { useEffect, useState } from 'react';
// import { View, TextInput, ImageBackground } from 'react-native';
import { Picker } from '@react-native-picker/picker';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  TextInput,
  ScrollView,
  Alert,
  Pressable,
  FlatList,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';

import ImagePicker from 'react-native-image-crop-picker';
import Checkbox from '@react-native-community/checkbox';
import { title } from 'process';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { black } from 'react-native-paper/lib/typescript/styles/themes/v2/colors';
import privateAPI from '../../api/privateAPI';
import { color } from 'react-native-elements/dist/helpers';
import Icon from '@react-native-vector-icons/material-design-icons';
import FastImage from '@d11/react-native-fast-image';
import CheckBox from '@react-native-community/checkbox';
import { Images } from '../../../src/constants/assetsImports';

const ShootinglocationPost2 = () => {
  // const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [title, setTitle] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [shootingTermsAndCondition, setTerms] = useState('');
  const [locationUrl, setLocationUrl] = useState();
  const [fullAdress, SetfullAdress] = useState();

  const navigation = useNavigation();
  const [profilepics, setProfilePics] = useState([]);
  // Select multiple images from the gallery
  const selectFromGallery = async () => {
    try {
      const images = await ImagePicker.openPicker({
        cropping: false,
        multiple: true, // Allow multiple image selection
        mediaType: 'photo',
      });

      if (images) {
        const selectedImages = images.map(image => ({
          uri: image.path,
          type: image.mime,
          name: image.path.split('/').pop(),
        }));
        setProfilePics(selectedImages); // Save selected images to state
      }
    } catch (error) {
      console.log('Image picker operation canceled or failed:', error);
    }
  };

  // Capture photo using the camera
  const openCamera = async () => {
    try {
      const capturedMedia = await ImagePicker.openCamera({
        cropping: false,
        mediaType: 'photo',
      });

      if (capturedMedia) {
        const formattedMedia = {
          uri: capturedMedia.path,
          type: capturedMedia.mime,
          name: capturedMedia.path.split('/').pop(),
        };
        setProfilePics(prevMedia => [...prevMedia, formattedMedia]); // Append to state
      }
    } catch (error) {
      console.log('Error capturing media:', error);
    }
  };

  // Handle removing an image
  const handleRemoveImage = index => {
    const updatedPics = profilepics.filter((_, picIndex) => picIndex !== index);
    setProfilePics(updatedPics);
  };

  const handleEditImage = index => {
    ImagePicker.openCropper({
      path: profilepics[index].uri, // Path of the image to be cropped
      cropping: true, // Enable cropping
      hideBottomControls: false, // Show bottom controls for flexibility
      freeStyleCropEnabled: true, // Allow free-style cropping like WhatsApp
      showCropGuidelines: true, // Show guidelines for better alignment
      cropperToolbarTitle: 'Crop Image', // Title for the toolbar
      cropperActiveWidgetColor: '#25D366', // WhatsApp-like green for active widget color
      cropperToolbarColor: '#075E54', // Toolbar background color similar to WhatsApp
      cropperStatusBarColor: '#075E54', // Status bar color to match the toolbar
      cropperToolbarWidgetColor: '#FFFFFF', // White toolbar text color
      enableCenterCrop: true, // Custom logic to handle center crop (you need to manage this manually)
    })
      .then(image => {
        const updatedMedia = [...profilepics];
        updatedMedia[index] = {
          ...updatedMedia[index],
          uri: image.path, // Update the URI with the cropped image path
        };
        setSelectedMedia(updatedMedia);
      })
      .catch(error => {
        console.error('Image editing canceled', error);
      });
  };
  // Render each image
  const renderItem = ({ item, index }) => (
    <View style={styles.postImageFullView}>
      <FastImage
        source={{ uri: item.uri }} // Display the image directly
        style={styles.postImageFull}
        resizeMode="cover"
      />
      <View style={styles.topIcons}>
        <TouchableOpacity onPress={() => handleEditImage(index)} style={styles.editImageIcon}>
          <Text style={{ color: 'white' }}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleRemoveImage(index)} style={styles.removeImageIcon}>
          <Text style={{ color: 'white' }}>X</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const [selectedCheckboxIndex, setSelectedCheckboxIndex] = useState(-1);

  const handleCheckboxChange = index => {
    setSelectedCheckboxIndex(index);
  };

  useEffect(() => {
    console.log('checkbox', selectedCheckboxIndex);
  }, [selectedCheckboxIndex]);

  const [selectedOption, setSelectedOption] = useState('hour');

  const handlePostButton = async () => {
    try {
      // Retrieve userId from AsyncStorage
      const id = await AsyncStorage.getItem('userId');

      // Create a new FormData object
      const formData = new FormData();

      // Append each profile picture to the formData if there are any images
      profilepics.forEach((profilepic, index) => {
        const imageUriParts = profilepic.uri.split('.');
        const fileType = imageUriParts[imageUriParts.length - 1];
        formData.append(`fileInputWebModel.files[${index}]`, {
          uri: profilepic.uri,
          name: `image${index}.${fileType}`,
          type: profilepic.type,
        });
      });

      // Append the other form data fields
      formData.append('shootingLocationName', title);
      formData.append('shootingLocationDescription', productDescription);
      formData.append('shootingTermsAndCondition', shootingTermsAndCondition);
      formData.append('indoorOrOutdoorLocation', selectedCheckboxIndex);
      formData.append('cost', number);
      formData.append('locationUrl', locationUrl);
      formData.append('hourMonthDay', selectedOption);
      formData.append('shootingLocationCreatedBy', id);
      formData.append('userId', id);
      formData.append('termsAndCondition', isChecked);
      formData.append('placeName', fullAdress);

      // Make a POST request using privateAPI
      const response = await privateAPI.post('marketPlace/saveShootingLocation', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Log the response data
      console.log('Response data:', response.data);

      if (response.status === 200) {
        Alert.alert('Posted');
        navigation.navigate('ShootingLocationPage');
      } else {
        Alert.alert('Failed to post');
      }
    } catch (error) {
      console.error('Error posting:', error);
      Alert.alert('Error', error.message);
    }
  };

  const [INR, setINR] = useState(null);
  const [hour, sethour] = useState(null);

  const [isChecked, setIsChecked] = useState(false);

  const handleSubmit = () => {
    // Validate required fields
    if (
      !title ||
      !productDescription ||
      !shootingTermsAndCondition ||
      selectedCheckboxIndex === null || // Ensure a checkbox is selected
      !number ||
      !locationUrl ||
      !selectedOption ||
      !fullAdress ||
      profilepics.length === 0 // Ensure at least one image is selected
    ) {
      Alert.alert('Error', 'Please fill in all fields and upload at least one image.');
      return;
    }

    // Check if terms and conditions are accepted
    if (!isChecked) {
      Alert.alert('Error', 'Please agree to the terms and conditions to proceed.');
      return;
    }

    // Proceed to submit if all validations pass
    // Alert.alert('Success', 'You have agreed to the terms and conditions.');
    handlePostButton();
  };

  return (
    <ScrollView style={{ flex: 1 }}>
      <View style={styles.container}>
        <Text style={styles.heading}>Create Shoot Location Post</Text>
        {/* Image Picker Container */}
        <View style={styles.imageContainer}>
          {profilepics.length > 0 ? (
            profilepics.length === 1 ? (
              // If there's only one image, wrap it and show edit & remove buttons
              <View style={styles.postImageFullView}>
                <FastImage
                  source={{ uri: profilepics[0].uri }}
                  style={styles.fullImage}
                  resizeMode="cover"
                />
                <View style={styles.topIcons}>
                  <TouchableOpacity
                    onPress={() => handleEditImage(0)} // Index is 0 for single image
                    style={styles.editImageIcon}
                  >
                    <Text style={{ color: 'white' }}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleRemoveImage(0)} // Index is 0 for single image
                    style={styles.removeImageIcon}
                  >
                    <Text style={{ color: 'white' }}>X</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              // If there are multiple images, display them inside the container using FlatList
              <FlatList
                data={profilepics}
                renderItem={renderItem}
                keyExtractor={(item, index) => item.uri || index.toString()}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
              />
            )
          ) : (
            <View style={styles.uploadContainer}>
              <Icon name="photo-library" size={50} color="gray" />
            </View>
          )}
        </View>

        {/* Camera and Gallery Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity onPress={openCamera} style={styles.iconWrapper}>
            <Icon name="camera-alt" size={30} color="#3e56c4" />
          </TouchableOpacity>

          <TouchableOpacity onPress={selectFromGallery} style={styles.iconWrapper}>
            <Icon name="photo-library" size={30} color="#3e56c4" />
          </TouchableOpacity>
        </View>
        <View style={{ flexDirection: 'row' }}>
          <View style={styles.checkboxContainer}>
            <Checkbox
              value={selectedCheckboxIndex === true}
              onValueChange={() => handleCheckboxChange(true)}
            />
            <Text style={{ color: 'black', fontSize: responsiveFontSize(2.1) }}>
              Indoor Location
            </Text>
          </View>
          <View style={styles.checkboxContainer2}>
            <Checkbox
              style={{ borderColor: 'black' }}
              value={selectedCheckboxIndex === false}
              onValueChange={() => handleCheckboxChange(false)}
            />
            <Text style={{ color: 'black', fontSize: responsiveFontSize(2.1) }}>
              Outdoor Location
            </Text>
          </View>
        </View>

        <View style={styles.boxContentchange}>
          <ImageBackground
            style={styles.inputContainerchange}
            source={Images.Medium_B_User_Profile}
            resizeMode="stretch"
          >
            <TextInput
              placeholder="Shooting House Name"
              // placeholderTextColor="black"
              value={title}
              onChangeText={setTitle}
              style={styles.input}
              placeholderTextColor={'gray'}
            />
          </ImageBackground>
        </View>
        <View style={styles.boxContentchange2}>
          <ImageBackground
            style={styles.inputContainerchange1}
            source={Images.Medium_B_User_Profile}
            resizeMode="stretch"
          >
            <TextInput
              placeholder="Describe about your Location..."
              multiline
              value={productDescription}
              onChangeText={setProductDescription}
              placeholderTextColor={'gray'}
              style={{
                overflow: 'scroll',
                fontSize: responsiveFontSize(2.5),
                color: 'black',
                left: responsiveWidth(0.5),
              }}
            />
          </ImageBackground>
        </View>

        <View style={styles.boxContentchange2}>
          <ImageBackground
            style={styles.inputContainerchange1}
            source={Images.Medium_B_User_Profile}
            resizeMode="stretch"
          >
            <TextInput
              placeholder="Write Dos & Don'ts as needed"
              multiline
              value={shootingTermsAndCondition}
              onChangeText={setTerms}
              placeholderTextColor={'gray'}
              style={{
                overflow: 'scroll',

                width: '96%',
                fontSize: responsiveFontSize(2.5),
                color: 'black',
                left: responsiveWidth(0.5),
              }}
            />
          </ImageBackground>
        </View>
        {/* <View style={{ flexDirection: 'row', width: responsiveWidth(86.7),}}> */}
        {/* <View style={styles.boxContent2}>
          <ImageBackground
            style={styles.inputContainer}
            source={Images.Medium_B_User_Profile}
            resizeMode="stretch">
            <View style={styles.selectContainer}>
              <Picker
                style={styles.picker}
                selectedValue={INR}
                onValueChange={itemValue => setINR(itemValue)}>
                <Picker.Item
                  label="Select Currency"
                  value={null}
                  style={{ color: 'gray', fontSize: responsiveFontSize(2.5) }}
                />
                <Picker.Item label="INR" value="INR" />
                <Picker.Item label="USD" value="USD" />
              </Picker>
            </View>
          </ImageBackground>
        </View> */}
        <View style={styles.boxContent2}>
          <ImageBackground
            style={styles.inputContainer}
            source={Images.Medium_B_User_Profile}
            resizeMode="stretch"
          >
            <TextInput
              placeholder="Enter Your Budget"
              value={number}
              placeholderTextColor="gray"
              color="gray"
              onChangeText={text => {
                // Filter out non-numeric characters
                const numericText = text.replace(/[^0-9]/g, '');
                setNumber(numericText);
              }}
              keyboardType={'phone-pad'}
              style={{
                height: responsiveHeight(10),
                width: '100%',
                fontSize: responsiveFontSize(2.5),
                left: responsiveWidth(2.3),
              }}
            />
          </ImageBackground>
        </View>
        <View style={styles.boxContent2}>
          <ImageBackground
            style={styles.inputContainer}
            source={Images.Medium_B_User_Profile}
            resizeMode="stretch"
          >
            <View style={styles.selectContainer}>
              <Picker
                style={styles.picker}
                selectedValue={hour}
                onValueChange={itemValue => sethour(itemValue)}
              >
                <Picker.Item
                  label="Time Frame"
                  value={null}
                  style={{ color: 'gray', fontSize: responsiveFontSize(2.5) }}
                />
                <Picker.Item
                  label="Hour"
                  value="Hour"
                  style={{ color: 'gray', fontSize: responsiveFontSize(2.5) }}
                />
                <Picker.Item
                  label="Day"
                  value="Day"
                  style={{ color: 'gray', fontSize: responsiveFontSize(2.5) }}
                />
                <Picker.Item
                  label="Week"
                  value="Week"
                  style={{ color: 'gray', fontSize: responsiveFontSize(2.5) }}
                />
                <Picker.Item
                  label="Month"
                  value="Month"
                  style={{ color: 'gray', fontSize: responsiveFontSize(2.5) }}
                />
              </Picker>
            </View>
          </ImageBackground>
        </View>

        <View style={styles.boxContentchange2}>
          <ImageBackground
            style={styles.inputContainerchange1}
            source={Images.Medium_B_User_Profile}
            resizeMode="stretch"
          >
            <TextInput
              placeholder="Enter Your Place Name"
              multiline
              onChangeText={SetfullAdress}
              value={fullAdress}
              placeholderTextColor={'gray'}
              style={{
                overflow: 'scroll',

                width: '96%',
                fontSize: responsiveFontSize(2.5),
                color: 'black',
                left: responsiveWidth(0.5),
              }}
            />
          </ImageBackground>
        </View>

        <View style={styles.boxContentchange2}>
          <ImageBackground
            style={styles.inputContainerchange1}
            source={Images.Medium_B_User_Profile}
            resizeMode="stretch"
          >
            <TextInput
              placeholder="Paste Your Location URL Here"
              multiline
              onChangeText={setLocationUrl}
              value={locationUrl}
              placeholderTextColor={'gray'}
              style={{
                overflow: 'scroll',

                width: '96%',
                fontSize: responsiveFontSize(2.5),
                color: 'black',
                left: responsiveWidth(0.5),
              }}
            />
          </ImageBackground>
        </View>

        <View style={styles.checkboxContainer1}>
          <CheckBox
            value={isChecked}
            onValueChange={setIsChecked}
            tintColors={{ true: '#4CAF50', false: '#999' }}
          />
          <View style={styles.textContainer}>
            <Text style={styles.label}>I agree to the </Text>
            <TouchableOpacity onPress={() => navigation.navigate('ShootingLocationRentalTerms')}>
              <Text style={styles.termsText}>terms and conditions</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleSubmit}
          disabled={!isChecked}
          style={[
            styles.submitButton,
            {
              backgroundColor: isChecked ? '#3e56c4' : '#999',
              alignSelf: 'flex-end',
              right: responsiveWidth(7),
            },
          ]}
        >
          <Text style={styles.submitText}>Post</Text>
        </TouchableOpacity>

        {/* <View style={{ width: responsiveWidth(20), left: responsiveWidth(35), bottom: responsiveHeight(2) }}>
          <TouchableOpacity onPress={handlePostButton} style={{ width: responsiveWidth(20), height: responsiveHeight(5), backgroundColor: 'black', borderRadius: responsiveHeight(2) }}>
            <Text style={{ fontSize: responsiveFontSize(2), fontWeight: '700', color: 'white', padding: responsiveWidth(2), alignSelf: 'center' }}>Post</Text>
          </TouchableOpacity>
        </View> */}
      </View>
    </ScrollView>
  );
};

const styles = {
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(2),
    // borderWidth:responsiveWidth(1),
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
    borderWidth: 1,
    borderColor: '#ccc',
    overflow: 'hidden',
  },
  fullImage: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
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

  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    right: responsiveWidth(4),
    marginBottom: responsiveHeight(2),
  },
  checkboxContainer2: {
    flexDirection: 'row',
    alignItems: 'center',
    left: responsiveWidth(2),
    marginBottom: responsiveHeight(2),
  },

  inputContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(8.4),
    width: responsiveWidth(86.7),
    margin: responsiveWidth(1),
    color: 'black',
    resizeMode: 'contain',
    zIndex: -1,
  },
  selectContainer: {
    marginBottom: 20,
    fontSize: responsiveFontSize(2),
  },
  picker: {
    width: responsiveWidth(87),
    borderRadius: 8,
    height: responsiveHeight(7),
    borderCurve: responsiveWidth(2),
    color: 'gray',
    borderWidth: 1,
    // justifyContent: 'center',
    // alignItems: 'center',
    marginTop: responsiveHeight(2),
    // backgroundColor:'red',
    fontSize: responsiveFontSize(3),
  },

  input: {
    height: responsiveHeight(6),
    borderColor: 'black',
    width: '90%',
    fontSize: responsiveFontSize(2.5),
    overflow: 'scroll',
    right: responsiveWidth(2),
    color: 'black',
  },
  inputContainerPhn: {
    height: responsiveHeight(8.3),
    width: responsiveWidth(35),
  },
  changenumber: {
    height: responsiveHeight(6),
    width: responsiveWidth(30),
  },
  boxContent2: {
    height: responsiveHeight(7),
    width: responsiveWidth(86),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(3.2),
    borderRadius: responsiveWidth(3.2),
    borderWidth: responsiveWidth(0.3),
    color: 'black',
    bottom: responsiveHeight(3),
  },
  inputContainer2: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: 50,
    width: 200,
    margin: 10,
    borderWidth: 1,
    borderColor: 'black',
  },
  boxContentnew: {
    // flex: 1,
    // justifyContent: 'center',
    // alignItems: 'center',
  },
  inputContainernew: {
    // flexDirection: 'row',
    alignSelf: 'center',
    height: responsiveHeight(6),
    width: responsiveWidth(33),
    // margin: 10,
    // borderWidth: 1,
    borderColor: 'black',
  },

  boxContentchange: {
    height: responsiveHeight(8.3),
    width: responsiveWidth(86),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
    borderRadius: responsiveWidth(3.2),
    // borderWidth: responsiveWidth(0.3),
    color: 'black',
    marginTop: responsiveHeight(4),
    bottom: responsiveHeight(3.5),
  },
  inputContainerchange: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(8.4),
    width: responsiveWidth(86.7),
    margin: responsiveWidth(1),
    color: 'black',
    resizeMode: 'stretch',
    zIndex: -1,
  },
  boxContentchange2: {
    width: responsiveWidth(86),
    justifyContent: 'center',
    alignItems: 'center',
    bottom: responsiveHeight(5),
    height: responsiveHeight(10),
  },
  inputContainerchange1: {
    width: responsiveWidth(86.7),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
    borderRadius: responsiveHeight(1),
    padding: 10,
  },
  link: {
    flexDirection: 'row',
    width: responsiveWidth(50),
    height: responsiveHeight(6),
    marginTop: responsiveHeight(1),
    bottom: responsiveHeight(5),
  },
  background: {
    width: responsiveWidth(70),
    height: responsiveHeight(7.5),
    right: responsiveWidth(15),
  },
  linklogo: {
    width: responsiveWidth(10),
    height: responsiveHeight(5),
    borderWidth: responsiveWidth(0.5),
    borderRadius: responsiveHeight(2),
    overflow: 'hidden',
    right: responsiveHeight(8),
    top: responsiveHeight(1),
  },
  submitButton: {
    padding: 10,
    borderRadius: 5,
    marginBottom: 20,
    alignSelf: 'flex-end', // Ensures the button is aligned to the right
  },

  submitText: {
    color: '#fff',
    fontSize: 16,
  },
  checkboxContainer1: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: responsiveHeight(-4),
  },
  textContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap', // Ensures content stays straight even on smaller screens
  },
  label: {
    fontSize: 16,
    color: '#000', // Normal text color
  },
  termsText: {
    fontSize: 16,
    color: '#3e56c4', // Blue color for clickable text
    textDecorationLine: 'underline', // Underline for better emphasis
  },
};

export default ShootinglocationPost2;
