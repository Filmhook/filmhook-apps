import PhoneInput from '@perttu/react-native-phone-number-input';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { TextInput } from 'react-native-paper';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { ThemeContext } from '../../../theme/ThemeProvider';

// Debounce utility to limit AsyncStorage writes
const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

const steps = [
  { label: 'Business Info', route: 'BusinessFormformarket' },
  { label: 'Seller Info', route: 'SellerForm' },
  { label: 'Shop', route: 'ShopForm' },
  { label: 'Verification', route: 'Verification' },
];

const ShopForm = () => {
  const navigation = useNavigation();
  const phoneInput = useRef(null);
  const { backgroundColor, color } = useContext(ThemeContext);
  const [countryCode, setCountryCode] = useState('IN');
  const [sellingPlatforms, setSellingPlatforms] = useState(['']);

  const currentStep = 2; // Current step index for ShopForm

  const {
    control,
    handleSubmit,
    formState: { errors },
    trigger,
    reset,
    watch,
  } = useForm({
    defaultValues: {
      shopName: '',
      shopLogo: '',
      phoneNumber: '',
      emails: '',
      isSellingElsewhere: '',
    },
  });

  const formData = watch(); // Watch all form fields for changes

  // Load saved form data from AsyncStorage on component mount
  useEffect(() => {
    const loadFormData = async () => {
      try {
        const savedData = await AsyncStorage.getItem('businessFormData');
        if (savedData) {
          const parsedData = JSON.parse(savedData);
          console.log('Loaded form data from AsyncStorage:', parsedData);
          if (parsedData.step3) {
            reset({
              ...parsedData.step3,
              emails: parsedData.step3.emails || '',
            });
            setSellingPlatforms(parsedData.step3.sellingPlatforms || ['']);
          }
        }
      } catch (error) {
        console.error('Error loading form data from AsyncStorage:', error);
      }
    };
    loadFormData();
  }, [reset]);

  const saveFormData = useCallback(async data => {
    try {
      const existingData = await AsyncStorage.getItem('businessFormData');
      const parsedData = existingData ? JSON.parse(existingData) : {};
      const updatedData = {
        ...parsedData,
        step3: {
          ...data,
          sellingPlatforms,
        },
      };
      await AsyncStorage.setItem('businessFormData', JSON.stringify(updatedData));
      console.log('Saved form data to AsyncStorage on key change:', updatedData);
    } catch (error) {
      console.error('Error saving form data to AsyncStorage:', error);
    }
  }, [sellingPlatforms]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      saveFormData(formData);
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [formData, saveFormData]);

  const validateEmail = email => /^\S+@\S+\.\S+$/.test(email);

  const handleStepPress = async (step, index) => {
    const currentStep = 2;
    if (index <= currentStep) {
      navigation.navigate(step.route);
    } else {
      const requiredFields = [
        'shopName',
        'shopLogo',
        'phoneNumber',
        'emails',
        'isSellingElsewhere',
      ];
      const isValid = await trigger(requiredFields);
      if (isValid) {
        navigation.navigate(step.route);
      } else {
        Alert.alert('Validation Error', 'Please fill all required fields before proceeding.');
      }
    }
  };

  const onSubmit = async () => {
    const requiredFields = ['shopName', 'shopLogo', 'phoneNumber', 'emails', 'isSellingElsewhere'];
    const isValid = await trigger(requiredFields);
    if (isValid) {
      navigation.navigate('VerificationForm');
    } else {
      Alert.alert('Validation Error', 'Please fill all required fields before proceeding.');
    }
  };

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
                    <MaterialIcons name="check" size={16} color="#fff" />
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
        <Text
          style={{
            color,
            fontSize: responsiveFontSize(3),
            fontWeight: '800',
            letterSpacing: responsiveWidth(0.4),
          }}
        >
          Shop Information{'\n'}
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

      <Text style={[styles.sectionTitle, { color }]}>
        Shop name<Text style={{ color: 'red' }}> *</Text>
      </Text>
      <Text style={[styles.guideText, { color }]}>You can modify it later.</Text>
      <Controller
        control={control}
        name="shopName"
        rules={{ required: 'Shop name is required' }}
        render={({ field: { onChange, value } }) => (
          <TextInput
            mode="outlined"
            label="Shop Name"
            value={value}
            onChangeText={onChange}
            style={styles.countryBox}
            theme={{ colors: { primary: '#000' } }}
          />
        )}
      />
      {errors.shopName && <Text style={styles.errorText}>{errors.shopName.message}</Text>}

      <Text style={[styles.sectionTitle, { color }]}>
        Shop logo<Text style={{ color: 'red' }}> *</Text>
      </Text>
      <Controller
        control={control}
        name="shopLogo"
        rules={{ required: 'Logo is required' }}
        render={({ field: { onChange, value } }) => (
          <View style={{ alignItems: 'flex-start' }}>
            <Pressable
              style={styles.uploadBox}
              onPress={() => {
                launchImageLibrary(
                  {
                    mediaType: 'photo',
                    selectionLimit: 1,
                  },
                  response => {
                    if (response.assets && response.assets.length > 0) {
                      const selectedImage = response.assets[0];
                      onChange({
                        uri: selectedImage.uri,
                        type: selectedImage.type,
                        name: selectedImage.fileName || `shop-logo-${Date.now()}.jpg`,
                      });
                    }
                  },
                );
              }}
            >
              {value?.uri ? (
                <Image source={{ uri: value.uri }} style={styles.image} resizeMode="cover" />
              ) : (
                <MaterialIcons name="add" size={36} color="#888" />
              )}
            </Pressable>
            {errors.shopLogo && <Text style={styles.errorText}>{errors.shopLogo.message}</Text>}
          </View>
        )}
      />

      <Text style={[styles.sectionTitle, { color }]}>
        Enter your shop’s website (if you have one)
      </Text>
      <Controller
        control={control}
        name="shopwebsite"
        render={({ field: { onChange, value } }) => (
          <TextInput
            mode="outlined"
            label="Shop Website"
            value={value}
            onChangeText={onChange}
            style={styles.countryBox}
            theme={{ colors: { primary: '#000' } }}
          />
        )}
      />

      <Text style={[styles.sectionTitle, { color }]}>
        How do you plan to post your product?<Text style={{ color: 'red' }}> *</Text>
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
        <Text style={{ marginLeft: 10, color }}>Seller</Text>
        <Switch trackColor={{ false: 'gray', true: '#2bc3ff' }} />
        <Text style={{ marginLeft: 10, color }}>Rental</Text>
        <Switch trackColor={{ false: 'gray', true: '#2bc3ff' }} />
      </View>

      <Text style={[styles.sectionTitle, { color }]}>
        Contact Number<Text style={{ color: 'red' }}> *</Text>
      </Text>
      <Controller
        control={control}
        name="phoneNumber"
        rules={{
          required: 'Phone number is required',
          validate: value => {
            const isValid = phoneInput.current?.isValidNumber(value);
            return isValid || 'Enter a valid phone number for the selected country';
          },
        }}
        render={({ field: { onChange, value } }) => (
          <>
            <PhoneInput
              ref={phoneInput}
              defaultCode="IN"
              layout="first"
              value={value}
              onChangeFormattedText={onChange}
              onChangeCountry={country => setCountryCode(country.cca2)}
              containerStyle={styles.phoneContainer}
              textContainerStyle={styles.phoneTextContainer}
              textInputStyle={styles.phoneText}
              codeTextStyle={styles.codeText}
            />
            {errors.phoneNumber && (
              <Text style={styles.errorText}>{errors.phoneNumber.message}</Text>
            )}
          </>
        )}
      />

      <Text style={[styles.sectionTitle, { color }]}>
        Email<Text style={{ color: 'red' }}> *</Text>
      </Text>
      <Text style={[styles.guideText, { color }]}>To receive email updates for your shop.</Text>

      <Controller
        control={control}
        name="emails"
        rules={{
          required: 'Email is required',
          pattern: {
            value: /^\S+@\S+\.\S+$/,
            message: 'Enter a valid email address',
          },
        }}
        render={({ field: { onChange, value } }) => (
          <TextInput
            mode="outlined"
            label="Email"
            value={value}
            onChangeText={onChange}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.countryBox}
            theme={{ colors: { primary: '#000' } }}
          />
        )}
      />

      {errors.emails && <Text style={styles.errorText}>{errors.emails.message}</Text>}

      <Text style={[styles.sectionTitle, { color }]}>
        Are you currently offering product for sale on any other internet websites?
        <Text style={{ color: 'red' }}> *</Text>
      </Text>
      <Controller
        control={control}
        name="isSellingElsewhere"
        rules={{ required: 'This field is required' }}
        render={({ field: { onChange, value } }) => (
          <View>
            {['Yes', 'No'].map(option => (
              <Pressable
                key={option}
                style={styles.radioContainer}
                onPress={() => onChange(option)}
              >
                <View style={[styles.outerCircle, { borderColor: color }]}>
                  {value === option && <View style={styles.innerCircle} />}
                </View>
                <Text style={[styles.optionText, { color }]}>{option}</Text>
              </Pressable>
            ))}
          </View>
        )}
      />
      {errors.isSellingElsewhere && (
        <Text style={styles.errorText}>{errors.isSellingElsewhere.message}</Text>
      )}

      {watch('isSellingElsewhere') === 'Yes' && (
        <>
          <Text style={[styles.sectionTitle, { color }]}>Where else are you selling?</Text>
          {sellingPlatforms.map((platform, index) => (
            <View key={index} style={[styles.emailRow, { alignItems: 'center' }]}>
              <TextInput
                mode="outlined"
                label={`Platform ${index + 1}`}
                value={platform}
                onChangeText={text => {
                  const updated = [...sellingPlatforms];
                  updated[index] = text;
                  setSellingPlatforms(updated);
                }}
                style={[styles.countryBox, { flex: 1 }]}
                theme={{ colors: { primary: '#000' } }}
              />
              {sellingPlatforms.length > 1 && (
                <Pressable
                  onPress={() => {
                    const updated = sellingPlatforms.filter((_, i) => i !== index);
                    setSellingPlatforms(updated);
                  }}
                  style={styles.removeButton}
                >
                  <MaterialIcons name="remove-circle-outline" size={26} color="red" />
                </Pressable>
              )}
            </View>
          ))}
          <Pressable
            onPress={() => setSellingPlatforms([...sellingPlatforms, ''])}
            style={styles.addButton}
          >
            <MaterialIcons name="add-circle-outline" size={26} color="#007bff" />
          </Pressable>
        </>
      )}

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

