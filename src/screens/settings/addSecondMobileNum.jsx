import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { Alert, Image, StyleSheet } from 'react-native';
import { CountryPicker } from 'react-native-country-codes-picker';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Text, TouchableOpacity, View, TextInput } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';

const AddSecondMobileNumber = () => {
  const navigation = useNavigation();
  const [newPhoneNumber, setNewPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [show, setShow] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('+91');
  const [code, setCode] = useState('');
  const { backgroundColor, color } = useContext(ThemeContext);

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
      navigation.navigate("Settings")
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
        <View style={[styles.boxContent1, color]}>

          <Text
            style={styles.codeText}
          >
            {code + ' ' + phoneNumber}
          </Text>
        </View>

        <View
          style={styles.countryCode}
        >
          <View style={styles.boxContent3}>
            <TouchableOpacity  onPress={() => setShow(true)}>
              <Text
                style={[styles.countryCodeText, color]}
              >
                {countryCode || `+${countryCode}`}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.boxContent}>

            <TextInput
              mode="outlined"
              placeholder="Enter New Number"
              activeOutlineColor="gray"
              value={newPhoneNumber}
              onChangeText={text => setNewPhoneNumber(text)}
              style={[styles.input, { backgroundColor }]}
              maxLength={10}
              keyboardType="phone-pad"
              autoCapitalize="none"
              theme={{
                colors: {
                  outline: 'transparent',
                  placeholder: color,
                  text: color
                }
              }}
            />
          </View>
        </View>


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
    fontWeight: '500',
  },
  countryCode: {
    flexDirection: 'row',
    columnGap: responsiveWidth(2),
    alignItems: 'center'
  },
  input: {
    height: responsiveHeight(4.1),
    borderColor: 'none',
    width: '100%',
    fontSize: responsiveFontSize(1.7),
    fontWeight: '500',
    fontFamily: 'Quicksand-Medium',
    paddingHorizontal: 12,
    borderRadius: 20,
    justifyContent: 'center',
    // outlineStyle: { borderRadius: 8 },
  },
  boxContent: {
    marginVertical: 7,
    width: 250,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    borderRadius: 10,
    alignItems: 'center'
  },
  boxContent1: {
    marginVertical: 7,
    width: 350,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    borderRadius: 10,
    alignItems: 'center'
  },
  boxContent3: {
    marginVertical: 7,
    width: 100,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    borderRadius: 10,
    alignItems: 'center'
  },
  countryCodeText: {
    fontSize: responsiveFontSize(2),
    alignSelf: 'center',
    fontWeight: '500',
  },
  flagContainer: {
    width: responsiveWidth(20),
    height: 40,
    borderWidth: 0,
    borderColor: 'transparent',
    backgroundColor: 'transparent',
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
    backgroundColor: 'transparent',
    borderRadius: 5,
    marginVertical: 7,
    width: 250,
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
