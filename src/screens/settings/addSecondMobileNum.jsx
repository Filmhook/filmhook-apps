import AsyncStorage from '@react-native-async-storage/async-storage';
import Feather from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { Alert, StyleSheet } from 'react-native';
import { CountryPicker } from 'react-native-country-codes-picker';
import {
  responsiveFontSize,
  responsiveHeight
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Modal, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
import AppHeader from '../settings/AppHeader';

const CountryItem = ({ item, name, onPress, color, backgroundColor }) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.itemContainer, { backgroundColor }]}
    >
      <Text style={styles.flag}>{item.flag}</Text>

      <Text style={[styles.dialCode, { color }]}>
        {item.dial_code}
      </Text>

      <Text style={[styles.countryName, { color }]}>
        {name}
      </Text>
    </TouchableOpacity>
  );
};

const COUNTRY_PHONE_LENGTH = {
  '+91': 10,
  '+94': 9,
  '+65': 8,
  '+66': 9,
  '+1': 10,
  '+977': 10,
  '+44': 10,
  '+33': 9,
  '+971': 9,
  '+973': 8,
  '+965': 8,
  '+968': 8,
  '+86': 11,
  '+84': 9,
  '+60': 9,
};

const AddSecondMobileNumber = () => {
  const navigation = useNavigation();
  const [newPhoneNumber, setNewPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [show, setShow] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [code, setCode] = useState('');
  console.log("code==============", code)
  const { backgroundColor, color } = useContext(ThemeContext);
  const [flag, setFlag] = useState(" ");
  const [successModal, setSuccessModal] = useState(false);
  const [userType, setUserType] = useState('');

  useEffect(() => {
    fetchNumber();
    fetchUserType();
  }, []);

  const fetchNumber = async () => {
    const userId = await AsyncStorage.getItem('userId');
    try {
      const response = await privateAPI.get(`/user/getUserByUserId?userId=${userId}`);
      if (response.data.status === 1) {
        const apiCode = response.data.data.countryCode;
        setPhoneNumber(response.data.data.phoneNumber);
        setCode(apiCode);
        setCountryCode(apiCode);
      }
    } catch (error) {
      console.error('fetchMobile number ', error);
    }
  };

  const fetchUserType = async () => {
    const storedUserType = await AsyncStorage.getItem('userType');
    if (storedUserType) setUserType(storedUserType);
  };

  const ChangeNumberNew = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');

      if (!newPhoneNumber) {
        Alert.alert('Error', 'Please enter a phone number.');
        return;
      }

      await privateAPI.post('/user/updateSecondaryMobileNumber', {
        userId,
        phoneNumber: newPhoneNumber,
        countryCode,
      });

      setSuccessModal(true);
      fetchNumber();
    } catch (error) {
      Alert.alert('Error', 'Something went wrong');
    }
  };

  const cleanNumber = phoneNumber?.replace(/\D/g, "");

  const getMaskedNumber = (number, countryCode) => {
    if (!number) return "";

    const totalLength =
      COUNTRY_PHONE_LENGTH[countryCode] || number.length;

    if (number.length < 3) return number;

    const first = number[0];
    const lastTwo = number.slice(-2);

    const starsCount = totalLength - 3;

    return first + "*".repeat(starsCount) + lastTwo;
  };

  const maskedNumber = getMaskedNumber(cleanNumber, code);

  return (
    <View style={styles.container}>
      <View style={styles.formContainer}>

        {/* HEADER */}
        <AppHeader
          logoSource={Images.Film_hook_old}
          userType={userType}
        />

        {/* TITLE */}
        <View style={styles.headerContainer}>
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

        {/* OLD NUMBER */}
        <View style={styles.boxContent1}>
          <Feather name="phone" size={20} color="#00A2E8" />
          <Text style={styles.codeText}>
            {code + ' ' + maskedNumber}
          </Text>
        </View>

        {/* INPUT ROW */}
        <View style={styles.countryCode}>

          {/* COUNTRY CODE */}
          <View style={styles.boxContent3}>
            <TouchableOpacity
              onPress={() => setShow(true)}
            >
              <View style={styles.row}>
                <Text>{flag}</Text>
                <Text style={styles.countryCodeText}>{countryCode}</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* INPUT */}
          <View style={styles.boxContent}>
            <TextInput
              placeholder="Enter Your New Mobile Number"
              value={newPhoneNumber}
              onChangeText={setNewPhoneNumber}
              style={[styles.input, { backgroundColor }]}
              keyboardType="phone-pad"
              maxLength={10}
            />
          </View>
        </View>

        {/* BUTTON */}
        <TouchableOpacity
          style={styles.resetButton}
          onPress={ChangeNumberNew}
        >
          <Text style={styles.resetButtonText}>Update Number</Text>
        </TouchableOpacity>

        <CountryPicker
          show={show}
          onBackdropPress={() => setShow(false)}

          style={{
            modal: {
              height: '50%',
              backgroundColor,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
            },
            textInput: {
              height: 40,
              borderRadius: 5,
              borderWidth: 1,
              borderColor: color,
              paddingLeft: 15,
              paddingRight: 8,
              marginBottom: 10,
              backgroundColor,
              color,
            },
          }}

          searchPlaceholder="Search country..."
          placeholderTextColor={color}

          itemTemplate={(props) => (
            <CountryItem
              {...props}
              color={color}
              backgroundColor={backgroundColor}
            />
          )}

          pickerButtonOnPress={(item) => {
            setCountryCode(item.dial_code);
            setFlag(item.flag);
            setShow(false);
          }}
        />
        {/* MODAL */}
        <Modal visible={successModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <Feather name="check-circle" size={60} color="#4CAF50" />
              <Text style={styles.modalTitle}>
                Mobile Number Updated Successfully
              </Text>
              <Text style={styles.modalDesc}>
                Your mobile number has been updated successfully.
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

      </View>
    </View>
  );
};

