import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet } from 'react-native';
import { Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { CountryPicker } from 'react-native-country-codes-picker';
import { Images } from '../../constants/assetsImports';
import { Text, TouchableOpacity, View } from '../../components/themed';
import { TextInput } from 'react-native-paper';

const AddSecondMobileNumber = () => {
  const [newPhoneNumber, setNewPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState();
  const [show, setShow] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState();
  const [code, setCode] = useState('');

  const fetchNumber = async () => {
    const userId = await AsyncStorage.getItem('userId');
    try {
      const response = await privateAPI.get(`/user/getUserByUserId?userId=${userId}`);
      if (response.data.status === 1) {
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

  const ChangeNumberNew = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');

      if (!newPhoneNumber) {
        Alert.alert('Error', 'Please enter a phone number.');
        return;
      }

      await privateAPI.post('/user/updateSecondaryMobileNumber', {
        userId: userId,
        phoneNumber: newPhoneNumber,
        countryCode: countryCode,
      });

      Alert.alert(
        'Success',
        'New Mobile Number update successfully',
        [
          { text: 'OK', onPress: () => console.log('OK Pressed') },
        ],
        { cancelable: false },
      );
      fetchNumber();
    } catch (error) {
      console.log('Error:', error);
      Alert.alert('Error', 'An error occurred while changing the number.');
    }
  };


  return (
    <View style={styles.container}>
      <View style={styles.formContainer}>
        <View style={styles.headerImgContainer}>
          <Image style={{ height: responsiveHeight(12), width: responsiveWidth(87) }} source={Images.filmhook} resizeMode="stretch" />
        </View>
        <View style={styles.boxContent1}>

          <Text
            style={styles.codeText}
          >
            {code + ' ' + phoneNumber}
          </Text>
        </View>

        <View
          style={styles.countryCode}
        >
          <TouchableOpacity style={styles.flagContainer} onPress={() => setShow(true)}>
            <Text
              style={styles.countryCodeText}
            >
              {countryCode || `+${countryCode}`}
            </Text>
          </TouchableOpacity>

          {/* <TextInput
            mode="outlined"
            label="Enter New Number"
            activeOutlineColor="gray"
            placeholderTextColor="gray"
            value={newPhoneNumber}
            onChangeText={text => setNewPhoneNumber(text)}
            style={styles.input1}
            theme={{
              colors: {
                outline: 'transparent',
                primary: 'gray',
              },
            }}
          /> */}

          <TextInput
            mode="outlined"
            label="Enter New Number"
            activeOutlineColor="gray"
            placeholderTextColor="gray"
            value={newPhoneNumber}
            onChangeText={text => setNewPhoneNumber(text)}
            style={styles.input1}
            keyboardType="email-address"
            autoCapitalize="none"
            theme={{ colors: { outline: 'transparent' } }}
          />
        </View>

        {/* {showOtpField && (
          <View style={styles.otpBox}>
            <TextInput
              mode="outlined"
              label="Enter OTP"
              activeOutlineColor="gray"
              placeholderTextColor="gray"
              value={otp}
              onChangeText={text => setOtp(text)}
              style={styles.input}
              theme={{
                colors: {
                  outline: 'transparent',
                  primary: 'gray',
                },
              }}
            />
          </View>
        )} */}
        <View>
          <CountryPicker
            show={show}
            style={styles.countryPickerContainer}
            pickerButtonOnPress={item => {
              setCountryCode(item.dial_code);
              setShow(false);
            }}
          />
          <TouchableOpacity style={styles.resetButton} onPress={ChangeNumberNew}>
            <Text style={styles.resetButtonText}>Change Number</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  codeText: {
    borderColor: 'black',
    width: '90%',
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '500',
  },
  countryCode: {
    flexDirection: 'row',
    columnGap: responsiveWidth(2),
    alignItems: 'center'
  },
  boxContent1: {
    backgroundColor: '#fff',
    borderRadius: 5,
    marginVertical: 7,
    width: 350,
    height: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    alignSelf: 'center',
    justifyContent: 'center',
    paddingLeft: 25
  },
  countryCodeText: {
    color: 'gray',
    fontSize: responsiveFontSize(2),
    alignSelf: 'center',
    fontWeight: '500',
  },
  flagContainer: {
    width: responsiveWidth(20),
    height: 40,
    borderWidth: 0,
    borderColor: 'transparent',
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: responsiveWidth(1),
    marginRight: responsiveWidth(2),
    marginLeft: 1,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },

  input1: {
    borderColor: 'black',
    width: '60%',
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '500',
    height: 40,
    borderRadius: 5
  },

  countryPickerContainer: {
    height: 20,
    paddingLeft: 5,
    modal: {
      height: responsiveHeight(55),
      backgroundColor: 'white',
    },
  },
  formContainer: {
    width: '100%',
    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(3),
  },
  headerImgContainer: {
    height: responsiveHeight(7.5),
    width: responsiveWidth(85),
    marginBottom: responsiveHeight(5),
    justifyContent: 'center',
    alignItems: 'center',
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
