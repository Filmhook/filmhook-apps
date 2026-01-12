import React, { useEffect, useState, useRef, useContext } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, FlatList, Modal } from "react-native";
import { TextInput } from 'react-native-paper';
import RNPickerSelect from "react-native-picker-select";
import { Dimensions } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { nextStep } from '../../../state/redux/stepSlice';
import { setStep } from '../../../state/redux/stepSlice';
import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ThemeContext } from "../../../theme/ThemeProvider";
import { setEntireStepData } from '../../../state/redux/formSlice';
import Toast from 'react-native-toast-message';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';const labels = [
  "Property Information",
  "Property Overview Tab",
  "Facilities & Amenities",
  "Shoot Conditions & Rules",
  "Pricing & Payment Info",
  "Payout Account Details",
  "Completion Confirmed"
];

const StepItem = ({ label, index, isCurrent, isFinished, isLast, onPress }) => {
  return (
    <TouchableOpacity style={styles.stepItem} onPress={() => onPress(index)}>
      <View style={styles.stepWrapper}>
        <View style={[
          styles.circle,
          isFinished && styles.finishedCircle,
          isCurrent && styles.currentCircle,
        ]}>
          <Text style={styles.circleText}>
            {isFinished ? '✓' : index + 1}
          </Text>
        </View>
      </View>
      <Text numberOfLines={2} style={[styles.label1, isCurrent && styles.currentLabel]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};
const screenWidth = Dimensions.get('window').width;
const STEP_WIDTH = 100;
const outdoorOptions = ["Terrace", "Balcony", "Pool", "Lawn", "Garden", "Parking area", "Lake"];

const architecturalStyles = [
  { category: "Modern *", styles: ["Minimalist", "Contemporary"] },
  { category: "Vintage *", styles: ["Colonial", "Gothic", "Victorian"] },
  { category: "Industrial *", styles: ["Heritage", "Mughal", "Rajputana", "Mediterranwan"] }
];

const DescribeServiceScreen = ({ navigation }) => {

  const [touched, setTouched] = useState({});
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
  const [selectedNumber, setSelectedNumber] = useState();
  const [showModal, setShowModal] = useState(false);
  const [selectedValue, setSelectedValue] = useState(null);
  const [customValueInput, setCustomValueInput] = useState('');


  // Toggle feature
  const toggleFeature = (feature) => {
    setSelectedFeatures((prev) =>
      prev.includes(feature)
        ? prev.filter((item) => item !== feature)
        : [...prev, feature]
    );
  };

  const initialDefaultNumbers = [
    { label: '1', value: 1 },
    { label: '2', value: 2 },
    { label: '3', value: 3 },
  ];
  const moreOption = { label: 'Customise...', value: 'more' };

  let pickerItems;

  const isCustomSelected = selectedValue !== null &&
    selectedValue !== 'more' &&
    !initialDefaultNumbers.find(item => item.value === selectedValue);
  if (isCustomSelected) {
    pickerItems = [
      { label: `${selectedValue}`, value: selectedValue },
      ...initialDefaultNumbers,
      moreOption
    ];
  } else {
    pickerItems = [...initialDefaultNumbers, moreOption];
  }

  const handleSelect = (value) => {

    if (value === 'more') {
      setCustomValueInput('');
      setShowModal(true);
    } else {
      setSelectedValue(value);
    }
  };

  const handleSaveCustomValue = () => {
    // Trim and ensure it's a valid integer
    const numValueString = customValueInput.trim();
    const parsedNum = Number(numValueString);

    if (parsedNum > 0 && Number.isInteger(parsedNum)) {
      setSelectedValue(parsedNum);   // store as NUMBER
      setCustomValueInput('');
      setShowModal(false);
    } else {
      // NOTE: Changed Alert text to reflect integer validation
      Alert.alert('Invalid Input', 'Please enter a valid whole number of rooms (greater than 0).');
    }
  };

  const handleCancel = () => {
    setCustomValueInput('');
    setShowModal(false);
  }
  const describeServiceRedux = useSelector((state) => state.form.describeService);

  useFocusEffect(
    useCallback(() => {
      setCrewSize(describeServiceRedux.crewSize || '');
      setTotalArea(describeServiceRedux.totalArea || '');
      setSelectedValue(
        describeServiceRedux.selectedNumber !== undefined &&
          describeServiceRedux.selectedNumber !== null
          ? Number(describeServiceRedux.selectedNumber)
          : null
      );
      setNumberOfFloor(describeServiceRedux.numberOfFloor || null);
      setCeiling(describeServiceRedux.ceiling || '');
      setSelectedUnit(describeServiceRedux.selectedUnit || '');
      setSelectedFeatures(describeServiceRedux.selectedFeatures || []);
      setModernStyles(describeServiceRedux.modernStyles || []);
      setVintageStyles(describeServiceRedux.vintageStyles || []);
      setIndustrialStyles(describeServiceRedux.industrialStyles || []);
      setTraditionalStyles(describeServiceRedux.traditionalStyles || []);
    }, [describeServiceRedux])
  );


  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector((state) => state.step.currentStep);


  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(1));

    }, [dispatch])
  );


  useEffect(() => {
    if (flatListRef.current) {
      const visibleOffset = 2;
      const targetIndex = Math.max(0, currentStep - visibleOffset);

      flatListRef.current.scrollToIndex({
        index: targetIndex,
        animated: true,
        viewPosition: 0.2,
      });
    }
  }, [currentStep]);

  const screens = [
    'ServiceNameScreen',
    'DescribeServiceScreen',
    'FacilitiesScreen',
    'FilmingRequirementsForm',
    'Pricing',
    'VerifyBankDetailsScreen',
    'PropertyDetails',
  ];

  const saveStepData = () => {
    dispatch(setEntireStepData({
      step: 'describeService',
      data: {
        crewSize,
        totalArea,
        selectedNumber: selectedValue,
        numberOfFloor,
        ceiling,
        selectedUnit,
        selectedFeatures,
        modernStyles,
        vintageStyles,
        industrialStyles,
        traditionalStyles,
      }
    }));
  };

  const maxCompleted = useSelector((state) => state.step.maxCompletedStep);
  const handleStepPress = (index) => {

    saveStepData();

    if (index > maxCompleted) {
      Toast.show({
        type: "info",
        text1: `You can only access steps 0 to ${maxCompleted}.`,
        position: "bottom",
      });
      return;
    }
    dispatch(setStep(index));
    navigation.navigate(screens[index]);
  };




  const { backgroundColor, color } = useContext(ThemeContext)

  // test.js
  console.log('This should print');

  setTimeout(() => {
    console.log('Delayed log');
  }, 1000);


  const toggleStyle = (category, style) => {
    console.log(`Toggling style ${style} in category ${category}`);
    let selected, setSelected;
    switch (category) {
      case "Modern *":
        selected = modernStyles;
        setSelected = setModernStyles;
        break;
      case "Vintage *":
        selected = vintageStyles;
        setSelected = setVintageStyles;
        break;
      case "Industrial *":
        selected = industrialStyles;
        setSelected = setIndustrialStyles;
        break;
      default:
        return;
    }

    if (selected.includes(style)) {
      setSelected(selected.filter((s) => s !== style));
    } else {
      setSelected([...selected, style]);
    }
  };

  const [validationErrors, setValidationErrors] = useState({});
  const validateFields = () => {
    const errors = {};
    if (!crewSize.trim()) errors.crewSize = true;
    if (!totalArea.trim()) errors.totalArea = true;
    if (!selectedValue) errors.selectedNumber = true;
    if (!numberOfFloor) errors.numberOfFloor = true;
    if (!ceiling) errors.ceiling = true;
    if (!selectedUnit.trim()) errors.selectedUnit = true;
    if (selectedFeatures.length === 0) {
      errors.selectedFeatures = true;
    }
    if (modernStyles.length === 0) errors.modernStyles = true;
    if (vintageStyles.length === 0) errors.vintageStyles = true;
    if (industrialStyles.length === 0) errors.industrialStyles = true;
    // if (traditionalStyles.length === 0) errors.traditionalStyles = true;
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const getErrorKey = (category) => {
    switch (category) {
      case "Modern *": return "modernStyles";
      case "Vintage *": return "vintageStyles";
      case "Industrial *": return "industrialStyles";
      // case "Traditional *": return "traditionalStyles";
      default: return "";
    }
  };
  const capitalizeDropdownItems = (items) => {
    return items.map(item => ({
      ...item,
      label: item.label.replace(/\b\w/g, (char) => char.toUpperCase())
    }));
  };




  return (
    <View style={[styles.mainContainer, { backgroundColor }]}>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitlefor}>Shoot Locations</Text>

        <TouchableOpacity>
          <Text style={styles.headerLink}>All Search</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.stepperWrapper}>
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
          contentContainerStyle={styles.stepperContent}
        />
      </View>

      <ScrollView style={[styles.container, { backgroundColor }]}>

        {/* Listing Summary */}
        <Text style={[styles.title, { color }]}>Property Overview Information</Text>


        {/* Crew Size */}
        <Text style={[styles.label, { color }]}>Number of People Allowed *</Text>
        <View style={[styles.pickerContainer, validationErrors.crewSize && styles.error,]}>
          <RNPickerSelect
            onValueChange={(value) => setCrewSize(value)}
            value={crewSize}
            placeholder={{
              label: 'Select *',
              value: '',
            }}
            items={[
              { label: 'Less than 50 People', value: 'Less than 50 People' },
              { label: '50 to 100 People', value: '50 to 100 People' },
              { label: '100 to 200 People', value: '100 to 200 People' },
              { label: 'More than 200 People', value: 'More than 200 People' }
            ]}
            style={pickerSelectStyles}
          />
        </View>

        {/* Total Area */}
        <Text style={[styles.label, { color }]}>Total Area *</Text>

        <View style={styles.areaContainer}>
          <TextInput
            style={styles.areaInput}
            outlineColor={validationErrors.totalArea ? "red" : "gray"}
            mode="outlined"
            label="Enter total area *"
            value={totalArea}
            activeOutlineColor='#00A2E8'
            styles={{ color: "black" }}     // border color when focused
            onChangeText={(text) => {
              const filteredText = text.replace(/[^0-9]/g, "");
              if (text !== filteredText) {
                Alert.alert("Invalid Input", "Only numbers are allowed!");
              }
              setTotalArea(filteredText);
            }}
            keyboardType="numeric"

          />

          <View style={[
            styles.pickerWrapper,
            validationErrors.selectedUnit && styles.error,
          ]}>
            <RNPickerSelect
              onValueChange={(value) => setSelectedUnit(value)}
              value={selectedUnit}
              placeholder={{
                label: 'Select *',
                value: '',
              }}
              items={capitalizeDropdownItems([
                { label: 'square feet', value: 'square feet' },
                { label: 'acres', value: 'acres' },
                { label: 'hectares', value: 'hectares' },
              ])}
              style={pickerSelectStyles}
            />
          </View>
        </View>


        {/* Accepted Pets */}
        <Text style={[styles.label, { color }]}>Number of Rooms *</Text>

        <View style={[
          styles.pickerContainer,
          validationErrors.selectedNumber && { borderColor: "red", borderWidth: 1 },
        ]}>
          <RNPickerSelect
            onValueChange={handleSelect}
            items={pickerItems}
            placeholder={{ label: "Select *", value: null }}
            style={pickerSelectStyles}
            value={selectedValue}
          />
        </View>


        <Modal
          visible={showModal}
          transparent
          animationType="slide"
          onRequestClose={handleCancel}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={handleCancel}
              >
                <Text style={styles.closeButtonText}>X</Text>
              </TouchableOpacity>

              <Text style={{ fontSize: 16, fontWeight: "600", marginBottom: 10 }}>
                Enter Number of Rooms
              </Text>

              {/* NEW CONTAINER FOR FLEX ROW LAYOUT */}
              <View style={styles.inputAndButtonRow}>

                <TextInput
                  style={styles.modalInput}
                  placeholder="Enter number"
                  keyboardType="numeric"
                  value={customValueInput}
                  onChangeText={setCustomValueInput}
                  activeOutlineColor='#00A2E8'

                />

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={styles.saveBtn}
                    onPress={handleSaveCustomValue}
                  >
                    <Text style={{ color: "white" }}>Save</Text>
                  </TouchableOpacity>
                </View>

              </View>
              {/* END NEW CONTAINER */}

            </View>
          </View>
        </Modal>



        {/* Pet Size */}
        <Text style={[styles.label, { color }]}>Number of Floors *</Text>
        <View style={[styles.pickerContainer, validationErrors.numberOfFloor && styles.error,]}>
          <RNPickerSelect
            onValueChange={(value) => setNumberOfFloor(value)}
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
        <View style={[styles.pickerContainer, validationErrors.ceiling && styles.error,]}>
          <RNPickerSelect
            onValueChange={(value) => setCeiling(value)}
            value={ceiling}
            placeholder={{
              label: 'Select *',
              value: '',
            }}
            items={[
              { label: 'Available For lighting setups', value: 'Available For lighting setups' },
              { label: 'Ideal Height is 10ft+ for Filming', value: 'Ideal Height is 10ft+ for Filming' },
              { label: 'Not Available', value: 'Not Available' },
            ]}
            style={pickerSelectStyles}
          />
        </View>

        <Text style={[styles.label, { color }]}>Outdoor Features *</Text>

        <View style={[
          styles.checkboxGroup,
          validationErrors.selectedFeatures && styles.borderColor
        ]}>
          {outdoorOptions.map((feature, index) => (
            <TouchableOpacity
              key={index}
              style={styles.optionContainer}
              onPress={() => toggleFeature(feature)}
            >
              <MaterialIcons
                name={selectedFeatures.includes(feature) ? "check-box" : "check-box-outline-blank"}
                size={24}
                color="#00A2E8"
              />
              <Text style={[styles.optionText, { color }]}>{feature}</Text>
            </TouchableOpacity>
          ))}
        </View>


        <View style={styles.archContainer}>
          <Text style={[styles.label, { color }]}>Architectural Style *</Text>

          {architecturalStyles.map((group) => (
            <View
              key={group.category}
              style={[
                styles.archGroup,
                validationErrors[getErrorKey(group.category)] && styles.borderColor
              ]}
            >
              <Text style={styles.archTitle}>{group.category}</Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                {group.styles.map((style) => {
                  let isSelected = false;
                  switch (group.category) {
                    case "Modern *":
                      isSelected = modernStyles.includes(style);
                      break;
                    case "Vintage *":
                      isSelected = vintageStyles.includes(style);
                      break;
                    case "Industrial *":
                      isSelected = industrialStyles.includes(style);
                      break;
                  }

                  return (
                    <TouchableOpacity
                      key={style}
                      style={styles.styleOption}
                      onPress={() => toggleStyle(group.category, style)}
                    >
                      <MaterialIcons
                        name={isSelected ? "check-box" : "check-box-outline-blank"}
                        size={24}
                        color="#00A2E8"
                      />
                      <Text style={[styles.optionText, { color }]}>{style}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {validationErrors[getErrorKey(group.category)] && (
                <Text style={styles.errorText}>
                  Please select at least one style.
                </Text>
              )}
            </View>
          ))}
        </View>

        {/* Next Button */}
        <View style={{ display: 'flex', width: '100%', alignItems: 'flex-end' }}>
          <TouchableOpacity
            style={styles.nextButton}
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
              });

              if (!validateFields()) {
                Alert.alert('Missing Fields', 'Please fill all required fields marked in red.');
                return;
              }
              saveStepData();
              // dispatch(setMaxCompletedStep(currentStep + 1));
              dispatch(nextStep());
              navigation.navigate("FacilitiesScreen");
            }}
          >
            <Text style={styles.nextButtonText}>NEXT</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    padding: 5,
    paddingHorizontal: 20,
  },
  headerTitlefor: {
    fontSize: 20,
    fontWeight: "700",
    color: "#555",
  },
  headerLink: {
    fontSize: 13,
    fontWeight: "600",
    color: "#00A2E8",
    paddingHorizontal: 10
  },
  modalBox: {
    width: "80%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    elevation: 10,
  },
  modalInput: {
    borderWidth: 2,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 4,
    textAlign: 'center',
    alignItems: 'center',
    marginRight: 10,
    height: 30,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  cancelBtn: {
    backgroundColor: "#f75423ff",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    width: 100,
    marginTop: 10,
    justifyContent: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  saveBtn: {
    backgroundColor: "#007bff",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    width: 80,
    // marginTop: 10,
    textAlign: 'center'
  },
  inputAndButtonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  mainContainer: {
    flex: 1,
  },
  stepperWrapper: {
    paddingVertical: 10,
  },
  stepperContent: {
    paddingHorizontal: screenWidth / 2 - STEP_WIDTH / 2,
  },
  container: {
    flex: 1,
    backgroundColor: "white",
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 15,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 10,
    color: "black"
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 5,
    color: "gray"
  },
  textBox: {
    backgroundColor: "#F5F5F5",
    padding: 10,
    borderRadius: 8,
    marginBottom: 20,
  },
  description: {
    fontSize: 14,
    color: "gray",
  },
  tooltipContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  pickerContainer: {
    borderWidth: 0.5,
    width: '100%',
    borderRadius: 3,
    backgroundColor: '#eee',
    placeholderColor: 'black',
    marginTop: 5,
    marginBottom: 15,
  },
  nextButton: {
    backgroundColor: "#00A2E8",
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 20,
    width: 130,
    marginTop: 10,
  },
  disabledButton: {
    backgroundColor: "#B0C4DE",
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
  },
  icon: {
    marginLeft: 5,
  },
  tooltipText: {
    fontSize: 14,
    color: "black",
    padding: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    color: "black"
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
    backgroundColor: '#eee',
    borderRadius: 8,
  },

  pickerWrapper: {
    width: '48%',
    height: 52,
    borderWidth: 0.5,
    borderColor: 'black',
    borderRadius: 5,
    justifyContent: 'center',
    backgroundColor: '#eee',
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
    fontWeight: "bold",
    color: "black",
    marginBottom: 5,
  },
  optionContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    color: "gray",
    width: 130,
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
    width: "95%",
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
  borderColor: {
    borderColor: "red"
  },
  error: {
    borderColor: 'red', borderWidth: 1
  },
  checkboxGroup: {
    borderWidth: 1,
    borderColor: "transparent",
    padding: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    borderRadius: 5,
    marginBottom: 10,
  },
  archContainer: {
    padding: 5,
  },
  archGroup: {
    marginVertical: 8,
    padding: 5,
    borderWidth: 1,
    borderColor: "transparent",
    borderRadius: 5,
  },
  archTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
    color: "black"
  },
  styleOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  errorText: {
    color: "red",
    marginTop: 5,
  },
});


const pickerSelectStyles = {
  inputIOS: {
    fontSize: 16,
    padding: 10,
    color: "black", // Ensures selected text is black
  },
  inputAndroid: {
    fontSize: 16,
    padding: 10,
    color: "black", // Ensures selected text is black
  },
  placeholder: {
    color: "black", // Ensures placeholder text is also black
  },
};


export default DescribeServiceScreen;