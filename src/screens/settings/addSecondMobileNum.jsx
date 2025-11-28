import React, { useContext, useEffect, useState } from 'react';
import { ImageBackground, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { Image } from 'react-native';
import { View, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import privateAPI from '../../api/privateAPI';
import { CountryPicker } from 'react-native-country-codes-picker';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from '../../../src/constants/assetsImports';

const AddSecondMobileNumber = () => {
  const navigation = useNavigation();
  const [newPhoneNumber, setNewPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState();
  const [show, setShow] = useState(false);
  const [otp, setOtp] = useState('');
  const [showOtpField, setShowOtpField] = useState(false);
  const { backgroundColor, color } = useContext(ThemeContext);

  const ChangeNumber = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');

      if (!newPhoneNumber) {
        Alert.alert('Error', 'Please enter a phone number.');
        return;
      }
      if (newPhoneNumber.length !== 10) {
        Alert.alert('Error', 'Enter a valid number.');
        return;
      }

      const response = await privateAPI.post('/user/addSecondaryMobileNo', {
        flag: 1,
        userId: userId,
        phoneNumber: newPhoneNumber,
      });

      console.log('Number added', response.data);
      Alert.alert('Success', response.data.message);
      setShowOtpField(true);
    } catch (error) {
      console.log('Error:', error);
      Alert.alert('Error', 'An error occurred while changing the number.');
    }
  };

  const [phoneNumber, setPhoneNumber] = useState();
  const [code, setCode] = useState('');
  const fetchNumber = async () => {
    const userId = await AsyncStorage.getItem('userId');
    try {
      const response = await privateAPI.get(`/user/getUserByUserId?userId=${userId}`);
      if (response.data.status === 1) {
        console.log('fetch mobile number');
        setPhoneNumber(response.data.data.phoneNumber);
        setCode(response.data.data.countryCode);
        setCountryCode(response.data.data.countryCode);
      }
    } catch (error) {
      console.error('fetchMobile number ', error);
    }
  };
  useEffect(() => {
    fetchNumber();
  }, [phoneNumber, code]);
  console.log('mobile number ', phoneNumber);

  const ChangeNumberNew = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');

      if (!newPhoneNumber) {
        Alert.alert('Error', 'Please enter a phone number.');
        return;
      }

      const response = await privateAPI.post('/user/updateSecondaryMobileNumber', {
        userId: userId,
        phoneNumber: newPhoneNumber,
        countryCode: countryCode,
      });

      console.log('Number added', response.data);
      Alert.alert(
        'Success', // Title of the alert
        'New Mobile Number update successfully', // Message below the title
        [
          { text: 'OK', onPress: () => console.log('OK Pressed') }, // Button options
        ],
        { cancelable: false }, // Optional: prevent dismissal by tapping outside
      );
      fetchNumber();
    } catch (error) {
      console.log('Error:', error);
      Alert.alert('Error', 'An error occurred while changing the number.');
    }
  };

  const verifyOtp = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      console.log('userotp', userId);
      if (!otp) {
        Alert.alert('Error', 'Please enter OTP.');
        return;
      }

      const response = await privateAPI.post('user/verifyOtps', {
        flag: 1,
        userId: userId,
        phoneNumber: newPhoneNumber,
        otp: otp,
      });

      console.log('OTP verified', response.data);
      Alert.alert('Success', 'OTP verified successfully');
      // Navigate to another screen or perform other actions after OTP verification
    } catch (error) {
      console.log('Error:', error);
      Alert.alert('Error', 'An error occurred while verifying OTP.');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={[styles.formContainer, { backgroundColor }]}>
        <View style={styles.headerContainer}>
          <Image
            style={{
              height: responsiveHeight(25),
              width: responsiveWidth(35),
              alignSelf: 'center',
            }}
            source={Images.FH_logos}
            resizeMode="stretch"
          />
        </View>
        <View
          style={{
            height: responsiveHeight(8),
            width: responsiveWidth(89),
            marginBottom: responsiveHeight(2),
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Image
            style={{ height: responsiveHeight(7), width: responsiveWidth(87) }}
            source={Images.Film_hook}
            resizeMode="stretch"
          />
        </View>
        <View></View>
        <View style={styles.boxContent}>
          <ImageBackground
            style={styles.inputContainer}
            source={Images.Medium_B_User_Profile}
            resizeMode="stretch"
          >
            <Text
              style={{
                borderColor: 'black',
                width: '90%',
                fontSize: responsiveFontSize(2),
                color: 'black',
                fontWeight: '500',
              }}
            >
              {code + ' ' + phoneNumber}
            </Text>
          </ImageBackground>
        </View>

        <View
          style={{
            flexDirection: 'row',
            width: responsiveWidth(85),
            columnGap: responsiveWidth(3.5),
          }}
        >
          <TouchableOpacity onPress={() => setShow(true)}>
            <ImageBackground
              style={styles.changeinputContainer}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <Text
                style={{
                  color: 'gray',
                  fontSize: responsiveFontSize(2),

                  alignSelf: 'center',
                  fontWeight: '500',
                }}
              >
                {countryCode || `+${countryCode}`}
              </Text>
            </ImageBackground>
          </TouchableOpacity>

          <ImageBackground
            style={styles.enterNewNumber}
            source={Images.Medium_B_User_Profile}
            resizeMode="stretch"
          >
            <TextInput
              style={styles.input}
              placeholder="Enter New Number"
              placeholderTextColor="black"
              value={newPhoneNumber}
              onChangeText={text => setNewPhoneNumber(text)}
            />
          </ImageBackground>
        </View>

        {showOtpField && (
          <View style={styles.boxContent}>
            <ImageBackground
              style={styles.inputContainer}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <TextInput
                style={styles.input}
                placeholder="Enter OTP"
                placeholderTextColor="black"
                value={otp}
                onChangeText={text => setOtp(text)}
              />
            </ImageBackground>
          </View>
        )}

        <CountryPicker
          show={show}
          style={{
            height: 20,
            paddingLeft: 5,
            modal: {
              height: responsiveHeight(55),
              backgroundColor: 'white',
            },
          }}
          pickerButtonOnPress={item => {
            setCountryCode(item.dial_code);
            setShow(false);
          }}
        />

        {/* {!showOtpField ? (
                    <TouchableOpacity
                        style={styles.resetButton}
                        onPress={ChangeNumber}>
                        <Text style={styles.resetButtonText}>Change Number</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={styles.resetButton}
                        onPress={verifyOtp}>
                        <Text style={styles.resetButtonText}>Verify OTP</Text>
                    </TouchableOpacity>
                )} */}
        <TouchableOpacity style={styles.resetButton} onPress={ChangeNumberNew}>
          <Text style={styles.resetButtonText}>Change Number</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    width: '100%',
    height: '100%',
  },
  headerContainer: {
    height: responsiveHeight(25),
    width: responsiveWidth(35),
  },
  boxContent: {
    height: responsiveHeight(8),
    width: responsiveWidth(85.1),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
    borderRadius: responsiveWidth(3.2),
    borderWidth: responsiveWidth(0.3),
    color: 'black',
  },
  changeinputContainer: {
    width: responsiveWidth(22),
    height: responsiveHeight(8.3),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: responsiveWidth(2),
  },
  enterNewNumber: {
    width: responsiveWidth(60),
    height: responsiveHeight(8.4),
    justifyContent: 'center',
    paddingLeft: responsiveWidth(2),
  },
  inputContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(8.4),
    width: responsiveWidth(86.7),
    margin: responsiveWidth(1),
    color: 'black',
    resizeMode: 'cover',
  },
  header: {
    color: '#3545ec',
    fontFamily: 'Italic-trial',
    fontSize: responsiveFontSize(3),
    fontWeight: '500',
  },
  input: {
    height: responsiveHeight(6),
    borderColor: 'black',
    width: '90%',
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '500',
  },
  formContainer: {
    width: '100%',
    backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(3),
  },
  signInButtonText: {
    color: 'blue',
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  backTopic: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
  },
  resetButton: {
    backgroundColor: '#00A2E8',
    borderRadius: responsiveWidth(2),
    padding: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    top: responsiveHeight(2),
    marginTop: responsiveHeight(2),
    width: responsiveWidth(45),
  },
  resetButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
  },
});

export default AddSecondMobileNumber;
