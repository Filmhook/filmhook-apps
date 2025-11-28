import React, { useEffect, useState, useRef, useContext } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Platform,
  Text,
  Alert,
  Pressable,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { TextInput, Button, HelperText, Title } from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import RNPickerSelect from 'react-native-picker-select';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import { Dimensions } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import ImagePicker from 'react-native-image-crop-picker';
import Video from 'react-native-video';
import { createThumbnail } from 'react-native-create-thumbnail';
import { Image } from 'react-native';
import StepIndicator from 'react-native-step-indicator';
import { useDispatch, useSelector } from 'react-redux';
import { nextStep } from '../../redux/stepSlice'; // adjust path
import { setStep } from '../../redux/stepSlice';
import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import Icon from '@react-native-vector-icons/material-design-icons';
import { ThemeContext } from '../../theme/ThemeProvider';
import { pick, types } from '@react-native-documents/picker';
import Toast from 'react-native-toast-message';
import { setEntireStepData } from '../../redux/slices/formSlice';
import privateAPI from '../../api/privateAPI'; // adjust path if needed
import { Images } from '../../../src/constants/assetsImports';
const labels = [
  'Property Information',
  'Property Overview Tab',
  'Facilities & Amenities',
  'Shoot Conditions & Rules',
  'Transport Accessibility ',
  'Pricing & Payment Terms',
  'Photo & Video References',
  'Business Information',
  'Payout Account Details',
  'Completion Confirmed',
];

