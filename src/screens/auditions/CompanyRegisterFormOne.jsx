import AsyncStorage from '@react-native-async-storage/async-storage';
import { pick, types } from '@react-native-documents/picker';
import { Picker } from '@react-native-picker/picker';
import FontAwesome from '@react-native-vector-icons/fontawesome';
import { useRoute } from '@react-navigation/native';
import React, { useCallback, useContext, useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  PermissionsAndroid,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  ToastAndroid
} from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import { businessTypes, countries } from '../../../src/utils/data';
import { getUserId } from '../../../src/utils/utils';
import privateAPI from '../../api/privateAPI';
import { Pressable, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import StepHeader from './StepHeader';

const FORM_STORAGE_KEY = 'companyFormData';

export default function CompanyRegisterFormOne({ navigation }) {
  const [companyName, setCompanyName] = useState('');
  const [gst, setGst] = useState('');
  const [location, setLocation] = useState("India");
  const [companyType, setCompanyType] = useState('');
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [haveGst, setHaveGst] = useState(false);
  const [haveBusinessCertificate, setHaveBusinessCertificate] = useState(false);
  const [houseNumber, setHouseNumber] = useState('');
  const [state, setState] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [landMark, setLandmark] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [companyDoc, setCompanyDoc] = useState(null);
  const [businessCertificate, setBusinessCertificate] = useState(null);
  const [gstCertificate, setGstCertificate] = useState(null);

  const route = useRoute();
  const theme = useContext(ThemeContext);

  useEffect(() => {
    loadFormData();
  }, []);

  useEffect(() => {
    saveFormData();
  }, [companyName, gst, businessCertificate, location, companyType, selectedMedia, haveGst, haveBusinessCertificate, houseNumber, state, pinCode, landMark, saveFormData]);
  console.log(companyType, "=======================================")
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
        setCompanyDoc(parsedData.companyDoc || null);
        setGstCertificate(parsedData.gstCertificate || null);
        setBusinessCertificate(parsedData.businessCertificate || null);
      }
    } catch (error) {
      console.error('Error loading form data:', error);
    }
  };

  const saveFormData = useCallback(async () => {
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
        companyDoc,
        gstCertificate,
      };


      await AsyncStorage.setItem(
        FORM_STORAGE_KEY,
        JSON.stringify(formData)
      );
    } catch (error) {
      console.error('Error saving form data:', error);
    }
  }, [companyName, gst, businessCertificate, location, companyType, selectedMedia, haveGst, haveBusinessCertificate, houseNumber, state, pinCode, landMark, companyDoc, gstCertificate]);

  useEffect(() => {
    saveFormData();
  }, [saveFormData]);

  // Reset all company-specific fields when companyType changes
  useEffect(() => {
    if (!companyType) return; // Don't reset on initial mount (empty string)

    setCompanyName('');
    setGst('');
    setSelectedMedia(null);
    setHaveGst(false);
    setHaveBusinessCertificate(false);
    setCompanyDoc(null);
    setGstCertificate(null);
    setBusinessCertificate(null);
    setErrors({});
    clearFormData(); // 👈 prevent stale data from being reloaded on next mount
  }, [companyType]);


  const clearFormData = async () => {
    try {
      await AsyncStorage.removeItem(FORM_STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing form data:', error);
    }
  };

  const toggleGst = () => setHaveGst(prev => !prev);
  const toggleBusinessCertificate = () => setHaveBusinessCertificate(prev => !prev);

  const validateForm = () => {
    const newErrors = {};

    // Required field validations
    if (!location) {
      newErrors.location = 'Please select a country';
    }

    if (!companyType) {
      newErrors.companyType = 'Please select a company type';
    }

    // For non-individual company types, require company name and company certificate
    if (companyType !== 'Individual') {
      if (!companyName.trim()) {
        newErrors.companyName = 'Company name is required';
      }

      // New: require company certificate upload
      if (companyType !== 'Solo Proprietorship' && !companyDoc) {
        newErrors.companyDoc = 'Please upload your company certificate';
      }
    }

    // GST
    if (haveGst) {
      // Either GST number or GST certificate is required
      if (!gst.trim() && !gstCertificate) {
        newErrors.gst = 'GST number or GST certificate is required';
      }
    }

    // GST (only for non Individual)
    if (companyType !== 'Individual' && haveGst) {
      if (!gst.trim() && !gstCertificate) {
        newErrors.gst = 'GST number or GST certificate is required';
      }
    }

    if (haveBusinessCertificate) {
      if (!businessCertificate || !businessCertificate.name) {
        newErrors.businessCertificate = 'Please upload your business certificate';
      }
    }
    // Business certificate (only for appropriate types)
    if (
      companyType !== 'Individual' &&
      companyType !== 'Partnership' &&
      companyType !== 'Solo Proprietorship' &&
      haveBusinessCertificate
    ) {
      if (!businessCertificate || !businessCertificate?.name) {
        newErrors.businessCertificate = 'Please upload your business certificate';
      }
    }

    // Address fields
    if (!houseNumber.trim()) {
      newErrors.houseNumber = 'House number is required';
    }

    if (!state.trim()) {
      newErrors.state = 'State is required';
    }

    if (!pinCode.trim()) {
      newErrors.pinCode = 'PIN code is required';
    }
    console.log('validateForm errors:', newErrors, { companyType, haveGst, haveBusinessCertificate });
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
        gstNumber: gst,
        state: state,
        userId: id,
        houseNumber: houseNumber,
        landMark: landMark,
        pinCode: pinCode,
        govtVerified: route.params.isRegistered,
        govtVerificationLink: route.params.companyLink,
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

      // 👇 NEW: Append Company Certificate document
      if (companyDoc) {
        formData.append('companyCertificateFiles', {
          uri: companyDoc.uri || companyDoc.path, // Handle both uri/path formats
          type: companyDoc.type || 'application/pdf', // Default to PDF
          name: companyDoc.name || 'company_certificate.pdf',
        });
      }

      // 👇 NEW: Append GST Certificate document (when GST is enabled)
      if (haveGst && gstCertificate) {
        formData.append('gstCertificateFiles', {
          uri: gstCertificate.uri || gstCertificate.path,
          type: gstCertificate.type || 'application/pdf',
          name: gstCertificate.name || 'gst_certificate.pdf',
        });
      }

      // 👇 NEW: Append Business Certificate document (when business cert is enabled)
      if (haveBusinessCertificate && businessCertificate) {
        formData.append('businessCertificateFiles', {
          uri: businessCertificate.uri || businessCertificate.path,
          type: businessCertificate.type || 'application/pdf',
          name: businessCertificate.name || 'business_certificate.pdf',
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
      ToastAndroid.show('Something gone wrong while uploading your form.', ToastAndroid.LONG);
      console.log('Error uploading:', error.response?.data || error.message);
    } finally {
      setIsSubmitting(false);
    }
  };


  const requestStoragePermission = async () => {
    if (Platform.OS === 'android') {
      const androidVersion = Platform.Version;

      // Android 13+ doesn't need READ_EXTERNAL_STORAGE
      if (androidVersion >= 33) {
        return true;
      }

      // Android 6-12 needs READ_EXTERNAL_STORAGE
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        {
          title: 'Storage Permission',
          message: 'App needs access to your storage to pick documents',
          buttonPositive: 'OK',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  };


  const pickBusinessCertificate = async () => {

    const hasPermission = await requestStoragePermission();
    if (!hasPermission) {
      Alert.alert('Permission denied', 'Please grant storage permission');
      return;
    }
    try {
      const res = await pick({
        type: [types.pdf, types.images],
        allowMultiSelection: false,
      });

      // res is an array
      setBusinessCertificate(res[0]);
    } catch (err) {
      if (err?.code !== 'DOCUMENT_PICKER_CANCELED') {
        console.log('Picker error:', err);
      }
    }
  };

  const pickCompanyCertificate = async () => {
    try {
      const res = await pick({
        type: [types.pdf, types.images],
        allowMultiSelection: false,
      });

      // res is an array
      setCompanyDoc(res[0]);
    } catch (err) {
      if (err?.code !== 'DOCUMENT_PICKER_CANCELED') {
        console.log('Picker error:', err);
      }
    }
  };

  const pickGstCertificate = async () => {
    try {
      const res = await pick({
        type: [types.pdf, types.images],
        allowMultiSelection: false,
      });

      // res is an array
      setGstCertificate(res[0]);
    } catch (err) {
      if (err?.code !== 'DOCUMENT_PICKER_CANCELED') {
        console.log('Picker error:', err);
      }
    }
  };

  const removeCompanyDoc = () => {
    setCompanyDoc(null);
    setErrors(prev => ({ ...prev, companyDoc: undefined }));
  };

  const removeGstCertificate = () => {
    setGstCertificate(null);
    setErrors(prev => ({ ...prev, gst: undefined }));
  };

  const removeBusinessCertificateFile = () => {
    setBusinessCertificate(null);
    setErrors(prev => ({ ...prev, businessCertificate: undefined }));
  };

  const removeLogo = () => {
    setSelectedMedia(null);
  };

  return (
    <KeyboardAvoidingView
      style={[globals.flex_1, { backgroundColor: theme.backgroundColor }]}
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
        <View style={[styles.pickerSelect, { backgroundColor: theme.backgroundColorSecondary }, errors.location && styles.inputError]}>
          <Picker
            selectedValue={location}
            onValueChange={(itemValue) => setLocation(itemValue)}
            style={styles.picker}
          >
            {/* Placeholder */}
            <Picker.Item
              label="India"
              value={"India"}
              color={theme.color}
            />

            {countries.map(c => (
              <Picker.Item
                key={c.value}
                label={c.label}
                value={c.value}
              />
            ))}
          </Picker>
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
          <View key={type.key} style={[styles.mb20]}>
            <Pressable
              style={[
                styles.optionContainer,
                companyType === type.key && styles.selectedOption,
                errors.companyType && styles.inputError,
                { backgroundColor: theme.backgroundColorSecondary }
              ]}
              onPress={() => setCompanyType(type.key)}
            >
              <View style={styles.radioCircle}>
                {companyType === type.key && <View style={styles.selectedRb} />}
              </View>
              <Text style={styles.optionTitle}>{type.label}</Text>
            </Pressable>
            <Text style={styles.optionDescription}>{type.description}</Text>
          </View>
        ))}
        {errors.companyType && <Text style={styles.errorText}>{errors.companyType}</Text>}

        {companyType !== "Individual" && (
          <>
            <Text style={styles.label}>Production Company Name & Address</Text>
            <Text style={styles.subLabel}>
              Please enter the Production company name to be displayed as on (MSME / UDYAM Certificate), & ensure the correct use of suffixes,
              spaces, and punctuation.
            </Text>

            {companyType !== "Solo Proprietorship" &&
              <>
                <TouchableOpacity
                  style={[
                    styles.input,
                    { backgroundColor: theme.backgroundColorSecondary },
                    styles.uploadBox,
                    errors.companyDoc && styles.inputError,
                  ]}
                  onPress={pickCompanyCertificate}
                >
                  <View themed={false} style={styles.center_row}>
                    <Text style={companyDoc?.name ? theme.color : styles.placeholderColor}>
                      {
                        companyDoc
                          ? companyDoc.name
                          : companyType === "Partnership"
                            ? "Upload Partnership Agreement"
                            : "Upload Company Certificates"
                      }
                    </Text>

                    {companyDoc && (
                      <TouchableOpacity onPress={removeCompanyDoc}>
                        <Text style={globals.textRed}>Remove</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </TouchableOpacity>
                {errors.companyDoc && <Text style={styles.errorText}>{errors.companyDoc}</Text>}
              </>
            }


            <TextInput
              style={[styles.input, { backgroundColor: theme.backgroundColorSecondary },
              errors.companyName && styles.inputError]}
              placeholder="Enter Production Company Name"
              placeholderTextColor="rgb(145, 145, 145)"
              onChangeText={setCompanyName}
              value={companyName}
            />

            {errors.companyName && (
              <Text style={styles.errorText}>{errors.companyName}</Text>
            )}

            <View>
              <Text style={styles.label}>Upload Company Logo</Text>

              {selectedMedia ? (
                <View>
                  <TouchableOpacity
                    style={[
                      styles.logoPreview,
                      { backgroundColor: theme.backgroundColorSecondary },
                    ]}
                    onPress={openGallery}
                  >
                    <Image
                      source={{ uri: selectedMedia }}
                      style={globals.width_height_full}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={removeLogo}
                    style={styles.touchableOpacity}
                  >
                    <Text style={globals.textRed}>Remove Logo</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={[
                    styles.uploadButton,
                    { backgroundColor: theme.backgroundColorSecondary },
                  ]}
                  onPress={openGallery}
                >
                  <View
                    style={[
                      styles.uploadLogo,
                      { backgroundColor: theme.backgroundColorSecondary, borderRadius: 12 },
                    ]}
                  >
                    <Text style={styles.uploadButtonText}>Upload Logo</Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Do you have GST Registered?</Text>
              <Switch value={haveGst} onValueChange={toggleGst} />
            </View>

            {haveGst && (
              <View>
                <Text style={[styles.label, styles.w75]}>
                  Please enter the GSTIN assigned to your business.
                </Text>

                <TextInput
                  style={[styles.input, { backgroundColor: theme.backgroundColorSecondary },
                  errors.gst && styles.inputError]}
                  placeholder="Enter your GST Number"
                  placeholderTextColor="rgb(145, 145, 145)"
                  onChangeText={setGst}
                  value={gst}
                />

                {companyType !== "Partnership" &&
                  <>
                    <Text style={[{ textAlign: 'center' }, globals.mb_8]}>
                      --------------------OR-------------------
                    </Text>


                    <TouchableOpacity
                      style={[
                        styles.input,
                        { backgroundColor: theme.backgroundColorSecondary },
                        styles.uploadBox,
                        errors.gst && styles.inputError,
                      ]}
                      onPress={pickGstCertificate}
                    >
                      <View themed={false} style={styles.center_row}>
                        <Text style={gstCertificate?.name ? theme.color : styles.placeholderColor}>
                          {gstCertificate ? gstCertificate.name : 'Upload GST Certificate'}
                        </Text>

                        {gstCertificate && (
                          <TouchableOpacity onPress={removeGstCertificate}>
                            <FontAwesome name='trash' size={20} color="red" />
                          </TouchableOpacity>
                        )}
                      </View>
                    </TouchableOpacity>

                    {errors.gst && (
                      <Text style={styles.errorText}>{errors.gst}</Text>
                    )}
                  </>
                }
              </View>
            )}

            {companyType !== "Partnership" && companyType !== "Solo Proprietorship" &&
              <>
                <View style={styles.row}>
                  <Text style={[styles.label, styles.w75]}>
                    Do you have Business Certificate?
                  </Text>
                  <Switch
                    value={haveBusinessCertificate}
                    onValueChange={toggleBusinessCertificate}
                  />
                </View>

                {haveBusinessCertificate && (
                  <>
                    <Text style={styles.subLabel}>
                      Please upload the Business Certificate
                    </Text>

                    <TouchableOpacity
                      style={[
                        styles.input,
                        { backgroundColor: theme.backgroundColorSecondary },
                        styles.uploadBox,
                        errors.businessCertificate && styles.inputError,
                      ]}
                      onPress={pickBusinessCertificate}
                    >
                      <View themed={false} style={styles.center_row}>
                        <Text style={businessCertificate?.name ? theme.color : styles.placeholderColor}>
                          {businessCertificate
                            ? businessCertificate.name
                            : 'Upload Business Certificate'}
                        </Text>

                        {businessCertificate && (
                          <TouchableOpacity onPress={removeBusinessCertificateFile}>
                            <FontAwesome name='trash' size={20} color="red" />
                          </TouchableOpacity>
                        )}
                      </View>
                    </TouchableOpacity>

                    {errors.businessCertificate && (
                      <Text style={styles.errorText}>
                        {errors.businessCertificate}
                      </Text>
                    )}

                    <TouchableOpacity>
                      <Text style={[styles.subLabel, globals.m_0]}>
                        See more examples
                      </Text>
                    </TouchableOpacity>
                  </>
                )}
              </>
            }

          </>
        )}

        <View>
          <Text style={styles.label}>Office Address</Text>
          <Text style={styles.subLabel}>
            Please enter the complete address of your office located
          </Text>

          <View>
            {/* Full Address */}
            <View style={[styles.inputContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
              <Text style={[styles.formLabel, { backgroundColor: theme.backgroundColor }]}>Full Address</Text>
              <TextInput
                style={[errors.houseNumber && styles.inputError]}
                onChangeText={setHouseNumber}
                value={houseNumber}
              />
            </View>
            {errors.houseNumber && <Text style={styles.errorText}>{errors.houseNumber}</Text>}

            <View style={styles.row}>
              {/* Landmark */}
              <View style={[styles.inputContainerSmall, { backgroundColor: theme.backgroundColorSecondary }]}>
                <Text style={[styles.formLabel, { backgroundColor: theme.backgroundColor }]}>Landmark</Text>
                <TextInput style={styles.inputSmall} onChangeText={setLandmark} value={landMark} />
              </View>
              {/* State */}
              <View style={[styles.inputContainerSmall, { backgroundColor: theme.backgroundColorSecondary }]}>
                <Text style={[styles.formLabel, { backgroundColor: theme.backgroundColor }]}>State</Text>
                <TextInput
                  style={[styles.inputSmall, errors.state && styles.inputError]}
                  onChangeText={setState}
                  value={state}
                />
              </View>
            </View>
            {errors.state && <Text style={styles.errorText}>{errors.state}</Text>}

            <View style={[styles.inputContainerSmall, { backgroundColor: theme.backgroundColorSecondary, width: "48%" }]}>
              <Text style={[styles.formLabel, { backgroundColor: theme.backgroundColor }]}>Pin/Zip Code</Text>
              <TextInput
                style={[styles.inputSmall, errors.pinCode && styles.inputError]}
                onChangeText={setPinCode}
                value={pinCode}
                keyboardType="number-pad"
              />
            </View>
            {errors.pinCode && <Text style={styles.errorText}>{errors.pinCode}</Text>}
          </View>
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          style={[styles.continueBtn, isSubmitting && { backgroundColor: theme.backgroundColorSecondary }]}
          onPress={handleNext}
          disabled={isSubmitting}
        >
          <Text style={styles.btnText}>{isSubmitting ? 'Submitting...' : 'Get Verified'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView >
  );
}

const styles = StyleSheet.create({
  touchableOpacity: { marginTop: 8, alignSelf: 'flex-start' },
  center_row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  picker: { borderRadius: 12 },
  mb20: { marginBottom: 20 },
  container: { flex: 1, padding: 16 },
  formTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 10,
  },

  label: {
    fontWeight: 'bold',
    marginTop: 10,
    fontSize: 19,
  },
  subLabel: {
    marginTop: 2,
    marginBottom: 10,
    fontSize: 10,
  },
  exampleText: {
    marginTop: 4,
  },
  input: {
    padding: 10,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#000',
    borderRadius: 10,

  },
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 14,
    borderWidth: 2,
    borderColor: '#000',
    borderRadius: 10,
  },
  selectedOption: {
    borderColor: '#4285f4',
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
    fontSize: 18,
  },
  optionDescription: {
    fontSize: 14,
    marginTop: 4,
  },
  pickerSelect: {
    borderWidth: 2,
    borderColor: '#000',
    borderRadius: 12,
  },
  uploadButton: {
    width: 150,
    height: 150,
    marginTop: 15,
    borderColor: '#000',
    borderWidth: 3,
    borderRadius: 12,
  },
  uploadButtonText: {
    fontWeight: 'bold',
    textAlign: 'center',
  },
  logoPreview: {
    padding: 8,
    borderRadius: 10,
    marginBottom: 10,
    height: 150,
    width: 150,
    borderColor: '#000',
    borderWidth: 3,
    marginTop: 10,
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
    position: 'relative',
  },
  formLabel: {
    position: 'absolute',
    top: 0,
    left: 8,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 12,
    fontWeight: '600',
    zIndex: 10,
    marginTop: -10,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  inputContainerSmall: {
    flex: 0.48,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#000',
    borderRadius: 5,
    position: 'relative',
  },

  inputSmall: {
    height: 40,
    marginTop: 6,
    fontSize: 16,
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
    fontWeight: 'bold',
    fontSize: 17,
    color: "white"
  },
  errorText: {
    fontSize: 12,
    marginTop: -5,
    marginBottom: 10,
    marginLeft: 5,
  },
  inputError: {
    borderColor: '#ff0000',
  },
  w75: { width: '75%' },
  placeholderColor: { color: "rgb(145, 145, 145)" }
});