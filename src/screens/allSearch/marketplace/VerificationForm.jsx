import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet
} from 'react-native';
import { TextInput } from 'react-native-paper';
import { responsiveWidth } from 'react-native-responsive-dimensions';
import privateAPI from '../../../api/privateAPI';
import { Pressable, ScrollView, Text, View } from '../../../components/themed';
import { ThemeContext } from '../../../theme/ThemeProvider';

const steps = [
  { label: 'Business Info', route: 'BusinessFormformarket' },
  { label: 'Seller Info', route: 'SellerForm' },
  { label: 'Shop', route: 'ShopForm' },
  { label: 'Verification', route: 'VerificationForm' },
];

const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

const VerificationForm = () => {
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);
  const gstVerified = false;
  const mobileVerified = false;
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    trigger,
  } = useForm({
    defaultValues: {
      gstNumber: '',
    },
  });

  const formData = watch(); // Watch all form fields for changes

  // Load saved form data and phone number from AsyncStorage on component mount
  useEffect(() => {
    const loadData = async () => {
      setIsDataLoading(true);
      try {
        const savedData = await AsyncStorage.getItem('businessFormData');
        if (savedData) {
          const parsedData = JSON.parse(savedData);
          if (parsedData.step4) {
            reset(parsedData.step4);
          }
          if (parsedData.step3 && parsedData.step3.phoneNumber) {
            setPhoneNumber(parsedData.step3.phoneNumber);
          }
        } else {
        }
      } catch (error) {
        console.error('Failed to load data from AsyncStorage:', error);
        Alert.alert('Error', 'Failed to load saved data');
      } finally {
        setIsDataLoading(false);
      }
    };
    loadData();
  }, [reset]);

  // Save form data to AsyncStorage on every form field change (debounced)
  // const saveFormData = useCallback(() => {
  //   const debouncedSave = debounce(async (data) => {
  //     try {
  //       const existingData = await AsyncStorage.getItem('businessFormData');
  //       const parsedData = existingData ? JSON.parse(existingData) : {};
  //       const updatedData = {
  //         ...parsedData,
  //         step4: data,
  //       };
  //       await AsyncStorage.setItem('businessFormData', JSON.stringify(updatedData));
  //     } catch (error) {
  //       console.error('Failed to save form data to AsyncStorage:', error);
  //       Alert.alert('Error', 'Failed to save form data');
  //     }
  //   }, 500);
  //   return debouncedSave;
  // }, []);

  useEffect(() => {
    const debouncedSave = debounce(async (data) => {
      try {
        const existingData = await AsyncStorage.getItem('businessFormData');
        const parsedData = existingData ? JSON.parse(existingData) : {};
        const updatedData = {
          ...parsedData,
          step4: data,
        };
        await AsyncStorage.setItem('businessFormData', JSON.stringify(updatedData));
      } catch (error) {
        console.error('Failed to save form data to AsyncStorage:', error);
        Alert.alert('Error', 'Failed to save form data');
      }
    }, 500);
    debouncedSave(formData);
  }, [formData]);

  const currentStep = 3;
  const handleStepPress = async (step, index) => {
    if (index <= currentStep) {
      navigation.navigate(step.route);
    } else {
      const requiredFields = ['gstNumber'];
      const isValid = await trigger(requiredFields);
      if (isValid && gstVerified && mobileVerified) {
        handleSubmit(onSubmit)();
      } else {
        Alert.alert(
          'Validation Error',
          'Please complete all required fields and verifications before proceeding.',
        );
      }
    }
  };

  const onSubmit = async data => {
    setIsLoading(true);
    try {
      const storedUserId = await AsyncStorage.getItem('userId');
      await AsyncStorage.getItem('token');
      const userId = storedUserId ? parseInt(storedUserId, 10) : null;

      const savedData = await AsyncStorage.getItem('businessFormData');
      if (!savedData) {
        throw new Error('No form data found');
      }

      // Transform data to match the expected server structure
      const parsed = JSON.parse(savedData);
      console.log('>>>>>>>>>>>>>>>>>>>>>>', parsed.step2);

      const transformedData = {
        firstName: parsed.step2.firstName,
        middleName: parsed.step2.middleName,
        lastName: parsed.step2.lastName,
        citizenship: parsed.step2.citizenship.name,
        placeOfBirth: parsed.step2.placeOfBirth.name,
        idProofNumber: parsed.step2.IdentityProofNumber,
        doorFlatNumber: parsed.step2.addressLine1,
        streetCross: parsed.step2.addressLine2,
        area: parsed.step2.addressLine3,
        state: parsed.step2.state,
        postalCode: parsed.step2.postalCode,
        businessInfo: {
          businessLocation: parsed.step1.businessAddressLocation.name,
          businessType: parsed.step1.businessType,
          businessName: parsed.step1.businessName,
          panOrGstin: parsed.step1.panNumber,
          location: parsed.step1.country.name,
          doorFlatNumber: parsed.step1.addressLine1,
          streetCross: parsed.step1.addressLine2,
          area: parsed.step1.addressLine3,
          state: parsed.step1.state,
          postalCode: parsed.step1.postalCode,
        },
        shopInfo: {
          shopName: parsed.step3.shopName,
          phoneNumber: parsed.step3.phoneNumber,
          email: parsed.step3.emails,
          isProductSale: parsed.step3.isSellingElsewhere,
        },
        gstVerification: {
          gstNumber: parsed.step4.gstNumber,
          isVerifed: false,
        },
        userId,
      };

      const formData = new FormData();
      formData.append('seller', {
        name: 'seller',
        type: 'application/json',
        string: JSON.stringify(transformedData),
      });

      if (parsed.step3?.shopLogo?.uri && parsed.step3?.shopLogo?.type) {
        formData.append('shopLogos', {
          uri:
            Platform.OS === 'ios'
              ? parsed.step3.shopLogo.uri.replace('file://', '')
              : parsed.step3.shopLogo.uri,
          name:
            parsed.step3.shopLogo.name ||
            `shop_logo.${parsed.step3.shopLogo.type.split('/')[1] || 'jpg'}`,
          type: parsed.step3.shopLogo.type,
        });
      }
      if (parsed.step2.mediaFile?.uri && parsed.step2.mediaFile?.type) {
        formData.append('idProofImages', {
          uri:
            Platform.OS === 'ios'
              ? parsed.step3.shopLogo.uri.replace('file://', '')
              : parsed.step3.shopLogo.uri,
          name:
            parsed.step3.shopLogo.name ||
            `id_proof_image.${parsed.step3.shopLogo.type.split('/')[1] || 'jpg'}`,
          type: parsed.step3.shopLogo.type,
        });
      }

      await privateAPI.post('/sellers/save', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      Alert.alert('Success', 'Your property has been submitted!');

      // Clear AsyncStorage on success
      // await AsyncStorage.removeItem('businessFormData');
      // ;
    } catch (error) {
      console.error('❌ Submission failed:', error.response?.data, error.response?.status);
      let errorMessage = 'Unexpected error occurred.';
      if (error?.response) {
        errorMessage =
          error.response.data?.message ||
          JSON.stringify(error.response.data, null, 2) ||
          `Server Error: ${error.response.status}`;
      } else if (error?.request) {
        errorMessage = 'No response from server. Please check your internet or try again.';
      } else {
        errorMessage = error.message || errorMessage;
      }
      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };
  // Show loading indicator while data is being loaded
  if (isDataLoading) {
    return (
      <View
        style={[
          styles.container,
          backgroundColor
        ]}
      >
        <ActivityIndicator size="large" color={color} />
        <Text style={[styles.labelT, { color }]}>Loading form data...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor }]}>
      <View style={styles.Maincontainer}>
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
      <Text style={[styles.title, { color }]}>Verification</Text>

      {/* GST Number Row */}
      <Text style={[styles.labelT, { color }]}>GSTIN Number *</Text>
      <View style={styles.row}>
        <View style={styles.container2}>
          <Controller
            control={control}
            name="gstNumber"
            rules={{ required: 'GSTIN number is required' }}
            render={({ field: { onChange, value } }) => (
              <TextInput
                mode="outlined"
                value={value}
                onChangeText={text => {
                  // console.log('GST number input changed:', text);
                  onChange(text);
                }}
                label="Enter GSTIN"
                autoCapitalize="characters"
                style={styles.input}
              />
            )}
          />
        </View>
      </View>
      {errors.gstNumber && <Text style={styles.errorText}>{errors.gstNumber.message}</Text>}

      {/* Phone Number Display (Read-only) */}
      <Text style={[styles.labelT, { color }]}>Mobile Number *</Text>
      <View style={styles.mobileBox}>
        <Text style={[styles.mobileText, { color }]}>{phoneNumber || 'Not provided'}</Text>
      </View>
      <Text style={[styles.labelT, { color }]}>Verification Status</Text>
      <Text style={[styles.labelT, mobileVerified && styles.labelGreen]}>
        GST Verification: {gstVerified ? 'Verified' : 'Not Verified'}
      </Text>
      <Text style={[styles.labelT, mobileVerified && styles.labelGreen]}>
        Mobile Verification: {mobileVerified ? 'Verified' : 'Not Verified'}
      </Text>

      {/* Submit Button with Loading State */}
      <Pressable
        style={[styles.submitBtn, isLoading && styles.submitButton]}
        onPress={handleSubmit(onSubmit)}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text style={styles.submitBtnText}>SUBMIT</Text>
        )}
      </Pressable>
    </ScrollView>
  );
};

export default VerificationForm;

// Styles remain unchanged
const styles = StyleSheet.create({
  container: {
    padding: 20,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  container2: {
    flex: 1
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'black',
    marginBottom: 15,
  },
  labelT: {
    color: 'red',
    fontSize: 16,
    marginTop: 12,
    marginBottom: 4,
  },
  labelGreen: {
    color: 'green',
    fontSize: 16,
    marginTop: 12,
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    backgroundColor: '#fff',
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    marginTop: 4,
  },
  mobileBox: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    backgroundColor: '#f2f2f2',
  },
  mobileText: {
    fontSize: 20,
    color: '#333',
  },
  submitBtn: {
    backgroundColor: 'green',
    marginTop: 25,
    padding: 14,
    borderRadius: 6,
    alignItems: 'center',
  },
  submitButton: {
    backgroundColor: 'green',
    marginTop: 25,
    padding: 14,
    borderRadius: 6,
    alignItems: 'center',
    opacity: 0.7
  },
  submitBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  Maincontainer: {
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
});
