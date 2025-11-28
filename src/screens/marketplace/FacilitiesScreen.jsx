import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  FlatList,
  Dimensions,
} from 'react-native';
import Icon from '@react-native-vector-icons/material-design-icons';
import { Picker } from '@react-native-picker/picker';
import { Checkbox } from 'react-native-paper';
import { TextInput } from 'react-native-paper';
import RNPickerSelect from 'react-native-picker-select';
import StepIndicator from 'react-native-step-indicator';
import { useDispatch, useSelector } from 'react-redux';
import { nextStep } from '../../redux/stepSlice';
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

const WaterSupply = ['Drinking water', 'Restroom water supply', 'Availability for large crew'];

const ChangingRooms = ['Dedicated Room for Actors', 'Wardrobe facility'];

const Kitchen = ['Fully equipped', 'Pantry', 'Catering facilities'];

const Furniture = ['Available Furniture', 'Artwork', 'Antique Props'];

const Netural = ['Windows', 'Sun Exposure', 'Open Spaces'];

const Artificial = ['In-Built-lighting', 'Additional Sockets for lighting rings'];

const Capacity = ['For cars', 'Vans', 'Shooting Trucks'];

const FacilitiesScreen = ({ navigation }) => {
  const [powerSupply, setpowerSupply] = useState('');
  const [Conditioning, setConditioning] = useState('');
  const [Internet, setInternet] = useState('');
  const [numWashrooms, setNumWashrooms] = useState('');
  const [backupGenerator, setBackupGenerator] = useState(false);
  const [voltageCapacity, setVoltageCapacity] = useState(false);
  const [checkedItems, setCheckedItems] = useState({
    genderSpecific: false,
    hygieneStatus: false,
  });
  const [selectedWaterSupply, setSelectedWaterSupply] = useState([]);
  const [selectedChangingRooms, setSelectedChangingRooms] = useState([]);
  const [selectedKitchen, setSelectedKitchen] = useState([]);
  const [selectedFurniture, setSelectedFurniture] = useState([]);
  const [selectedNetural, setSelectedNetural] = useState([]);
  const [selectedArtificial, setSelectedArtificial] = useState([]);
  const [selectedCapacity, setSelectedCapacity] = useState([]);
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);

  // Toggle checkboxes
  const toggleCheckbox = key => {
    setCheckedItems(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  useEffect(() => {
    console.log('==== Validation State ====');
    console.log('Power Supply:', powerSupply);
    console.log('Conditioning:', Conditioning);
    console.log('Internet:', Internet);
    console.log('Num Washrooms:', numWashrooms);
    console.log('Backup Generator:', backupGenerator);
    console.log('Voltage Capacity:', voltageCapacity);
    console.log('Checked Items:', checkedItems);
    console.log('WaterSupply:', selectedWaterSupply);
    console.log('ChangingRooms:', selectedChangingRooms);
    console.log('Kitchen:', selectedKitchen);
    console.log('Furniture:', selectedFurniture);
    console.log('Neutral:', selectedNetural);
    console.log('Artificial:', selectedArtificial);
    console.log('Capacity:', selectedCapacity);

    const isPowerValid =
      powerSupply === 'Not Available' ||
      (powerSupply === 'Available' && (backupGenerator || voltageCapacity));

    const allConditionsMet =
      !!powerSupply &&
      !!Conditioning &&
      !!Internet &&
      numWashrooms !== '' &&
      isPowerValid &&
      selectedWaterSupply.length > 0 &&
      selectedChangingRooms.length > 0 &&
      selectedKitchen.length > 0 &&
      selectedFurniture.length > 0 &&
      selectedNetural.length > 0 &&
      selectedArtificial.length > 0 &&
      selectedCapacity.length > 0;

    const isNextButtonVisible = checkedItems.genderSpecific && checkedItems.hygieneStatus;

    const formIsValid = allConditionsMet && isNextButtonVisible;

    console.log('All Conditions Met:', allConditionsMet);
    console.log('Is Next Button Visible:', isNextButtonVisible);
    console.log('Form is Valid:', formIsValid);

    setIsButtonDisabled(!formIsValid);

    if (formIsValid) {
      const bakupGeneratorsAndVoltage = [];
      if (backupGenerator) bakupGeneratorsAndVoltage.push('Bakup generator');
      if (voltageCapacity) bakupGeneratorsAndVoltage.push('voltage');

      dispatch(
        setEntireStepData({
          step: 'facilities',
          data: {
            powerSupply,
            Conditioning,
            Internet,
            numWashrooms,
            bakupGeneratorsAndVoltage,
            checkedItems,
            selectedWaterSupply,
            selectedChangingRooms,
            selectedKitchen,
            selectedFurniture,
            selectedNetural,
            selectedArtificial,
            selectedCapacity,
          },
        }),
      );
    }
  }, [
    powerSupply,
    Conditioning,
    Internet,
    numWashrooms,
    backupGenerator,
    voltageCapacity,
    checkedItems,
    selectedWaterSupply,
    selectedChangingRooms,
    selectedKitchen,
    selectedFurniture,
    selectedNetural,
    selectedArtificial,
    selectedCapacity,
    dispatch,
  ]);

  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector(state => state.step.currentStep);

  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(2)); // Reset step to 0 when this screen comes into focus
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

    // Recompute validation exactly as in useEffect
    const isPowerValid =
      powerSupply === 'Not Available' ||
      (powerSupply === 'Available' && (backupGenerator || voltageCapacity));

    const allConditionsMet =
      !!powerSupply &&
      !!Conditioning &&
      !!Internet &&
      numWashrooms !== '' &&
      isPowerValid &&
      selectedWaterSupply.length > 0 &&
      selectedChangingRooms.length > 0 &&
      selectedKitchen.length > 0 &&
      selectedFurniture.length > 0 &&
      selectedNetural.length > 0 &&
      selectedArtificial.length > 0 &&
      selectedCapacity.length > 0;

    const isNextButtonVisible = checkedItems.genderSpecific && checkedItems.hygieneStatus;

    const formIsValid = allConditionsMet && isNextButtonVisible;

    console.log('All Conditions Met:', allConditionsMet);
    console.log('Is Next Button Visible:', isNextButtonVisible);
    console.log('Form is Valid:', formIsValid);

    if (!formIsValid) {
      // Alert.alert(
      //   "Incomplete Information",
      //   "Please fill in all required fields before proceeding."
      // );
      console.warn('Please fill all required fields before navigating.');
      return;
    }

    // Save data if needed
    const bakupGeneratorsAndVoltage = [];
    if (backupGenerator) bakupGeneratorsAndVoltage.push('Bakup generator');
    if (voltageCapacity) bakupGeneratorsAndVoltage.push('voltage');

    dispatch(
      setEntireStepData({
        step: 'facilities',
        data: {
          powerSupply,
          Conditioning,
          Internet,
          numWashrooms,
          bakupGeneratorsAndVoltage,
          checkedItems,
          selectedWaterSupply,
          selectedChangingRooms,
          selectedKitchen,
          selectedFurniture,
          selectedNetural,
          selectedArtificial,
          selectedCapacity,
        },
      }),
    );

    // Allow navigation
    dispatch(setStep(index));
    navigation.navigate(screens[index]);
  };

  const { backgroundColor, color } = useContext(ThemeContext);

  const toggleFeature = (category, feature) => {
    let selected, setSelected;

    switch (category) {
      case 'WaterSupply':
        selected = selectedWaterSupply;
        setSelected = setSelectedWaterSupply;
        break;
      case 'ChangingRooms':
        selected = selectedChangingRooms;
        setSelected = setSelectedChangingRooms;
        break;
      case 'Kitchen':
        selected = selectedKitchen;
        setSelected = setSelectedKitchen;
        break;
      case 'Furniture':
        selected = selectedFurniture;
        setSelected = setSelectedFurniture;
        break;
      case 'Netural':
        selected = selectedNetural;
        setSelected = setSelectedNetural;
        break;
      case 'Artificial':
        selected = selectedArtificial;
        setSelected = setSelectedArtificial;
        break;
      case 'Capacity':
        selected = selectedCapacity;
        setSelected = setSelectedCapacity;
        break;
      default:
        return;
    }

    if (selected.includes(feature)) {
      setSelected(selected.filter(f => f !== feature));
    } else {
      setSelected([...selected, feature]);
    }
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
          initialScrollIndex={Math.max(currentStep - 1, 0)} // 👈 Add this line
          snapToInterval={STEP_WIDTH} // 👈 Add this
          decelerationRate="fast" // 👈 Add this
          contentContainerStyle={{ paddingHorizontal: screenWidth / 2 - STEP_WIDTH / 2 }}
        />
      </View>

      <ScrollView style={[styles.container, { backgroundColor }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={24} color={color} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color }]}>Facilities & Amenities</Text>
        </View>
        {/* Crew Size */}
        <Text style={[styles.label, { color }]}>Power Supply *</Text>
        <View style={styles.pickerContainer}>
          <RNPickerSelect
            onValueChange={value => setpowerSupply(value)}
            value={powerSupply}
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

        {/* Show Checkboxes if 'Available' is selected */}
        {powerSupply === 'Available' && (
          <View style={styles.checkboxContainer}>
            <View style={styles.checkboxWrapper}>
              <Checkbox
                status={backupGenerator ? 'checked' : 'unchecked'}
                onPress={() => setBackupGenerator(!backupGenerator)}
                color="#00A2E8"
                uncheckedColor="#00A2E8"
              />
              <Text style={[styles.checkboxLabel, { color }]}>Backup Generators</Text>
            </View>

            <View style={styles.checkboxWrapper}>
              <Checkbox
                status={voltageCapacity ? 'checked' : 'unchecked'}
                onPress={() => setVoltageCapacity(!voltageCapacity)}
                color="#00A2E8"
                uncheckedColor="#00A2E8"
              />
              <Text style={[styles.checkboxLabel, { color }]}>Voltage Capacity</Text>
            </View>
          </View>
        )}

        <Text style={[styles.label, { color }]}>Wifi & Internet Access *</Text>
        <View style={styles.pickerContainer}>
          <RNPickerSelect
            onValueChange={value => setInternet(value)}
            value={Internet}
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
        <Text style={[styles.label, { color }]}>Air Conditioning & Heating *</Text>
        <View style={styles.pickerContainer}>
          <RNPickerSelect
            onValueChange={value => setConditioning(value)}
            value={Conditioning}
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
        <Text style={[styles.label, { color }]}>Restrooms *</Text>
        {/* TextInput for Number of Washrooms */}
        <TextInput
          style={styles.input}
          mode="outlined"
          label="Enter number of washrooms *"
          placeholderTextColor="gray"
          keyboardType="numeric"
          value={numWashrooms}
          activeOutlineColor="#00A2E8"
          onChangeText={text => setNumWashrooms(text.replace(/[^0-9]/g, ''))}
        />

        {/* Checkboxes for Gender-Specific & Hygiene Status */}
        <View style={styles.checkboxContainer}>
          <View style={styles.checkboxWrapper}>
            <Checkbox
              status={checkedItems.genderSpecific ? 'checked' : 'unchecked'}
              onPress={() => toggleCheckbox('genderSpecific')}
              color="#00A2E8"
              uncheckedColor="#00A2E8"
            />
            <Text style={[styles.checkboxLabel, { color }]}>Gender-Specific *</Text>
          </View>

          <View style={styles.checkboxWrapper}>
            <Checkbox
              status={checkedItems.hygieneStatus ? 'checked' : 'unchecked'}
              onPress={() => toggleCheckbox('hygieneStatus')}
              color="#00A2E8"
              uncheckedColor="#00A2E8"
            />
            <Text style={[styles.checkboxLabel, { color }]}>Hygiene Status *</Text>
          </View>
        </View>

        <Text style={[styles.label, { color }]}>Water Supply *</Text>
        {WaterSupply.map(feature => (
          <TouchableOpacity
            key={feature}
            style={styles.optionContainer}
            onPress={() => toggleFeature('WaterSupply', feature)}
          >
            <Icon
              name={selectedWaterSupply.includes(feature) ? 'check-box' : 'check-box-outline-blank'}
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        {/* Accepted Pets */}
        <Text style={[styles.label, { color }]}>Changing/Makeup Rooms *</Text>
        {ChangingRooms.map(feature => (
          <TouchableOpacity
            key={feature}
            style={styles.optionContainer}
            onPress={() => toggleFeature('ChangingRooms', feature)}
          >
            <Icon
              name={
                selectedChangingRooms.includes(feature) ? 'check-box' : 'check-box-outline-blank'
              }
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.label, { color }]}>Kitchen Availability *</Text>
        {Kitchen.map(feature => (
          <TouchableOpacity
            key={feature}
            style={styles.optionContainer}
            onPress={() => toggleFeature('Kitchen', feature)}
          >
            <Icon
              name={selectedKitchen.includes(feature) ? 'check-box' : 'check-box-outline-blank'}
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.label, { color }]}>Furniture & Props *</Text>
        {Furniture.map(feature => (
          <TouchableOpacity
            key={feature}
            style={styles.optionContainer}
            onPress={() => toggleFeature('Furniture', feature)}
          >
            <Icon
              name={selectedFurniture.includes(feature) ? 'check-box' : 'check-box-outline-blank'}
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.label, { color }]}>Netural Lighting Conditions *</Text>
        {Netural.map(feature => (
          <TouchableOpacity
            key={feature}
            style={styles.optionContainer}
            onPress={() => toggleFeature('Netural', feature)}
          >
            <Icon
              name={selectedNetural.includes(feature) ? 'check-box' : 'check-box-outline-blank'}
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.label, { color }]}>Artificial Lighting Availability *</Text>
        {Artificial.map(feature => (
          <TouchableOpacity
            key={feature}
            style={styles.optionContainer}
            onPress={() => toggleFeature('Artificial', feature)}
          >
            <Icon
              name={selectedArtificial.includes(feature) ? 'check-box' : 'check-box-outline-blank'}
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.label, { color }]}>Parking Capacity *</Text>
        {Capacity.map(feature => (
          <TouchableOpacity
            key={feature}
            style={styles.optionContainer}
            onPress={() => toggleFeature('Capacity', feature)}
          >
            <Icon
              name={selectedCapacity.includes(feature) ? 'check-box' : 'check-box-outline-blank'}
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
            navigation.navigate('FilmingRequirementsForm');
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
    width: 170, // Small size for the picker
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
  checkboxWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  checkboxLabel: {
    fontSize: 16,
    color: 'black',
  },
  input: {
    width: responsiveWidth(80),
    height: 50,
    backgroundColor: 'lightgray',
    borderRadius: 8,
    paddingHorizontal: 10,
    fontSize: 16,
    color: 'black',
    marginBottom: 10,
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

export default FacilitiesScreen;
