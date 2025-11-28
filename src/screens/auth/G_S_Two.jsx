import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Image,
  ImageBackground,
  TextInput,
  ScrollView,
  Alert,
  Linking,
  Modal,
  KeyboardAvoidingView,
} from 'react-native';

import { SelectList } from 'react-native-dropdown-select-list';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { CountryPicker, countryCodes } from 'react-native-country-codes-picker';
import CheckBox from '@react-native-community/checkbox';

import { getFirestore } from 'firebase/firestore';
import PublicAPI from '../../../api/publicAPI';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator } from 'react-native';
import privateAPI from '../../../api/privateAPI';
import { ThemeContext } from '../../../theme/ThemeProvider';
import { Images } from '../../../../src/constants/assetsImports';

export default function SignUpTwo() {
  const route = useRoute();
  const {
    name,
    birthPlace,
    livingPlace,
    selectedDate,
    selectedGender,
    middleName,
    lastName,
    Country,
  } = route.params;
  // console.log("Country42",  Country)

  const [mail, setMail] = useState('');
  const [showPassword, setShowPassword] = useState('');
  const [current, setCurrent] = useState('');
  const [Password, setPassword] = useState('');
  const [living, setLiving] = useState('');
  const [CPassword, setCPassword] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [number, setNumber] = useState('');
  const [show, setShow] = useState(false);
  const [otp, setOtp] = useState('');
  const [submitloading, submitsetLoading] = useState(false);
  const [submitloadingIndustry, submitsetLoadingIndustry] = useState(false);
  const [isOtpEntered, setIsOtpEntered] = useState(false);
  const [isMobileVerified, setIsMobileVerified] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);

  const [checked, setChecked] = useState(false);
  //const [selected, setSelected] = useState('');
  const navigation = useNavigation();

  const phonenumber = number;

  const handleCheckboxPress = () => {
    setChecked(!checked);
  };

  const handleNextPress = () => {
    if (checked) {
    } else {
      alert('Please agree to continue.');
    }
  };

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const validatePassword = input => {
    let newSuggestions = [];

    if (input.length < 8) {
      newSuggestions.push('-Password contains "0-9, A-Z, a-z, @-$"');
    }

    setSuggestions(newSuggestions);

    if (input.length == 0) {
      setStrength('Too Weak');
    } else if (input.length <= 3) {
      setStrength('Weak');
    } else if (input.length >= 3 && input.length <= 5) {
      setStrength('Moderate');
    } else if (input.length >= 5 && input.length < 8) {
      setStrength('Strong');
    } else {
      setStrength('Very Strong');
    }
  };

  const [suggestions, setSuggestions] = useState([]);
  const [strength, setStrength] = useState('');

  const handlePasswordChange = text => {
    setPassword(text);
  };

  const handlePressNav = () => {
    const emailRegex = /\S+@\S+\.\S+/;
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;

    if (
      Password.trim() === '' ||
      CPassword.trim() === '' ||
      mail.trim() === '' ||
      number.trim() === ''
    ) {
      alert('Mail, Password, Confirm Password and Mobile Number cannot be empty');
    } else if (!emailRegex.test(mail.trim())) {
      alert('Please enter a valid email address');
      return;
    } else if (!passwordRegex.test(Password.trim())) {
      alert('Password must contain "0-9, A-Z, a-z, @-$"');
      return;
    } else if (Password.trim().length < 8) {
      alert('Password must be at least 8 characters long');
    } else {
      if (Password === CPassword) {
        // Show confirmation alert for the mobile number
        handlePress();
      } else {
        alert('Password does not match the Confirm Password');
      }
    }
  };

  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setModalVisible(false);
    setLoading(true); // Set loading state to true when submitting

    const district = Country; // Assign the 'Country' variable to 'district'
    try {
      const response = await PublicAPI.post('/user/register', {
        firstName: name,
        lastName: lastName,
        middleName: middleName,
        email: mail,
        password: Password,
        userType: 'Public User',
        phoneNumber: phonenumber,
        district: district,
        dob: selectedDate,
        gender: selectedGender,
        livingPlace: livingPlace,
        birthPlace: birthPlace,
        countryCode: countryCode,
      });
      const userDetails = response.data.data.userDetails;
      console.log('submit', userDetails);
      const userId = userDetails.userId;
      console.log('submmited user id - ', userId);
      await AsyncStorage.setItem('userId', userId.toString());
      const storedId = await AsyncStorage.getItem('userId');
      // console.log('idddddddd', storedId);
      const mailId = userDetails.email;
      await AsyncStorage.setItem('mail', mailId);
      const strmail = await AsyncStorage.getItem('mail');
      console.log(strmail);
      Alert.alert(
        'Success', // Title of the alert
        'Mobile number registered', // Message below the title
        [
          { text: 'OK', onPress: () => console.log('OK Pressed') }, // Button options
        ],
        { cancelable: false }, // Optional: prevent dismissal by tapping outside
      );
      console.log(response.data.data.userDetails.userId);
      await AsyncStorage.setItem('userId', response.data.data.userDetails.userId?.toString());
      console.log('Registration successful:', response.data);
      setIsMobileVerified(true);
      // navigation.navigate('IndustryTwo')
    } catch (error) {
      if (error.response && error.response.status === 422) {
        // Email is already registered
        Alert.alert('Registration failed', 'Email is already registered.');
      } else {
        // Other errors
        Alert.alert('Registration failed');
        console.log('Registration failed:', error);
      }
    } finally {
      setLoading(false); // Set loading state to false after response received
    }
  };

  const emailOtp = async () => {
    welcomemsgPublic();
    submitsetLoading(true);
    try {
      if (!checked) {
        Alert.alert('Error', 'Please agree to continue');
        return;
      }

      const userId = await AsyncStorage.getItem('userId');
      console.log('getting email  - ', userId);
      const response = await PublicAPI.post(`/user/emailNotification`, {
        userId: userId,
      });
      Alert.alert('Otp sent to your email');
      console.log('email sent ', response.data);
      navigation.navigate('Otp_GS', { password: Password });
    } catch (error) {
      console.log(error);
    } finally {
      submitsetLoading(false); // Hide the activity indicator
    }
  };
  const welcomemsgPublic = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await PublicAPI.post(`/user/updateUserFlag`, {
        userId: userId,
        userFlag: true,
      });
    } catch (error) {
      console.log(error);
    }
  };
  const emailOtpIs = async () => {
    welcomemsgIndustry();
    submitsetLoadingIndustry(true);
    try {
      if (!checked) {
        Alert.alert('Error', 'Please agree to continue');
        return;
      }

      const userId = await AsyncStorage.getItem('userId');
      console.log('getting email id - ', mail);
      const response = await PublicAPI.post(`/user/emailNotification`, {
        userId: userId,
      });
      Alert.alert('Otp sent to your email');
      console.log('email sent ', response.data);
      navigation.navigate('Otp', { password: Password });
    } catch (error) {
      console.log(error);
    } finally {
      submitsetLoadingIndustry(false);
    }
  };

  ``;

  const welcomemsgIndustry = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await PublicAPI.post(`/user/updateUserFlag`, {
        userId: userId,
        userFlag: false,
      });
    } catch (error) {
      console.log(error);
    }
  };

  const TermConditionLink = async () => {
    const url = 'https://film-hookapps.com/terms-and-conditions';

    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open the URL. Please try again later.');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
      console.error(error);
    }
  };
  const PrivacyPolicyLink = async () => {
    const url = 'https://film-hookapps.com/privacy-policy';

    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open the URL. Please try again later.');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
      console.error(error);
    }
  };

  const handlePress = () => {
    // Open the custom modal for confirmation
    setModalVisible(true);
  };

  const verify = async () => {
    try {
      const response = await PublicAPI.post(`/user/verify`, {
        otp: otp,
      });
      Alert.alert('Mobile verified');
      console.log('Mobile verified', response.data);
      setIsMobileVerified(true); // Set mobile verified to true if OTP is successfully verified
    } catch (error) {
      Alert.alert('Invalid OTP');
      console.log('Error', error);
    }
  };

  const handlePhoneNumberChange = text => {
    setNumber(text);
  };

  const handleOtpChange = text => {
    setOTP(text);
    setIsOtpEntered(text.trim() !== '');
  };
  const { backgroundColor, color } = useContext(ThemeContext);
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView style={{ backgroundColor }}>
        <View style={styles.container}>
          <View style={styles.formContainer}>
            <Text style={styles.header}>STEP 2 </Text>

            <View
              style={{
                height: responsiveHeight(14),
                width: responsiveWidth(89),
                marginBottom: responsiveHeight(2),
                flexDirection: 'row',
                position: 'relative',
              }}
            >
              <Image
                style={{
                  height: responsiveHeight(15),
                  width: responsiveWidth(85),
                  alignSelf: 'center',
                  top: responsiveHeight(2),
                }}
                source={Images.FH_Logo}
                resizeMode="stretch"
              />

              <Text
                style={{
                  color: '#00A2E8',
                  fontWeight: 'bold',
                  position: 'absolute',
                  left: responsiveWidth(68),
                  top: responsiveHeight(15),
                }}
              >
                Public User
              </Text>
            </View>

            <View
              style={{
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: responsiveHeight(3),
              }}
            >
              <View style={styles.boxContent}>
                <ImageBackground
                  style={styles.inputContainer}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <TextInput
                    placeholder="ENTER YOUR EMAIL ID"
                    value={mail}
                    placeholderTextColor="black"
                    onChangeText={setMail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={{
                      color: '#000',
                      fontWeight: '500',
                      height: responsiveHeight(8.2),
                      width: responsiveWidth(85),
                      fontSize: responsiveFontSize(2),
                      paddingHorizontal: responsiveWidth(4),
                      // borderWidth:1,
                      borderRadius: responsiveWidth(3.2),
                    }}
                  />
                </ImageBackground>
              </View>

              <View style={styles.boxContent}>
                <ImageBackground
                  style={styles.inputContainer}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <TextInput
                    placeholder="PASSWORD"
                    maxLength={30}
                    placeholderTextColor="black"
                    value={Password}
                    onChangeText={text => {
                      //setPassword(text);
                      handlePasswordChange(text);
                      validatePassword(text);
                    }}
                    // onEndEditing={handlepress}

                    secureTextEntry={!showPassword} // Use secureTextEntry based on showPassword state
                    style={{
                      color: '#000',
                      fontWeight: '500',
                      height: responsiveHeight(8.2),
                      width: responsiveWidth(85),
                      fontSize: responsiveFontSize(2),
                      paddingHorizontal: responsiveWidth(4),
                      borderRadius: responsiveWidth(3.2),
                    }}
                  />
                  <TouchableOpacity
                    onPress={toggleShowPassword}
                    style={{
                      color: '#000',
                      position: 'absolute',
                      right: responsiveWidth(6),
                      height: responsiveHeight(2),
                      width: responsiveWidth(7),
                    }}
                  >
                    {/* {showPassword ? (
                    <Image
                      source={require('../../../Assets/SignIn&Up_And_Font/password_eye_show.png')}
                      style={{ width: '100%', height: '100%' }}
                    />
                  ) : (
                    <Image
                      source={require('../../../Assets/SignIn&Up_And_Font/eye.png')}
                      style={{ width: '100%', height: '100%' }}
                    />
                  )} */}
                  </TouchableOpacity>
                </ImageBackground>
              </View>

              <Text style={styles.suggestionsText}>
                {suggestions.map((suggestion, index) => (
                  <Text key={index}>
                    {suggestion}
                    {'\n'}
                  </Text>
                ))}
              </Text>

              <View style={styles.boxContent}>
                <ImageBackground
                  style={styles.inputContainer}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <TextInput
                    placeholder="CONFIRM PASSWORD"
                    value={CPassword}
                    placeholderTextColor="black"
                    onChangeText={setCPassword}
                    //  secureTextEntry={true}
                    secureTextEntry={!showPassword}
                    style={{
                      color: '#000',
                      fontWeight: '500',
                      height: responsiveHeight(8.2),
                      width: responsiveWidth(85),
                      fontSize: responsiveFontSize(2),
                      paddingHorizontal: responsiveWidth(4),

                      borderRadius: responsiveWidth(3.2),
                    }}
                  />
                </ImageBackground>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  right: responsiveWidth(22),
                }}
              >
                <CheckBox
                  value={showPassword}
                  onValueChange={toggleShowPassword}
                  tintColors={{ true: color, false: color }} // Sets the checkbox color
                  style={{ borderColor: color }}
                />
                <Text style={{ fontSize: responsiveFontSize(2), color: color }}>Show Password</Text>
              </View>

              {/* ROW: Country Code (20%) + Phone Input (80%) */}
              <View
                style={{
                  flexDirection: 'row',
                  marginTop: responsiveHeight(2),
                  width: responsiveWidth(90),
                  alignSelf: 'center',
                  columnGap: responsiveWidth(2),
                }}
              >
                {/* Country Code – 20% */}
                <View
                  style={{
                    width: responsiveWidth(18), // ~20%
                    height: responsiveHeight(6),
                    justifyContent: 'center',
                  }}
                >
                  <ImageBackground
                    style={{
                      flex: 1,
                      justifyContent: 'center',
                    }}
                    source={Images.Medium_B_User_Profile}
                    resizeMode="stretch"
                  >
                    <TouchableOpacity onPress={() => setShow(true)}>
                      <Text
                        style={{
                          color: '#000',
                          alignSelf: 'center',
                          fontSize: responsiveFontSize(2),
                          fontWeight: '500',
                        }}
                      >
                        +91
                      </Text>
                    </TouchableOpacity>
                  </ImageBackground>
                </View>

                {/* Phone Input – 80% */}
                <View
                  style={{
                    width: responsiveWidth(70), // remaining width
                    height: responsiveHeight(6),
                    justifyContent: 'center',
                  }}
                >
                  <ImageBackground
                    style={{ flex: 1, justifyContent: 'center' }}
                    source={Images.Medium_B_User_Profile}
                    resizeMode="stretch"
                  >
                    <TextInput
                      placeholder="PHONE NUMBER"
                      keyboardType="phone-pad"
                      placeholderTextColor="black"
                      value={number}
                      onChangeText={handlePhoneNumberChange}
                      style={{
                        width: '100%',
                        paddingHorizontal: responsiveWidth(4),
                        color: '#000',
                        fontSize: responsiveFontSize(2),
                        fontWeight: '500',
                      }}
                    />
                  </ImageBackground>
                </View>
              </View>

              {/* FULL-WIDTH CONFIRM BUTTON */}
              <View
                style={{
                  width: responsiveWidth(90),
                  alignSelf: 'center',
                  marginTop: responsiveHeight(2),
                }}
              >
                <TouchableOpacity
                  onPress={handlePressNav}
                  style={{
                    backgroundColor: '#00A2E8',
                    height: responsiveHeight(6),
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderRadius: responsiveWidth(2),
                    width: '100%', // full width
                  }}
                >
                  <Text
                    style={{
                      color: '#fff',
                      fontSize: responsiveFontSize(2.2),
                      fontWeight: '600',
                    }}
                  >
                    CONFIRM
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={emailOtpIs}
                style={[
                  styles.buttonIs,
                  !isMobileVerified && styles.disabledButton,
                  {
                    paddingVertical: responsiveHeight(1.5),
                    paddingHorizontal: responsiveWidth(5),
                    borderRadius: responsiveWidth(2),
                  },
                ]}
                disabled={!isMobileVerified}
              >
                {submitloadingIndustry ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text
                    style={{
                      color: 'white',
                      fontWeight: 'bold',
                      fontSize: responsiveFontSize(2.1),
                      textAlign: 'center',
                      lineHeight: responsiveFontSize(3),
                    }}
                  >
                    Get Verified{'\n'}as Industry User
                  </Text>
                )}
              </TouchableOpacity>

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: responsiveHeight(2),
                  paddingHorizontal: responsiveWidth(3),
                }}
              >
                <TouchableOpacity onPress={handleCheckboxPress}>
                  <View
                    style={{
                      width: responsiveWidth(6),
                      height: responsiveWidth(6),
                      borderWidth: responsiveWidth(0.5),
                      borderColor: color,
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: responsiveWidth(2),
                    }}
                  >
                    {checked && (
                      <Image
                        source={Images.greenTickmark_FilmHook}
                        style={{
                          height: responsiveHeight(3),
                          width: responsiveWidth(6),
                          bottom: responsiveHeight(0.8),
                          left: responsiveWidth(0.8),
                        }}
                      />
                    )}
                  </View>
                </TouchableOpacity>

                <View
                  style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}
                >
                  <Text
                    style={{ fontWeight: '500', fontSize: responsiveFontSize(1.8), color: color }}
                  >
                    I agree to the
                  </Text>
                  <TouchableOpacity onPress={TermConditionLink}>
                    <Text
                      style={{
                        color: '#00A2E8',
                        fontWeight: '500',
                        fontSize: responsiveFontSize(1.8),
                        marginHorizontal: responsiveWidth(1),
                      }}
                    >
                      Terms & Conditions
                    </Text>
                  </TouchableOpacity>
                  <Text
                    style={{ fontWeight: '500', fontSize: responsiveFontSize(1.8), color: color }}
                  >
                    and
                  </Text>
                  <TouchableOpacity onPress={PrivacyPolicyLink}>
                    <Text
                      style={{
                        color: '#00A2E8',
                        fontWeight: '500',
                        fontSize: responsiveFontSize(1.8),
                        marginLeft: responsiveWidth(1),
                      }}
                    >
                      Privacy Policy
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  columnGap: responsiveWidth(26),
                  marginTop: responsiveHeight(3),
                }}
              >
                <TouchableOpacity
                  onPress={() => navigation.goBack()}
                  style={{
                    // padding: 15,
                    borderRadius: responsiveWidth(2),
                    justifyContent: 'center',

                    alignItems: 'center',

                    borderWidth: responsiveWidth(0.4),
                    backgroundColor: 'black',
                    height: responsiveHeight(6),
                    width: responsiveWidth(30),
                  }}
                >
                  <Text
                    style={{
                      color: 'white',
                      fontWeight: 'bold',
                      textAlign: 'center',
                      fontSize: responsiveFontSize(2),
                      height: responsiveHeight(3),
                    }}
                  >
                    Back
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.nextButton, !isMobileVerified && styles.disabledButton]}
                  disabled={!isMobileVerified || loading} // Disable button if loading or not verified
                  onPress={emailOtp}
                >
                  {submitloading ? ( // Show ActivityIndicator when loading is true
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <Text
                      style={{
                        color: 'white',
                        fontWeight: 'bold',
                        textAlign: 'center',
                        fontSize: responsiveFontSize(2),
                        height: responsiveHeight(3),
                      }}
                    >
                      Submit
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
            <CountryPicker
              show={show}
              style={{
                height: 20,
                paddingLeft: 5,
                modal: {
                  height: responsiveHeight(55),
                  backgroundColor: 'white',
                },
                // General styles for picker items
                pickerItemTextStyle: {
                  color: 'black', // Ensure text is black
                  fontSize: 16, // Optional: Adjust font size if needed
                },
              }}
              pickerButtonOnPress={item => {
                setCountryCode(item.dial_code);
                setShow(false);
              }}
              pickerButtonTextStyle={{
                color: 'black', // Set the text color of the selected item
              }}
              searchBarStyle={{
                textInputStyle: {
                  color: 'black', // Ensure search bar text is black
                },
              }}
            />
          </View>
          <Modal
            visible={isModalVisible}
            transparent
            animationType="slide"
            onRequestClose={() => setModalVisible(false)}
          >
            <View style={styles.modalContainer}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Is this your mobile number?</Text>
                <Text style={styles.mobileNumber}>
                  {countryCode} {phonenumber}
                </Text>
                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    onPress={() => setModalVisible(false)}
                    style={styles.cancelButton}
                  >
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={submit} style={styles.okButton}>
                    <Text style={styles.okText}>OK</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // justifyContent: 'center',
    alignItems: 'center',
    // padding: responsiveWidth(3),
    // backgroundColor: '#F0F0F0',

    width: '100%',
    height: '100%',
  },
  verifyButton: {
    borderRadius: responsiveWidth(2),
    marginBottom: responsiveHeight(2),
    marginRight: responsiveWidth(-4),
    marginLeft: responsiveWidth(-13),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2d51c5',
    height: responsiveHeight(4),
    width: responsiveWidth(20),
    borderWidth: responsiveWidth(0),
    marginTop: responsiveHeight(1),
    left: responsiveWidth(17),
  },
  headerContainer: {
    height: responsiveHeight(25),
    width: responsiveWidth(35),
    bottom: responsiveHeight(1),
  },
  suggestionsText: {
    color: 'red',
    left: responsiveWidth(1.3),
    // bottom: responsiveHeight(1)
  },
  disabledButton: {
    opacity: 0.5, // Reduce opacity instead of changing background color
  },

  buttonIs: {
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#00A2E8',
    height: responsiveHeight(6),
    width: responsiveWidth(55),
    borderWidth: responsiveWidth(0.5),
    marginTop: responsiveHeight(2),
  },

  inputContainerPhn: {
    // justifyContent:'center',
    alignItems: 'center',
    margin: responsiveWidth(2),
    borderRadius: responsiveWidth(2),
    height: responsiveHeight(6),
    width: responsiveWidth(30),
  },
  changeinputContainer: {
    height: responsiveHeight(6.5),
    width: responsiveWidth(20),

    justifyContent: 'center',
    alignItems: 'center',
  },
  changenumber: {
    marginTop: 'auto',
    marginBottom: 'auto',

    height: responsiveHeight(6.5),
    width: responsiveWidth(38),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    overflow: 'hidden',
  },
  otpContainer: {
    marginTop: 'auto',
    marginBottom: 'auto',
    left: responsiveWidth(2),
    height: responsiveHeight(6.5),
    width: responsiveWidth(38),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    overflow: 'hidden',
  },

  boxContent: {
    height: responsiveHeight(8.3),
    width: responsiveWidth(85.1),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(2.2),
    //marginBottom: responsiveHeight(2),
    borderRadius: responsiveWidth(3.2),
    //  borderWidth: responsiveWidth(0.4),
    color: 'black',
  },
  boxContentConfirm: {
    height: responsiveHeight(8.3),
    width: responsiveWidth(85.1),
    justifyContent: 'center',
    alignItems: 'center',
    //  marginTop:responsiveHeight(1),
    marginBottom: responsiveHeight(1.5),
    borderRadius: responsiveWidth(3.2),
    // borderWidth: responsiveWidth(0.2),
    color: 'black',
  },
  boxContentPassword: {
    height: responsiveHeight(8.3),
    width: responsiveWidth(85.1),
    justifyContent: 'center',
    alignItems: 'center',
    //marginTop:responsiveHeight(1),
    marginBottom: responsiveHeight(1),
    borderRadius: responsiveWidth(3.2),
    // borderWidth: responsiveWidth(0.2),
    color: 'black',
  },

  inputLiving: {
    height: responsiveHeight(6),
    borderColor: 'black',
    width: '90%',
    fontSize: responsiveFontSize(2),
    // right: responsiveWidth(2),
    color: 'black',
    fontWeight: '500',
  },

  inputContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(8.4),
    width: responsiveWidth(86.7),
    margin: responsiveWidth(1),
    color: 'black',
    marginBottom: responsiveHeight(2),
    //resizeMode: 'cover',
  },
  formContainer: {
    width: '100%',
    // backgroundColor: '#F0F0F0',
    // height:'100%',

    padding: responsiveWidth(3),

    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(1),
    //borderWidth:2
  },
  titleContainer: {},
  countryPickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',

    //  borderWidth: responsiveWidth(0.4),
    //borderColor: 'gray',
    width: responsiveWidth(83),
    paddingHorizontal: responsiveWidth(4),
    borderRadius: responsiveWidth(2),
    height: responsiveHeight(5.5),
    backgroundColor: 'transparent',
  },
  nextButton: {
    backgroundColor: '#00A2E8',
    // padding: responsiveWidth(2.5),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    // alignSelf: 'center',
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    borderWidth: responsiveWidth(0.6),
    borderColor: 'black',
    //bottom: responsiveHeight(1.5)
  },
  header: {
    fontSize: responsiveFontSize(3),
    fontWeight: 'bold',
    marginBottom: responsiveHeight(1.6),
    color: '#00A2E8',
    fontFamily: 'ArianaVioleta-dz2K',
    textAlign: 'center',
    left: responsiveWidth(35),
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  button: {
    padding: 15,
    backgroundColor: '#007bff',
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    marginBottom: 10,
    textAlign: 'center',
    fontWeight: 'bold',
    color: 'blue',
  },
  mobileNumber: {
    fontSize: 16,
    color: 'blue',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  cancelButton: {
    flex: 1,
    padding: 10,
    marginRight: 5,
    backgroundColor: '#ccc',
    borderRadius: 5,
    alignItems: 'center',
  },
  cancelText: {
    color: '#000',
    fontWeight: 'bold',
  },
  okButton: {
    flex: 1,
    padding: 10,
    marginLeft: 5,
    backgroundColor: '#007bff',
    borderRadius: 5,
    alignItems: 'center',
  },
  okText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
