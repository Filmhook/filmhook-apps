import React, { useEffect, useState, useRef, useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  FlatList,
} from 'react-native';
import Icon from '@react-native-vector-icons/material-design-icons';
import { TextInput } from 'react-native-paper';
import { Picker } from '@react-native-picker/picker';
import RNPickerSelect from 'react-native-picker-select';
import { Dimensions } from 'react-native';
import StepIndicator from 'react-native-step-indicator';
import { useDispatch, useSelector } from 'react-redux';
import { nextStep } from '../../redux/stepSlice'; // adjust path
import { setStep } from '../../redux/stepSlice';
import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { responsiveWidth } from 'react-native-responsive-dimensions';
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
const screenWidth = Dimensions.get('window').width;
const STEP_WIDTH = 100; // Approximate width per step (adjust as needed)
const outdoorOptions = ['Terrace', 'Balcony', 'Pool', 'Lawn', 'Garden', 'Parking area', 'Lake'];

const architecturalStyles = [
  { category: 'Modern *', styles: ['Minimalist', 'Contemporary'] },
  { category: 'Vintage *', styles: ['Colonial', 'Gothic', 'Victorian'] },
  { category: 'Industrial *', styles: ['Raw', 'Exposed Bricks', 'Loft-style'] },
  { category: 'Traditional *', styles: ['Heritage', 'Mughal', 'Rajputana', 'Mediterranean'] },
];

