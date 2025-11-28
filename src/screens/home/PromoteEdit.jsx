import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';

import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StyleSheet,
  Button,
  Modal,
  Alert,
  FlatList,
  NativeEventEmitter,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import SectionedMultiSelect from 'react-native-sectioned-multi-select';
import Icon from '@react-native-vector-icons/material-design-icons'; // Import the Icon component
import privateAPI from '../../../api/privateAPI';

import Video from 'react-native-video';
import Slider from '@react-native-community/slider';
import RenderVideo from '../../RenderVideo';
import CheckBox from '@react-native-community/checkbox';
import PayUBizSdk from 'payu-non-seam-less-react';
import { sha512 } from 'js-sha512';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PermissionsAndroid } from 'react-native';
import axios from 'axios';
// import { transliterate } from "transliteration";
import transliterate from '@sindresorhus/transliterate';
import { pinyinPro } from 'pinyin-pro'; // ✅ Use this for Chinese
import { toHepburn } from 'hepburn';
import { franc } from 'franc-all';
import { ThemeContext } from '../../../theme/ThemeProvider';

// Function to detect and transliterate text properly
const transliterateText = text => {
  if (!text) return ''; // Avoid errors for empty text

  const detectedLang = franc(text); // Detect the language
  console.log('Detected Language:', detectedLang);

  if (detectedLang === 'ara') {
    return transliterate(text); // Arabic to English
  } else if (detectedLang === 'cmn') {
    return pinyinPro(text); // ✅ Chinese to Pinyin
  } else if (detectedLang === 'jpn') {
    return toHepburn(text); // Japanese to Hepburn
  } else {
    return transliterate(text); // Default transliteration for all other languages
  }
};

