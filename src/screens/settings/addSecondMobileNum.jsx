import AsyncStorage from '@react-native-async-storage/async-storage';
import Feather from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { Alert, Image, Modal, StyleSheet } from 'react-native';
import { CountryPicker } from 'react-native-country-codes-picker';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';

const AddSecondMobileNumber = () => {
  const navigation = useNavigation();
  const [newPhoneNumber, setNewPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [show, setShow] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [code, setCode] = useState('');
  const { backgroundColor, color } = useContext(ThemeContext);
  const [flag, setFlag] = useState(" ");
  const [successModal, setSuccessModal] = useState(false);
  const fetchNumber = async () => {
    const userId = await AsyncStorage.getItem('userId');
    try {
      const response = await privateAPI.get(`/user/getUserByUserId?userId=${userId}`);

      if (response.data.status === 1) {
        const apiCode = response.data.data.countryCode;

        setPhoneNumber(response.data.data.phoneNumber);
        setCode(apiCode);
        setCountryCode(apiCode);
        //   console.log("API Code:", apiCode);
        //   console.log("Matched Country:", country);
        //   const country = CountryPicker.getAllCountries().find(
        //     item => item.code === response.data.data.countryIso
        //   );

        //   if (country) {
        //     setFlag(country.flag);
        //   } else {
        //     setFlag("🌍"); 
        //   }
      }

    } catch (error) {
      console.error('fetchMobile number ', error);
    }
  };
  useEffect(() => {
    fetchNumber();
  }, []);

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

      setSuccessModal(true);
      fetchNumber();
    } catch (error) {
      console.log('Error:', error);
      Alert.alert('Error', 'An error occurred while changing the number.');
    }
  };
  const [userType, setUserType] = useState('');

  useEffect(() => {
    const fetchUserType = async () => {
      const storedUserType = await AsyncStorage.getItem('userType');
      if (storedUserType) {
        setUserType(storedUserType);
      }
    };
    fetchUserType();
  }, []);
  const maskedNumber =
    phoneNumber
      ? phoneNumber.charAt(0) + "*".repeat(phoneNumber.length - 1) + phoneNumber.slice(-2)
      : "";

  return (
    <View style={styles.container}>
      <View style={styles.formContainer}>
        <View style={styles.header}>
          <View style={styles.headerImgContainer}>
            <Image
              style={{
                height: responsiveHeight(17),
                width: responsiveWidth(87),
              }}
              source={Images.loginfilmhook}
              resizeMode="stretch"
            />
          </View>
          <View style={styles.userTypeContainer}>
            <Text style={styles.userTypeText}>{userType}</Text>
          </View>
        </View>
        <View style={styles.headerContainer}>
          <View style={styles.textContainer}>

            <View style={styles.passwordTitleRow}>
              <Feather name="phone-call" size={20} color="#00A2E8" />
              <Text style={styles.securityHeader}>
                Change Your Mobile Number
              </Text>
            </View>

            <Text style={styles.subHeader}>
              Keep your Film-hook account secure by updating your mobile number.
              If you change your number, update it here to continue receiving
              important security alerts and notifications.
            </Text>

          </View>
        </View>
        <View style={[styles.boxContent1, color]}>
          <Feather
            name="phone"
            size={20}
            color="#00A2E8"
            style={{ marginRight: 10 }}
          />
          <Text
            style={styles.codeText}
          >
            {code + ' ' + maskedNumber}
          </Text>
        </View>

        <View
          style={styles.countryCode}
        >
          <View style={styles.boxContent3}>
            <TouchableOpacity onPress={() => setShow(true)}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Text style={{ fontSize: 18 }}>{flag}</Text>
                <Text style={[styles.countryCodeText, color]}>
                  {countryCode}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.boxContent}>

            <TextInput
              mode="outlined"
              placeholder="Enter Your New Mobile Number"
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
        <Modal
          visible={successModal}
          transparent
          animationType="fade"
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>

              <Feather name="check-circle" size={60} color="#4CAF50" />

              <Text style={styles.modalTitle}>
                Mobile Number Updated Successfully
              </Text>

              <Text style={styles.modalDesc}>
                Your mobile number has been updated successfully.
                All future account notifications and security alerts
                will be sent to your new mobile number.
              </Text>

              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => {
                  setSuccessModal(false);
                  navigation.navigate("Settings");
                }}
              >
                <Text style={styles.modalButtonText}>OK</Text>
              </TouchableOpacity>

            </View>
          </View>
        </Modal>

        <View>
          <CountryPicker
            show={show}
            style={styles.countryPickerContainer}
            pickerButtonOnPress={item => {
              setCountryCode(item.dial_code);
              setFlag(item.flag);
              setShow(false);
            }}
          />
          <TouchableOpacity style={styles.resetButton} onPress={ChangeNumberNew}>
            <Text style={styles.resetButtonText}>Update Number</Text>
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
    elevation: 4,
    alignItems: 'center',
    paddingVertical: 3
  },
  boxContent1: {
    marginVertical: 7,
    width: 360,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    elevation: 4,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  boxContent3: {
    marginVertical: 7,
    width: 100,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    elevation: 4,
    alignItems: 'center'
  },
  countryCodeText: {
    fontSize: responsiveFontSize(2),
    alignSelf: 'center',
    fontWeight: '500',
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
  header: {
    marginTop: 15,
  },
  headerImgContainer: {
    height: responsiveHeight(7.5),
    width: responsiveWidth(85),
    marginBottom: responsiveHeight(5),
    justifyContent: 'center',
    alignItems: 'center',
  },
  userTypeContainer: {
    position: 'absolute',
    top: '70%',
    width: '83%',
    alignItems: 'flex-end',
  },
  userTypeText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#00a2e8',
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
  headerContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 25,
  },

  textContainer: {
    flex: 1,
  },

  subHeader: {
    marginTop: 5,
    fontSize: 13,
    lineHeight: 20,
  },
  passwordTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "center"
  },
  securityHeader: {
    fontSize: 19,
    fontWeight: "800",
    color: "#00A2E8",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    width: "85%",
    backgroundColor: "white",
    borderRadius: 8,
    padding: 20,
    alignItems: "center",
    elevation: 10,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 10,
    textAlign: "center",
  },

  modalDesc: {
    fontSize: 13,
    color: "#666",
    textAlign: "center",
    marginVertical: 10,
  },
  modalButton: {
    backgroundColor: "#00A2E8",
    paddingVertical: 10,
    paddingHorizontal: 40,
    borderRadius: 4,
    marginTop: 10,
  },
  modalButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default AddSecondMobileNumber;
