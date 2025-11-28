import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  Dimensions,
  FlatList,
} from 'react-native';
import Icon from '@react-native-vector-icons/material-design-icons';
import { Picker } from '@react-native-picker/picker';

import { Checkbox } from 'react-native-paper';

import StepIndicator from 'react-native-step-indicator';
import { useDispatch, useSelector } from 'react-redux';
import { nextStep } from '../../redux/stepSlice'; // adjust path
import { setStep } from '../../redux/stepSlice';
import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ThemeContext } from '../../theme/ThemeProvider';
import { setEntireStepData } from '../../redux/slices/formSlice';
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

const screenWidth = Dimensions.get('window').width;
const STEP_WIDTH = 100; // Approximate width per step (adjust as needed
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
      <Text numberOfLines={2} style={[styles.label1, isCurrent && styles.currentLabel]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};
const RentalCost = ['Per Hours', 'Per Day', 'Per Project Pricing'];

const SecurityDeposit = ['Refundable', 'Non-Refundable'];

const AdditionalCharges = ['For Overtime', 'Cleaning', 'Damages', 'Electricity Usage'];

const PaymentModelsAccepted = ['Cash', 'Bank Transfer', 'Online Payment', 'Cheque'];

const CancellationPalicy = ['Refund Percentage', 'Time Frame for Cancellation'];

