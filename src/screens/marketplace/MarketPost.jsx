import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ImageBackground,
  FlatList,
  TextInput,
  Image,
  Alert,
  Dimensions,
} from 'react-native';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import ImagePicker from 'react-native-image-crop-picker';
import CheckBox from '@react-native-community/checkbox';
import privateApi from '../../api/privateAPI';
import privateAPI from '../../api/privateAPI';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Checkbox from '@react-native-community/checkbox';
import { useNavigation } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import FastImage from '@d11/react-native-fast-image';
import Icon from '@react-native-vector-icons/material-design-icons';
import axios from 'axios';
import { Images } from '../../../src/constants/assetsImports';

export default function MarketPost() {
  const navigation = useNavigation();

  const [ProductName, setProductName] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [locationUrl, setLocationUrl] = useState('');
  const [condition, setCondition] = useState('');
  const [Category, SetCategory] = useState();
  const [Frames, SetFrames] = useState('');
  const [profilepics, setProfilePics] = useState([]);
  const [locationName, setLocationName] = useState('');

  const [cost, setCost] = useState();
  const handleCheckboxChange = index => {
    setSelectedCheckboxIndex(index);
  };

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

  const handlePostButton = async () => {
    try {
      const id = await AsyncStorage.getItem('userId');
      const jwt = await AsyncStorage.getItem('jwt');

      const formData = new FormData();

      profilepics.forEach((media, index) => {
        formData.append(`fileInputWebModel.files[${index}]`, {
          uri: media.uri,
          type: media.type,
          name: media.name,
        });
      });

      formData.append('productName', ProductName);
      formData.append('productDescription', productDescription);
      formData.append('cost', cost);
      formData.append('rentalOrsale', selectedCheckboxIndex);
      formData.append('day', Frames);
      formData.append('conditionData', condition);
      formData.append('terms', isChecked);
      formData.append('url', locationUrl);
      formData.append('location', locationName);
      formData.append('createdBy', id);
      formData.append('userId', id);

      console.log(`FormData: ${JSON.stringify(formData)}`);

      const response = await privateAPI.post('marketPlace/marketPlace', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${jwt}`,
        },
      });

      console.log('Response data:', response.data);

      if (response.status === 200 && response.data.status === 1) {
        Alert.alert('Posted', 'Market details saved successfully');
        navigation.navigate('MarketPlace');
      } else {
        console.log('Response message:', response.data.message);
        Alert.alert('Error', response.data.message || 'An error occurred');
      }
    } catch (error) {
      console.log('Error posting:', error);
      Alert.alert('Error', error.message);
    }
  };

  const [isChecked, setIsChecked] = useState(false);

  const handleSubmit = () => {
    // Check if all required fields are filled
    console.log(
      'marketplace',
      ProductName,
      productDescription,
      cost,
      selectedCheckboxIndex,
      Frames,
      condition,
      locationUrl,
      locationName,
      profilepics,
    );

    if (ProductName === '') {
      Alert.alert('Please Fill ProductName');
    } else if (selectedCheckboxIndex == null) {
      Alert.alert('Please Fill Category');
    } else if (cost == '') {
      Alert.alert('Please Fill cost');
    } else if (condition == null) {
      Alert.alert('Please Fill condition');
    } else if (productDescription == '') {
      Alert.alert('Please Fill Description');
    } else if (locationName == '') {
      Alert.alert('Please Fill location name');
    } else if (locationUrl == '') {
      Alert.alert('Please Fill location URL');
    } else if (profilepics.length == 0) {
      Alert.alert('Uplaod Picture');
    } else {
      handlePostButton();
    }

    // // Proceed to post if validations pass
    // Alert.alert('Success', 'You have agreed to the terms and conditions.');
  };
  const [selectedCheckboxIndex, setSelectedCheckboxIndex] = useState(-1);
  const handleCheckboxChangeone = index => {
    setSelectedCheckboxIndex(index);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.formContainer}>
        {/* <ImageBackground source={require('../../Assets/Audition_Icons_Fonts/auditionBg.png')} resizeMode='stretch' style={{ padding: responsiveWidth(5), alignItems: 'center', }}> */}
        <Text style={styles.heading}>Create Post </Text>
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
        <View style={{ flexDirection: 'row', marginBottom: responsiveHeight(2) }}>
          <View style={styles.checkboxContainer1}>
            <Checkbox
              value={selectedCheckboxIndex === false}
              onValueChange={() => handleCheckboxChangeone(false)}
              color="black"
              borderColor="black"
            />
            <Text
              style={{
                color: 'black',
                // fontWeight: 'bold',
                fontSize: responsiveFontSize(3),
              }}
            >
              Rental
            </Text>
          </View>
          <View style={styles.checkboxContainer2}>
            <Checkbox
              value={selectedCheckboxIndex === true}
              onValueChange={() => handleCheckboxChangeone(true)}
              color="black"
              borderColor="black"
            />
            <Text
              style={{
                color: 'black',
                // fontWeight: 'bold',
                fontSize: responsiveFontSize(3),
              }}
            >
              Sale
            </Text>
          </View>
        </View>

        <View style={styles.boxContent2}>
          <ImageBackground
            style={styles.inputContainerchange1}
            source={Images.Medium_B_User_Profile}
            resizeMode="stretch"
          >
            <TextInput
              placeholder="Product Name"
              value={ProductName}
              placeholderTextColor="black"
              onChangeText={setProductName}
              style={{
                borderRadius: responsiveWidth(2),
                color: 'black',
                width: '95%',
                fontSize: responsiveFontSize(2.5),
                left: responsiveWidth(1.4),
              }}
            />
          </ImageBackground>
        </View>

        {selectedCheckboxIndex === false && (
          <View style={styles.boxContent2}>
            <ImageBackground
              style={styles.inputContainerchange1}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <View style={styles.selectContainer}>
                <Picker
                  style={styles.picker}
                  selectedValue={Frames}
                  onValueChange={itemValue => SetFrames(itemValue)}
                >
                  <Picker.Item
                    label="Time Frame"
                    value={null}
                    style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}
                  />
                  <Picker.Item
                    label="Hour"
                    value="Hour"
                    style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}
                  />
                  <Picker.Item
                    label="Day"
                    value="Day"
                    style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}
                  />
                  <Picker.Item
                    label="Week"
                    value="Week"
                    style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}
                  />
                  <Picker.Item
                    label="Month"
                    value="Month"
                    style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}
                  />
                  <Picker.Item
                    label="Year"
                    value="Year"
                    style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}
                  />
                </Picker>
              </View>
            </ImageBackground>
          </View>
        )}

        {/* <View style={styles.boxContent2}>
          <ImageBackground
            style={styles.inputContainerchange1}
            source={require('../../Assets/Login_page/Medium_B_User_Profile.png')}
            resizeMode="stretch">
            <TextInput
              placeholder="What is your Company Name?"
              placeholderTextColor="black"
              value={CompanyName}
              onChangeText={setCompanyName}
              style={{
                borderRadius: responsiveWidth(2),
                color: 'black',
                width: '95%',
                fontSize: responsiveFontSize(2.5),
              }}
            />
          </ImageBackground>
        </View> */}

        <View style={styles.boxContent2}>
          <ImageBackground
            style={styles.inputContainerchange1}
            source={Images.Medium_B_User_Profile}
            resizeMode="stretch"
          >
            <TextInput
              placeholder="Price per quantity"
              value={cost}
              placeholderTextColor="black"
              color="gray"
              onChangeText={text => {
                // Filter out non-numeric characters
                const numericText = text.replace(/[^0-9]/g, '');
                setCost(numericText);
              }}
              keyboardType={'phone-pad'}
              style={{
                height: responsiveHeight(10),
                width: '100%',
                fontSize: responsiveFontSize(2.5),
                bottom: responsiveHeight(2),
                color: 'black',
                left: responsiveWidth(1.4),
              }}
            />
          </ImageBackground>
        </View>
        {/* <View style={styles.boxContent2}>
          <ImageBackground
            style={styles.inputContainerchange1}
            source={require('../../Assets/Login_page/Medium_B_User_Profile.png')}
            resizeMode="stretch">
            <View style={styles.selectContainer}>
              <Picker
                style={styles.picker}
                selectedValue={Used}
                onValueChange={itemValue => setUsed(itemValue)}>
                <Picker.Item
                  label="Select Product"
                  value={null}
                  style={{color: 'black', fontSize: responsiveFontSize(2.5)}}
                />
                <Picker.Item
                  label="New Product"
                  value="New Product"
                  style={{color: 'black', fontSize: responsiveFontSize(2.5)}}
                />
                <Picker.Item
                  label="Used Product"
                  value="Used Product"
                  style={{color: 'black', fontSize: responsiveFontSize(2.5)}}
                />
              </Picker>
            </View>
          </ImageBackground>
        </View> */}

        <View style={styles.boxContent2}>
          <ImageBackground
            style={styles.inputContainerchange1}
            source={Images.Medium_B_User_Profile}
            resizeMode="stretch"
          >
            <View style={styles.selectContainer}>
              <Picker
                style={styles.picker}
                selectedValue={condition}
                onValueChange={itemValue => setCondition(itemValue)}
              >
                <Picker.Item
                  label="Condition"
                  value={null}
                  style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}
                />
                <Picker.Item
                  label="New"
                  value="New"
                  style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}
                />
                <Picker.Item
                  label="Used One"
                  value="Used One"
                  style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}
                />
                <Picker.Item
                  label="Very Good Condition"
                  value="Very Good Condition"
                  style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}
                />
                <Picker.Item
                  label="Used Like New"
                  value="Used Like New"
                  style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}
                />
                <Picker.Item
                  label="Used Good"
                  value="Used Good"
                  style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}
                />
                <Picker.Item
                  label="Used Fair"
                  value="Used Fair"
                  style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}
                />
              </Picker>
            </View>
          </ImageBackground>
        </View>
        <View style={styles.boxContent2}>
          <ImageBackground
            style={styles.inputContainerchange1}
            source={Images.Medium_B_User_Profile}
            resizeMode="stretch"
          >
            <TextInput
              placeholder="Describe about your Product..."
              multiline
              placeholderTextColor="black"
              value={productDescription}
              onChangeText={setProductDescription}
              style={{
                borderRadius: responsiveWidth(2),
                color: 'black',
                overflow: 'scroll',
                width: '100%',
                height: '100%',
                fontSize: responsiveFontSize(2.5),
              }}
            />
          </ImageBackground>
        </View>
        <View style={styles.boxContent2}>
          <ImageBackground
            style={styles.inputContainerchange1}
            source={Images.Medium_B_User_Profile}
            resizeMode="stretch"
          >
            <TextInput
              placeholder="Enter location name"
              placeholderTextColor="black"
              value={locationName}
              onChangeText={setLocationName}
              style={{
                borderRadius: responsiveWidth(2),
                color: 'black',
                width: '95%',
                fontSize: responsiveFontSize(2.5),
              }}
            />
          </ImageBackground>
        </View>
        <View style={styles.boxContent2}>
          <ImageBackground
            style={styles.inputContainerchange1}
            source={Images.Medium_B_User_Profile}
            resizeMode="stretch"
          >
            <TextInput
              placeholder="Paste Your Location URL Here"
              placeholderTextColor="black"
              value={locationUrl}
              onChangeText={setLocationUrl}
              style={{
                borderRadius: responsiveWidth(2),
                color: 'black',
                width: '95%',
                fontSize: responsiveFontSize(2.5),
                left: responsiveWidth(1.4),
              }}
            />
          </ImageBackground>
        </View>

        <View style={styles.checkboxContainer}>
          <CheckBox
            value={isChecked}
            onValueChange={setIsChecked}
            tintColors={{ true: '#4CAF50', false: '#999' }}
          />
          <View style={styles.textContainer}>
            <Text style={styles.label}>I agree to the </Text>
            <TouchableOpacity onPress={() => navigation.navigate('MarketTermCondition')}>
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
              right: responsiveWidth(5),
            },
          ]}
        >
          <Text style={styles.submitText}>Post</Text>
        </TouchableOpacity>
      </View>
      {/* <View
        style={{
          width: responsiveWidth(90),
          marginTop: responsiveHeight(1),
          padding: responsiveWidth(3),
        }}>
        <TouchableOpacity
          onPress={handlePostButton}
          style={{
            borderWidth: 1,
            width: responsiveWidth(20),
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: responsiveWidth(2),
            left: responsiveWidth(65),
            backgroundColor: '#3e56c4',
          }}>
          <Text
            style={{
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              color: 'white',
              padding: responsiveWidth(1),
            }}>
            Post
          </Text>
        </TouchableOpacity>
      </View> */}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: responsiveHeight(2),
  },
  heading: {
    fontSize: responsiveFontSize(4),
    fontWeight: 'bold',
    marginBottom: responsiveHeight(2),
    color: 'black',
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
  formContainer: {
    width: '90%',
    padding: responsiveWidth(2),
    alignItems: 'center',
    marginTop: responsiveHeight(2),
  },

  boxContent2: {
    height: responsiveHeight(7.5),
    width: responsiveWidth(86),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
    borderRadius: responsiveWidth(3.2),
    borderWidth: responsiveWidth(0.3),
    color: 'black',
    bottom: responsiveHeight(0.5),
  },
  inputContainerchange1: {
    width: responsiveWidth(86.7),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
    borderRadius: responsiveHeight(1),
    padding: 10,
    height: responsiveHeight(8.5),
  },
  selectContainer: {
    fontSize: responsiveFontSize(2),
  },
  picker: {
    width: responsiveWidth(87),
    borderRadius: 8,
    height: responsiveHeight(7),
    borderCurve: responsiveWidth(2),
    color: 'black',
    borderWidth: 1,
    fontSize: responsiveFontSize(3),
    right: responsiveWidth(2),
  },
  submitButton: {
    padding: 10,
    borderRadius: 5,
    alignItems: 'flex-end',
    marginBottom: 20,
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  checkboxContainer1: {
    flexDirection: 'row',
    alignItems: 'center',
    color: 'black',
    borderColor: 'black',
    right: responsiveWidth(18),
  },
  checkboxContainer2: {
    flexDirection: 'row',
    alignItems: 'center',
    color: 'black',
    borderColor: 'black',
    left: responsiveWidth(17),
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
});
