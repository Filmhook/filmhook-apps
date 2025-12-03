import FastImage from '@d11/react-native-fast-image';
import CountryPicker from '@perttu/react-native-country-picker-modal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';

const indianStates = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

const steps = [
  { label: 'Business Info', route: 'BusinessFormformarket' },
  { label: 'Seller Info', route: 'SellerForm' },
  { label: 'Shop', route: 'ShopForm' },
  { label: 'Verification', route: 'BusinessFormformarket' },
];

const SellerForm = () => {
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
    trigger,
    reset,
  } = useForm({
    defaultValues: {
      firstName: '',
      middleName: '',
      lastName: '',
      citizenship: '',
      placeOfBirth: '',
      dob: '',
      IdentityProofNumber: '',
      countryOfIssued: '',
      idExpiry: '',
      addressLine1: '',
      addressLine2: '',
      addressLine3: '',
      state: '',
      postalCode: '',
      agreement: false,
    },
  });

  const [showPicker, setShowPicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showExpiryPicker, setShowExpiryPicker] = useState(false);
  const [selectedExpiryDate, setSelectedExpiryDate] = useState(null);
  const [countryVisible, setCountryVisible] = useState(false);
  const [placeOfBirth, setPlaceOfBirth] = useState(false);
  const [countryIssued, setCountryIssued] = useState(false);
  const [sameAsBusiness, setSameAsBusiness] = useState(false);
  const [mediaFile, setMediaFile] = useState(null);

  // Load business address from AsyncStorage for "Same as Business Address" toggle
  const [businessAddress, setBusinessAddress] = useState({});

  useEffect(() => {
    const loadBusinessAddress = async () => {
      try {
        const savedData = await AsyncStorage.getItem('businessFormData');
        if (savedData) {
          const parsedData = JSON.parse(savedData);
          if (parsedData.step1) {
            setBusinessAddress({
              addressLine1: parsedData.step1.addressLine1 || '',
              addressLine2: parsedData.step1.addressLine2 || '',
              addressLine3: parsedData.step1.addressLine3 || '',
              state: parsedData.step1.state || '',
              postalCode: parsedData.step1.postalCode || '',
            });
          }
        }
      } catch (error) {
        console.error('Error loading business address from AsyncStorage:', error);
      }
    };
    loadBusinessAddress();
  }, []);

  // Load saved form data from AsyncStorage on component mount
  useEffect(() => {
    const loadFormData = async () => {
      try {
        const savedData = await AsyncStorage.getItem('businessFormData');
        if (savedData) {
          const parsedData = JSON.parse(savedData);
          console.log('Loaded form data from AsyncStorage:', parsedData);
          if (parsedData.step2) {
            reset({
              ...parsedData.step2,
              citizenship: parsedData.step2.citizenship || '',
              placeOfBirth: parsedData.step2.placeOfBirth || '',
              countryOfIssued: parsedData.step2.countryOfIssued || '',
            });
            // Restore mediaFile state
            if (parsedData.step2.mediaFile) {
              setMediaFile(parsedData.step2.mediaFile);
            }
          }
        }
      } catch (error) {
        console.error('Error loading form data from AsyncStorage:', error);
      }
    };
    loadFormData();
  }, [reset]);

  // Handle form submission
  const onSubmit = async data => {
    try {
      const existingData = await AsyncStorage.getItem('businessFormData');
      const parsedData = existingData ? JSON.parse(existingData) : {};
      const updatedData = {
        ...parsedData,
        step2: {
          ...data,
          mediaFile: mediaFile
            ? {
                uri: mediaFile.uri,
                type: mediaFile.type,
                name: mediaFile.name,
                isVideo: mediaFile.isVideo,
              }
            : null,
        },
      };
      await AsyncStorage.setItem('businessFormData', JSON.stringify(updatedData));
      console.log('Saved form data to AsyncStorage:', updatedData);
      navigation.navigate('ShopForm');
    } catch (error) {
      console.error('Error saving form data to AsyncStorage:', error);
    }
  };

  const handleToggleAddress = value => {
    setSameAsBusiness(value);
    if (value && businessAddress) {
      setValue('addressLine1', businessAddress.addressLine1 || '');
      setValue('addressLine2', businessAddress.addressLine2 || '');
      setValue('addressLine3', businessAddress.addressLine3 || '');
      setValue('state', businessAddress.state || '');
      setValue('postalCode', businessAddress.postalCode || '');
    } else {
      setValue('addressLine1', '');
      setValue('addressLine2', '');
      setValue('addressLine3', '');
      setValue('state', '');
      setValue('postalCode', '');
    }
  };

  const handleDatePress = () => {
    setShowPicker(true);
  };

  const onDateChange = (event, date) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }
    if (date) {
      setSelectedDate(date);
      const formattedDate = date.toISOString().split('T')[0];
      setValue('dob', formattedDate);
    }
  };

  const handleStepPress = async (step, index) => {
    const requiredFields = [
      'firstName',
      'lastName',
      'citizenship',
      'placeOfBirth',
      'dob',
      'IdentityProofNumber',
      'countryOfIssued',
      'idExpiry',
      'addressLine1',
      'state',
      'postalCode',
      'agreement',
    ];
    const isValid = await trigger(requiredFields);

    if (index <= currentStep || isValid) {
      navigation.navigate(step.route);
    } else {
      Alert.alert('Validation Error', 'Please fill all required fields before proceeding.');
    }
  };

  const selectFromGallery = async () => {
    try {
      const file = await ImagePicker.openPicker({
        cropping: false,
        multiple: false,
        mediaType: 'photo',
      });

      if (file) {
        const formatted = {
          uri: file.path,
          type: file.mime,
          name: file.path.split('/').pop(),
          isVideo: false,
        };
        setMediaFile(formatted);
      }
    } catch (error) {
      console.log('Gallery selection error:', error);
    }
  };

  const openCamera = async () => {
    try {
      const file = await ImagePicker.openCamera({
        cropping: false,
        mediaType: 'photo',
      });

      if (file) {
        const formatted = {
          uri: file.path,
          type: file.mime,
          name: file.path.split('/').pop(),
          isVideo: false,
        };
        setMediaFile(formatted);
      }
    } catch (error) {
      console.log('Camera error:', error);
    }
  };

  const handleRemove = () => {
    setMediaFile(null);
  };

  const handleEditImage = () => {
    if (!mediaFile || !mediaFile.type.startsWith('image')) return;

    ImagePicker.openCropper({
      path: mediaFile.uri,
      cropping: true,
      freeStyleCropEnabled: true,
      cropperToolbarTitle: 'Crop Image',
    })
      .then(edited => {
        setMediaFile({
          ...mediaFile,
          uri: edited.path,
        });
      })
      .catch(error => console.log('Crop cancelled:', error));
  };

  const renderItem = () => {
    if (!mediaFile) return null;

    return (
      <View style={styles.postImageFullView}>
        <FastImage
          source={{ uri: mediaFile.uri }}
          style={styles.postImageFull}
          resizeMode="cover"
        />
        <View style={styles.topIcons}>
          <TouchableOpacity onPress={handleEditImage} style={styles.editImageIcon}>
            <Text style={{ color: 'white' }}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleRemove} style={styles.removeImageIcon}>
            <Text style={{ color: 'white' }}>X</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const currentStep = 1;

  return (
    <ScrollView style={[styles.MainContainer, { backgroundColor }]}>
      <View style={styles.container}>
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isActive = index === currentStep;

          return (
            <React.Fragment key={index}>
              <Pressable onPress={() => handleStepPress(step, index)} style={styles.stepContainer}>
                <View
                  style={[
                    styles.circle,
                    isCompleted || isActive ? styles.circleCompleted : styles.circleInactive,
                  ]}
                >
                  {isCompleted ? (
                    <MaterialDesignIcons name="check" size={16} color="#fff" />
                  ) : (
                    <Text style={styles.stepText}>{index + 1}</Text>
                  )}
                </View>
                <Text style={[styles.label, { color }]}>{step.label}</Text>
              </Pressable>
              {index !== steps.length - 1 && (
                <View
                  style={[styles.line, isCompleted ? styles.lineCompleted : styles.lineInactive]}
                />
              )}
            </React.Fragment>
          );
        })}
      </View>

      <View style={{ width: responsiveWidth(95), marginTop: responsiveHeight(2) }}>
        <Text
          style={{
            color,
            fontSize: responsiveFontSize(3),
            fontWeight: '800',
            letterSpacing: responsiveWidth(0.4),
          }}
        >
          Seller Information{'\n'}
          <Text
            style={{
              fontSize: responsiveFontSize(1.5),
              fontWeight: '600',
              letterSpacing: responsiveWidth(0.01),
            }}
          >
            The information will be used to verify your identity and confirm your eligibility as a
            seller
          </Text>
        </Text>
      </View>

      <Text style={[styles.sectionTitle, { color }]}>Legal name</Text>
      <Text style={[styles.guideText, { color }]}>
        Provide your full name exactly as shown on your passport or ID. If a middle name appears on
        the document, include it; if not, you may leave that field empty.
      </Text>

      <View
        style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginBottom: 12 }}
      >
        <Controller
          control={control}
          name="firstName"
          rules={{ required: 'Firstname is required' }}
          render={({ field: { onChange, value } }) => (
            <TextInput
              placeholder="First Name *"
              value={value}
              onChangeText={onChange}
              style={styles.nameListBox}
              placeholderTextColor="gray"
            />
          )}
        />
        <Controller
          control={control}
          name="middleName"
          render={({ field: { onChange, value } }) => (
            <TextInput
              placeholder="Middle Name"
              value={value}
              onChangeText={onChange}
              style={styles.nameListBox}
              placeholderTextColor="gray"
            />
          )}
        />
        <Controller
          control={control}
          name="lastName"
          rules={{ required: 'Lastname is required' }}
          render={({ field: { onChange, value } }) => (
            <TextInput
              placeholder="Last Name *"
              value={value}
              onChangeText={onChange}
              style={styles.nameListBox}
              placeholderTextColor="gray"
            />
          )}
        />
      </View>
      {errors.firstName && <Text style={styles.errorText}>{errors.firstName.message}</Text>}
      {errors.lastName && <Text style={styles.errorText}>{errors.lastName.message}</Text>}

      <Text style={[styles.sectionTitle, { color }]}>
        Citizenship<Text style={{ color: 'red' }}> *</Text>
      </Text>
      <Controller
        control={control}
        name="citizenship"
        rules={{ required: 'Citizenship is required' }}
        render={({ field: { onChange, value } }) => (
          <>
            <Pressable style={styles.inputBox} onPress={() => setCountryVisible(true)}>
              <Text style={styles.inputText}>{value?.name || 'Select Citizenship'}</Text>
              <MaterialDesignIcons name="keyboard-arrow-down" size={24} color="black" />
            </Pressable>
            <CountryPicker
              withFilter
              withFlag={false}
              withFlagButton={false}
              withAlphaFilter
              visible={countryVisible}
              onClose={() => setCountryVisible(false)}
              onSelect={country => {
                onChange({ name: country.name, cca2: country.cca2 });
                setCountryVisible(false);
              }}
              countryCode={value?.cca2 || 'IN'}
            />
            {errors.citizenship && (
              <Text style={styles.errorText}>{errors.citizenship.message}</Text>
            )}
          </>
        )}
      />

      <Text style={[styles.sectionTitle, { color }]}>
        Place of Birth<Text style={{ color: 'red' }}> *</Text>
      </Text>
      <Controller
        control={control}
        name="placeOfBirth"
        rules={{ required: 'Place of Birth is required' }}
        render={({ field: { onChange, value } }) => (
          <>
            <Pressable style={styles.inputBox} onPress={() => setPlaceOfBirth(true)}>
              <Text style={styles.inputText}>{value?.name || 'Select Country'}</Text>
              <MaterialDesignIcons name="keyboard-arrow-down" size={24} color="black" />
            </Pressable>
            <CountryPicker
              withFilter
              withFlag={false}
              withFlagButton={false}
              withAlphaFilter
              visible={placeOfBirth}
              onClose={() => setPlaceOfBirth(false)}
              onSelect={country => {
                onChange({ name: country.name, cca2: country.cca2 });
                setPlaceOfBirth(false);
              }}
              countryCode={value?.cca2 || 'IN'}
            />
            {errors.placeOfBirth && (
              <Text style={styles.errorText}>{errors.placeOfBirth.message}</Text>
            )}
          </>
        )}
      />

      <Text style={[styles.sectionTitle, { color }]}>
        Date of Birth<Text style={{ color: 'red' }}> *</Text>
      </Text>
      <Controller
        control={control}
        name="dob"
        rules={{ required: 'DOB is required' }}
        render={({ field: { value } }) => (
          <>
            <TouchableOpacity style={styles.inputBox} onPress={handleDatePress}>
              <Text style={{ color: value ? '#000' : '#aaa' }}>{value || 'YYYY-MM-DD'}</Text>
              <View style={{ width: responsiveWidth(5), height: responsiveWidth(5) }}>
                <FastImage
                  source={Images.BookingNew}
                  style={{
                    width: responsiveWidth(5),
                    height: responsiveWidth(5),
                    alignSelf: 'center',
                  }}
                  resizeMode={FastImage.resizeMode.contain}
                />
              </View>
            </TouchableOpacity>
            {showPicker && (
              <DateTimePicker
                value={selectedDate || new Date()}
                mode="date"
                display="spinner"
                onChange={onDateChange}
                minimumDate={new Date(1900, 0, 1)}
                maximumDate={new Date(2200, 11, 31)}
              />
            )}
          </>
        )}
      />
      {errors.dob && <Text style={styles.errorText}>{errors.dob.message}</Text>}

      <Text style={[styles.sectionTitle, { color }]}>
        Govt Approved Identity Card<Text style={{ color: 'red' }}> *</Text>
      </Text>

      <View style={styles.subcontainer}>
        {mediaFile && <View style={styles.imageContainer}>{renderItem()}</View>}
        <View style={styles.buttonContainer}>
          <TouchableOpacity onPress={openCamera} style={styles.iconWrapper}>
            <MaterialDesignIcons name="camera-alt" size={30} color="#00A2E8" />
          </TouchableOpacity>
          <TouchableOpacity onPress={selectFromGallery} style={styles.iconWrapper}>
            <MaterialDesignIcons name="photo-library" size={30} color="#00A2E8" />
          </TouchableOpacity>
        </View>
      </View>
      {errors.IdentityProofNumber && (
        <Text style={styles.errorText}>{errors.IdentityProofNumber.message}</Text>
      )}

      <Text style={[styles.sectionTitle, { color }]}>
        Country of ID issue<Text style={{ color: 'red' }}> *</Text>
      </Text>
      <Controller
        control={control}
        name="countryOfIssued"
        rules={{ required: 'Country of Issued is required' }}
        render={({ field: { onChange, value } }) => (
          <>
            <Pressable style={styles.inputBox} onPress={() => setCountryIssued(true)}>
              <Text style={styles.inputText}>{value?.name || 'Select Country'}</Text>
              <MaterialDesignIcons name="keyboard-arrow-down" size={24} color="black" />
            </Pressable>
            <CountryPicker
              withFilter
              withFlag={false}
              withFlagButton={false}
              withAlphaFilter
              visible={countryIssued}
              onClose={() => setCountryIssued(false)}
              onSelect={country => {
                onChange({ name: country.name, cca2: country.cca2 });
                setCountryIssued(false);
              }}
              countryCode={value?.cca2 || 'IN'}
            />
            {errors.countryOfIssued && (
              <Text style={styles.errorText}>{errors.countryOfIssued.message}</Text>
            )}
          </>
        )}
      />

      <Text style={[styles.sectionTitle, { color }]}>
        Present Address<Text style={{ color: 'red' }}> *</Text>
      </Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: responsiveHeight(2),
          width: responsiveWidth(65),
          justifyContent: 'space-between',
        }}
      >
        <Text style={{ marginLeft: 10, color }}>Same address as ID Proof</Text>
        <Switch
          value={sameAsBusiness}
          onValueChange={handleToggleAddress}
          trackColor={{ false: 'gray', true: '#2bc3ff' }}
          thumbColor={sameAsBusiness ? 'white' : '#f4f3f4'}
        />
      </View>

      <Controller
        control={control}
        name="addressLine1"
        rules={{ required: 'Address Line 1 is required' }}
        render={({ field: { onChange, value } }) => (
          <TextInput
            style={styles.countryBox}
            placeholder="Door / Flat / Plot Number"
            placeholderTextColor="gray"
            value={value}
            onChangeText={onChange}
          />
        )}
      />
      {errors.addressLine1 && <Text style={styles.errorText}>{errors.addressLine1.message}</Text>}

      <Controller
        control={control}
        name="addressLine2"
        render={({ field: { onChange, value } }) => (
          <TextInput
            style={styles.countryBox}
            placeholder="Street / Cross"
            placeholderTextColor="gray"
            value={value}
            onChangeText={onChange}
          />
        )}
      />

      <Controller
        control={control}
        name="addressLine3"
        render={({ field: { onChange, value } }) => (
          <TextInput
            style={styles.countryBox}
            placeholder="Area address"
            placeholderTextColor="gray"
            value={value}
            onChangeText={onChange}
          />
        )}
      />

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Controller
            control={control}
            name="state"
            rules={{ required: 'State is required' }}
            render={({ field: { onChange, value } }) => (
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={value}
                  onValueChange={onChange}
                  style={[styles.state, { color: value ? 'black' : 'gray' }]}
                >
                  <Picker.Item
                    label="State"
                    value=""
                    style={{ fontSize: responsiveFontSize(1.8), color: 'gray' }}
                  />
                  {indianStates.map((state, index) => (
                    <Picker.Item key={index} label={state} value={state} />
                  ))}
                </Picker>
              </View>
            )}
          />
          {errors.state && <Text style={styles.stateErrorText}>{errors.state.message}</Text>}
        </View>
        <View style={{ flex: 1 }}>
          <Controller
            control={control}
            name="postalCode"
            rules={{ required: 'Postal Code is required' }}
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={styles.statePostal}
                placeholder="PIN / ZIP CODE"
                keyboardType="numeric"
                value={value}
                onChangeText={onChange}
                placeholderTextColor="gray"
                maxLength={6}
              />
            )}
          />
          {errors.postalCode && <Text style={styles.errorText}>{errors.postalCode.message}</Text>}
        </View>
      </View>

      <Controller
        control={control}
        name="agreement"
        rules={{ required: 'You must confirm this agreement' }}
        render={({ field: { onChange, value } }) => (
          <TouchableOpacity
            style={styles.agreementContainer}
            onPress={() => onChange(!value)}
            activeOpacity={0.8}
          >
            <View style={styles.checkbox}>{value && <View style={styles.checkedBox} />}</View>
            <Text style={[styles.agreementText, { color }]}>
              I confirm that I am acting either on my own behalf or as a representative of the
              registered business mentioned above, and I agree to keep the beneficial ownership
              details up to date whenever any changes occur.
            </Text>
          </TouchableOpacity>
        )}
      />
      {errors.agreement && <Text style={styles.stateErrorText}>{errors.agreement.message}</Text>}

      <View
        style={{
          width: responsiveWidth(93),
          marginBottom: responsiveHeight(4),
          marginTop: responsiveHeight(4),
        }}
      >
        <Text
          style={{
            color: 'white',
            fontSize: responsiveFontSize(3),
            fontWeight: '800',
            backgroundColor: 'black',
            width: responsiveWidth(20),
            alignSelf: 'flex-end',
            textAlign: 'center',
            borderRadius: responsiveWidth(2),
          }}
          onPress={handleSubmit(onSubmit)}
        >
          Next
        </Text>
      </View>
    </ScrollView>
  );
};