const Pricing = ({ navigation }) => {
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);
  const { backgroundColor, color } = useContext(ThemeContext);
  const [selectedFeatures, setSelectedFeatures] = useState({
    rentalCost: [],
    securityDeposit: [],
    additionalCharges: [],
    paymentModelsAccepted: [],
    cancellationPolicy: [],
  });
  // Move this above useEffect

  useEffect(() => {
    console.log('Selected Features:', selectedFeatures);

    const allValid =
      selectedFeatures.rentalCost.length > 0 &&
      selectedFeatures.securityDeposit.length > 0 &&
      selectedFeatures.additionalCharges.length > 0 &&
      selectedFeatures.paymentModelsAccepted.length > 0 &&
      selectedFeatures.cancellationPolicy.length > 0;

    setIsButtonDisabled(!allValid);

    if (allValid) {
      dispatch(
        setEntireStepData({
          step: 'pricingRequirements', // matches your formSlice key
          data: {
            ...selectedFeatures,
          },
        }),
      );
    }
  }, [selectedFeatures]);

  const toggleFeature = (categoryKey, feature) => {
    setSelectedFeatures(prev => {
      const prevCategory = prev[categoryKey] || [];
      if (prevCategory.includes(feature)) {
        // Remove
        return {
          ...prev,
          [categoryKey]: prevCategory.filter(item => item !== feature),
        };
      } else {
        // Add
        return {
          ...prev,
          [categoryKey]: [...prevCategory, feature],
        };
      }
    });
  };

  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector(state => state.step.currentStep);

  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(5)); // Reset step to 0 when this screen comes into focus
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
    console.log('Step clicked:', index);
    console.log('Navigating to screen:', screens[index]);

    // Recompute validation logic
    const allValid =
      selectedFeatures.rentalCost?.length > 0 &&
      selectedFeatures.securityDeposit?.length > 0 &&
      selectedFeatures.additionalCharges?.length > 0 &&
      selectedFeatures.paymentModelsAccepted?.length > 0 &&
      selectedFeatures.cancellationPolicy?.length > 0;

    console.log('Pricing form valid?', allValid);

    if (!allValid) {
      // Alert.alert(
      //   "Incomplete Information",
      //   "Please fill all required pricing fields before proceeding."
      // );
      console.warn('Please fill all required fields before navigating.');
      return;
    }

    // Save to Redux
    dispatch(
      setEntireStepData({
        step: 'pricingRequirements',
        data: {
          ...selectedFeatures,
        },
      }),
    );

    // Proceed to navigation
    dispatch(setStep(index));
    navigation.navigate(screens[index]);
  };

  return (
    <View style={{ flex: 1, backgroundColor }}>
      <View style={{ paddingVertical: 10 }}>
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
          contentContainerStyle={{ paddingHorizontal: screenWidth / 2 - STEP_WIDTH / 2 }}
        />
      </View>
      <ScrollView style={[styles.container, { backgroundColor }]}>
        {/* Header */}
        {/* <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Property Details</Text>
      </View> */}

        {/* Listing Summary */}
        <Text style={[styles.title, { color }]}>Pricing & Payment Terms</Text>
        <View style={styles.textBox}>
          <Text style={[styles.description, { color }]}>
            Clearly outline the price, including any additional costs. Specify payment methods,
            deposit requirements, and available financing options.
          </Text>
        </View>

        <Text style={[styles.label, { color }]}>Rental Cost *</Text>
        {RentalCost.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature('rentalCost', feature)}
          >
            <Icon
              name={
                selectedFeatures.rentalCost.includes(feature)
                  ? 'check-box'
                  : 'check-box-outline-blank'
              }
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.label, { color }]}>Security Deposit Required *</Text>
        {SecurityDeposit.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature('securityDeposit', feature)}
          >
            <Icon
              name={
                selectedFeatures.securityDeposit.includes(feature)
                  ? 'check-box'
                  : 'check-box-outline-blank'
              }
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.label, { color }]}>Additional Charges *</Text>
        {AdditionalCharges.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature('additionalCharges', feature)}
          >
            <Icon
              name={
                selectedFeatures.additionalCharges.includes(feature)
                  ? 'check-box'
                  : 'check-box-outline-blank'
              }
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}
        <Text style={[styles.label, { color }]}>Payment Models Accepted *</Text>
        {PaymentModelsAccepted.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature('paymentModelsAccepted', feature)}
          >
            <Icon
              name={
                selectedFeatures.paymentModelsAccepted.includes(feature)
                  ? 'check-box'
                  : 'check-box-outline-blank'
              }
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.label, { color }]}>Cancellation Policy *</Text>
        {CancellationPalicy.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature('cancellationPolicy', feature)}
          >
            <Icon
              name={
                selectedFeatures.cancellationPolicy.includes(feature)
                  ? 'check-box'
                  : 'check-box-outline-blank'
              }
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        {/* Next Button */}
        <TouchableOpacity
          style={[styles.nextButton, isButtonDisabled && styles.disabledButton]}
          onPress={() => {
            dispatch(nextStep());
            navigation.navigate('Photo_Video');
          }}
          disabled={isButtonDisabled}
        >
          <Text style={styles.nextButtonText}>NEXT</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
    color: 'black',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    color: 'black',
  },
  textBox: {
    // backgroundColor: "#F5F5F5",
    padding: 10,
    borderRadius: 8,
    marginBottom: 20,
  },
  description: {
    fontSize: 13,
    color: 'gray',
  },
  tooltipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },

  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginTop: 5,
    marginBottom: 15,
  },
  nextButton: {
    backgroundColor: '#00A2E8',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  disabledButton: {
    backgroundColor: '#B0C4DE',
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  icon: {
    marginLeft: 5,
  },
  tooltipText: {
    fontSize: 14,
    color: 'black',
    padding: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    color: 'black',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    minHeight: 55,
  },
  areaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    overflow: 'hidden',
  },
  areaInput: {
    flex: 1,
    padding: 10,
    fontSize: 16,
  },
  pickerWrapper: {
    width: 150,
    // backgroundColor: "#EFEFEF",
    borderLeftWidth: 1,
    borderLeftColor: '#ccc',
  },
  picker: {
    width: '100%',
    height: 50,
  },
  categoryContainer: {
    marginBottom: 10,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'gray',
    marginBottom: 5,
  },
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    color: 'gray',
  },
  optionText: {
    fontSize: 16,
    marginLeft: 8,
    color: 'gray',
  },
  checkboxContainer: {
    marginTop: 10,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
  },
  checkboxLabel: {
    fontSize: 14,
    marginLeft: 8,
  },
  checkboxWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  optionContainers: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionTexts: {
    fontSize: 14,
    marginLeft: 8,
  },
  pickerContainers: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    width: 120,
  },
  pickers: {
    height: 40,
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
  label1: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 4,
  },
  currentLabel: {
    color: '#00A2E8',
    fontWeight: 'bold',
  },
});

export default Pricing;
