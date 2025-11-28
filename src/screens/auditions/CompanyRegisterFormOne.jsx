import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  Button,
  StyleSheet,
  Text,
  ScrollView,
  Image,
  Alert,
  TouchableOpacityBase,
  ToastAndroid,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import StepHeader from './StepHeader';
import { countries, businessTypes } from '../../../src/utils/data';
import RNPickerSelect from 'react-native-picker-select';
import { TouchableOpacity } from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import { Switch } from 'react-native';
import { useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import privateAPI from '../../api/privateAPI';
import { getUserId } from '../../../src/utils/utils';

const FORM_STORAGE_KEY = 'companyFormData';

export default function CompanyRegisterFormOne({ navigation }) {
  const [companyName, setCompanyName] = useState('');
  const [gst, setGst] = useState('');
  const [businessCertificate, setBusinessCertificate] = useState('');
  const [location, setLocation] = useState(null);
  const [companyType, setCompanyType] = useState('');
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [haveGst, setHaveGst] = useState(false);
  const [haveBusinessCertificate, setHaveBusinessCertificate] = useState(false);
  const [houseNumber, setHouseNumber] = useState('');
  const [state, setState] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [landMark, setLandmark] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Error states for validation
  const [errors, setErrors] = useState({});

  const route = useRoute();

  // Load saved form data on component mount
  useEffect(() => {
    loadFormData();
  }, []);

  // Save form data whenever any state changes
  useEffect(() => {
    saveFormData();
  }, [
    companyName,
    gst,
    businessCertificate,
    location,
    companyType,
    selectedMedia,
    haveGst,
    haveBusinessCertificate,
    houseNumber,
    state,
    pinCode,
    landMark,
  ]);

  const loadFormData = async () => {
    try {
      const savedData = await AsyncStorage.getItem(FORM_STORAGE_KEY);
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        setCompanyName(parsedData.companyName || '');
        setGst(parsedData.gst || '');
        setBusinessCertificate(parsedData.businessCertificate || '');
        setLocation(parsedData.location || null);
        setCompanyType(parsedData.companyType || '');
        setSelectedMedia(parsedData.selectedMedia || null);
        setHaveGst(parsedData.haveGst || false);
        setHaveBusinessCertificate(parsedData.haveBusinessCertificate || false);
        setHouseNumber(parsedData.houseNumber || '');
        setState(parsedData.state || '');
        setPinCode(parsedData.pinCode || '');
        setLandmark(parsedData.landMark || '');
      }
    } catch (error) {
      console.error('Error loading form data:', error);
    }
  };

  const saveFormData = async () => {
    try {
      const formData = {
        companyName,
        gst,
        businessCertificate,
        location,
        companyType,
        selectedMedia,
        haveGst,
        haveBusinessCertificate,
        houseNumber,
        state,
        pinCode,
        landMark,
      };
      await AsyncStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(formData));
    } catch (error) {
      console.error('Error saving form data:', error);
    }
  };

  const clearFormData = async () => {
    try {
      await AsyncStorage.removeItem(FORM_STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing form data:', error);
    }
  };

  const toggleGst = () => setHaveGst(prev => !prev);
  const toggleBusinessCertificate = () => setHaveBusinessCertificate(prev => !prev);

  // Validation function
  const validateForm = () => {
    const newErrors = {};

    // Required field validations
    if (!location) {
      newErrors.location = 'Please select a country';
    }

    if (!companyType) {
      newErrors.companyType = 'Please select a company type';
    }

    if (!companyName.trim()) {
      newErrors.companyName = 'Company name is required';
    }

    if (haveGst && !gst.trim()) {
      newErrors.gst = 'GST number is required';
    }

    if (haveBusinessCertificate && !businessCertificate.trim()) {
      newErrors.businessCertificate = 'Business certificate number is required';
    }

    if (!houseNumber.trim()) {
      newErrors.houseNumber = 'House number is required';
    }

    if (!state.trim()) {
      newErrors.state = 'State is required';
    }

    if (!pinCode.trim()) {
      newErrors.pinCode = 'PIN code is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  async function openGallery() {
    try {
      const images = await ImagePicker.openPicker({
        multiple: false,
        mediaType: 'photo',
      });
      if (images.length === 0) throw new Error('No media selected.');
      setSelectedMedia(images.path);
    } catch (error) {
      if (error.message.includes('cancelled')) {
        return;
      }
      console.log('Image picker error:', error);
      Alert.alert(
        'Error',
        error.message ||
          'Failed to select image. Please check app permissions and storage space, then try again.',
      );
    }
  }

  const handleNext = async () => {
    // Validate form before submission
    if (!validateForm()) {
      ToastAndroid.show('Please fill in all required fields', ToastAndroid.LONG);
      return;
    }

    setIsSubmitting(true);
    const id = await getUserId();
    try {
      const companyData = {
        companyName: companyName,
        location: location,
        companyType: companyType,
        gstRegistered: haveGst,
        businessCertificate: haveBusinessCertificate,
        businessCertificateNumber: businessCertificate,
        gstNumber: gst,
        state: state,
        userId: id,
        houseNumber: houseNumber,
        landMark: landMark,
        pinCode: pinCode,
        govtVerified: route.params.isRegistered,
        govtVerificationLink: route.params.companyLink,
        accessCode: '',
      };

      const formData = new FormData();
      // 👇 company as text field
      formData.append('company', {
        name: 'company',
        type: 'application/json',
        string: JSON.stringify(companyData),
      });
      if (selectedMedia) {
        formData.append('logoFiles', {
          uri: selectedMedia, // local file path from ImagePicker
          type: 'image/webp', // or use images.mime if available
          name: 'logo.jpg', // or extract from path if needed
        });
      }

      const response = await privateAPI.post('/api/companies/saveAuditionCompany', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Clear form data and errors only on successful submission
      await clearFormData();
      setErrors({});
      response.data.data.status === false
        ? navigation.navigate('ConfirmationScreen', {
            verificationStatus: response.data.data.verificationStatus,
          })
        : navigation.navigate('CreateAudition');
    } catch (error) {
      ToastAndroid.show('Validation Error', ToastAndroid.LONG);
      console.log('Error uploading:', error.response?.data || error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 80}
    >
      <ScrollView style={styles.container}>
        <StepHeader currentStep={1} />
        <Text style={styles.formTitle}>PRODUCTION COMPANY INFO. FORM</Text>
        <Text style={styles.subLabel}>Welcome! Let us know more about your Company.</Text>

        <Text style={styles.label}>Production Company Location</Text>
        <Text style={styles.subLabel}>Where does your Company Operate?</Text>

        {/* Country Picker */}
        <View style={[styles.pickerSelect, errors.location && styles.inputError]}>
          <RNPickerSelect
            onValueChange={setLocation}
            value={location}
            items={countries.map(c => ({
              label: c.label,
              value: c.value,
            }))}
            placeholder={{ label: 'Select country...', value: null }}
            style={{
              inputAndroid: {
                color: '#000',
              },
              inputIOS: {
                color: '#000',
              },
              placeholder: {
                color: '#999',
              },
            }}
          />
        </View>
        {errors.location && <Text style={styles.errorText}>{errors.location}</Text>}
        <Text style={styles.exampleText}>For Example: "INDIA"</Text>

        <Text style={styles.label}>Production Company Type</Text>
        <Text style={styles.subLabel}>
          Choose your company type based on official documents (GST, Udyam, Incorporation). Select
          "Corporation" only if registered as Pvt. Ltd., Ltd., LLP, or Inc. Limited Liability
          entities can't be "Individual" or "Freelancer." Ensure your choice matches your legal
          structure for trust and compliance.
        </Text>

        {/* Business Type Radio Buttons */}
        {businessTypes.map(type => (
          <View key={type.key} style={{ marginBottom: 20 }}>
            <TouchableOpacity
              style={[
                styles.optionContainer,
                companyType === type.key && styles.selectedOption,
                errors.companyType && styles.inputError,
              ]}
              onPress={() => setCompanyType(type.key)}
            >
              <View style={styles.radioCircle}>
                {companyType === type.key && <View style={styles.selectedRb} />}
              </View>
              <Text style={styles.optionTitle}>{type.label}</Text>
            </TouchableOpacity>
            <Text style={styles.optionDescription}>{type.description}</Text>
          </View>
        ))}
        {errors.companyType && <Text style={styles.errorText}>{errors.companyType}</Text>}

        <Text style={styles.label}>Production Company Name & Address</Text>
        <Text style={styles.subLabel}>
          Please enter the Production company name to be displayed as on (GST Registration
          Certificate) or (MSME / UDYAM Certificate), & ensure the correct use of suffixes, spaces,
          and punctuation.
        </Text>

        <TextInput
          style={[styles.input, errors.companyName && styles.inputError]}
          placeholder="Production Company Name"
          placeholderTextColor="#000"
          onChangeText={setCompanyName}
          value={companyName}
        />
        {errors.companyName && <Text style={styles.errorText}>{errors.companyName}</Text>}

        {companyType !== 'Individual' && (
          <>
            <Text style={styles.label}>Upload Company Logo</Text>
            {selectedMedia ? (
              <TouchableOpacity style={styles.logoPreview} onPress={openGallery}>
                <Image source={{ uri: selectedMedia }} style={{ width: '100%', height: '100%' }} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.uploadButton} onPress={openGallery}>
                <View style={styles.uploadLogo}>
                  <Text style={styles.uploadButtonText}>Upload Logo</Text>
                </View>
              </TouchableOpacity>
            )}
          </>
        )}

        <View style={styles.row}>
          <Text style={styles.label}>Do you have GST Registered?</Text>
          <Switch value={haveGst} onValueChange={toggleGst} />
        </View>
        {haveGst && (
          <>
            <Text style={[styles.label, { width: '75%' }]}>
              Please enter the GSTIN assigned to your business.
            </Text>
            <TextInput
              style={[styles.input, errors.gst && styles.inputError]}
              placeholder="Enter your GST Number"
              placeholderTextColor="#000"
              onChangeText={setGst}
              value={gst}
            />
            {errors.gst && <Text style={styles.errorText}>{errors.gst}</Text>}
            <TouchableOpacity>
              <Text style={[styles.subLabel, { marginTop: 0 }]}>See More example</Text>
            </TouchableOpacity>
          </>
        )}
        <View style={styles.row}>
          <Text style={[styles.label, { width: '75%' }]}>Do you have Business Certificate?</Text>
          <Switch value={haveBusinessCertificate} onValueChange={toggleBusinessCertificate} />
        </View>
        {haveBusinessCertificate && (
          <>
            <Text style={styles.subLabel}>Please enter the Business Certificate.</Text>
            <TextInput
              style={[styles.input, errors.businessCertificate && styles.inputError]}
              placeholder="Enter your Business Certificate"
              placeholderTextColor="#000"
              onChangeText={setBusinessCertificate}
              value={businessCertificate}
            />
            {errors.businessCertificate && (
              <Text style={styles.errorText}>{errors.businessCertificate}</Text>
            )}
            <TouchableOpacity>
              <Text style={[styles.subLabel, { marginTop: 0 }]}>See More example</Text>
            </TouchableOpacity>
          </>
        )}

        <View>
          <Text style={styles.label}>Office Address</Text>
          <Text style={styles.subLabel}>
            Please enter the complete address of your office located
          </Text>

          <View>
            {/* Full Address */}
            <View style={styles.inputContainer}>
              <Text style={styles.formLabel}>House No/Flat No</Text>
              <TextInput
                style={[{ color: 'black' }, errors.houseNumber && styles.inputError]}
                onChangeText={setHouseNumber}
                value={houseNumber}
              />
            </View>
            {errors.houseNumber && <Text style={styles.errorText}>{errors.houseNumber}</Text>}

            <View style={styles.row}>
              {/* Landmark */}
              <View style={styles.inputContainerSmall}>
                <Text style={styles.formLabel}>Landmark</Text>
                <TextInput style={styles.inputSmall} onChangeText={setLandmark} value={landMark} />
              </View>
              {/* State */}
              <View style={styles.inputContainerSmall}>
                <Text style={styles.formLabel}>State</Text>
                <TextInput
                  style={[styles.inputSmall, errors.state && styles.inputError]}
                  onChangeText={setState}
                  value={state}
                />
              </View>
            </View>
            {errors.state && <Text style={styles.errorText}>{errors.state}</Text>}

            <View style={styles.inputContainerSmall}>
              <Text style={styles.formLabel}>PIN/ZIP Code</Text>
              <TextInput
                style={[styles.inputSmall, errors.pinCode && styles.inputError]}
                onChangeText={setPinCode}
                value={pinCode}
              />
            </View>
            {errors.pinCode && <Text style={styles.errorText}>{errors.pinCode}</Text>}
          </View>
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          style={[styles.continueBtn, isSubmitting && { backgroundColor: '#cccccc' }]}
          onPress={handleNext}
          disabled={isSubmitting}
        >
          <Text style={styles.btnText}>{isSubmitting ? 'Submitting...' : 'Get Verified'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  formTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 10,
    color: 'black',
  },
  welcomeText: {
    marginBottom: 20,
    color: 'black',
  },
  label: {
    fontWeight: 'bold',
    marginTop: 10,
    color: 'black',
    fontSize: 19,
  },
  subLabel: {
    marginTop: 4,
    marginBottom: 10,
    color: '#666',
    placeholderTextColor: '#000',
    fontSize: 10,
    color: 'black',
  },
  exampleText: {
    color: '#999',
    marginTop: 4,
    color: 'black',
  },
  input: {
    padding: 10,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#000',
    borderRadius: 10,
    backgroundColor: '#ccc',
    color: '#000',
  },
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 14,
    borderWidth: 2,
    borderColor: '#000',
    borderRadius: 10,
    backgroundColor: '#ccc',
  },
  selectedOption: {
    borderColor: '#4285f4',
    backgroundColor: '#e6f0ff',
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#666',
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedRb: {
    height: 14,
    width: 14,
    borderRadius: 7,
    backgroundColor: '#4285f4',
  },
  optionTitle: {
    fontWeight: '500',
    color: 'black',
    fontSize: 18,
  },
  optionDescription: {
    color: '#666',
    fontSize: 14,
    marginTop: 4,
  },
  pickerSelect: {
    borderWidth: 2,
    borderColor: '#000',
    borderRadius: 10,
    backgroundColor: '#ccc',
    color: '#000',
  },
  uploadButton: {
    backgroundColor: '#bdbdbd',
    width: 150,
    height: 150,
    marginTop: 15,
    borderColor: '#000',
    borderWidth: 3,
    borderRadius: 10,
  },
  uploadButtonText: {
    color: '#000',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  logoPreview: {
    padding: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    marginBottom: 10,
    height: 150,
    width: 150,
    borderColor: '#000',
    borderWidth: 3,
    marginTop: 10,
  },
  logoPreviewText: {
    color: '#333',
    fontStyle: 'italic',
  },
  uploadLogo: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  inputContainer: {
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#000',
    borderRadius: 5,
    backgroundColor: '#ccc',
    position: 'relative',
  },
  formLabel: {
    position: 'absolute',
    top: 0,
    left: 8,
    paddingHorizontal: 10,
    paddingVertical: 2,
    backgroundColor: '#fff',
    borderRadius: 4,
    fontSize: 12,
    fontWeight: '600',
    color: '#222',
    zIndex: 10,
    marginTop: -10,
    color: 'black',
  },
  inputLarge: {
    height: 48,
    marginTop: 6,
    fontSize: 16,
    backgroundColor: 'transparent',
    color: '#222',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inputContainerSmall: {
    flex: 0.48,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#000',
    borderRadius: 5,
    backgroundColor: '#ccc',
    position: 'relative',
  },
  labelSmall: {
    position: 'absolute',
    top: 0,
    left: 8,
    paddingHorizontal: 10,
    paddingVertical: 2,
    backgroundColor: '#fff',
    borderRadius: 8,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
    zIndex: 10,
    marginTop: -16,
  },
  inputSmall: {
    height: 40,
    marginTop: 6,
    fontSize: 16,
    backgroundColor: 'transparent',
    color: '#222',
  },
  inputContainerMedium: {
    borderWidth: 4,
    borderColor: '#888',
    borderRadius: 10,
    paddingTop: 16,
    paddingBottom: 8,
    paddingHorizontal: 6,
    backgroundColor: '#ccc',
    position: 'relative',
  },
  labelMedium: {
    position: 'absolute',
    top: 0,
    left: 8,
    paddingHorizontal: 10,
    paddingVertical: 2,
    backgroundColor: '#fff',
    borderRadius: 8,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
    zIndex: 10,
    marginTop: -16,
  },
  inputMedium: {
    height: 40,
    marginTop: 6,
    fontSize: 16,
    backgroundColor: 'transparent',
    color: '#222',
  },
  continueBtn: {
    backgroundColor: '#19a1f7',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 40,
  },
  btnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 17,
  },
  errorText: {
    color: '#000',
    fontSize: 12,
    marginTop: -5,
    marginBottom: 10,
    marginLeft: 5,
  },
  inputError: {
    borderColor: '#ff0000',
    color: '#000',
  },
});