export default ShopForm;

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
  countryBox: {
    backgroundColor: 'lightgray',
    marginBottom: 10,
    color: 'black',
    width: responsiveWidth(70),
    justifyContent: 'space-between',
    flexDirection: 'row',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    bottom: responsiveHeight(1),
  },
  phoneContainer: {
    width: '75%',
    height: 50,
    borderColor: 'gray',
    backgroundColor: 'lightgray',
    borderWidth: 1,
    borderRadius: 8,
    flexDirection: 'row',
    marginBottom: 10,
  },
  phoneTextContainer: {
    backgroundColor: 'lightgray',
    borderColor: 'gray',
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneText: {
    fontSize: 16,
    backgroundColor: 'lightgray',
    borderColor: 'gray',
    height: 45,
  },
  codeText: {
    fontSize: 16,
    backgroundColor: 'lightgray',
    borderColor: 'gray',
    height: 23,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButton: {
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  outerCircle: {
    height: 22,
    width: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  innerCircle: {
    height: 10,
    width: 10,
    borderRadius: 5,
    backgroundColor: '#000',
  },
  optionText: {
    fontSize: 16,
    color: '#000',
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
  uploadBox: {
    width: 100,
    height: 100,
    borderWidth: 1,
    borderColor: 'black',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'lightgray',
    overflow: 'hidden',
    marginBottom: 10,
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