export default function PromoteEdit() {
  const navigation = useNavigation();
  const [selectedDays, setSelectedDays] = useState(1);
  const [inventoryCount, setInventoryCount] = useState(0);
  const [textInputValue, setTextInputValue] = useState('');
  //  const [modalVisible, setModalVisible] = useState(false);
  const [modalVisibleDate, setModalVisibleDate] = useState(false);
  const [textInputDate, setTextInputDate] = useState('');

  const [numberOfPeople, setNumberOfPeople] = useState(0);
  const [numberOfPeopleStart, setNumberOfPeopleStart] = useState(0);
  const [images, setImages] = useState([]);

  const [step, setSteps] = useState();
  const route = useRoute();
  const { backgroundColor, color } = useContext(ThemeContext);

  const customValues = [
    80, 120, 140, 180, 200, 250, 300, 350, 400, 500, 550, 650, 700, 750, 800, 1000, 1500, 2000,
    2500, 5000, 7500, 10000,
  ];

  const [sliderIndex, setSliderIndex] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [manualAmount, setManualAmount] = useState('');
  const [amount, setAmount] = useState(customValues[0]);

  const handleSliderChange = index => {
    const closest = customValues[Math.round(index)];
    setSliderIndex(customValues.indexOf(closest));
    setAmount(closest); // Set amount based on slider
  };

  const handleManualInput = () => {
    const value = parseFloat(manualAmount) || 0;

    // Set exact manual amount directly
    setAmount(value);

    // Match the slider with the closest value in customValues
    const closest = customValues.reduce((prev, curr) =>
      Math.abs(curr - value) < Math.abs(prev - value) ? curr : prev,
    );
    setSliderIndex(customValues.indexOf(closest));

    setModalVisible(false);
  };
  const formatReach = value => (value % 1 === 0 ? value.toFixed(0) : value.toFixed(1));

  const startReach = formatReach(amount / 0.53 / 100);
  const endReach = formatReach(amount / 0.19 / 100);

  const countriesData = [
    { name: 'India' },
    { name: 'Afghanistan' },
    { name: 'Albania' },
    { name: 'Algeria' },
    { name: 'Andorra' },
    { name: 'Angola' },
    { name: 'Antigua & barbuda' },
    { name: 'Argentina' },
    { name: 'Armenia' },
    { name: 'Australia' },
    { name: 'Austria' },
    { name: 'Azerbaijan' },
    { name: 'Bahamas' },
    { name: 'Bahrain' },
    { name: 'Bangladesh' },
    { name: 'Barbados' },
    { name: 'Belarus' },
    { name: 'Belgium' },
    { name: 'Belize' },
    { name: 'Benin' },
    { name: 'Bhutan' },
    { name: 'Bolivia' },
    { name: 'Bosnia & herzegovina' },
    { name: 'Botswana' },
    { name: 'Brazil' },
    { name: 'Brunei' },
    { name: 'Bulgaria' },
    { name: 'Burkina Faso' },
    { name: "Côte D'ivoire" },
    { name: 'Cape Verde' },
    { name: 'Cambodia' },
    { name: 'Cameroon' },
    { name: 'Canada' },
    { name: 'Central Africa' },
    { name: 'Chad' },
    { name: 'Chile' },
    { name: 'China' },
    { name: 'Colombia' },
    { name: 'Comoros' },
    { name: 'Congo' },
    { name: 'Costa Rica' },
    { name: 'Cuba' },
    { name: 'Cyprus' },
    { name: 'Czechia(Czech Republic)' },
    { name: 'Congo(Kinshasa)' },
    { name: 'Denmark' },
    { name: 'Djibouti' },
    { name: 'Dominica' },
    { name: 'Dominican Republic' },
    { name: 'Ecuador' },
    { name: 'Egypt' },
    { name: 'El Salvador' },
    { name: 'Equatorial Guinea' },
    { name: 'Eritrea' },
    { name: 'Estonia' },
    { name: 'Eswatini' },
    { name: 'Ethiopia' },
    { name: 'Fiji' },
    { name: 'Finland' },
    { name: 'France' },
    { name: 'Gabon' },
    { name: 'Gambia' },
    { name: 'Georgia' },
    { name: 'Germany' },
    { name: 'Ghana' },
    { name: 'Greece' },
    { name: 'Grenada' },
    { name: 'Guatemala' },
    { name: 'Guinea' },
    { name: 'Guinea-bissau' },
    { name: 'Guyana' },
    { name: 'Holy See' },
    { name: 'Honduras' },
    { name: 'Hungary' },
    { name: 'Iceland' },
    { name: 'Indonesia' },
    { name: 'Iran' },
    { name: 'Iraq' },
    { name: 'Ireland' },
    { name: 'Israel' },
    { name: 'Italy' },
    { name: 'Jamaica' },
    { name: 'Japan' },
    { name: 'Jordan' },
    { name: 'Kazakhstan' },
    { name: 'Kenya' },
    { name: 'Kiribati' },
    { name: 'Kuwait' },
    { name: 'Kyrgystan' },
    { name: 'Laos' },
    { name: 'Latvia' },
    { name: 'Lebanon' },
    { name: 'Lesotha' },
    { name: 'Liberia' },
    { name: 'Libya' },
    { name: 'Liechtenstein' },
    { name: 'Lithuania' },
    { name: 'Luxembourg' },
    { name: 'Madagascar' },
    { name: 'Malawi' },
    { name: 'Malasia' },
    { name: 'Maldives' },
    { name: 'Mali' },
    { name: 'Malta' },
    { name: 'Marshall Islands' },
    { name: 'Mauritania' },
    { name: 'Mauritius' },
    { name: 'Mexico' },
    { name: 'Micronesia' },
    { name: 'Moldova' },
    { name: 'Monaco' },
    { name: 'Mongolia' },
    { name: 'Montenegro' },
    { name: 'Mozambique' },
    { name: 'Myanmar' },
    { name: 'Nambia' },
    { name: 'Nauru' },
    { name: 'Nepal' },
    { name: 'Netherland' },
    { name: 'New Zealand' },
    { name: 'Nicaragua' },
    { name: 'Niger' },
    { name: 'Nigeria' },
    { name: 'North Korea' },
    { name: 'North Macedonia' },
    { name: 'Norway' },
    { name: 'Oman' },
    { name: 'Pakistan' },
    { name: 'Palau' },
    { name: 'Palestine' },
    { name: 'Panama' },
    { name: 'Papua New Guinea' },
    { name: 'Paraguay' },
    { name: 'Peru' },
    { name: 'Philippines' },
    { name: 'Poland' },
    { name: 'Portugal' },
    { name: 'Qatar' },
    { name: 'Romania' },
    { name: 'Russia' },
    { name: 'Rwanda' },
    { name: 'Saint Kitts & Nevis' },
    { name: 'Saint Lucia' },
    { name: 'Saint Vincent & The Granadines' },
    { name: 'Samoa' },
    { name: 'San Marino' },
    { name: 'Sao Tome & Principe' },
    { name: 'Saudi Arabia' },
    { name: 'Senegal' },
    { name: 'Serbia' },
    { name: 'Seychelles' },
    { name: 'Sierra Leone' },
    { name: 'Singapore' },
    { name: 'Slovakia' },
    { name: 'Slovenia' },
    { name: 'Solomon Islands' },
    { name: 'South Africa' },
    { name: 'South Korea' },
    { name: 'South Sudan' },
    { name: 'Spain' },
    { name: 'Sri Lanka' },
    { name: 'Sudan' },
    { name: 'Suriname' },
    { name: 'Sweden' },
    { name: 'Switzerland' },
    { name: 'Syria' },
    { name: 'Tajikistan' },
    { name: 'Tanzania' },
    { name: 'Thailand' },
    { name: 'Timor-leste' },
    { name: 'Togo' },
    { name: 'Tonga' },
    { name: 'Trinidad & Tobago' },
    { name: 'Tunisia' },
    { name: 'Turkey' },
    { name: 'Turkmenistan' },
    { name: 'Tuvalu' },
    { name: 'United Arab Emirates' },
    { name: 'United Kingdom' },
    { name: 'United States Of America' },
    { name: 'Uruguay' },
    { name: 'Uzbekistan' },
    { name: 'Vanuatu' },
    { name: 'Venezuela' },
    { name: 'Vietnam' },
    { name: 'Yemen' },
    { name: 'Zambia' },
    { name: 'Zimbabwe' },
    { name: 'Mormon' },
    { name: 'U.K England' },
    { name: 'Taiwan' },
  ];
  const [selectedCountries, setSelectedCountries] = useState([]);

  const onSelectedItemsChange = selectedItems => {
    setSelectedCountries(selectedItems);

    //console.log(selectedCountries)
  };

  const CustomChipsRenderer = ({ selectedItems, onRemoveItem }) => {
    return (
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          left: responsiveWidth(3),
        }}
      >
        {selectedItems.map(item => (
          <TouchableOpacity
            key={item}
            onPress={() => removeSelectedItem(item)}
            style={{
              backgroundColor: 'lightblue',
              borderRadius: responsiveWidth(1.2),
              padding: responsiveWidth(2),
              margin: responsiveWidth(1),
            }}
          >
            <Text
              style={{
                color: 'black',
                fontWeight: '600',
                fontSize: responsiveFontSize(1.9),
              }}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const removeSelectedItem = item => {
    const updatedSelectedCountries = selectedCountries.filter(
      selectedItem => selectedItem !== item,
    );
    setSelectedCountries(updatedSelectedCountries);
  };

  const handleManualInputDate = value => {
    const numericdate = parseFloat(textInputDate);
    if (!isNaN(numericdate)) {
      setSelectedDays(numericdate);
    }
  };

  const handleSliderChangeDays = value => {
    // Update selected days based on the slider's value (from 1 to 30)
    setSelectedDays(Math.round(value)); // Rounds to the nearest integer
  };

  const handlePromote = async () => {
    try {
      // const id = await AsyncStorage.getItem('id');
      const response = await privateAPI.post(`/promote/addPromote`, {
        amount: totalCost,
        numberOfDays: selectedDays,
        cgst: gstcalculation,
        sgst: gstcalculation,
        price: totalCost,
        startDate: '2024-03-15',
        endDate: '2024-03-22',
        country: selectedCountries,
        promoteId: promotionId,
      });
      console.log('id from route', id);
      console.log('posted', response.data);
      // Alert.alert('Promoted');
      handlePayU();
    } catch (error) {
      console.log('Error response:', error.response); // Log the error response
      console.log(inventoryCount, selectedDays, gstcalculation, totalCost, id, selectedCountries);
      if (error.response) {
        console.log('Status:', error.response.status);
        console.log('Data:', error.response.data);
        console.log('Headers:', error.response.headers);
      }
    }
  };

  const handlePayU = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const userName = await AsyncStorage.getItem('username');
      const mail = await AsyncStorage.getItem('mail');

      // Generate a unique transaction ID
      const txnid = new Date().getTime().toString();

      // Fetch the payment key & salt from API
      const response = await privateAPI.post(`/payment/savePayment`, {
        txnid: txnid,
        amount: totalCost.toFixed(2),
        productinfo: 'VideoPost',
        firstname: userName,
        email: mail,
        userId: Number(userId),
        postId: promotionId,
      });

      console.log('amount ', totalCost.toFixed(2));
      const key = response.data.data.paymentkey;
      const salt = response.data.data.salt;

      if (!key || !salt) {
        console.error('Error: Missing key or salt from API response');
        return; // Prevent execution if key or salt is missing
      }

      // Set key & salt before proceeding
      setKey(key);
      setMerchantSalt(salt);

      lunchPayUPayment(key, salt); // Call the function after key & salt are updated
    } catch (error) {
      console.log('Error response:', error);
      if (error.response) {
        console.log('Status:', error.response.status);
        console.log('Data:', error.response.data);
        console.log('Headers:', error.response.headers);
      }
    }
  };

  const updatePromoteStatusSuccess = async () => {
    try {
      const response = await privateAPI.post(`/promote/updatePromoteStatus`, {
        postId: id,
        promoteFlag: true,
        promoteStatus: true,
      });
      console.log('successfully updated promote status', response.data);
      sendMailOnSuccess();
    } catch (error) {
      console.error('error updadting promote status', error);
    }
  };
  const updatePromoteStatusFailed = async () => {
    try {
      const response = await privateAPI.post(`/promote/updatePromoteStatus`, {
        postId: id,
        promoteFlag: false,
        promoteStatus: false,
      });
      console.log(id);
      console.log('successfully updated promote status', response.data);
    } catch (error) {
      console.error('error updadting promote status', error);
    }
  };
  const sendMailOnSuccess = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await privateAPI.post(`/payment/emailSend`, {
        userId: userId,
        promoteId: promotionId,
      });

      navigation.navigate('Homecontents');
    } catch (error) {
      console.log(error);
    }
  };
  const sendMailOnPending = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await privateAPI.post(`/payment/promotionPending`, {
        userId: userId,
        promoteId: promotionId,
      });
      console.log('resposen', response.data);
    } catch (error) {
      console.log(error);
    }
  };
  const sendMailOnCancel = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await privateAPI.post(`/payment/promotionFailed`, {
        userId: userId,
        promoteId: promotionId,
      });
      console.log('resposen', response.data);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    const fetchData = async () => {
      try {
        const mail = (await AsyncStorage.getItem('mail')) ?? '';
        const userName = (await AsyncStorage.getItem('username')) ?? '';
        const mobileNumber = (await AsyncStorage.getItem('mobileNumber')) ?? '';
        const livingPlace = (await AsyncStorage.getItem('livingPlace')) ?? '';

        console.log('Mail from AsyncStorage:', mail);
        console.log('Living location from AsyncStorage:', livingPlace);
        console.log('Username from AsyncStorage:', userName);

        setEmail(mail);
        setFirstName(userName);
        setPhone(mobileNumber);
        setLivingLocation(livingPlace);
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    fetchData();
  }, []);

  const [key, setKey] = useState('');
  const [merchantSalt, setMerchantSalt] = useState('');

  // const [amount, setAmount] = useState('1');
  const [productInfo, setProductInfo] = useState('Film-hook Apps');
  const [firstName, setFirstName] = useState('');
  const [livingLocation, setLivingLocation] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const englishFirstName = transliterateText(firstName);
  const englishLivingLocation = transliterateText(livingLocation);

  console.log('English First Name:', englishFirstName);
  console.log('English Living Location:', englishLivingLocation);

  const [ios_surl, setIosSurl] = useState('https://success-nine.vercel.app');
  const [ios_furl, setIosFurl] = useState('https://failure-kohl.vercel.app');
  const [environment, setEnvironment] = useState(0 + '');
  const [android_surl, setAndroidSurl] = useState('https://success-nine.vercel.app');
  const [android_furl, setAndroidFurl] = useState('https://failure-kohl.vercel.app');

  const [udf1, setUdf1] = useState('udf1s');
  const [udf2, setUdf2] = useState('udf2');
  const [udf3, setUdf3] = useState('udf3');
  const [udf4, setUdf4] = useState('udf4');
  const [udf5, setUdf5] = useState('udf5');

  const [showCbToolbar, setShowCbToolbar] = useState(true);
  const [primaryColor, setPrimaryColor] = useState('#4c31ae');

  const [secondaryColor, setSecondaryColor] = useState('#022daf');
  const [merchantName, setMerchantName] = useState('FilmHooks');
  const [merchantLogo, setMerchantLogo] = useState('');

  const [cartDetails, setCartDetails] = useState([
    { Order: 'Promote' },
    { 'Company Name': 'Film-hook Apps' },
  ]);
  const [paymentModesOrder, setPaymentModesOrder] = useState([
    { UPI: 'TEZ' }, // Google Pay (formerly Tez)
    { UPI: 'UPI' },
    { UPI: 'PHONEPE' },
    { UPI: 'PAYTM' },
    { UPI: 'BHIM' }, // BHIM UPI app
    { UPI: 'GPay' }, // Google Pay
    { Wallets: 'PAYTM' },
    { EMI: '' },
    { Wallets: 'PHONEPE' },
  ]);

  const [surePayCount, setSurePayCount] = useState(1);
  const [merchantResponseTimeout, setMerchantResponseTimeout] = useState(10000);
  const [autoApprove, setAutoApprove] = useState(true);
  const [merchantSMSPermission, setMerchantSMSPermission] = useState(true);
  const [showExitConfirmationOnCheckoutScreen, setShowExitConfirmationOnCheckoutScreen] =
    useState(true);
  const [showExitConfirmationOnPaymentScreen, setShowExitConfirmationOnPaymentScreen] =
    useState(true);

  const [autoSelectOtp, setAutoSelectOtp] = useState(true);
  const [userCredential, setUserCredential] = useState('umang:arya');
  const [hash, setHash] = useState('');

  requestSMSPermission = async () => {
    try {
      const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECEIVE_SMS, {
        title: 'PayU SMS Permission',
        message: 'Pay  U Demo App needs access to your sms to autofill OTP on Bank Pages ',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      });
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        console.log('SMS Permission Granted!');
      } else {
        console.log('SMS Permission Denied');
      }
    } catch (err) {
      console.warn(err);
    }
  };
  displayAlert = (title, value) => {
    Alert.alert(title, value);
  };
  onPaymentSuccess = e => {
    console.log(e.merchantResponse);
    console.log(e.payuResponse);
    updatePromoteStatusSuccess();
    displayAlert('Payment success');
  };

  onPaymentFailure = e => {
    console.log(e.merchantResponse);
    console.log(e.payuResponse);
    updatePromoteStatusFailed();
    sendMailOnPending();
    displayAlert('onPaymentFailure', JSON.stringify(e));
  };

  onPaymentCancel = e => {
    console.log('onPaymentCancel isTxnInitiated -' + e);
    updatePromoteStatusFailed();
    sendMailOnCancel();
    displayAlert('onPaymentCancel', JSON.stringify(e));
  };

  onError = e => {
    displayAlert('onError', JSON.stringify(e));
    console.log(e);
  };

  calculateHash = data => {
    console.log('data', data);
    var result = sha512(data);
    console.log('result', result);
    return result;
  };

  sendBackHash = (hashName, hashData) => {
    var hashValue = calculateHash(hashData);
    var result = { [hashName]: hashValue };
    console.log(' result 2', result);
    PayUBizSdk.hashGenerated(result);
  };
  generateHash = e => {
    console.log(e.hashName);
    console.log(e.hashString);
    sendBackHash(e.hashName, e.hashString + merchantSalt);
  };

  useEffect(() => {
    const eventEmitter = new NativeEventEmitter(PayUBizSdk);
    payUOnPaymentSuccess = eventEmitter.addListener('onPaymentSuccess', onPaymentSuccess);
    payUOnPaymentFailure = eventEmitter.addListener('onPaymentFailure', onPaymentFailure);
    payUOnPaymentCancel = eventEmitter.addListener('onPaymentCancel', onPaymentCancel);
    payUOnError = eventEmitter.addListener('onError', onError);
    payUGenerateHash = eventEmitter.addListener('generateHash', generateHash);

    //Unregister eventEmitters here
    return () => {
      console.log('Unsubscribed!!!!');
      payUOnPaymentSuccess.remove();
      payUOnPaymentFailure.remove();
      payUOnPaymentCancel.remove();
      payUOnError.remove();
      payUGenerateHash.remove();
    };
  }, [merchantSalt]);

  const createPaymentParams = (key, merchantSalt) => {
    var txnid = new Date().getTime().toString();

    var payUPaymentParams = {
      key: key,
      transactionId: txnid,
      amount: totalCost.toFixed(2), // Convert to string with 2 decimal places
      productInfo: productInfo,
      firstName: englishFirstName,
      email: email,
      phone: phone,
      ios_surl: ios_surl,
      ios_furl: ios_furl,
      android_surl: android_surl,
      android_furl: android_furl,
      environment: environment,
      userCredential: userCredential,
      enableAutoPay: true,
      surePayCount: 1,
      validateAutoPayVPA: 1,
      additionalParam: {
        mandateAmount: totalCost.toFixed(2), // amount for the mandate
        mandateStartDate: '2024-03-20', // Start date of the mandate
        mandateEndDate: '2025-03-20', // End date of the mandate
        mandateFrequency: 'MONTHLY', // Frequency of the payment (can be DAILY, WEEKLY, MONTHLY)
        mandateType: 'UPI', // Mandate type, UPI is used for AutoPay
        walletUrn: '100000', // Wallet identifier (you can change this as needed)
        validateAutoPayVPA: 1,
        udf1: udf1,
        udf2: udf2,
        udf3: udf3,
        udf4: udf4,
        udf5: udf5,
      },
      address1: englishLivingLocation,
    };

    var payUCheckoutProConfig = {
      primaryColor: primaryColor,
      secondaryColor: secondaryColor,
      merchantName: merchantName,
      merchantLogo: merchantLogo,
      showExitConfirmationOnCheckoutScreen: showExitConfirmationOnCheckoutScreen,
      showExitConfirmationOnPaymentScreen: showExitConfirmationOnPaymentScreen,
      cartDetails: cartDetails,
      paymentModesOrder: paymentModesOrder,
      surePayCount: surePayCount, // AutoPay settings
      autoApprove: true, // Ensure auto-approval is enabled
      merchantResponseTimeout: merchantResponseTimeout,
      autoSelectOtp: autoSelectOtp,
      autoApprove: true,
      merchantSMSPermission: merchantSMSPermission,
      showCbToolbar: showCbToolbar,
    };

    return {
      payUPaymentParams: payUPaymentParams,
      payUCheckoutProConfig: payUCheckoutProConfig,
    };
  };
  const lunchPayUPayment = (key, merchantSalt) => {
    requestSMSPermission();
    console.log(key);
    const paymentParams = createPaymentParams(key, merchantSalt);
    console.log('paymentParams', paymentParams);

    PayUBizSdk.openCheckoutScreen(paymentParams);
  };

  const { id, promotionId } = route.params;
  console.log('promotionId', id);

  const [isChecked, setIsChecked] = useState(false);

  const totalAmount = amount * selectedDays;
  const totalCost = (totalAmount * 18) / 100 + totalAmount;
  const gstcalculation = (totalAmount * 18) / 100 / 2;

  return (
    <ScrollView style={{ flex: 1, height: responsiveHeight(100), backgroundColor }}>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            color: color,
            fontSize: responsiveFontSize(3),
            fontWeight: '600',
          }}
        >
          Promote:
        </Text>

        {/* {initialDescription ? (
                // Display the description with an "Edit" button if description already exists
                <View style={style.descriptionContainer}>
                    <Text style={style.descriptionText}>Post Description: {description}</Text>
                    <TouchableOpacity onPress={() => setIsEditing(true)} style={style.editButton}>
                        <Text style={style.editButtonText}>Edit</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                // If no description, show input to write a new one
                <View style={style.inputContainer}>
                    <Text style={style.labelText}>Write a Description:</Text>
                    <TextInput
                        style={style.input}
                        placeholder="Enter description..."
                        value={description}
                        onChangeText={setDescription}
                    />
                </View>
            )}

            {isEditing && (
                <View style={style.inputContainer}>
                    <Text style={style.labelText}>Edit Description:</Text>
                    <TextInput
                        style={style.input}
                        placeholder="Enter new description..."
                        value={description}
                        onChangeText={setDescription}
                    />
                    <TouchableOpacity
                        style={style.saveButton}
                        onPress={() => setIsEditing(false)} // Save and exit editing
                    >
                        <Text style={style.saveButtonText}>Save</Text>
                    </TouchableOpacity>
                </View>
            )} */}

        <View style={{ marginTop: responsiveHeight(5), left: responsiveWidth(4) }}>
          <Text
            style={{
              textDecorationLine: 'underline',
              fontSize: responsiveFontSize(2),
              color: color,
              fontWeight: 'bold',
            }}
          >
            Set your Budget:
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            // handleManualInput();

            setModalVisible(true);
          }}
          title="Set Value"
          color="#841584"
          style={{
            borderRadius: responsiveWidth(6),
            width: responsiveWidth(6),
            height: responsiveWidth(6),
            backgroundColor: 'black',
            left: responsiveWidth(90),
            top: responsiveHeight(-2.5),
          }}
        >
          <Text
            style={{
              fontSize: 16,
              color: 'white',
              fontWeight: 'bold',
              alignSelf: 'center',
              justifyContent: 'center',
            }}
          >
            i
          </Text>
        </TouchableOpacity>
        <View style={{ alignItems: 'center' }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              width: '90%',
              top: responsiveHeight(2.2),
              right: responsiveWidth(3.5),
              left: responsiveWidth(1),
            }}
          >
            <Text style={{ color: color, fontWeight: 'bold' }}>₹80</Text>
            <Text style={{ color: color, fontWeight: 'bold' }}>₹10K</Text>
          </View>
          {/* <Slider
            style={{ width: '80%', marginBottom: 10 }}
            minimumValue={80}
            maximumValue={customValues.length - 1}
            step={1}
            aria-label="Small"
            minimumTrackTintColor="#000000"
            maximumTrackTintColor="#BDBDBD"
            thumbTintColor="#3e56c4"
            value={sliderIndex}
            onValueChange={handleSliderChange}
          /> */}

          <Slider
            style={{ width: '80%', marginBottom: 10 }}
            minimumValue={0}
            maximumValue={customValues.length - 1}
            step={1}
            value={sliderIndex}
            onValueChange={handleSliderChange}
            minimumTrackTintColor="#000000"
            maximumTrackTintColor="#BDBDBD"
            thumbTintColor="#3e56c4"
          />

          {/* <Modal
            animationType="slide"
            transparent={true}
            visible={modalVisibleDate}
            onRequestClose={() => {
              setModalVisibleDate(!modalVisible);
            }}
          >
            <View style={style.centeredView}>
              <View style={style.modalView}>
                <TextInput
                  style={style.input}
                  onChangeText={setTextInputDate}
                  value={textInputDate}
                  placeholder="Enter day"
                  keyboardType="numeric"
                />
                <Button
                  onPress={() => {
                    handleManualInputDate();

                    setModalVisibleDate(!modalVisibleDate);
                  }}
                  title="Set Day"
                  color="#841584"
                />
              </View>
            </View>
          </Modal> */}
          <Modal visible={modalVisible} transparent animationType="slide">
            <View
              style={{
                flex: 1,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  backgroundColor: '#fff',
                  padding: 20,
                  borderRadius: 10,
                  width: '80%',
                }}
              >
                <TextInput
                  style={{
                    borderWidth: 1,
                    borderColor: '#ccc',
                    borderRadius: 5,
                    padding: 10,
                    marginBottom: 10,
                  }}
                  placeholder="Enter Amount"
                  keyboardType="numeric"
                  value={manualAmount}
                  onChangeText={setManualAmount}
                />
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Button title="Cancel" onPress={() => setModalVisible(false)} />
                  <Button title="Submit" onPress={handleManualInput} />
                </View>
              </View>
            </View>
          </Modal>

          <View style={{ alignItems: 'center', width: '100%' }}>
            <Text
              style={{
                color: color,
                fontWeight: 'bold',
                fontSize: responsiveFontSize(2.3),
              }}
            >
              {`₹ ${amount}`}
            </Text>

            <Text
              style={{
                color: color,
                fontWeight: 'bold',
                fontSize: responsiveFontSize(1.5),
                left: responsiveWidth(1),
                letterSpacing: responsiveWidth(0.2),
              }}
            >
              {`Reach (${startReach}K - ${endReach}K)`}
            </Text>
          </View>
        </View>
        <View
          style={{
            borderBottomWidth: 6,
            borderBottomColor: '#BDBDBD',
            marginVertical: responsiveHeight(1),
          }}
        ></View>
        <View style={{ left: responsiveWidth(4) }}>
          <Text
            style={{
              textDecorationLine: 'underline',
              fontSize: responsiveFontSize(2),
              color: color,
              fontWeight: 'bold',
            }}
          >
            Set your Days:
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            handleManualInputDate();

            setModalVisibleDate(!modalVisible);
          }}
          title="Set Day"
          color="#841584"
          style={{
            borderRadius: responsiveWidth(6),
            width: responsiveWidth(6),
            height: responsiveWidth(6),
            backgroundColor: 'black',
            left: responsiveWidth(90),
            top: responsiveHeight(-2.5),
          }}
        >
          <Text
            style={{
              fontSize: 16,
              color: 'white',
              fontWeight: 'bold',
              alignSelf: 'center',
              justifyContent: 'center',
            }}
          >
            i
          </Text>
        </TouchableOpacity>
        <View style={{ alignItems: 'center' }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              width: '90%',
              top: responsiveHeight(2.2),
            }}
          >
            <Text style={{ color: color, fontWeight: 'bold' }}>1D</Text>
            <Text style={{ color: color, fontWeight: 'bold' }}>31D</Text>
          </View>
          <Slider
            style={{ width: '80%', marginBottom: 10 }}
            minimumValue={1}
            maximumValue={31}
            step={1}
            minimumTrackTintColor="#000000"
            maximumTrackTintColor="#BDBDBD"
            thumbTintColor="#3e56c4"
            onValueChange={handleSliderChangeDays}
          />

          <Text
            style={{
              color: color,
              fontWeight: 'bold',
              fontSize: responsiveFontSize(2.3),
              alignItems: 'center',
            }}
          >{`${selectedDays} D`}</Text>
        </View>

        <View
          style={{
            borderBottomWidth: 6,
            borderBottomColor: '#BDBDBD',
            marginVertical: responsiveHeight(1),
          }}
        ></View>
        <View style={{ left: responsiveWidth(4) }}>
          <Text
            style={{
              textDecorationLine: 'underline',
              fontSize: responsiveFontSize(2),
              color: color,
              fontWeight: 'bold',
            }}
          >
            Set your Target Audience:
          </Text>
        </View>
        <View
          style={{
            borderRadius: responsiveWidth(6),
            width: responsiveWidth(6),
            height: responsiveWidth(6),
            backgroundColor: 'black',
            left: responsiveWidth(90),
            top: responsiveHeight(-2.5),
          }}
        >
          <Text
            style={{
              fontSize: 16,
              color: 'white',
              fontWeight: 'bold',
              alignSelf: 'center',
              justifyContent: 'center',
            }}
          >
            i
          </Text>
        </View>
        <View style={{ left: responsiveWidth(1.5) }}>
          <Text
            style={{
              fontSize: responsiveFontSize(2),
              color: color,
              fontWeight: 'bold',
              left: responsiveWidth(2.3),
            }}
          >
            Location
          </Text>
          {/* <TextInput
              placeholder='Target Location'
              style={{ right: responsiveWidth(0), bottom: responsiveHeight(1.5), width: responsiveWidth(60), borderRadius: responsiveWidth(3), }}
              placeholderTextColor={'black'} /> */}

          <SectionedMultiSelect
            items={countriesData}
            uniqueKey="name"
            // subKey="data"
            selectText="Select countries"
            selectToggleIconComponent={false}
            showDropDowns={true}
            //  renderSelectText={renderSelectText}
            readOnlyHeadings={false}
            onSelectedItemsChange={onSelectedItemsChange}
            selectedItems={selectedCountries}
            IconRenderer={Icon}
            hideSelect={false}
            selectChildren={false}
            showRemoveAll={true}
            showChips={true}
            chipRemoveIconComponent={true}
            chipsPosition="bottom"
            customChipsRenderer={CustomChipsRenderer}
            styles={{
              selectToggleText: {
                color: color, // use your theme color
              },
            }}
          />

          {selectedDays > 1 && (
            <View
              style={{
                width: responsiveWidth(70),
                alignSelf: 'center',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Text style={{ color: color, fontSize: responsiveFontSize(1.8) }}>
                Estimated 1.5K - 4.2K reached per day
              </Text>
            </View>
          )}
          <View
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              width: responsiveWidth(80),
              alignSelf: 'center',
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                padding: responsiveWidth(2),
                width: responsiveWidth(60),
                flexWrap: 'wrap',
                backgroundColor: '#d8d9db',
                marginTop: responsiveHeight(3),
                elevation: responsiveWidth(2),
              }}
            >
              <View
                style={{
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  columnGap: responsiveHeight(6),
                }}
              >
                <Text style={style.lhs}>Amount</Text>
                <Text style={style.lhs}>Number of Days</Text>
                <Text style={style.lhs}>Total Cost</Text>
                <Text style={style.lhs}>Estimated GST</Text>
                {/* <Text style={style.lhs}>CGST</Text>
                <Text style={style.lhs}>SGST</Text> */}
                {/* <Text style={style.lhsPrice}>Total Price</Text> */}
              </View>

              <View
                style={{
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  columnGap: responsiveHeight(6),
                  left: responsiveWidth(5),
                }}
              >
                <Text style={style.center}>:</Text>
                <Text style={style.center}>:</Text>

                <Text style={style.center}>:</Text>
                <Text style={style.center}>:</Text>
                {/* <Text style={style.center}>:</Text> */}
                {/* <Text style={style.center}>:</Text>
                <Text style={style.centerPrice}>:</Text> */}
              </View>

              <View
                style={{
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  columnGap: responsiveHeight(6),
                  left: responsiveWidth(5),
                }}
              >
                <Text style={style.rhs}> ₹ {amount}</Text>
                <Text style={style.rhs}> {selectedDays}</Text>

                <Text style={style.rhs}> ₹ {totalAmount}</Text>
                <Text style={style.rhs}> ₹ {gstcalculation + gstcalculation}</Text>
                {/* <Text style={style.rhs}> {gstcalculation}</Text>
                <Text style={style.rhs}> {gstcalculation}</Text> */}

                {/* <Text style={style.rhsPrice}> ₹ {totalCost}</Text> */}
              </View>
              <View
                style={{
                  width: responsiveWidth(55),
                  borderWidth: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'black',
                  marginTop: responsiveHeight(1),
                }}
              >
                <Text
                  style={{ color: 'white', fontWeight: 'bold', fontSize: responsiveFontSize(2) }}
                >
                  Total Price : ₹ {totalCost}
                </Text>
              </View>
            </View>
          </View>

          {/* ================================================== */}
        </View>
        <View style={style.checkboxContainer}>
          <CheckBox
            value={isChecked}
            onValueChange={setIsChecked}
            tintColors={{ true: '#4CAF50', false: '#999' }}
          />
          <View style={style.textContainer}>
            <Text style={[style.label, { color: color }]}>I agree to the </Text>
            <TouchableOpacity onPress={() => navigation.navigate('PromotionTerms')}>
              <Text style={style.termsText}>terms and conditions</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          onPress={handlePromote}
          disabled={!isChecked}
          style={[
            style.submitButton,
            {
              backgroundColor: isChecked ? '#00A2E8' : '#999',
              alignSelf: 'flex-end',
              right: responsiveWidth(5),
            },
          ]}
        >
          <Text style={style.submitText}>Post</Text>
        </TouchableOpacity>
        {/* <TouchableOpacity
          style={{
            backgroundColor: '#000000',
            fontWeight: 'bold',
            borderWidth: 1,
            width: responsiveWidth(23),
            height: responsiveHeight(5),
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: responsiveWidth(5),
            margin: responsiveHeight(5),
            display: 'flex',
            alignSelf: 'flex-end',
          }}
          onPress={handlePromote}
        >
          <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 17 }}>Promote</Text>
        </TouchableOpacity> */}
        {/* <View style={{ borderBottomWidth: 6,
        borderBottomColor: '#BDBDBD',
        marginVertical: responsiveHeight(1)}}>
        </View> */}
      </View>
    </ScrollView>
  );
}
const style = StyleSheet.create({
  bio_content: {
    flex: 1,
  },
  lhs: {
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '800',
  },
  center: {
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '600',
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  // input: {
  //   height: 40,
  //   width: '80%',
  //   borderColor: 'gray',
  //   borderWidth: 1,
  //   marginBottom: 20,
  // },
  title: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: 'bold',
    marginBottom: responsiveHeight(2),
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    fontSize: responsiveFontSize(2),
    marginBottom: responsiveHeight(2),
    color: '#333',
  },
  rhs: {
    fontSize: responsiveFontSize(2),
    color: '#3e56c4',
    fontWeight: '600',
  },
  rhsPrice: {
    fontSize: responsiveFontSize(2),
    color: 'green',
    fontWeight: '800',
    backgroundColor: 'black',
  },
  centerPrice: {
    fontSize: responsiveFontSize(2),
    color: 'green',
    fontWeight: '800',
  },

  lhsPrice: {
    fontSize: responsiveFontSize(2),
    color: 'green',
    fontWeight: '800',
  },

  bio_content_section: {
    flexDirection: 'row',
    width: responsiveWidth(53),
    height: responsiveHeight(5.5),
    borderWidth: responsiveWidth(0.3),
    borderRadius: responsiveWidth(2),
    marginBottom: responsiveHeight(1.5),
  },
  mediaContainer: {
    width: responsiveWidth(100),
    height: responsiveHeight(50),
    position: 'relative',
  },
  mediaItem: {
    width: responsiveWidth(100),
    height: responsiveHeight(50),
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  mediaVideo: {
    width: '100%',
    height: '100%',
  },
  counterContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  counterText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 5,
  },
  activeDot: {
    backgroundColor: 'blue',
  },
  inactiveDot: {
    backgroundColor: 'gray',
  },
  descriptionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: responsiveHeight(2),
  },
  descriptionText: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    flex: 1,
  },
  editButton: {
    marginLeft: responsiveWidth(2),
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(3),
    backgroundColor: '#4c669f',
    borderRadius: 5,
  },
  editButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2),
  },
  inputContainer: {
    marginTop: responsiveHeight(2),
  },
  labelText: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    marginBottom: responsiveHeight(1),
  },
  updateButton: {
    backgroundColor: '#007bff',
    paddingVertical: responsiveHeight(2),
    borderRadius: 5,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: responsiveFontSize(2.2),
    color: '#fff',
    fontWeight: 'bold',
  },
  saveButton: {
    marginTop: responsiveHeight(2),
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(5),
    backgroundColor: '#3b5998',
    borderRadius: 5,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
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
    marginTop: responsiveHeight(2),
    left: responsiveWidth(5),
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