export default AddSecondMobileNumber;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },

  formContainer: {
    width: '90%',
    marginTop: responsiveHeight(3),
  },

  headerContainer: {
    marginTop: 20,
    alignItems: 'center',
  },

  passwordTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  securityHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00A2E8',
    marginLeft: 5,
  },

  subHeader: {
    marginTop: 10,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
  },

  boxContent1: {
    marginTop: 20,
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 6,
    elevation: 2,
  },

  codeText: {
    marginLeft: 10,
    fontSize: responsiveFontSize(1.6),
  },

  countryCode: {
    flexDirection: 'row',
    width: '100%',
    marginTop: 15,
    justifyContent: 'space-between',
  },

  boxContent3: {
    width: '25%',
    minWidth: 80,
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },

  boxContent: {
    width: '72%',
    borderRadius: 6,
    justifyContent: 'center',
    elevation: 2,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  countryCodeText: {
    fontSize: responsiveFontSize(1.7),
    marginLeft: 4,
  },

  input: {
    height: 42,
    paddingHorizontal: 12,
    fontSize: responsiveFontSize(1.5),
  },


  resetButton: {
    marginTop: 25,
    width: '60%',
    alignSelf: 'center',
    backgroundColor: '#00A2E8',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  resetButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    width: "85%",
    padding: 20,
    borderRadius: 10,
    alignItems: "center",
  },

  modalTitle: {
    fontWeight: "bold",
    marginTop: 10,
  },

  modalDesc: {
    textAlign: "center",
    marginVertical: 10,
  },

  modalButton: {
    backgroundColor: "#00A2E8",
    padding: 10,
    borderRadius: 5,
  },

  modalButtonText: {
    color: "#fff",
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
  },

  flag: {
    fontSize: 18,
  },

  dialCode: {
    marginLeft: 10,
    width: 60,
  },

  countryName: {
    marginLeft: 10,
    fontSize: 14,
  },
});