const StepItem = ({ label, index, isCurrent, isFinished, isLast, onPress }) => {
  return (
    <TouchableOpacity style={styles.stepItem} onPress={() => onPress(index)}>
      <View style={styles.stepWrapper}>
        <View
          style={[
            styles.circle,
            isFinished && styles.finishedCircle,
            isCurrent && styles.currentCircle,
          ]}
        >
          <Text style={styles.circleText}>{isFinished ? '✓' : index + 1}</Text>
        </View>
      </View>
      <Text numberOfLines={2} style={[styles.label2, isCurrent && styles.currentLabel]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};
const screenWidth = Dimensions.get('window').width;
const STEP_WIDTH = 100; // Approximate width per step (adjust as needed)
const countries = [
  { label: 'Afghanistan', value: 'Afghanistan' },
  { label: 'Albania', value: 'Albania' },
  { label: 'Algeria', value: 'Algeria' },
  { label: 'Andorra', value: 'Andorra' },
  { label: 'Angola', value: 'Angola' },
  { label: 'Antigua and Barbuda', value: 'Antigua and Barbuda' },
  { label: 'Argentina', value: 'Argentina' },
  { label: 'Armenia', value: 'Armenia' },
  { label: 'Australia', value: 'Australia' },
  { label: 'Austria', value: 'Austria' },
  { label: 'Azerbaijan', value: 'Azerbaijan' },
  { label: 'Bahamas', value: 'Bahamas' },
  { label: 'Bahrain', value: 'Bahrain' },
  { label: 'Bangladesh', value: 'Bangladesh' },
  { label: 'Barbados', value: 'Barbados' },
  { label: 'Belarus', value: 'Belarus' },
  { label: 'Belgium', value: 'Belgium' },
  { label: 'Belize', value: 'Belize' },
  { label: 'Benin', value: 'Benin' },
  { label: 'Bhutan', value: 'Bhutan' },
  { label: 'Bolivia', value: 'Bolivia' },
  { label: 'Bosnia and Herzegovina', value: 'Bosnia and Herzegovina' },
  { label: 'Botswana', value: 'Botswana' },
  { label: 'Brazil', value: 'Brazil' },
  { label: 'Brunei', value: 'Brunei' },
  { label: 'Bulgaria', value: 'Bulgaria' },
  { label: 'Burkina Faso', value: 'Burkina Faso' },
  { label: 'Burundi', value: 'Burundi' },
  { label: 'Cambodia', value: 'Cambodia' },
  { label: 'Cameroon', value: 'Cameroon' },
  { label: 'Canada', value: 'Canada' },
  { label: 'Cape Verde', value: 'Cape Verde' },
  { label: 'Central African Republic', value: 'Central African Republic' },
  { label: 'Chad', value: 'Chad' },
  { label: 'Chile', value: 'Chile' },
  { label: 'China', value: 'China' },
  { label: 'Colombia', value: 'Colombia' },
  { label: 'Comoros', value: 'Comoros' },
  { label: 'Congo (Brazzaville)', value: 'Congo (Brazzaville)' },
  { label: 'Congo (Kinshasa)', value: 'Congo (Kinshasa)' },
  { label: 'Costa Rica', value: 'Costa Rica' },
  { label: 'Croatia', value: 'Croatia' },
  { label: 'Cuba', value: 'Cuba' },
  { label: 'Cyprus', value: 'Cyprus' },
  { label: 'Czech Republic', value: 'Czech Republic' },
  { label: 'Denmark', value: 'Denmark' },
  { label: 'Djibouti', value: 'Djibouti' },
  { label: 'Dominica', value: 'Dominica' },
  { label: 'Dominican Republic', value: 'Dominican Republic' },
  { label: 'Ecuador', value: 'Ecuador' },
  { label: 'Egypt', value: 'Egypt' },
  { label: 'El Salvador', value: 'El Salvador' },
  { label: 'Equatorial Guinea', value: 'Equatorial Guinea' },
  { label: 'Eritrea', value: 'Eritrea' },
  { label: 'Estonia', value: 'Estonia' },
  { label: 'Eswatini', value: 'Eswatini' },
  { label: 'Ethiopia', value: 'Ethiopia' },
  { label: 'Fiji', value: 'Fiji' },
  { label: 'Finland', value: 'Finland' },
  { label: 'France', value: 'France' },
  { label: 'Gabon', value: 'Gabon' },
  { label: 'Gambia', value: 'Gambia' },
  { label: 'Georgia', value: 'Georgia' },
  { label: 'Germany', value: 'Germany' },
  { label: 'Ghana', value: 'Ghana' },
  { label: 'Greece', value: 'Greece' },
  { label: 'Grenada', value: 'Grenada' },
  { label: 'Guatemala', value: 'Guatemala' },
  { label: 'Guinea', value: 'Guinea' },
  { label: 'Guyana', value: 'Guyana' },
  { label: 'Haiti', value: 'Haiti' },
  { label: 'Honduras', value: 'Honduras' },
  { label: 'Hungary', value: 'Hungary' },
  { label: 'Iceland', value: 'Iceland' },
  { label: 'India', value: 'India' },
  { label: 'Indonesia', value: 'Indonesia' },
  { label: 'Iran', value: 'Iran' },
  { label: 'Iraq', value: 'Iraq' },
  { label: 'Ireland', value: 'Ireland' },
  { label: 'Israel', value: 'Israel' },
  { label: 'Italy', value: 'Italy' },
  { label: 'Jamaica', value: 'Jamaica' },
  { label: 'Japan', value: 'Japan' },
  { label: 'Jordan', value: 'Jordan' },
  { label: 'Kazakhstan', value: 'Kazakhstan' },
  { label: 'Kenya', value: 'Kenya' },
  { label: 'Kiribati', value: 'Kiribati' },
  { label: 'Kuwait', value: 'Kuwait' },
  { label: 'Kyrgyzstan', value: 'Kyrgyzstan' },
  { label: 'Laos', value: 'Laos' },
  { label: 'Latvia', value: 'Latvia' },
  { label: 'Lebanon', value: 'Lebanon' },
  { label: 'Lesotho', value: 'Lesotho' },
  { label: 'Liberia', value: 'Liberia' },
  { label: 'Libya', value: 'Libya' },
  { label: 'Liechtenstein', value: 'Liechtenstein' },
  { label: 'Lithuania', value: 'Lithuania' },
  { label: 'Luxembourg', value: 'Luxembourg' },
  { label: 'Madagascar', value: 'Madagascar' },
  { label: 'Malawi', value: 'Malawi' },
  { label: 'Malaysia', value: 'Malaysia' },
  { label: 'Maldives', value: 'Maldives' },
  { label: 'Mali', value: 'Mali' },
  { label: 'Malta', value: 'Malta' },
  { label: 'Marshall Islands', value: 'Marshall Islands' },
  { label: 'Mauritania', value: 'Mauritania' },
  { label: 'Mauritius', value: 'Mauritius' },
  { label: 'Mexico', value: 'Mexico' },
  { label: 'Micronesia', value: 'Micronesia' },
  { label: 'Moldova', value: 'Moldova' },
  { label: 'Monaco', value: 'Monaco' },
  { label: 'Mongolia', value: 'Mongolia' },
  { label: 'Montenegro', value: 'Montenegro' },
  { label: 'Morocco', value: 'Morocco' },
  { label: 'Mozambique', value: 'Mozambique' },
  { label: 'Myanmar', value: 'Myanmar' },
  { label: 'Namibia', value: 'Namibia' },
  { label: 'Nauru', value: 'Nauru' },
  { label: 'Nepal', value: 'Nepal' },
  { label: 'Netherlands', value: 'Netherlands' },
  { label: 'New Zealand', value: 'New Zealand' },
  { label: 'Nicaragua', value: 'Nicaragua' },
  { label: 'Niger', value: 'Niger' },
  { label: 'Nigeria', value: 'Nigeria' },
  { label: 'North Korea', value: 'North Korea' },
  { label: 'North Macedonia', value: 'North Macedonia' },
  { label: 'Norway', value: 'Norway' },
  { label: 'Oman', value: 'Oman' },
  { label: 'Pakistan', value: 'Pakistan' },
  { label: 'Palau', value: 'Palau' },
  { label: 'Palestine', value: 'Palestine' },
  { label: 'Panama', value: 'Panama' },
  { label: 'Papua New Guinea', value: 'Papua New Guinea' },
  { label: 'Paraguay', value: 'Paraguay' },
  { label: 'Peru', value: 'Peru' },
  { label: 'Philippines', value: 'Philippines' },
  { label: 'Poland', value: 'Poland' },
  { label: 'Portugal', value: 'Portugal' },
  { label: 'Qatar', value: 'Qatar' },
  { label: 'Romania', value: 'Romania' },
  { label: 'Russia', value: 'Russia' },
  { label: 'Rwanda', value: 'Rwanda' },
  { label: 'Saint Kitts and Nevis', value: 'Saint Kitts and Nevis' },
  { label: 'Saint Lucia', value: 'Saint Lucia' },
  { label: 'Saint Vincent and the Grenadines', value: 'Saint Vincent and the Grenadines' },
  { label: 'Samoa', value: 'Samoa' },
  { label: 'San Marino', value: 'San Marino' },
  { label: 'Saudi Arabia', value: 'Saudi Arabia' },
  { label: 'Senegal', value: 'Senegal' },
  { label: 'Serbia', value: 'Serbia' },
  { label: 'Seychelles', value: 'Seychelles' },
  { label: 'Sierra Leone', value: 'Sierra Leone' },
  { label: 'Singapore', value: 'Singapore' },
  { label: 'Slovakia', value: 'Slovakia' },
  { label: 'Slovenia', value: 'Slovenia' },
  { label: 'Solomon Islands', value: 'Solomon Islands' },
  { label: 'Somalia', value: 'Somalia' },
  { label: 'South Africa', value: 'South Africa' },
  { label: 'South Korea', value: 'South Korea' },
  { label: 'South Sudan', value: 'South Sudan' },
  { label: 'Spain', value: 'Spain' },
  { label: 'Sri Lanka', value: 'Sri Lanka' },
  { label: 'Sudan', value: 'Sudan' },
  { label: 'Suriname', value: 'Suriname' },
  { label: 'Sweden', value: 'Sweden' },
  { label: 'Switzerland', value: 'Switzerland' },
  { label: 'Syria', value: 'Syria' },
  { label: 'Taiwan', value: 'Taiwan' },
  { label: 'Tajikistan', value: 'Tajikistan' },
  { label: 'Tanzania', value: 'Tanzania' },
  { label: 'Thailand', value: 'Thailand' },
  { label: 'Timor-Leste', value: 'Timor-Leste' },
  { label: 'Togo', value: 'Togo' },
  { label: 'Tonga', value: 'Tonga' },
  { label: 'Trinidad and Tobago', value: 'Trinidad and Tobago' },
  { label: 'Tunisia', value: 'Tunisia' },
  { label: 'Turkey', value: 'Turkey' },
  { label: 'Turkmenistan', value: 'Turkmenistan' },
  { label: 'Tuvalu', value: 'Tuvalu' },
  { label: 'Uganda', value: 'Uganda' },
  { label: 'Ukraine', value: 'Ukraine' },
  { label: 'United Arab Emirates', value: 'United Arab Emirates' },
  { label: 'United Kingdom', value: 'United Kingdom' },
  { label: 'United States', value: 'United States' },
  { label: 'Uruguay', value: 'Uruguay' },
  { label: 'Uzbekistan', value: 'Uzbekistan' },
  { label: 'Vanuatu', value: 'Vanuatu' },
  { label: 'Vatican City', value: 'Vatican City' },
  { label: 'Venezuela', value: 'Venezuela' },
  { label: 'Vietnam', value: 'Vietnam' },
  { label: 'Yemen', value: 'Yemen' },
  { label: 'Zambia', value: 'Zambia' },
  { label: 'Zimbabwe', value: 'Zimbabwe' },
];

const idProofs = [
  { label: 'Driving License', value: 'Driving License' },
  { label: 'Passport', value: 'Passport' },
  { label: 'Aadhar Card', value: 'Aadhar Card' },
  { label: 'Voter ID', value: 'Voter ID' },
];

const ServiceNameScreen = () => {
  const [middleName, setMiddleName] = useState('');
  const [firstName, setFirstName] = useState('');
  // const [description, setDescription] = useState('');

  const [lastName, setLastName] = useState('');
  const [dob, setDob] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const navigation = useNavigation();
  const [citizenship, setCitizenship] = useState('');
  const [placeOfBirth, setPlaceOfBirth] = useState('');
  const [proofOfIdentity, setProofOfIdentity] = useState('');
  const [countryOfIssued, setCountryOfIssued] = useState('');
  const [propertyName, setPropertyName] = useState('');
  const [propertyAddress, setPropertyAddress] = useState('');
  const { backgroundColor, color } = useContext(ThemeContext);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [isOwnerEnabled, setIsOwnerEnabled] = useState(true);
  const onChangeDate = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate && selectedDate <= new Date()) {
      setDob(selectedDate);
    }
  };
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);

  useEffect(() => {
    console.log('selectedDoc:', selectedDoc);

    const allFieldsFilled =
      firstName?.trim() &&
      lastName?.trim() &&
      dob &&
      citizenship?.trim() &&
      placeOfBirth?.trim() &&
      proofOfIdentity?.trim() &&
      countryOfIssued &&
      propertyName?.trim() &&
      propertyAddress?.trim() &&
      selectedDoc &&
      searchText?.trim(); // ✅ Added

    setIsButtonDisabled(!allFieldsFilled);
  }, [
    firstName,
    lastName,
    dob,
    citizenship,
    placeOfBirth,
    proofOfIdentity,
    countryOfIssued,
    propertyName,
    propertyAddress,
    selectedDoc,
    searchText, // ✅ Added
  ]);

  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector(state => state.step.currentStep);

  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(0)); // Reset step to 0 when this screen comes into focus
    }, [dispatch]),
  );

  useEffect(() => {
    if (flatListRef.current) {
      flatListRef.current.scrollToIndex({
        index: currentStep,
        animated: true,
        viewPosition: 0.5,
      });
    }
  }, [currentStep]);
  const screens = [
    'ServiceNameScreen',
    'DescribeServiceScreen',
    'FacilitiesScreen',
    'FilmingRequirementsForm',
    'Accessibility',
    'Pricing',
    'Photo_Video',
    'BusinessForm_Sh',
    'VerifyBankDetailsScreen',
    'PropertyDetails',
  ];

  const handleStepPress = index => {
    // Check if all required fields are filled
    const allFieldsFilled =
      firstName?.trim() &&
      lastName?.trim() &&
      dob &&
      citizenship?.trim() &&
      placeOfBirth?.trim() &&
      proofOfIdentity?.trim() &&
      countryOfIssued &&
      propertyName?.trim() &&
      propertyAddress?.trim() &&
      selectedDoc &&
      searchText?.trim();

    if (!allFieldsFilled) {
      // Show a message or silently ignore
      console.warn('Please fill all required fields before navigating.');
      return;
    }

    console.log('Step clicked:', index);
    console.log('Navigating to screen:', screens[index]);

    // Dispatch and navigate
    dispatch(setStep(index));
    navigation.navigate(screens[index]);
  };

  const propertyInfo = useSelector(state => state.form.propertyInfo);

  useEffect(() => {
    console.log('Redux form data:', propertyInfo);
  }, [propertyInfo]);

  useFocusEffect(
    useCallback(() => {
      setFirstName(propertyInfo.firstName || '');
      setMiddleName(propertyInfo.middleName || '');
      setLastName(propertyInfo.lastName || '');
      setDob(propertyInfo.dob ? new Date(propertyInfo.dob) : new Date());
      setCitizenship(propertyInfo.citizenship || '');
      setPlaceOfBirth(propertyInfo.placeOfBirth || '');
      setProofOfIdentity(propertyInfo.proofOfIdentity || '');
      setCountryOfIssued(propertyInfo.countryOfIssued || '');
      setPropertyName(propertyInfo.propertyName || '');
      setPropertyAddress(propertyInfo.propertyAddress || '');
      setSelectedDoc(propertyInfo.selectedDoc || null);
      setSearchText(propertyInfo.searchText || ''); // ✅ Add this line
    }, [propertyInfo]),
  );
  const formatDate = date => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };
  const handleNext = () => {
    dispatch(
      setEntireStepData({
        step: 'propertyInfo',
        data: {
          firstName,
          middleName,
          lastName,
          dob: formatDate(dob), // ✅ Format to "DD-MM-YYYY"
          citizenship,
          placeOfBirth,
          proofOfIdentity,
          countryOfIssued,
          propertyName,
          propertyAddress,
          selectedDoc,
          searchText, // ✅ Include it here
          industryId: selectedIndustry?.id || null, // ✅ save selected industry ID
        },
      }),
    );

    dispatch(setStep(1)); // move to next step if needed
    navigation.navigate('DescribeServiceScreen');
  };

  const handleSelectDocument = async () => {
    try {
      const res = await pick({
        type: [types.allFiles],
        allowMultiSelection: false,
      });

      console.log('Selected file:', res);
      setSelectedDoc(res[0]);

      Toast.show({
        type: 'success',
        text1: 'Document submitted successfully!',
        position: 'bottom',
      });
    } catch (err) {
      if (err?.code === 'DOCUMENT_PICKER_CANCELED') {
        console.log('User cancelled document picker');
      } else {
        console.error('Unknown error:', err);
        Toast.show({
          type: 'error',
          text1: 'Error selecting document',
        });
      }
    }
  };
  const [industryList, setIndustryList] = useState([]);
  const [searchText, setSearchText] = useState('');
  console.log('searchText', searchText);
  const [filteredList, setFilteredList] = useState([]);
  const [selectedIndustry, setSelectedIndustry] = useState(null);
  useEffect(() => {
    fetchIndustries();
  }, []);

  const fetchIndustries = async () => {
    try {
      const response = await privateAPI.post('/user/getIndustryByCountry', {
        countryIds: [78],
      });

      const industries = response?.data?.data?.[0]?.industryList || [];
      setIndustryList(industries);
    } catch (error) {
      console.error('Failed to fetch industries:', error);
    }
  };

  const handleSearch = text => {
    setSearchText(text);
    if (text.length > 0) {
      const filtered = industryList.filter(item =>
        item.industryName.toLowerCase().includes(text.toLowerCase()),
      );
      setFilteredList(filtered);
    } else {
      setFilteredList([]);
    }
  };

  const handleSelect = item => {
    setSelectedIndustry(item); // ✅ item = { id: 6, industryName: "HARYANVI CINEMA", ... }
    setSelectedIndustry(item);
    setSearchText(item.industryName);
    setFilteredList([]); // hide suggestion list
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ backgroundColor, paddingVertical: 10 }}>
        <FlatList
          ref={flatListRef}
          horizontal
          data={labels}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item, index }) => (
            <StepItem
              label={item}
              index={index}
              isCurrent={index === currentStep}
              isFinished={index < currentStep}
              isLast={index === labels.length - 1}
              onPress={handleStepPress}
            />
          )}
          showsHorizontalScrollIndicator={false}
          getItemLayout={(_, index) => ({
            length: STEP_WIDTH,
            offset: STEP_WIDTH * index,
            index,
          })}
          initialScrollIndex={currentStep}
          snapToInterval={STEP_WIDTH}
          decelerationRate="fast" // 👈 Add this
          contentContainerStyle={{ paddingHorizontal: screenWidth / 2 - STEP_WIDTH / 2 }}
        />
      </View>
      <ScrollView contentContainerStyle={[styles.container, { backgroundColor }]}>
        <Title style={[styles.header, { color }]}>Property Information</Title>
        <Text style={[styles.subtext, { color }]}>
          This information will be used to verify your identity and confirm your eligibility as a
          seller.
        </Text>
        <Text style={[styles.label, { color }]}>Suggest a name to your Property *</Text>
        <TextInput
          mode="outlined"
          label="Your property name..."
          value={propertyName}
          activeOutlineColor="#00A2E8"
          onChangeText={setPropertyName}
          style={{
            marginTop: 8,
            marginBottom: 12,
            width: responsiveWidth(80),
            backgroundColor: 'lightgray',
          }}
        />
        <Text style={{ fontSize: 12, bottom: responsiveHeight(1), color: 'black' }}>
          For Example: "XYZ Shooting House"
        </Text>
        <Text style={[styles.label, { color }]}>
          Which address your property located for shooting? *
        </Text>
        <TextInput
          mode="outlined"
          label="Enter the property location for shooting..."
          value={propertyAddress}
          onChangeText={setPropertyAddress}
          activeOutlineColor="#00A2E8"
          style={{
            marginTop: 8,
            marginBottom: 12,
            width: responsiveWidth(80),
            backgroundColor: 'lightgray',
          }}
        />
        <Text style={{ fontSize: 12, bottom: responsiveHeight(1), color: 'black' }}>
          For Example: "Chennai, Tamil Nadu, India"
        </Text>
        <Text style={styles.label}>
          Select to which Industry do your property belong to, according to the State *
        </Text>

        <TextInput
          mode="outlined"
          label="Type a letter to search Industry..."
          value={searchText}
          onChangeText={handleSearch}
          activeOutlineColor="#00A2E8"
          style={{
            marginTop: 8,
            marginBottom: 12,
            width: responsiveWidth(80),
            backgroundColor: 'lightgray',
          }}
        />
        <Text style={{ fontSize: 12, bottom: responsiveHeight(1), color: 'black' }}>
          For Example: "Kollywood"
        </Text>
        {filteredList.length > 0 && (
          <FlatList
            data={filteredList}
            keyExtractor={item => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.suggestionItem} onPress={() => handleSelect(item)}>
                <Text style={styles.suggestionText}>{item.industryName}</Text>
              </TouchableOpacity>
            )}
          />
        )}

        <Text style={[styles.label1, { color }]}>Legal Identity Information</Text>
        <HelperText type="info" style={[styles.subtext, { color }]}>
          Provide your details as given on your National or Govt. ID.
        </HelperText>

        <Text style={[styles.label, { color }]}>Enter the property owner's name? *</Text>
        <View style={styles.nameRow}>
          <TextInput
            mode="outlined"
            label="First Name *"
            style={styles.nameInput}
            value={firstName}
            onChangeText={setFirstName}
            // outlineColor="gray"            // border color when not focused
            activeOutlineColor="#00A2E8" // border color when focused
          />
          <TextInput
            mode="outlined"
            label="Middle Name"
            style={styles.nameInput}
            value={middleName}
            onChangeText={setMiddleName}
            activeOutlineColor="#00A2E8"
          />
          <TextInput
            mode="outlined"
            label="Last Name *"
            style={styles.nameInput}
            value={lastName}
            onChangeText={setLastName}
            activeOutlineColor="#00A2E8"
          />
        </View>
        <Text style={{ fontSize: 12, bottom: responsiveHeight(1), color: 'black' }}>
          For Example: "Virat King Kohli"
        </Text>
        <Text style={[styles.label, { color }]}>
          What is your citizenship as on your national or govt. id? *
        </Text>
        <View style={styles.input}>
          <RNPickerSelect
            style={pickerSelectStyles}
            onValueChange={setCitizenship}
            items={countries}
            value={citizenship}
            placeholder={{ label: 'Select your country...', value: null }}
          />
        </View>
        <Text style={{ fontSize: 12, bottom: responsiveHeight(1), color: 'black' }}>
          For Example: "India"
        </Text>
        <Text style={[styles.label, { color }]}>Place of Birth *</Text>

        <TextInput
          mode="outlined"
          label="Place of Birth *"
          value={placeOfBirth}
          onChangeText={setPlaceOfBirth}
          activeOutlineColor="#00A2E8"
          style={{
            marginTop: 8,
            marginBottom: 12,
            // borderWidth:0.5,
            width: responsiveWidth(80),

            backgroundColor: 'lightgray',
          }}
        />
        <Text style={{ fontSize: 12, bottom: responsiveHeight(1), color: 'black' }}>
          For Example: "Andheri West, Mumbai, India"
        </Text>

        <Text style={[styles.label, { color }]}>Date of Birth *</Text>

        <Pressable
          onPress={() => setShowDatePicker(true)}
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: 16,
            marginTop: 8,
            marginBottom: 10,
            borderWidth: 0.5,
            width: responsiveWidth(80),
            borderRadius: 3,
            height: responsiveHeight(6),
            backgroundColor: 'lightgray',
          }}
        >
          <Text style={{ fontSize: 16, color: 'black' }}>{dob.toLocaleDateString()}</Text>
          <MaterialCommunityIcons name="calendar" size={22} color="#00A2E8" />
        </Pressable>

        {showDatePicker && (
          <DateTimePicker
            value={dob}
            mode="date"
            display="default"
            onChange={onChangeDate}
            style={pickerSelectStyles}
            maximumDate={new Date()} // This limits to today's date or earlier
          />
        )}

        <Text style={{ fontSize: 12, bottom: responsiveHeight(1), color: 'black' }}>
          For Example: "MM/DD/YYYY"
        </Text>

        <Text style={[styles.section, { color }]}>Identity Proof</Text>

        <Text style={[styles.label, { color }]}>Proof of Identity *</Text>

        <View
          style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
        >
          <View style={styles.input}>
            <RNPickerSelect
              style={pickerSelectStyles}
              onValueChange={setProofOfIdentity}
              items={idProofs}
              value={proofOfIdentity}
              placeholder={{ label: 'Select ID Proof...', value: null }}
            />
          </View>
          <View style={{ bottom: 2 }}>
            <TouchableOpacity onPress={handleSelectDocument}>
              <Image source={Images.pixelcut_export} style={styles.icon} resizeMode="contain" />
              <Text style={{ marginLeft: 4, color: 'black', fontWeight: 'bold' }}>Upload </Text>
            </TouchableOpacity>

            {/* {selectedDoc && (
              <Text style={{ marginTop: 8, fontSize: 5 }}>
                {selectedDoc.name}
              </Text>
            )} */}
          </View>
        </View>

        <Text style={[styles.label, { color }]}>Country of Issued *</Text>
        <View style={styles.input}>
          <RNPickerSelect
            style={pickerSelectStyles}
            onValueChange={setCountryOfIssued}
            items={countries}
            value={countryOfIssued}
            placeholder={{ label: 'Select country...', value: null }}
          />
        </View>

        {/* Next Button */}
        <TouchableOpacity
          style={[styles.nextButton, isButtonDisabled && styles.disabledButton]}
          onPress={handleNext}
          disabled={isButtonDisabled}
        >
          <Text style={styles.nextButtonText}>NEXT</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default ServiceNameScreen;

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fff',
  },
  header: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtext: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
  },
  label: {
    marginTop: 12,
    fontWeight: 'bold',
    color: 'black',
  },
  label1: {
    marginTop: 12,
    fontWeight: 'bold',
    color: 'black',
    fontSize: 16,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 12,
  },
  nameInput: {
    flex: 1,
    backgroundColor: 'lightgray',
  },
  input: {
    marginTop: 8,
    marginBottom: 12,
    borderWidth: 0.5,
    width: responsiveWidth(80),
    borderRadius: 3,
    backgroundColor: 'lightgray',
  },
  section: {
    marginTop: 20,
    fontWeight: 'bold',
    fontSize: 16,
    color: 'black',
  },
  nextButton: {
    backgroundColor: '#00A2E8',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  disabledButton: {
    backgroundColor: '#B0C4DE', // Light blue-gray color when disabled
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  stepItem: {
    width: STEP_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  circle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#aaa',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  finishedCircle: {
    backgroundColor: '#00A2E8',
    borderColor: 'black',
  },
  currentCircle: {
    borderColor: '#00A2E8',
    borderWidth: 3,
  },
  circleText: {
    color: '#000',
    fontWeight: 'bold',
  },
  label2: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 4,
  },
  currentLabel: {
    color: '#00A2E8',
    fontWeight: 'bold',
  },
  box: {
    height: 55,
    width: '87%',
    margin: 2,
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 2,
    backgroundColor: 'lightgray',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
  },
  text: {
    color: '#333',
    fontSize: 16,
    flex: 1,
  },
  icon: {
    width: 43,
    height: 43,
    marginLeft: 4,
  },

  suggestionItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  suggestionText: {
    fontSize: 16,
    color: '#333',
  },
});

const pickerSelectStyles = {
  inputIOS: {
    fontSize: 16,
    padding: 10,
    color: 'black', // Ensures selected text is black
  },
  inputAndroid: {
    fontSize: 16,
    padding: 10,
    color: 'black', // Ensures selected text is black
  },
  placeholder: {
    color: 'black', // Ensures placeholder text is also black
  },
};
