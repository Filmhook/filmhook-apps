import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  FlatList,
  Dimensions,
} from 'react-native';
import Icon from '@react-native-vector-icons/material-design-icons';
import { Picker } from '@react-native-picker/picker';
import StepIndicator from 'react-native-step-indicator';
import { useDispatch, useSelector } from 'react-redux';
import { nextStep } from '../../redux/stepSlice';
import { setStep } from '../../redux/stepSlice';
import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { responsiveWidth } from 'react-native-responsive-dimensions';
import { ThemeContext } from '../../theme/ThemeProvider';
import { setEntireStepData } from '../../redux/slices/formSlice';
import RNPickerSelect from 'react-native-picker-select';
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

const PermissionsRequired = ['Local Authorities', 'Government', 'Owner Permission'];

const NoiseRestrictions = ['Allowed Decibel Levels', 'Night Shooting Permission'];
const ShootingTiming = ['Daytime', 'NightTime', '24-Hour Access'];

const Insurance = ['Property Damage', 'Crew Accident Liability'];

const Legal = ['Rental Contracts', 'Security Deposit Details'];

const FilmingRequirementsForm = ({ navigation }) => {
  const [crewSize, setCrewSize] = useState('');
  const [petSize, setPetSize] = useState('');
  const [Ceiling, setCeiling] = useState('');
  const [Drone, setDrone] = useState('');
  const [selectedFeatures, setSelectedFeatures] = useState([]);
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);
  const { backgroundColor, color } = useContext(ThemeContext);
  const toggleFeature = feature => {
    setSelectedFeatures(prevSelected =>
      prevSelected.includes(feature)
        ? prevSelected.filter(item => item !== feature)
        : [...prevSelected, feature],
    );
  };
  const categoryMappings = {
    outdoor: 'permissions',
    noisess: 'noiseRestrictions',
    timing: 'shootingTiming',
    insurance: 'insuranceRequired',
    legal: 'legalAgreements',
  };

  useEffect(() => {
    const normalize = str => str.trim().toLowerCase();

    const outdoorSelected =
      PermissionsRequired?.some(option =>
        selectedFeatures.map(normalize).includes(normalize(option)),
      ) || false;

    const noisessSelected =
      NoiseRestrictions?.some(option =>
        selectedFeatures.map(normalize).includes(normalize(option)),
      ) || false;

    const timingSelected =
      ShootingTiming?.some(option => selectedFeatures.map(normalize).includes(normalize(option))) ||
      false;

    const insuranceSelected =
      Insurance?.some(option => selectedFeatures.map(normalize).includes(normalize(option))) ||
      false;

    const legalSelected =
      Legal?.some(option => selectedFeatures.map(normalize).includes(normalize(option))) || false;

    const noiseRequiredSelected =
      selectedFeatures.includes('Temporary Construction *') &&
      selectedFeatures.includes('Set Dressing Allowed *');

    const noisePickerValid =
      pickerValues['Temporary Construction *'] && pickerValues['Set Dressing Allowed *'];

    const allFieldsFilled = !!crewSize && !!petSize && !!Ceiling && !!Drone;

    const allCategoriesSelected =
      outdoorSelected && noisessSelected && timingSelected && insuranceSelected && legalSelected;

    const allValid =
      allFieldsFilled && allCategoriesSelected && noiseRequiredSelected && noisePickerValid;

    setIsButtonDisabled(!allValid);

    if (allValid) {
      // Build normalized selections
      const normalizedSelections = {};
      Object.entries(categoryMappings).forEach(([category, backendKey]) => {
        const categoryOptions = {
          outdoor: PermissionsRequired,
          noisess: NoiseRestrictions,
          timing: ShootingTiming,
          insurance: Insurance,
          legal: Legal,
        }[category];

        normalizedSelections[backendKey] = categoryOptions.filter(option =>
          selectedFeatures.map(s => s.trim().toLowerCase()).includes(option.trim().toLowerCase()),
        );
      });

      dispatch(
        setEntireStepData({
          step: 'filmingRequirements',
          data: {
            droneUsage: Drone,
            firearms: Ceiling,
            actionScenes: petSize,
            security: crewSize,
            structuralModification: ['temporary', 'dressing'],
            temporary: pickerValues['Temporary Construction *'],
            dressing: pickerValues['Set Dressing Allowed *'],
            ...normalizedSelections,
          },
        }),
      );
    }
  }, [crewSize, petSize, Ceiling, Drone, selectedFeatures, pickerValues]);

  const Noise = ['Temporary Construction *', 'Set Dressing Allowed *'];

  const [pickerValues, setPickerValues] = useState({}); // Stores picker values

  const updatePickerValue = (feature, value) => {
    setPickerValues({ ...pickerValues, [feature]: value });
  };

  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector(state => state.step.currentStep);

  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(3)); // Reset step to 0 when this screen comes into focus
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

    // Normalization helper
    const normalize = str => str.trim().toLowerCase();

    // Recompute exactly the same validation as in useEffect
    const outdoorSelected =
      PermissionsRequired?.some(option =>
        selectedFeatures.map(normalize).includes(normalize(option)),
      ) || false;

    const noisessSelected =
      NoiseRestrictions?.some(option =>
        selectedFeatures.map(normalize).includes(normalize(option)),
      ) || false;

    const timingSelected =
      ShootingTiming?.some(option => selectedFeatures.map(normalize).includes(normalize(option))) ||
      false;

    const insuranceSelected =
      Insurance?.some(option => selectedFeatures.map(normalize).includes(normalize(option))) ||
      false;

    const legalSelected =
      Legal?.some(option => selectedFeatures.map(normalize).includes(normalize(option))) || false;

    const noiseRequiredSelected =
      selectedFeatures.includes('Temporary Construction *') &&
      selectedFeatures.includes('Set Dressing Allowed *');

    const noisePickerValid =
      pickerValues['Temporary Construction *'] && pickerValues['Set Dressing Allowed *'];

    const allFieldsFilled = !!crewSize && !!petSize && !!Ceiling && !!Drone;

    const allCategoriesSelected =
      outdoorSelected && noisessSelected && timingSelected && insuranceSelected && legalSelected;

    const allValid =
      allFieldsFilled && allCategoriesSelected && noiseRequiredSelected && noisePickerValid;

    console.log('All Fields Filled:', allFieldsFilled);
    console.log('All Categories Selected:', allCategoriesSelected);
    console.log('Noise Required Selected:', noiseRequiredSelected);
    console.log('Noise Picker Valid:', noisePickerValid);
    console.log('Form Valid:', allValid);

    if (!allValid) {
      // Alert.alert(
      //   "Incomplete Information",
      //   "Please complete all required fields before proceeding."
      // );
      console.warn('Please fill all required fields before navigating.');
      return;
    }

    // Build normalized selections (same as in useEffect)
    const normalizedSelections = {};
    Object.entries(categoryMappings).forEach(([category, backendKey]) => {
      const categoryOptions = {
        outdoor: PermissionsRequired,
        noisess: NoiseRestrictions,
        timing: ShootingTiming,
        insurance: Insurance,
        legal: Legal,
      }[category];

      normalizedSelections[backendKey] = categoryOptions.filter(option =>
        selectedFeatures.map(s => s.trim().toLowerCase()).includes(option.trim().toLowerCase()),
      );
    });

    // Save data to Redux
    dispatch(
      setEntireStepData({
        step: 'filmingRequirements',
        data: {
          droneUsage: Drone,
          firearms: Ceiling,
          actionScenes: petSize,
          security: crewSize,
          structuralModification: ['temporary', 'dressing'],
          temporary: pickerValues['Temporary Construction *'],
          dressing: pickerValues['Set Dressing Allowed *'],
          ...normalizedSelections,
        },
      }),
    );

    // Navigate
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
        <Text style={[styles.title, { color }]}>Filming Requirment & Restrictions</Text>
        <View style={styles.textBox}>
          <Text style={[styles.description, { color }]}>
            When planning a film shoot, get the needed permits and follow local rules on noise,
            drones, and public access. Keep the crew safe, protect equipment, and respect the
            environment to avoid issues.
          </Text>
        </View>

        {/* Crew Size */}
        <Text style={[styles.label, { color }]}>Drone Usage Allowed *</Text>
        <View style={styles.pickerContainer}>
          <RNPickerSelect
            onValueChange={value => setDrone(value)}
            value={Drone}
            placeholder={{
              label: 'Select *',
              value: '',
            }}
            items={[
              { label: 'Allowed', value: 'Allowed' },
              { label: 'Not Allowed', value: 'Not Allowed' },
            ]}
            style={pickerSelectStyles}
          />
        </View>
        <Text style={[styles.label, { color }]}>Firearms & Explosives *</Text>
        {/* Picker */}
        <View style={styles.pickerContainer}>
          <RNPickerSelect
            onValueChange={value => setCrewSize(value)}
            value={crewSize}
            placeholder={{
              label: 'Select *',
              value: '',
            }}
            items={[
              { label: 'Available', value: 'Available' },
              { label: 'Not Available', value: 'Not Available' },
            ]}
            style={pickerSelectStyles}
          />
        </View>

        {/* Pet Size */}
        <Text style={[styles.label, { color }]}>Stunt/Action Scene Permission *</Text>
        <View style={styles.pickerContainer}>
          <RNPickerSelect
            onValueChange={value => setPetSize(value)}
            value={petSize}
            placeholder={{
              label: 'Select *',
              value: '',
            }}
            items={[
              { label: 'Available', value: 'Available' },
              { label: 'Not Available', value: 'Not Available' },
            ]}
            style={pickerSelectStyles}
          />
        </View>
        <Text style={[styles.label, { color }]}>Security Personnel Requirements *</Text>
        <View style={styles.pickerContainer}>
          <RNPickerSelect
            onValueChange={value => setCeiling(value)}
            value={Ceiling}
            placeholder={{ label: 'Select *', value: '' }}
            items={[
              {
                label: 'Guards Needed For safety of crew',
                value: 'Guards Needed For safety of crew',
              },
              { label: 'Equipment', value: 'Equipment' },
            ]}
            style={pickerSelectStyles}
          />
        </View>

        <Text style={[styles.label, { color }]}>Structural Modifications Allowed *</Text>
        {Noise.map((feature, index) => (
          <View key={index} style={styles.row}>
            <TouchableOpacity
              style={styles.optionContainers}
              onPress={() => toggleFeature(feature)}
            >
              <Icon
                name={selectedFeatures.includes(feature) ? 'check-box' : 'check-box-outline-blank'}
                size={24}
                color="#00A2E8"
              />
              <Text style={[styles.optionTexts, { color }]}>{feature}</Text>
            </TouchableOpacity>

            {selectedFeatures.includes(feature) && (
              <View style={styles.pickerContainers}>
                <RNPickerSelect
                  onValueChange={value => updatePickerValue(feature, value)}
                  value={pickerValues[feature] || ''}
                  placeholder={{ label: 'Select *', value: '' }}
                  items={[
                    { label: 'Allow', value: 'Allowed' },
                    { label: 'Not Allow', value: 'Not Allowed' },
                  ]}
                  style={pickerSelectStyles}
                />
              </View>
            )}
          </View>
        ))}

        <Text style={[styles.label, { color }]}>Permissions Required *</Text>
        {PermissionsRequired.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature(feature)}
          >
            <Icon
              name={selectedFeatures.includes(feature) ? 'check-box' : 'check-box-outline-blank'}
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.label, { color }]}>Noise Restrictions *</Text>
        {NoiseRestrictions.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature(feature)}
          >
            <Icon
              name={selectedFeatures.includes(feature) ? 'check-box' : 'check-box-outline-blank'}
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.label, { color }]}>Shooting Timing *</Text>
        {ShootingTiming.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature(feature)}
          >
            <Icon
              name={selectedFeatures.includes(feature) ? 'check-box' : 'check-box-outline-blank'}
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.label, { color }]}>Insurance Coverage Needed *</Text>
        {Insurance.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature(feature)}
          >
            <Icon
              name={selectedFeatures.includes(feature) ? 'check-box' : 'check-box-outline-blank'}
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.label, { color }]}>Legal Agreements Needed *</Text>
        {Legal.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature(feature)}
          >
            <Icon
              name={selectedFeatures.includes(feature) ? 'check-box' : 'check-box-outline-blank'}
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
            navigation.navigate('Accessibility');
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
    borderWidth: 0.5,
    width: responsiveWidth(80),
    borderRadius: 3,
    backgroundColor: 'lightgray',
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
    backgroundColor: '#B0C4DE', // Light blue-gray color when disabled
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
    width: 150, // Small size for the picker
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
    width: '35%',
  },
  optionTexts: {
    fontSize: 14,
    marginLeft: 8,
    color: 'gray',
  },
  pickerContainers: {
    borderWidth: 0.5,
    width: responsiveWidth(40),
    borderRadius: 3,
    backgroundColor: 'lightgray',
    // width: 120,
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

export default FilmingRequirementsForm;
