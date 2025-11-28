import React, { useEffect, useState } from 'react';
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
  useColorScheme,
  ActivityIndicator,
  Button,
} from 'react-native';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import ImagePicker from 'react-native-image-crop-picker';

import { SelectList } from 'react-native-dropdown-select-list';
import { Calendar } from 'react-native-calendars';
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import privateAPI from '../../api/privateAPI';
import { launchImageLibrary } from 'react-native-image-picker';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { useNavigation } from '@react-navigation/native';
import { DefaultTheme, DarkTheme, Provider as PaperProvider, useTheme } from 'react-native-paper';
import { color } from 'react-native-elements/dist/helpers';
import { white } from 'react-native-paper/lib/typescript/styles/themes/v2/colors';
import CheckBox from '@react-native-community/checkbox';
import { Images } from '../../../src/constants/assetsImports';
export default function SOne() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? DarkTheme : DefaultTheme;

  // Ensure theme object exists and has colors property
  const { colors } = theme || {};

  // If theme or colors is undefined, provide default values
  const backgroundColor = colors ? colors.background : 'white';
  const color = colors ? colors.text : 'black';
  const [isLoading, setIsLoading] = useState(false);

  const [selected, setSelected] = useState('');

  const [profilepic, setProfilepic] = useState(null);

  const navigation = useNavigation();

  const [auditionDetails, setAuditionDetails] = useState([]);
  const [selectedAuditionTitle, setSelectedAuditionTitle] = useState(null);
  const [selectedAuditionName, setSelectedAuditionName] = useState('');
  const [selectedExperience, setSelectedExperience] = useState(null); // State variable to hold audition details

  console.log('selectedAuditionTitle', selectedAuditionTitle);
  useEffect(() => {
    // Fetch audition details from the API when component mounts
    fetchAuditionDetails();
  }, []);

  const fetchAuditionDetails = async () => {
    try {
      const response = await privateAPI.post('audition/getAuditionDetails', {}); // Replace 'your_api_url_here' with your actual API endpoint
      setAuditionDetails(response.data); // Update state with fetched audition details
    } catch (error) {
      console.log('Error fetching audition details:', error);
    }
  };

  const edit_profile_pic = async () => {
    const options = {
      cropping: true,
      freeStyleCropEnabled: true,
      // compressImageQuality: 1,
      hideBottomControls: false,
      showCropGuidelines: true,
      // cropperToolbarTitle: 'Crop Image',
      cropperActiveWidgetColor: '#25D366',
    };

    launchImageLibrary(options, response => {
      console.log(response);
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.error) {
        console.log('Image picker error: ', response.error);
      } else {
        const profilepic = response.assets[0]; // Access the first element of the assets array
        if (profilepic) {
          setProfilepic({ uri: profilepic.uri, type: profilepic.type, name: profilepic.fileName });
        }
      }
    });
  };

  const [address, setAddress] = useState(null);
  const [Location, setlocation] = useState('');
  const [items, setItems] = useState('');
  const [Company, setcompany] = useState('');

  const handleTextChange = text => {
    // Count the number of letters in the text (excluding spaces and punctuation)
    const letterCount = text.replace(/[^a-zA-Z]/g, '').length;

    // Update the state only if the letter count is 500 or less
    if (letterCount <= 500) {
      setItems(text);
    }
  };

  const [Message, setMessage] = useState(null);

  const post = async () => {
    setIsLoading(true);

    try {
      const id = await AsyncStorage.getItem('userId');
      const FhCode = await AsyncStorage.getItem('FhCode');
      const formData = new FormData();
      const username = await AsyncStorage.getItem('username');
      const mobileNumber = await AsyncStorage.getItem('mobileNumber');
      const mail = await AsyncStorage.getItem('mail');

      formData.append('companyName', Company);
      formData.append('auditionTitle', selectedAuditionName);
      formData.append('auditionExperience', selectedExperience);
      formData.append('auditionCategory', selectedAuditionTitle);
      formData.append('auditionCreatedBy', id);
      formData.append('auditionPostedBy', FhCode);
      formData.append('auditionRoles', items);
      formData.append('auditionAddress', address);
      formData.append('fileInputWebModelcategory', 'Audition');
      formData.append('auditionMessage', Message);
      formData.append('auditionLocation', subProfessionSearchValue);
      formData.append('startDate', selectedStartDate);
      formData.append('endDate', selectedEndDate);
      formData.append('url', Location);
      formData.append('termsAndCondition', isChecked);
      formData.append('auditionSubCategory', selectedSubCategory);
      if (profilepic) {
        const imageUriParts = profilepic.uri.split('.');
        const fileType = imageUriParts[imageUriParts.length - 1];
        formData.append('fileInputWebModel.files[0]', {
          uri: profilepic.uri,
          name: `image.${fileType}`,
          type: `image/${fileType}`,
        });
      }

      const response = await privateAPI.post('audition/saveAudition', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.status === 200) {
        const res = response.data;
        console.log('posted', res);
        setIsLoading(false);

        // ✅ Check your API success condition
        if (res && res.status === 1 && res.data) {
          const auditionDetails = res.data['Audition details'];
          const auditionId = auditionDetails.auditionId;

          // Alert.alert('Posted successfully');
          navigation.navigate('PayUScreen', {
            txnid: auditionId.toString(),
            amount: 234.82,
            firstname: username,
            email: mail,
            phone: mobileNumber,
            productinfo: 'Audition Post',
          });
        } else {
          Alert.alert('Posted unsuccessfully');
        }
      } else {
        console.log('Response Error:', response.status);
        Alert.alert('Posted unsuccessfully');
        setIsLoading(false);
      }
    } catch (error) {
      setIsLoading(false);
      console.log('Error response', error);
      Alert.alert('Posted unsuccessfully');

      if (error.response) {
        console.log('Status:', error.response.status);
        console.log('Data:', error.response.data);
        console.log('Headers:', error.response.headers);
      }
    }
  };

  const [subProfessionData, setSubProfessionData] = useState('');
  const [subProfessionSearchValue, setSubProfessionSearchValue] = useState('');
  const [showSearchBox, setShowSearchBox] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [filteredSubProfessionData, setFilteredSubProfessionData] = useState([]);
  const [selectedStartDate, setSelectedStartDate] = useState(null);
  const [selectedEndDate, setSelectedEndDate] = useState(null);
  const [isStartDatePickerVisible, setStartDatePickerVisibility] = useState(false);
  const [isEndDatePickerVisible, setEndDatePickerVisibility] = useState(false);

  const showStartDatePicker = () => setStartDatePickerVisibility(true);
  const hideStartDatePicker = () => setStartDatePickerVisibility(false);

  const showEndDatePicker = () => setEndDatePickerVisibility(true);
  const hideEndDatePicker = () => setEndDatePickerVisibility(false);

  const handleStartDateConfirm = date => {
    const formattedDate = date.toISOString().split('T')[0];
    setSelectedStartDate(formattedDate);
    hideStartDatePicker();
  };
  console.log('date formate', selectedStartDate);
  console.log('date end formate', selectedEndDate);

  const handleEndDateConfirm = date => {
    const formattedDate = date.toISOString().split('T')[0];
    setSelectedEndDate(formattedDate);
    hideEndDatePicker();
  };

  const currentDate = new Date();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await privateAPI.get(`/audition/getAllAddressList`, {}); // Replace with your API endpoint
        setSubProfessionData(response.data);
      } catch (error) {
        console.log('Error fetching data:', error);
      }
    };
    fetchData();
  }, []);

  const handleSearchText = text => {
    const filteredData = subProfessionData.filter(
      item => item.address && item.address.toLowerCase().includes(text.toLowerCase()),
    );

    setShowSearchBox(text !== '');
    setFilteredSubProfessionData(filteredData);
    setSubProfessionSearchValue(text);
  };

  const handleSelect = item => {
    setSelectedItem(item);
    setSubProfessionSearchValue(item.address);
    setShowSearchBox(false);
  };
  console.log('selected item', subProfessionSearchValue);

  const handleRemove = () => {
    setSelectedItem(null);
    setSubProfessionSearchValue('');
  };

  const handleValueChange = itemValue => {
    setSelectedAuditionTitle(itemValue);

    const selectedDetail = auditionDetails.find(detail => detail.auditionDetailsId === itemValue);

    setSelectedAuditionName(selectedDetail ? selectedDetail.auditionDetailsName : '');

    // Always fetch subcategories for the selected category ID
    if (itemValue) {
      fetchSubCategories(itemValue);
    } else {
      setSubCategories([]); // If nothing selected, clear subcategories
    }
  };

  console.log(selectedAuditionTitle, selectedExperience, address, items, subProfessionSearchValue);
  console.log('hhhh', selectedAuditionName);

  const [subCategories, setSubCategories] = useState([]);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);

  useEffect(() => {
    fetchSubCategories();
  }, []);

  const fetchSubCategories = async id => {
    try {
      const response = await privateAPI.get(`/audition/sub-Auditiondetails?id=${id}`);
      if (response.data.status === 1) {
        setSubCategories(response.data.data);
      } else {
        console.warn('Failed to fetch subcategories');
        setSubCategories([]);
      }
    } catch (error) {
      console.error('API Error:', error);
      setSubCategories([]);
    }
  };

  const handleValueChangesub = value => {
    setSelectedSubCategory(value);
  };

  const [isChecked, setIsChecked] = useState(false);

  const handleSubmit = () => {
    if (isChecked) {
      Alert.alert('Success', 'You have agreed to the terms and conditions.');
    } else {
      Alert.alert('Error', 'Please accept the terms and conditions to proceed.');
    }
  };

  return (
    <PaperProvider theme={theme}>
      <ScrollView contentContainerStyle={[styles.container, { color: backgroundColor }]}>
        <Text style={[styles.heading, { color: color }]}>Create Audition Post</Text>

        <View style={styles.formContainer}>
          <View
            style={{
              width: responsiveWidth(50),
              height: responsiveHeight(15),
              right: responsiveWidth(14.5),
              justifyContent: 'center',
              alignItems: 'center',
              borderWidth: 1,
              margin: responsiveHeight(1),
              top: responsiveHeight(-1),
              left: responsiveWidth(0.5),
              borderRadius: responsiveHeight(2),
            }}
          >
            <View style={{ width: responsiveWidth(10), height: responsiveHeight(5) }}>
              <TouchableOpacity
                onPress={edit_profile_pic}
                style={{
                  width: '500%',
                  height: '300%',
                  right: responsiveWidth(20),
                  top: responsiveHeight(-5),
                }}
              >
                {profilepic ? (
                  <Image
                    source={{ uri: profilepic.uri }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="stretch"
                  />
                ) : (
                  <View
                    style={{
                      alignItems: 'center',
                      top: responsiveHeight(4.5),
                      color: backgroundColor,
                    }}
                  >
                    <Image
                      source={Images.Filmhook_cameraicon}
                      style={{
                        width: '20%',
                        height: '50%',
                        top: responsiveHeight(5.4),
                        left: responsiveWidth(20),
                        color: backgroundColor,
                      }}
                      resizeMode="stretch"
                    />
                    <Text style={{ top: responsiveHeight(-3), fontSize: 18, color: color }}>
                      Upload Logo
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.boxContent2}>
            <ImageBackground
              style={styles.inputContainer}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <TextInput
                placeholder="Company Name"
                // placeholderTextColor={color}
                placeholderTextColor="black"
                onChangeText={text => setcompany(text)}
                value={Company}
                multiline
                style={{
                  overflow: 'scroll',

                  width: '96%',
                  color: 'black',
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
                  selectedValue={selectedAuditionTitle}
                  onValueChange={handleValueChange}
                >
                  <Picker.Item label="You Looking For Category" value={null} />
                  {auditionDetails.map(detail => (
                    <Picker.Item
                      key={detail.auditionDetailsId}
                      label={detail.auditionDetailsName}
                      value={detail.auditionDetailsId}
                    />
                  ))}
                </Picker>
              </View>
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
                  selectedValue={selectedSubCategory}
                  onValueChange={handleValueChangesub}
                >
                  <Picker.Item label="You Looking For SubCategory" value={null} />
                  {subCategories.map(item => (
                    <Picker.Item key={item.subId} label={item.subName} value={item.subId} />
                  ))}
                </Picker>
              </View>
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
                  selectedValue={selectedExperience}
                  onValueChange={itemValue => setSelectedExperience(itemValue)}
                >
                  <Picker.Item label="Experience" value={null} />
                  <Picker.Item label="Fresher" value="Fresher" />
                  <Picker.Item label="Experienced" value="Experienced" />
                </Picker>
              </View>
            </ImageBackground>
          </View>

          <View style={styles.boxContent2}>
            <ImageBackground
              style={styles.inputContainer}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <TextInput
                placeholder="Roles & responsibilties/500"
                // placeholderTextColor={color}
                color="black"
                onChangeText={handleTextChange}
                value={items}
                multiline
                placeholderTextColor="black"
                style={{
                  overflow: 'scroll',

                  width: '96%',
                  color: 'black',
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
              <TextInput
                placeholder="Full Address"
                // placeholderTextColor={color}
                placeholderTextColor="black"
                onChangeText={text => setAddress(text)}
                value={address}
                multiline
                style={{
                  overflow: 'scroll',

                  width: '96%',
                  color: 'black',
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
              <TextInput
                placeholder="Location URL"
                // placeholderTextColor={color}
                placeholderTextColor="black"
                onChangeText={text => setlocation(text)}
                value={Location}
                multiline
                style={{
                  overflow: 'scroll',

                  width: '96%',
                  color: 'black',
                }}
              />
            </ImageBackground>
          </View>

          <View
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: responsiveHeight(2),
            }}
          >
            <Text style={{ fontSize: responsiveFontSize(2), fontWeight: '400', color: 'black' }}>
              Choose your audition starting date and ending date
            </Text>
          </View>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: responsiveHeight(2),
              width: '100%',
            }}
          >
            <TouchableOpacity
              onPress={showStartDatePicker}
              style={{
                width: responsiveWidth(32),
                height: responsiveHeight(5),
                borderWidth: responsiveWidth(0.3),
                borderRadius: responsiveWidth(3),
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'row',
                columnGap: responsiveWidth(3),
              }}
            >
              <Text style={{ color: 'black', fontSize: responsiveFontSize(1.5) }}>
                {selectedStartDate ? selectedStartDate : 'YYYY-MM-DD'}
              </Text>
              <Image
                source={Images.calander_icon}
                style={{
                  width: responsiveWidth(6),
                  height: responsiveHeight(3),
                  right: responsiveWidth(2),
                }}
              />
            </TouchableOpacity>
            <DateTimePickerModal
              isVisible={isStartDatePickerVisible}
              mode="date"
              minimumDate={currentDate}
              onConfirm={handleStartDateConfirm}
              onCancel={hideStartDatePicker}
            />

            <TouchableOpacity
              onPress={showEndDatePicker}
              style={{
                width: responsiveWidth(32),
                height: responsiveHeight(5),
                borderWidth: responsiveWidth(0.3),
                borderRadius: responsiveWidth(3),
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'row',
                columnGap: responsiveWidth(3),
              }}
            >
              <Text style={{ color: 'black', fontSize: responsiveFontSize(1.5) }}>
                {selectedEndDate ? selectedEndDate : 'YYYY-MM-DD'}
              </Text>
              <Image
                source={Images.calander_icon}
                style={{
                  width: responsiveWidth(6),
                  height: responsiveHeight(3),
                  right: responsiveWidth(2),
                }}
              />
            </TouchableOpacity>
            <DateTimePickerModal
              isVisible={isEndDatePickerVisible}
              mode="date"
              minimumDate={selectedStartDate ? new Date(selectedStartDate) : currentDate}
              onConfirm={handleEndDateConfirm}
              onCancel={hideEndDatePicker}
            />
          </View>

          <View style={styles.checkboxContainer}>
            <CheckBox
              value={isChecked}
              onValueChange={setIsChecked}
              tintColors={{ true: '#4CAF50', false: '#999' }}
            />
            <Text style={styles.label}>I agree to the terms and conditions</Text>
          </View>

          <TouchableOpacity
            onPress={() => post()}
            disabled={!isChecked}
            style={[styles.submitButton, { backgroundColor: isChecked ? '#00A2E8' : '#999' }]}
          >
            {isLoading ? (
              <ActivityIndicator size={'small'} color={'white'} />
            ) : (
              <View style={{ alignItems: 'center' }}>
                <Text style={styles.submitText}>Post Audition</Text>
                <Text style={[styles.submitText, { fontSize: 14, opacity: 0.9 }]}>₹199 + tax</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
        {/*
        <TouchableOpacity style={{ backgroundColor: 'black', width: responsiveWidth(25), height: responsiveHeight(4), borderRadius: responsiveWidth(2), justifyContent: 'center', alignItems: 'center', left: responsiveWidth(23), bottom: responsiveHeight(4) }} onPress={() => post()}>
          {isLoading ? ( // Conditional rendering of activity indicator
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: responsiveHeight(2), }} >Post Ad</Text>)}
        </TouchableOpacity> */}
      </ScrollView>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: responsiveHeight(2),
  },
  heading: {
    fontSize: responsiveFontSize(3),
    fontWeight: 'bold',
    marginBottom: responsiveHeight(2),
    color: 'black',
  },
  formContainer: {
    width: '90%',
    flex: 1,
    // backgroundColor: "lightblue",
    // borderRadius: responsiveWidth(5),
    padding: responsiveWidth(5),

    alignItems: 'center',
    // borderWidth:responsiveWidth(0.5)
  },
  boxContent2: {
    height: responsiveHeight(7),
    width: responsiveWidth(86),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(3),
    borderRadius: responsiveWidth(3.2),
    borderWidth: responsiveWidth(0.3),
    color: 'black',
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
  },
  picker: {
    width: responsiveWidth(87),
    borderRadius: 8,
    height: responsiveHeight(7),
    borderCurve: responsiveWidth(2),
    color: '#333',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(2),
    // backgroundColor:'red',
  },

  scrollContainer: {
    flex: 1,
  },
  textInput: {
    width: '100%',
    padding: 8,
    color: 'black',
  },

  dataBox: {
    width: '80%',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    maxHeight: 200,
    overflow: 'scroll',
    marginBottom: responsiveHeight(3),
    color: 'black',
  },
  selectedItem: {
    backgroundColor: 'lightblue',
    padding: 5,
    margin: 2,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignSelf: 'center',
  },
  clearButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  clearButton: {
    position: 'absolute',
    right: 10,
    padding: 5,
    backgroundColor: 'red',
    borderRadius: 15,
  },
  item: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  selected: {
    backgroundColor: 'lightgray',
  },
  submitButton: {
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
    marginBottom: 20,
    left: responsiveWidth(28),
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
  },
  checkboxContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'center',
  },
  label: {
    marginLeft: 8,
    fontSize: 16,
  },
});

// //---------------------------------------------------------------//
