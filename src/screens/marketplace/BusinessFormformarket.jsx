import CountryPicker from '@perttu/react-native-country-picker-modal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useNavigation } from '@react-navigation/native';
import { Country, State } from 'country-state-city';
import React, { useContext, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { TextInput } from 'react-native-paper';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { ThemeContext } from '../../theme/ThemeProvider';

const businessTypes = [
  {
    label: 'Solo Proprietorship',
    value: 'solo',
    hint: 'You own an unicorporated business by yourself.',
  },
  {
    label: 'Corporation',
    value: 'corporation',
    hint: 'The legal entity of your business is independent from its owners',
  },
  {
    label: 'Partnership',
    value: 'partnership',
    hint: 'You and one or more people run a business together.',
  },
  {
    label: 'Individual',
    value: 'individual',
    hint: 'You are selling under your own name, not as a registered business.',
  },
];

const steps = [
  { label: 'Business Info', route: 'BusinessFormformarket' },
  { label: 'Seller Info', route: 'SellerForm' },
  { label: 'Shop', route: 'ShopForm' },
  { label: 'Verification', route: 'BusinessFormformarket' },
];

const BusinessFormformarket = () => {
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);
  const [countryVisible, setCountryVisible] = useState(false);
  const [countryVisible1, setCountryVisible1] = useState(false);
  const [mediaFile, setMediaFile] = useState(null);

  // Initialize form with react-hook-form
  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      businessType: '',
      businessName: '',
      panNumber: '',
      addressLine1: '',
      addressLine2: '',
      addressLine3: '',
      state: '',
      postalCode: '',
    },
  });

  const selectedBusinessType = watch('businessType');

  // Load saved form data from AsyncStorage on component mount
  useEffect(() => {
    const loadFormData = async () => {
      try {
        const savedData = await AsyncStorage.getItem('businessFormData');
        if (savedData) {
          const parsedData = JSON.parse(savedData);
          console.log('Loaded form data from AsyncStorage:', parsedData);
          // Set form values for step 1 if they exist
          if (parsedData.step1) {
            reset(parsedData.step1);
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
      // Get existing data from AsyncStorage
      const existingData = await AsyncStorage.getItem('businessFormData');
      const parsedData = existingData ? JSON.parse(existingData) : {};

      // Update step1 data
      const updatedData = {
        ...parsedData,
        step1: data,
      };

      // Save to AsyncStorage
      await AsyncStorage.setItem('businessFormData', JSON.stringify(updatedData));
      console.log('Saved form data to AsyncStorage:', updatedData);

      // Navigate to the next step
      navigation.navigate('SellerForm');
    } catch (error) {
      console.error('Error saving form data to AsyncStorage:', error);
    }
  };

  const currentStep = 0;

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

  return (
    <ScrollView style={[styles.MainContainer, { backgroundColor }]}>
      <View style={{ width: responsiveWidth(95) }}>
        <Text
          style={{
            color,
            fontSize: responsiveFontSize(3),
            fontWeight: '800',
            letterSpacing: responsiveWidth(0.4),
          }}
        >
          Business Form{'\n'}
          <Text
            style={{
              fontSize: responsiveFontSize(1.5),
              fontWeight: '600',
              letterSpacing: responsiveWidth(0.01),
            }}
          >
            Complete the Form step-by-step
          </Text>
        </Text>
      </View>

      <View style={styles.container}>
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isActive = index === currentStep;

          return (
            <React.Fragment key={index}>
              <Pressable
                onPress={() => navigation.navigate(step.route)}
                style={styles.stepContainer}
              >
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

      <View style={{ width: responsiveWidth(95) }}>
        <Text style={{ color, fontSize: responsiveFontSize(3), fontWeight: '800' }}>
          Business Information form{'\n'}
          <Text
            style={{
              fontSize: responsiveFontSize(1.5),
              fontWeight: '600',
              letterSpacing: responsiveWidth(0.01),
            }}
          >
            Welcome! Let us know about your business.
          </Text>
        </Text>
      </View>

      <Text style={[styles.sectionTitle, { color }]}>
        Business Location (Country)<Text style={{ color: 'red' }}> *</Text>
      </Text>
      <Controller
        control={control}
        name="country"
        render={({ field: { onChange, value } }) => (
          <>
            <Pressable style={styles.countryBox} onPress={() => setCountryVisible1(true)}>
              <Text style={styles.inputText}>{value?.name || 'Select Country'}</Text>
            </Pressable>
            <CountryPicker
              withFilter
              withFlag={false}
              withFlagButton={false}
              withAlphaFilter
              visible={countryVisible1}
              onClose={() => setCountryVisible1(false)}
              onSelect={country => {
                onChange({ name: Country.getAllCountries().map(e => e.name) });
                setCountryVisible1(false);
              }}
              countryCode={value?.cca2 || 'IN'}
            />
          </>
        )}
      />

      <Text style={[styles.sectionTitle, { color }]}>
        Business Type<Text style={{ color: 'red' }}> *</Text>
      </Text>
      <Controller
        control={control}
        name="businessType"
        rules={{ required: 'Please select a business type' }}
        render={({ field: { onChange, value } }) => (
          <View>
            {businessTypes.map(item => (
              <React.Fragment key={item.value}>
                <Pressable
                  style={[styles.optionCard, value === item.value && styles.selectedCard]}
                  onPress={() => onChange(item.value)}
                >
                  <MaterialDesignIcons
                    name={value === item.value ? 'radio-button-checked' : 'radio-button-unchecked'}
                    size={20}
                    color={value === item.value ? '#00A2E8' : '#000'}
                    style={{ marginRight: 10 }}
                  />
                  <Text style={styles.optionText}>{item.label}</Text>
                </Pressable>
                <Text style={[styles.businessTypeHint, { color }]}>{item.hint}</Text>
              </React.Fragment>
            ))}
            {errors.businessType && (
              <Text style={styles.errorText}>{errors.businessType.message}</Text>
            )}
          </View>
        )}
      />

      <>
        <Text style={[styles.sectionTitle, { color }]}>
          Business Industry<Text style={{ color: 'red' }}> *</Text>
        </Text>
        <Text style={[styles.businessNameHint, { color }]}>
          Business industry, used to register with your state or central government.
        </Text>
        <Controller
          control={control}
          name="businessName"
          rules={{ required: 'Business Industry is required' }}
          render={({ field: { onChange, value } }) => (
            <TextInput
              style={styles.inputBox}
              label="Enter Business Industry"
              value={value}
              mode="outlined"
              theme={{ colors: { primary: '#000' } }}
              onChangeText={onChange}
              placeholderTextColor={'gray'}
            />
          )}
        />
        {errors.businessName && <Text style={styles.errorText}>{errors.businessName.message}</Text>}

        <Text style={[styles.sectionTitle, { color }]}>
          Government Registered Business License<Text style={{ color: 'red' }}> *</Text>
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
          Registered Business Tax ID (e.g., PAN, etc)<Text style={{ color: 'red' }}> *</Text>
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
          Registered Business TAX Certificate <Text style={{ color: 'red' }}> *</Text>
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
          Current business address<Text style={{ color: 'red' }}> *</Text>
        </Text>

        <Controller
          control={control}
          name="businessAddressLocation"
          render={({ field: { onChange, value } }) => (
            <>
              <Pressable style={styles.countryBox} onPress={() => setCountryVisible(true)}>
                <Text style={styles.inputText}>{value?.name || 'Select Country'}</Text>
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
            </>
          )}
        />

        <Controller
          control={control}
          name="addressLine1"
          rules={{ required: 'Address Line 1 is required' }}
          render={({ field: { onChange, value } }) => (
            <TextInput
              style={styles.inputBox}
              label="Door / Flat / Plot Number"
              value={value}
              mode="outlined"
              theme={{ colors: { primary: '#000' } }}
              onChangeText={onChange}
              placeholderTextColor={'gray'}
            />
          )}
        />
        {errors.addressLine1 && <Text style={styles.errorText}>{errors.addressLine1.message}</Text>}

        <Controller
          control={control}
          name="addressLine2"
          render={({ field: { onChange, value } }) => (
            <TextInput
              style={styles.inputBox}
              label="Street / Cross"
              value={value}
              mode="outlined"
              theme={{ colors: { primary: '#000' } }}
              onChangeText={onChange}
              placeholderTextColor={'gray'}
            />
          )}
        />

        <Controller
          control={control}
          name="addressLine3"
          render={({ field: { onChange, value } }) => (
            <TextInput
              style={styles.inputBox}
              label="Area address"
              value={value}
              mode="outlined"
              theme={{ colors: { primary: '#000' } }}
              onChangeText={onChange}
              placeholderTextColor={'gray'}
            />
          )}
        />

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: 10,
            width: responsiveWidth(70),
          }}
        >
          <View style={{ flex: 1, marginTop: responsiveHeight(0.5) }}>
            <Controller
              control={control}
              name="state"
              rules={{ required: 'State is required' }}
              render={({ field: { onChange, value } }) => (
                <View
                  style={{
                    borderWidth: 1,
                    borderColor: 'gray',
                    backgroundColor: 'lightgray',
                    borderRadius: 8,
                    height: responsiveHeight(6.5),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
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
                    {State.getStatesOfCountry('JP').map((state, index) => (
                      <Picker.Item key={index} label={state.name} value={state.name} />
                    ))}
                  </Picker>
                </View>
              )}
            />
            {errors.state && <Text style={styles.errorText}>{errors.state.message}</Text>}
          </View>
          <View style={{ flex: 1 }}>
            <Controller
              control={control}
              name="postalCode"
              rules={{ required: 'Postal Code is required' }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={styles.statePostal}
                  label="Postal Code"
                  keyboardType="numeric"
                  value={value}
                  mode="outlined"
                  theme={{ colors: { primary: '#000' } }}
                  onChangeText={onChange}
                  placeholderTextColor={'gray'}
                  maxLength={6}
                />
              )}
            />
            {errors.postalCode && <Text style={styles.errorText}>{errors.postalCode.message}</Text>}
          </View>
        </View>
      </>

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

export default BusinessFormformarket;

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
    borderColor: '#ccc',
    borderRadius: 8,
    marginBottom: 4,
    color: 'black',
    backgroundColor: 'lightgray',
    width: responsiveWidth(70),
  },
  countryBox: {
    borderWidth: 1,
    backgroundColor: 'lightgray',
    borderColor: 'gray',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    color: 'black',
    width: responsiveWidth(70),
    justifyContent: 'space-between',
    flexDirection: 'row',
  },
  inputText: {
    fontSize: 16,
    color: '#000',
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#000',
    padding: 12,
    borderRadius: 8,
    marginBottom: 3,
    width: responsiveWidth(70),
    backgroundColor: 'lightgray',
  },
  selectedCard: {
    borderColor: 'black',
    backgroundColor: 'white',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '400',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
  },
  state: {
    flexDirection: 'row',
    borderWidth: 1,
    marginTop: responsiveHeight(1),
    backgroundColor: 'lightgray',
    borderColor: 'gray',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    width: responsiveWidth(32),
    justifyContent: 'space-between',
    alignSelf: 'center',
  },
  statePostal: {
    backgroundColor: 'lightgray',
    marginBottom: 10,
    color: 'black',
    width: responsiveWidth(32),
    justifyContent: 'space-between',
    alignSelf: 'center',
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