const DescribeServiceScreen = ({ navigation }) => {
  const [errors, setErrors] = useState({
    crewSize: false,
    totalArea: false,
    selectedNumber: false,
    numberOfFloor: false,
    ceiling: false,
    selectedUnit: false,
    selectedFeatures: false,
    modernStyles: false,
    vintageStyles: false,
    industrialStyles: false,
    traditionalStyles: false,
  });

  const [touched, setTouched] = useState({});

  // State
  const [modernStyles, setModernStyles] = useState([]);
  const [vintageStyles, setVintageStyles] = useState([]);
  const [industrialStyles, setIndustrialStyles] = useState([]);
  const [traditionalStyles, setTraditionalStyles] = useState([]);

  const [crewSize, setCrewSize] = useState('');
  const [totalArea, setTotalArea] = useState('');
  const [numberOfFloor, setNumberOfFloor] = useState(null);
  const [ceiling, setCeiling] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('');
  const [selectedFeatures, setSelectedFeatures] = useState([]);
  const [selectedNumber, setSelectedNumber] = useState(null);

  const [isButtonDisabled, setIsButtonDisabled] = useState(true);

  // Toggle feature
  const toggleFeature = feature => {
    setSelectedFeatures(prev =>
      prev.includes(feature) ? prev.filter(item => item !== feature) : [...prev, feature],
    );
  };

  // Validation logic
  useEffect(() => {
    const isOutdoorSelected = selectedFeatures.some(feature => outdoorOptions.includes(feature));

    const areAllStylesSelected =
      modernStyles.length > 0 &&
      vintageStyles.length > 0 &&
      industrialStyles.length > 0 &&
      traditionalStyles.length > 0;

    const allConditionsMet =
      crewSize.trim().length > 0 &&
      totalArea.trim().length > 0 &&
      selectedNumber !== null &&
      numberOfFloor !== null &&
      ceiling.trim().length > 0 &&
      selectedUnit.trim().length > 0 &&
      isOutdoorSelected &&
      areAllStylesSelected;

    // Diagnostic logs
    console.log('==== Validation State ====');
    console.log('Crew Size:', crewSize);
    console.log('Total Area:', totalArea);
    console.log('Selected Number:', selectedNumber);
    console.log('Number Of Floor:', numberOfFloor);
    console.log('Ceiling:', ceiling);
    console.log('Selected Unit:', selectedUnit);
    console.log('Selected Features:', selectedFeatures);
    console.log('Modern Styles:', modernStyles);
    console.log('Vintage Styles:', vintageStyles);
    console.log('Industrial Styles:', industrialStyles);
    console.log('Traditional Styles:', traditionalStyles);
    console.log('Is Outdoor Selected?', isOutdoorSelected);
    console.log('Are All Styles Selected?', areAllStylesSelected);
    console.log('All Conditions Met:', allConditionsMet);

    setIsButtonDisabled(!allConditionsMet);

    if (allConditionsMet) {
      dispatch(
        setEntireStepData({
          step: 'describeService',
          data: {
            crewSize,
            totalArea,
            selectedNumber,
            numberOfFloor,
            ceiling,
            selectedUnit,
            selectedFeatures,
            modernStyles,
            vintageStyles,
            industrialStyles,
            traditionalStyles,
          },
        }),
      );
    }
  }, [
    crewSize,
    totalArea,
    selectedNumber,
    numberOfFloor,
    ceiling,
    selectedUnit,
    selectedFeatures,
    modernStyles,
    vintageStyles,
    industrialStyles,
    traditionalStyles,
    dispatch,
    outdoorOptions,
  ]);

  // Generate numbers from 1 to 100 for the picker
  const numbers = Array.from({ length: 100 }, (_, i) => ({
    label: `${i + 1}`,
    value: i + 1,
  }));

  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector(state => state.step.currentStep);

  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(1)); // Reset step to 0 when this screen comes into focus
    }, [dispatch]),
  );

  useEffect(() => {
    if (flatListRef.current) {
      const visibleOffset = 2; // You can make this 1 or 2 based on how many previous steps you want to show
      const targetIndex = Math.max(0, currentStep - visibleOffset);

      flatListRef.current.scrollToIndex({
        index: targetIndex,
        animated: true,
        viewPosition: 0.2, // Slightly to the left so next steps peek in too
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
    // Mark all fields as touched
    setTouched({
      crewSize: true,
      totalArea: true,
      selectedNumber: true,
      numberOfFloor: true,
      ceiling: true,
      selectedUnit: true,
      selectedFeatures: true,
      modernStyles: true,
      vintageStyles: true,
      industrialStyles: true,
      traditionalStyles: true,
    });

    const isValid = validateFields();

    if (!isValid) {
      Alert.alert('Missing Fields', 'Please fill all required fields marked in red.');
      return;
    }

    dispatch(setStep(index));
    navigation.navigate(screens[index]);
  };

  const { backgroundColor, color } = useContext(ThemeContext);

  // test.js
  console.log('This should print');

  setTimeout(() => {
    console.log('Delayed log');
  }, 1000);

  const toggleStyle = (category, style) => {
    console.log(`Toggling style ${style} in category ${category}`);
    let selected, setSelected;
    switch (category) {
      case 'Modern *':
        selected = modernStyles;
        setSelected = setModernStyles;
        break;
      case 'Vintage *':
        selected = vintageStyles;
        setSelected = setVintageStyles;
        break;
      case 'Industrial *':
        selected = industrialStyles;
        setSelected = setIndustrialStyles;
        break;
      case 'Traditional *':
        selected = traditionalStyles;
        setSelected = setTraditionalStyles;
        break;
      default:
        return;
    }

    if (selected.includes(style)) {
      setSelected(selected.filter(s => s !== style));
    } else {
      setSelected([...selected, style]);
    }
  };

  const validateFields = () => {
    const isOutdoorSelected = selectedFeatures.some(feature => outdoorOptions.includes(feature));

    const newErrors = {
      crewSize: crewSize.trim().length === 0,
      totalArea: totalArea.trim().length === 0,
      selectedNumber: selectedNumber === null,
      numberOfFloor: numberOfFloor === null,
      ceiling: ceiling.trim().length === 0,
      selectedUnit: selectedUnit.trim().length === 0,
      selectedFeatures: !isOutdoorSelected,
      modernStyles: modernStyles.length === 0,
      vintageStyles: vintageStyles.length === 0,
      industrialStyles: industrialStyles.length === 0,
      traditionalStyles: traditionalStyles.length === 0,
    };

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error);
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
        {/* Listing Summary */}
        <Text style={[styles.title, { color }]}>Property Overview Information</Text>

        {/* Crew Size */}
        <Text style={[styles.label, { color }]}>Number of People Allowed *</Text>
        <View style={styles.pickerContainer}>
          <RNPickerSelect
            onValueChange={value => setCrewSize(value)}
            value={crewSize}
            placeholder={{
              label: 'Select *',
              value: '',
            }}
            items={[
              { label: '50 People', value: '50 People' },
              { label: '100 People', value: '100 People' },
              { label: '200 People', value: '200 People' },
            ]}
            style={pickerSelectStyles}
          />
        </View>

        {/* Total Area */}
        <Text style={[styles.label, { color }]}>Total Area *</Text>

        <View style={styles.areaContainer}>
          <TextInput
            style={styles.areaInput}
            mode="outlined"
            label="Enter total area *"
            value={totalArea}
            activeOutlineColor="#00A2E8"
            styles={{ color: 'black' }} // border color when focused
            onChangeText={text => {
              const filteredText = text.replace(/[^0-9]/g, '');
              if (text !== filteredText) {
                Alert.alert('Invalid Input', 'Only numbers are allowed!');
              }
              setTotalArea(filteredText);
            }}
            keyboardType="numeric"
          />

          <View style={styles.pickerWrapper}>
            <RNPickerSelect
              onValueChange={value => setSelectedUnit(value)}
              value={selectedUnit}
              placeholder={{
                label: 'Select *',
                value: '',
              }}
              items={[
                { label: 'square feet', value: 'square feet' },
                { label: 'acres', value: 'acres' },
                { label: 'hectares', value: 'hectares' },
              ]}
              style={pickerSelectStyles}
            />
          </View>
        </View>

        {/* Accepted Pets */}
        <Text style={[styles.label, { color }]}>Number of Rooms *</Text>
        <View style={styles.pickerContainer}>
          <RNPickerSelect
            onValueChange={value => setSelectedNumber(value)}
            items={numbers}
            placeholder={{ label: 'Select *', value: null }}
            style={pickerSelectStyles}
          />
        </View>

        {/* Pet Size */}
        <Text style={[styles.label, { color }]}>Number of Floors *</Text>
        <View style={styles.pickerContainer}>
          <RNPickerSelect
            onValueChange={value => setNumberOfFloor(value)}
            value={numberOfFloor}
            placeholder={{
              label: 'Select *',
              value: null,
            }}
            items={[
              { label: 'Single-Story', value: 'Single-Story' },
              { label: 'Duplex', value: 'Duplex' },
              { label: 'Multiple-Story', value: 'Multiple-Story' },
            ]}
            style={pickerSelectStyles}
          />
        </View>

        <Text style={[styles.label, { color }]}>Ceiling Height *</Text>
        <View style={styles.pickerContainer}>
          <RNPickerSelect
            onValueChange={value => setCeiling(value)}
            value={ceiling}
            placeholder={{
              label: 'Select *',
              value: '',
            }}
            items={[
              { label: 'Available For lighting setups', value: 'Available For lighting setups' },
              {
                label: 'Ideal Height is 10ft+ for Filming',
                value: 'Ideal Height is 10ft+ for Filming',
              },
              { label: 'Not Available', value: 'Not Available' },
            ]}
            style={pickerSelectStyles}
          />
        </View>

        <Text style={[styles.label, { color }]}>Outdoor Features *</Text>
        {outdoorOptions.map((feature, index) => (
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

        <View style={{ flex: 1, backgroundColor: '#fff', padding: 2 }}>
          <Text style={[styles.label, { color }]}>Architectural Style *</Text>
          {architecturalStyles.map(group => (
            <View key={group.category} style={{ marginVertical: 8 }}>
              <Text style={{ fontSize: 16, marginBottom: 4, color: 'black' }}>
                {group.category}
              </Text>
              {group.styles.map(style => {
                let isSelected = false;
                switch (group.category) {
                  case 'Modern *':
                    isSelected = modernStyles.includes(style);
                    break;
                  case 'Vintage *':
                    isSelected = vintageStyles.includes(style);
                    break;
                  case 'Industrial *':
                    isSelected = industrialStyles.includes(style);
                    break;
                  case 'Traditional *':
                    isSelected = traditionalStyles.includes(style);
                    break;
                }
                return (
                  <TouchableOpacity
                    key={style}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      // marginVertical: 2,
                      paddingVertical: 8,
                    }}
                    onPress={() => toggleStyle(group.category, style)}
                  >
                    <Icon
                      name={isSelected ? 'check-box' : 'check-box-outline-blank'}
                      size={24}
                      color="#00A2E8"
                    />
                    <Text style={[styles.optionText, { color }]}>{style}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
        {/* Next Button */}
        <TouchableOpacity
          style={[styles.nextButton, isButtonDisabled && styles.disabledButton]}
          onPress={() => {
            setTouched({
              crewSize: true,
              totalArea: true,
              selectedNumber: true,
              numberOfFloor: true,
              ceiling: true,
              selectedUnit: true,
              selectedFeatures: true,
              modernStyles: true,
              vintageStyles: true,
              industrialStyles: true,
              traditionalStyles: true,
            });

            const isValid = validateFields();

            if (isValid) {
              dispatch(nextStep());
              navigation.navigate('FacilitiesScreen');
            } else {
              Alert.alert('Missing Fields', 'Please fill all required fields marked in red.');
            }
          }}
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
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 5,
    color: 'gray',
  },
  textBox: {
    backgroundColor: '#F5F5F5',
    padding: 10,
    borderRadius: 8,
    marginBottom: 20,
  },
  description: {
    fontSize: 14,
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
    placeholderColor: 'black',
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
    color: 'black',
  },
  areaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 10,
  },

  areaInput: {
    width: '50%',
    height: 50,
    backgroundColor: 'lightgray',
    borderRadius: 8,
  },

  pickerWrapper: {
    width: '48%',
    height: 52,
    borderWidth: 0.5,
    borderColor: 'black',
    borderRadius: 5,
    justifyContent: 'center',
    backgroundColor: 'lightgray',
    top: 3,
  },

  picker: {
    width: '100%',
    height: '100%',
  },

  categoryContainer: {
    marginBottom: 10,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'black',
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
  errorBorder: {
    borderColor: '#FF0000',
    borderWidth: 2,
  },
  errorLabel: {
    color: '#FF0000',
    fontSize: 16,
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

export default DescribeServiceScreen;
