import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  Dimensions,
  FlatList, KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text, TouchableOpacity,
  View,
} from 'react-native';
import { TextInput } from 'react-native-paper';
import RNPickerSelect from 'react-native-picker-select';
import { responsiveWidth } from 'react-native-responsive-dimensions';
import Toast from 'react-native-toast-message';
import { useDispatch, useSelector } from 'react-redux';
import { setEntireStepData } from '../../../state/redux/formSlice';
import { nextStep, setMaxCompletedStep, setStep } from '../../../state/redux/stepSlice'; // adjust path
import { ThemeContext } from '../../../theme/ThemeProvider';
const labels = [

  "Property Information",
  "Property Overview Tab",
  "Facilities & Amenities",
  "Shoot Conditions & Rules",
  "Transport Accessibility ",
  "Pricing & Payment Terms",
  "Photo & Video References",
  "Business Information",
  "Payout Account Details",
  "Completion Confirmed"
];


const StepItem = ({ label, index, isCurrent, isFinished, isLast, onPress }) => {
  return (
    <TouchableOpacity style={styles.stepItem} onPress={() => onPress(index)}>
      <View style={styles.stepWrapper}>
        <View style={[
          styles.circle,
          isFinished && styles.finishedCircle,
          isCurrent && styles.currentCircle,
        ]}>
          <Text style={styles.circleText}>
            {isFinished ? '✓' : index + 1}
          </Text>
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
  { label: "Afghanistan", value: "Afghanistan" },
  { label: "Albania", value: "Albania" },
  { label: "Algeria", value: "Algeria" },
  { label: "Andorra", value: "Andorra" },
  { label: "Angola", value: "Angola" },
  { label: "Antigua and Barbuda", value: "Antigua and Barbuda" },
  { label: "Argentina", value: "Argentina" },
  { label: "Armenia", value: "Armenia" },
  { label: "Australia", value: "Australia" },
  { label: "Austria", value: "Austria" },
  { label: "Azerbaijan", value: "Azerbaijan" },
  { label: "Bahamas", value: "Bahamas" },
  { label: "Bahrain", value: "Bahrain" },
  { label: "Bangladesh", value: "Bangladesh" },
  { label: "Barbados", value: "Barbados" },
  { label: "Belarus", value: "Belarus" },
  { label: "Belgium", value: "Belgium" },
  { label: "Belize", value: "Belize" },
  { label: "Benin", value: "Benin" },
  { label: "Bhutan", value: "Bhutan" },
  { label: "Bolivia", value: "Bolivia" },
  { label: "Bosnia and Herzegovina", value: "Bosnia and Herzegovina" },
  { label: "Botswana", value: "Botswana" },
  { label: "Brazil", value: "Brazil" },
  { label: "Brunei", value: "Brunei" },
  { label: "Bulgaria", value: "Bulgaria" },
  { label: "Burkina Faso", value: "Burkina Faso" },
  { label: "Burundi", value: "Burundi" },
  { label: "Cambodia", value: "Cambodia" },
  { label: "Cameroon", value: "Cameroon" },
  { label: "Canada", value: "Canada" },
  { label: "Cape Verde", value: "Cape Verde" },
  { label: "Central African Republic", value: "Central African Republic" },
  { label: "Chad", value: "Chad" },
  { label: "Chile", value: "Chile" },
  { label: "China", value: "China" },
  { label: "Colombia", value: "Colombia" },
  { label: "Comoros", value: "Comoros" },
  { label: "Congo (Brazzaville)", value: "Congo (Brazzaville)" },
  { label: "Congo (Kinshasa)", value: "Congo (Kinshasa)" },
  { label: "Costa Rica", value: "Costa Rica" },
  { label: "Croatia", value: "Croatia" },
  { label: "Cuba", value: "Cuba" },
  { label: "Cyprus", value: "Cyprus" },
  { label: "Czech Republic", value: "Czech Republic" },
  { label: "Denmark", value: "Denmark" },
  { label: "Djibouti", value: "Djibouti" },
  { label: "Dominica", value: "Dominica" },
  { label: "Dominican Republic", value: "Dominican Republic" },
  { label: "Ecuador", value: "Ecuador" },
  { label: "Egypt", value: "Egypt" },
  { label: "El Salvador", value: "El Salvador" },
  { label: "Equatorial Guinea", value: "Equatorial Guinea" },
  { label: "Eritrea", value: "Eritrea" },
  { label: "Estonia", value: "Estonia" },
  { label: "Eswatini", value: "Eswatini" },
  { label: "Ethiopia", value: "Ethiopia" },
  { label: "Fiji", value: "Fiji" },
  { label: "Finland", value: "Finland" },
  { label: "France", value: "France" },
  { label: "Gabon", value: "Gabon" },
  { label: "Gambia", value: "Gambia" },
  { label: "Georgia", value: "Georgia" },
  { label: "Germany", value: "Germany" },
  { label: "Ghana", value: "Ghana" },
  { label: "Greece", value: "Greece" },
  { label: "Grenada", value: "Grenada" },
  { label: "Guatemala", value: "Guatemala" },
  { label: "Guinea", value: "Guinea" },
  { label: "Guyana", value: "Guyana" },
  { label: "Haiti", value: "Haiti" },
  { label: "Honduras", value: "Honduras" },
  { label: "Hungary", value: "Hungary" },
  { label: "Iceland", value: "Iceland" },
  { label: "India", value: "India" },
  { label: "Indonesia", value: "Indonesia" },
  { label: "Iran", value: "Iran" },
  { label: "Iraq", value: "Iraq" },
  { label: "Ireland", value: "Ireland" },
  { label: "Israel", value: "Israel" },
  { label: "Italy", value: "Italy" },
  { label: "Jamaica", value: "Jamaica" },
  { label: "Japan", value: "Japan" },
  { label: "Jordan", value: "Jordan" },
  { label: "Kazakhstan", value: "Kazakhstan" },
  { label: "Kenya", value: "Kenya" },
  { label: "Kiribati", value: "Kiribati" },
  { label: "Kuwait", value: "Kuwait" },
  { label: "Kyrgyzstan", value: "Kyrgyzstan" },
  { label: "Laos", value: "Laos" },
  { label: "Latvia", value: "Latvia" },
  { label: "Lebanon", value: "Lebanon" },
  { label: "Lesotho", value: "Lesotho" },
  { label: "Liberia", value: "Liberia" },
  { label: "Libya", value: "Libya" },
  { label: "Liechtenstein", value: "Liechtenstein" },
  { label: "Lithuania", value: "Lithuania" },
  { label: "Luxembourg", value: "Luxembourg" },
  { label: "Madagascar", value: "Madagascar" },
  { label: "Malawi", value: "Malawi" },
  { label: "Malaysia", value: "Malaysia" },
  { label: "Maldives", value: "Maldives" },
  { label: "Mali", value: "Mali" },
  { label: "Malta", value: "Malta" },
  { label: "Marshall Islands", value: "Marshall Islands" },
  { label: "Mauritania", value: "Mauritania" },
  { label: "Mauritius", value: "Mauritius" },
  { label: "Mexico", value: "Mexico" },
  { label: "Micronesia", value: "Micronesia" },
  { label: "Moldova", value: "Moldova" },
  { label: "Monaco", value: "Monaco" },
  { label: "Mongolia", value: "Mongolia" },
  { label: "Montenegro", value: "Montenegro" },
  { label: "Morocco", value: "Morocco" },
  { label: "Mozambique", value: "Mozambique" },
  { label: "Myanmar", value: "Myanmar" },
  { label: "Namibia", value: "Namibia" },
  { label: "Nauru", value: "Nauru" },
  { label: "Nepal", value: "Nepal" },
  { label: "Netherlands", value: "Netherlands" },
  { label: "New Zealand", value: "New Zealand" },
  { label: "Nicaragua", value: "Nicaragua" },
  { label: "Niger", value: "Niger" },
  { label: "Nigeria", value: "Nigeria" },
  { label: "North Korea", value: "North Korea" },
  { label: "North Macedonia", value: "North Macedonia" },
  { label: "Norway", value: "Norway" },
  { label: "Oman", value: "Oman" },
  { label: "Pakistan", value: "Pakistan" },
  { label: "Palau", value: "Palau" },
  { label: "Palestine", value: "Palestine" },
  { label: "Panama", value: "Panama" },
  { label: "Papua New Guinea", value: "Papua New Guinea" },
  { label: "Paraguay", value: "Paraguay" },
  { label: "Peru", value: "Peru" },
  { label: "Philippines", value: "Philippines" },
  { label: "Poland", value: "Poland" },
  { label: "Portugal", value: "Portugal" },
  { label: "Qatar", value: "Qatar" },
  { label: "Romania", value: "Romania" },
  { label: "Russia", value: "Russia" },
  { label: "Rwanda", value: "Rwanda" },
  { label: "Saint Kitts and Nevis", value: "Saint Kitts and Nevis" },
  { label: "Saint Lucia", value: "Saint Lucia" },
  { label: "Saint Vincent and the Grenadines", value: "Saint Vincent and the Grenadines" },
  { label: "Samoa", value: "Samoa" },
  { label: "San Marino", value: "San Marino" },
  { label: "Saudi Arabia", value: "Saudi Arabia" },
  { label: "Senegal", value: "Senegal" },
  { label: "Serbia", value: "Serbia" },
  { label: "Seychelles", value: "Seychelles" },
  { label: "Sierra Leone", value: "Sierra Leone" },
  { label: "Singapore", value: "Singapore" },
  { label: "Slovakia", value: "Slovakia" },
  { label: "Slovenia", value: "Slovenia" },
  { label: "Solomon Islands", value: "Solomon Islands" },
  { label: "Somalia", value: "Somalia" },
  { label: "South Africa", value: "South Africa" },
  { label: "South Korea", value: "South Korea" },
  { label: "South Sudan", value: "South Sudan" },
  { label: "Spain", value: "Spain" },
  { label: "Sri Lanka", value: "Sri Lanka" },
  { label: "Sudan", value: "Sudan" },
  { label: "Suriname", value: "Suriname" },
  { label: "Sweden", value: "Sweden" },
  { label: "Switzerland", value: "Switzerland" },
  { label: "Syria", value: "Syria" },
  { label: "Taiwan", value: "Taiwan" },
  { label: "Tajikistan", value: "Tajikistan" },
  { label: "Tanzania", value: "Tanzania" },
  { label: "Thailand", value: "Thailand" },
  { label: "Timor-Leste", value: "Timor-Leste" },
  { label: "Togo", value: "Togo" },
  { label: "Tonga", value: "Tonga" },
  { label: "Trinidad and Tobago", value: "Trinidad and Tobago" },
  { label: "Tunisia", value: "Tunisia" },
  { label: "Turkey", value: "Turkey" },
  { label: "Turkmenistan", value: "Turkmenistan" },
  { label: "Tuvalu", value: "Tuvalu" },
  { label: "Uganda", value: "Uganda" },
  { label: "Ukraine", value: "Ukraine" },
  { label: "United Arab Emirates", value: "United Arab Emirates" },
  { label: "United Kingdom", value: "United Kingdom" },
  { label: "United States", value: "United States" },
  { label: "Uruguay", value: "Uruguay" },
  { label: "Uzbekistan", value: "Uzbekistan" },
  { label: "Vanuatu", value: "Vanuatu" },
  { label: "Vatican City", value: "Vatican City" },
  { label: "Venezuela", value: "Venezuela" },
  { label: "Vietnam", value: "Vietnam" },
  { label: "Yemen", value: "Yemen" },
  { label: "Zambia", value: "Zambia" },
  { label: "Zimbabwe", value: "Zimbabwe" }
];

const stateItems = [
  { label: 'Andhra Pradesh', value: 'AP' },
  { label: 'Arunachal Pradesh', value: 'AR' },
  { label: 'Assam', value: 'AS' },
  { label: 'Bihar', value: 'BR' },
  { label: 'Chhattisgarh', value: 'CG' },
  { label: 'Goa', value: 'GA' },
  { label: 'Gujarat', value: 'GJ' },
  { label: 'Haryana', value: 'HR' },
  { label: 'Himachal Pradesh', value: 'HP' },
  { label: 'Jharkhand', value: 'JH' },
  { label: 'Karnataka', value: 'KA' },
  { label: 'Kerala', value: 'KL' },
  { label: 'Madhya Pradesh', value: 'MP' },
  { label: 'Maharashtra', value: 'MH' },
  { label: 'Manipur', value: 'MN' },
  { label: 'Meghalaya', value: 'ML' },
  { label: 'Mizoram', value: 'MZ' },
  { label: 'Nagaland', value: 'NL' },
  { label: 'Odisha', value: 'OR' },
  { label: 'Punjab', value: 'PB' },
  { label: 'Rajasthan', value: 'RJ' },
  { label: 'Sikkim', value: 'SK' },
  { label: 'Tamil Nadu', value: 'TN' },
  { label: 'Telangana', value: 'TG' },
  { label: 'Tripura', value: 'TR' },
  { label: 'Uttar Pradesh', value: 'UP' },
  { label: 'Uttarakhand', value: 'UK' },
  { label: 'West Bengal', value: 'WB' },
  // Union Territories
  { label: 'Andaman and Nicobar Islands', value: 'AN' },
  { label: 'Chandigarh', value: 'CH' },
  { label: 'Dadra and Nagar Haveli and Daman and Diu', value: 'DN' },
  { label: 'Delhi', value: 'DL' },
  { label: 'Jammu and Kashmir', value: 'JK' },
  { label: 'Ladakh', value: 'LA' },
  { label: 'Lakshadweep', value: 'LD' },
  { label: 'Puducherry', value: 'PY' },
];

const BusinessForm_Sh = () => {
  const navigation = useNavigation();
  const [location, setLocation] = useState('India');
  const [selectedType, setSelectedType] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [description, setDescription] = useState('');
  const [address, setadress] = useState('');
  const [address1, setAddress1] = useState('');
  const [address2, setAddress2] = useState('');
  const [andress3, setAddress3] = useState('');
  const [addressCount, setAddressCount] = useState(1);
  const [panOrGSTNumber, setPanOrGSTNumber] = useState('');
  const { backgroundColor, color } = useContext(ThemeContext);
  const [errors, setErrors] = useState({
    location: false,
    selectedType: false,
    state: false,
    postalCode: false,
    description: false,
    panOrGSTNumber: false,
    address: false,
    address1: false
  });

  const businessTypes = [
    {
      key: 'Solo Proprietorship',
      label: 'Solo Proprietorship',
      description: 'You operate a business on your own without forming a separate legal entity.'
    },
    {
      key: 'Corporation',
      label: 'Corporation',
      description: 'Your business is a separate legal entity, distinct from its owners.'
    },
    {
      key: 'Partnership',
      label: 'Partnership',
      description: 'You and one or more people run a business together.'
    },
    {
      key: 'Individual',
      label: 'Individual',
      description: 'You conduct business using your personal name without registering a formal business entity.'
    }
  ];

  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector((state) => state.step.currentStep);


  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(7));

    }, [dispatch])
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

  const businessRedux = useSelector((state) => state.form.businessForm);
  const maxCompleted = useSelector((state) => state.step.maxCompletedStep);

  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(7)); // Step 7
      if (businessRedux) {
        setLocation(businessRedux.location || 'India');
        setSelectedType(businessRedux.selectedType || '');
        setState(businessRedux.state || '');
        setPostalCode(businessRedux.postalCode || '');
        setDescription(businessRedux.description || '');
        setPanOrGSTNumber(businessRedux.panOrGSTNumber || '');
        setAddress1(businessRedux.address1 || '');
        setadress(businessRedux.address || '');
        setAddress2(businessRedux.address2 || '');
        setAddress3(businessRedux.address3 || '');
      }
    }, [businessRedux])
  );

  const saveBusinessData = () => {
    dispatch(
      setEntireStepData({
        step: "businessForm",
        data: {
          location,
          selectedType,
          state,
          postalCode,
          description,
          panOrGSTNumber,
          address,
          address1,
          address2,
          andress3
        }
      })
    );
  };


  const handleStepPress = (index) => {
    saveBusinessData();
    if (index > maxCompleted) {
      Toast.show({
        type: "info",
        text1: `You can only access steps 0 to ${maxCompleted}.`,
        position: "bottom",
      });
      return;
    }
    dispatch(setStep(index));
    navigation.navigate(screens[index]);
  };
  const validateBusinessForm = () => {
    // If Individual, only location is required
    if (selectedType === 'Individual') {
      const newErrors = { location: !location || !location.trim() };
      setErrors(prev => ({ ...prev, ...newErrors }));
      return !newErrors.location;
    }
    const newErrors = {
      location: !location || !location.trim(),
      selectedType: !selectedType || !selectedType.trim(),
      state: !state || !state.trim(),
      postalCode: !postalCode || !postalCode.trim(),
      description: !description || !description.trim(),
      panOrGSTNumber: !panOrGSTNumber || !panOrGSTNumber.trim(),
      address: !address || !address.trim(),
      address1: !address1 || !address1.trim(),
    };

    setErrors(newErrors);

    return !Object.values(newErrors).some(Boolean);
  };

  const onNext = () => {
    if (!validateBusinessForm()) {
      Toast.show({
        type: "info",
        text1: "Please fill all required fields before proceeding.",
        position: "bottom",
      });
      return;
    }
    saveBusinessData();
    dispatch(setMaxCompletedStep(7));
    dispatch(nextStep());
    navigation.navigate("VerifyBankDetailsScreen");
  };




  return (
    <View style={[styles.boxContainer, backgroundColor]}>
      <View style={styles.boxContainer2}>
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
          decelerationRate="fast"
          contentContainerStyle={{ paddingHorizontal: screenWidth / 2 - STEP_WIDTH / 2 }}
        />
      </View>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 50}
      >
        <ScrollView
          contentContainerStyle={[styles.container, { backgroundColor }]}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.title, { color: color }]}>Business Information form</Text>
          <Text style={[styles.subtitle, { color: color }]}>Welcome! Let us know about your business.</Text>

          <Text style={[styles.label, { color: color }]}>Business Location *</Text>
          <View style={[
            styles.dropdownContainer,
            errors.location && styles.errormessage
          ]}>
            <RNPickerSelect
              onValueChange={setLocation}
              value={location}
              items={countries}
              style={pickerSelectStyles}
              placeholder={{ label: 'India', value: 'India' }}
            />
          </View>

          <Text style={[styles.label, { color: errors.selectedType ? 'red' : color }]}>Business Type *</Text>
          <Text style={[styles.helperText, { color: color }]}>
            (You can use it to retrieve documents such as your GST Registration Certificate or Udyam Certificate to select the appropriate business type. Please note that you can only select "Corporation" if the company name ends with Pvt. Ltd., Ltd., or a similar legal suffix. If your business is registered as a limited liability company, you cannot select "Individual".){' '}
          </Text>

          {businessTypes.map((type) => (
            <View key={type.key} style={{ marginBottom: 20 }}>
              <TouchableOpacity
                style={[
                  styles.optionContainer,
                  selectedType === type.key && styles.selectedOption
                ]}
                onPress={() => setSelectedType(type.key)}
              >
                <View style={styles.radioCircle}>
                  {selectedType === type.key && <View style={styles.selectedRb} />}
                </View>
                <Text style={styles.optionTitle}>{type.label}</Text>
              </TouchableOpacity>
              <Text style={[styles.optionDescription, { color: color }]}>{type.description}</Text>
            </View>
          ))}

          {selectedType !== 'Individual' && (
            <>
              <Text style={[styles.sectionTitle, { color: color }]}>Business Name & Address *</Text>
              <Text style={[styles.helperText2, { color: color }]}>
                Business name, used to register with your state or central government.
              </Text>
              <Text style={[styles.noteText, { color: color }]}>
                Please enter the business name displayed on [GST Registration Certificate] or [MSME/Udyam Certificate], and ensure the correct use of suffixes, spaces, and punctuation.
              </Text>

              <TextInput
                mode="outlined"
                label="Example: XYZ Company Private Limited *"
                value={description}
                onChangeText={setDescription}
                multiline={true}
                activeOutlineColor="#00A2E8"
                outlineColor={errors.description ? "red" : "gray"}
                style={styles.textInput2}
              />


              <Text style={[styles.sectionTitle, { color: color }]}>Permanent Account Number (PAN) / GSTIN *</Text>
              <Text style={[styles.noteText, { color: color }]}>
                Please enter the PAN or GSTIN assigned to your business.
                {'\n'}And note that it may take a few days for the PAN/GSTIN to be fully functional after issuance.
                {'\n'}Example: ABCDE1234F or 22ABCDE1234F1Z5
              </Text>
              <TextInput
                mode="outlined"
                label="22ABCDE1234F1Z5 *"
                value={panOrGSTNumber}
                onChangeText={setPanOrGSTNumber}
                multiline={true}
                activeOutlineColor="#00A2E8"
                outlineColor={errors.panOrGSTNumber ? "red" : "gray"}
                style={styles.textInput2}
              />


              <Text style={[styles.sectionTitle, { color: color }]}>Registered business address *</Text>
              <Text style={[styles.noteText, { color: color }]}>
                Please enter the registered business address as shown on your [GST Certificate] or [Udyam Certificate].
              </Text>

              <TextInput mode="outlined"
                label="Location *"
                value={address}
                onChangeText={setadress}
                multiline={true}
                activeOutlineColor="#00A2E8"
                outlineColor={errors.address ? "red" : "gray"}
                style={styles.textInput2}
              />


              {/* Address Line 1 + Add Button */}
              <View style={styles.rowBox}>
                <TextInput
                  mode="outlined"
                  label="Address Line 1*"
                  value={address1}
                  onChangeText={setAddress1}
                  multiline={true}
                  activeOutlineColor="#00A2E8"
                  outlineColor={errors.address1 ? "red" : "gray"}
                  style={styles.textInput}
                />

                {/* + icon */}
                {addressCount < 3 && (
                  <TouchableOpacity
                    onPress={() => setAddressCount(addressCount + 1)}
                    style={styles.plusIcon}
                  >
                    <Text style={styles.plusIcon2}>+</Text>
                  </TouchableOpacity>
                )}
              </View>
              {addressCount >= 2 && (
                <View style={styles.rowBox}>
                  <TextInput
                    mode="outlined"
                    label="Address Line 2 "
                    value={address2}
                    onChangeText={setAddress2}
                    multiline={true}
                    activeOutlineColor="#00A2E8"
                    style={styles.textInput}
                  />

                  {/* Remove button for Address 2 */}
                  <TouchableOpacity
                    onPress={() => {
                      setAddress2('');
                      if (addressCount > 1) setAddressCount(addressCount - 1);
                    }}
                    style={styles.closeBtn}
                  >
                    <Text style={styles.crossBtn}>x</Text>
                  </TouchableOpacity>
                </View>
              )}


              {addressCount >= 3 && (
                <View style={styles.rowBox}>
                  <TextInput
                    mode="outlined"
                    label="Address Line 3 "
                    value={andress3}
                    onChangeText={setAddress3}
                    multiline={true}
                    activeOutlineColor="#00A2E8"
                    style={styles.textInput}
                  />

                  {/* Remove button for Address 3 */}
                  <TouchableOpacity
                    onPress={() => {
                      setAddress3('');
                      if (addressCount > 2) setAddressCount(addressCount - 1);
                    }}
                    style={styles.closeBtn}
                  >
                    <Text style={styles.crossBtn}>x</Text>
                  </TouchableOpacity>
                </View>
              )}

              <View style={styles.row}>
                <View
                  style={[
                    styles.flexItem,
                    errors.state && { borderColor: 'red', borderWidth: 1, borderRadius: 5 }
                  ]}
                >
                  <RNPickerSelect
                    value={state}
                    items={stateItems}
                    onValueChange={setState}
                    placeholder={{ label: 'Select State *', value: null }}
                    style={pickerSelectStyles}
                  />
                </View>
                <TextInput
                  mode="outlined"
                  label="Postal Code *"
                  keyboardType="numeric"
                  value={postalCode}
                  onChangeText={(text) => {
                    setPostalCode(text);
                    setErrors(prev => ({ ...prev, postalCode: false }));
                  }}
                  activeOutlineColor="#00A2E8"
                  outlineColor={errors.postalCode ? "red" : "gray"}
                  style={{
                    marginTop: 8,
                    marginBottom: 12,
                    width: responsiveWidth(40),
                    backgroundColor: 'lightgray',
                    textAlignVertical: 'top',
                  }}
                />
              </View>
            </>
          )}
          <TouchableOpacity style={styles.nextButton} onPress={onNext}>
            <Text style={styles.nextButtonText}>NEXT</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  boxContainer: {
    flex: 1
  },
  boxContainer2: {
    paddingVertical: 10
  },
  container: {
    padding: 20,
    paddingBottom: 40,
    backgroundColor: '#fff',
  },
  textInput2: {
    marginTop: 8,
    marginBottom: 12,
    width: responsiveWidth(80),
    backgroundColor: 'lightgray',
    textAlignVertical: 'top',
  },
  crossBtn: {
    color: 'white',
    fontSize: 18
  },
  rowBox: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  textInput: {
    marginTop: 8,
    marginBottom: 12,
    width: responsiveWidth(70),
    backgroundColor: 'lightgray',
    textAlignVertical: 'top',
  },
  plusIcon2: {
    color: 'white',
    fontSize: 24
  },
  plusIcon: {
    marginLeft: 10,
    backgroundColor: '#00A2E8',
    width: 35,
    height: 35,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtn: {
    marginLeft: 10,
    backgroundColor: 'red',
    width: 35,
    height: 35,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  helperText2: {
    fontSize: 14,
    color: '#333',
    marginBottom: 6,
  },
  noteText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 10,
  },
  link: {
    color: '#007bff',
    textDecorationLine: 'underline',
  },
  helperText: {
    fontSize: 13,
    color: '#444',
    marginBottom: 14,
  },
  exampleLink: {
    fontSize: 13,
    color: '#007bff',
    textDecorationLine: 'underline',
  },
  dropdownContainer: {
    borderWidth: 0.5,
    width: responsiveWidth(80),
    borderRadius: 3,
    backgroundColor: 'lightgray',

    paddingHorizontal: 10,

    marginBottom: 20,
    height: 50,
  },
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 0.5,
    width: responsiveWidth(80),
    borderRadius: 3,
    backgroundColor: 'lightgray',
  },
  selectedOption: {
    borderColor: '#007bff',
    backgroundColor: '#e6f0ff',
  },
  radioCircle: {
    height: 22,
    width: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#007bff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  selectedRb: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#00A2E8",
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  optionDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 6,
    paddingLeft: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 8 // Optional: React Native >=0.71 for spacing
  },
  flexItem: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 3,
    backgroundColor: 'lightgray',

    paddingHorizontal: 10,

    height: 50,

  },
  postalInput: {
    flex: 1,
    // borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    // width: responsiveWidth(40),
    backgroundColor: 'lightgray',
    height: 5
  },
  nextButton: {
    backgroundColor: "#00A2E8",
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 20,
  },
  disabledButton: {
    backgroundColor: "#B0C4DE", // Light blue-gray color when disabled
  },
  nextButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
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
  errormessage: { borderColor: "red", borderWidth: 1 }
});

const pickerSelectStyles = {
  inputIOS: {
    fontSize: 16,
    padding: 10,
    color: "black",
  },
  inputAndroid: {
    fontSize: 16,
    padding: 10,
    color: "black",
  },
  placeholder: {
    color: "black",
  },
};

export default BusinessForm_Sh;