export default SellerForm;

const styles = StyleSheet.create({
  MainContainer: {
    flex: 1,
    padding: responsiveWidth(2),
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 4,
    color: 'black',
  },
  section: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'black',
    marginTop: responsiveHeight(2),
  },
  guideText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  businessNameHint: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    fontWeight: '700',
  },
  businessTypeHint: {
    fontSize: 12,
    color: '#666',
    marginBottom: responsiveHeight(2),
    paddingHorizontal: responsiveWidth(2),
  },
  inputBox: {
    backgroundColor: 'lightgray',
    borderColor: 'gray',
    borderRadius: 15,
    padding: 12,
    marginBottom: 10,
    color: 'black',
    width: responsiveWidth(80),
    justifyContent: 'space-between',
    flexDirection: 'row',
  },
  countryBox: {
    borderRadius: 15,
    backgroundColor: 'lightgray',
    marginBottom: 10,
    color: 'black',
    width: responsiveWidth(80),
    justifyContent: 'space-between',
    flexDirection: 'row',
    padding: 12,
  },
  nameListBox: {
    flex: 1,
    backgroundColor: 'lightgray',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    fontSize: 14,
    color: 'black',
  },
  statePostal: {
    backgroundColor: 'lightgray',
    marginBottom: 10,
    color: 'black',
    width: responsiveWidth(32),
    justifyContent: 'space-between',
    alignSelf: 'center',
    borderRadius: 15,
    padding: 12,
  },
  pickerWrapper: {
    borderColor: 'gray',
    backgroundColor: 'lightgray',
    borderRadius: 15,
    marginBottom: 10,
    width: responsiveWidth(52),
    height: responsiveHeight(6),
    justifyContent: 'center',
  },
  state: {
    flex: 1,
    marginLeft: 10,
  },
  nameBox: {
    width: responsiveWidth(30),
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 8,
    padding: 12,
    color: 'black',
  },
  inputText: {
    fontSize: 16,
    color: '#000',
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'gray',
    padding: 12,
    borderRadius: 8,
    marginBottom: 3,
  },
  selectedCard: {
    borderColor: '#00A2E8',
    backgroundColor: '#EAF8FF',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '400',
  },
  submitButton: {
    marginTop: 30,
    backgroundColor: '#00A2E8',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  submitText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    bottom: responsiveHeight(1),
  },
  stateErrorText: {
    color: 'red',
    fontSize: 12,
  },
  agreementContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 16,
    paddingRight: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: '#999',
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  checkedBox: {
    width: 12,
    height: 12,
    backgroundColor: '#333',
  },
  agreementText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  dropdownContainer: {
    backgroundColor: 'white',
    borderRadius: 6,
    paddingVertical: 8,
    marginTop: 4,
    elevation: 4,
    zIndex: 10,
  },
  dropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  dropdownText: {
    fontSize: responsiveFontSize(1.8),
    color: 'black',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
    justifyContent: 'center',
    width: responsiveWidth(94),
  },
  stepContainer: {
    alignItems: 'center',
    width: responsiveWidth(20),
  },
  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  circleCompleted: {
    backgroundColor: '#2bc3ff',
  },
  circleInactive: {
    backgroundColor: '#ccc',
  },
  stepText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  label: {
    fontSize: 12,
    textAlign: 'center',
    color: '#333',
  },
  line: {
    height: 2,
    width: 20,
    marginBottom: 24,
  },
  lineCompleted: {
    backgroundColor: '#2bc3ff',
  },
  lineInactive: {
    backgroundColor: '#ccc',
  },
  subcontainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(2),
  },
  imageContainer: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
    borderRadius: responsiveWidth(2),
    borderColor: '#ccc',
    overflow: 'hidden',
  },
  postImageFullView: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
  },
  postImageFull: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
  },
  topIcons: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
  },
  editImageIcon: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 5,
    borderRadius: 5,
    marginRight: 10,
  },
  removeImageIcon: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 5,
    borderRadius: 5,
  },
  uploadContainer: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    marginBottom: responsiveHeight(2),
  },
  iconWrapper: {
    padding: responsiveHeight(1),
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: responsiveWidth(5),
  },
});
