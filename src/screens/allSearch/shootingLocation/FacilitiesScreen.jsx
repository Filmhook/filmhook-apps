import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Dimensions, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { TextInput } from 'react-native-paper';
import RNPickerSelect from "react-native-picker-select";
import Toast from "react-native-toast-message";
import { useDispatch, useSelector } from 'react-redux';
import { setEntireStepData } from '../../../state/redux/formSlice';
import { nextStep, setMaxCompletedStep, setStep } from '../../../state/redux/stepSlice';
import { ThemeContext } from "../../../theme/ThemeProvider";
const labels = [
  "Property Information",
  "Property Overview Tab",
  "Facilities & Amenities",
  "Shoot Conditions & Rules",
  "Pricing & Payment Info",
  "Payout Account Details",
  "Completion Confirmed"
];
const screenWidth = Dimensions.get('window').width;
const STEP_WIDTH = 100; 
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

const WaterSupply = [
  "Drinking water",
  "Restroom water supply",
  "Availability for large crew",
];

const ChangingRooms = [
  "Dedicated Room for Actors",
  "Wardrobe facility"
]

const Kitchen = [
  "Fully equipped",
  "Pantry",
  "Catering facilities"
]

const Neutral = [
  "Windows",
  "Sun Exposure",
  "Open Spaces"
]

const Artificial = [
  "In-Built-lighting",
  "Additional Sockets for lighting rings",
]

const Capacity = [
  "For cars",
  "Vans",
  "Shooting Trucks"
]

const Hygiene = [
  "Clean",
  "Partial",
  "Prefer Not to Say"
]

const Gender = [
  "Male",
  "Female",
  "Male and Female"
]

const Voltage = [
  { value: 'Stable Voltage', description: 'Stable voltage, will be constant or not disturb any shooting equipment' },
  { value: 'Variable Voltage', description: 'Variable voltage might be imbalance with high or low voltage' },
]

const FacilitiesScreen = ({ navigation }) => {
  const [powerSupply, setpowerSupply] = useState("");
  const [Conditioning, setConditioning] = useState("");
  const [Internet, setInternet] = useState("");
  const [numWashrooms, setNumWashrooms] = useState("");
  const [selectedWaterSupply, setSelectedWaterSupply] = useState([]);
  const [selectedChangingRooms, setSelectedChangingRooms] = useState([]);
  const [selectedKitchen, setSelectedKitchen] = useState([]);
  const [selectedFurniture, setSelectedFurniture] = useState([]);
  const [selectedNeutral, setSelectedNeutral] = useState([]);
  const [selectedArtificial, setSelectedArtificial] = useState([]);
  const [selectedCapacity, setSelectedCapacity] = useState([]);
  const [VoltageCapacity, setVoltageCapacity] = useState([]);
  const [GenderSpecific, setGenderSpecific] = useState([]);
  const [HygieneStatus, setHygieneStatus] = useState([]);
  const [Generators, setGenerators] = useState('');


  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector((state) => state.step.currentStep);


  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(2)); // Reset step to 0 when this screen comes into focus

    }, [dispatch])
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
    'Pricing',
    'VerifyBankDetailsScreen',
    'PropertyDetails',
  ];

  const maxCompleted = useSelector((state) => state.step.maxCompletedStep);

  const handleStepPress = (index) => {
    saveFacilitiesToRedux();
    if (index <= maxCompleted) {
      dispatch(setStep(index));
      navigation.navigate(screens[index]);
      return;
    }
    Toast.show({
      type: "info",
      text1: `You can only access steps 0 to ${maxCompleted}.`,
      position: "bottom",
    });
  };


  const { backgroundColor, color } = useContext(ThemeContext)


  const toggleFeature = (category, feature) => {
    let selected, setSelected;

    switch (category) {
      case "WaterSupply":
        selected = selectedWaterSupply;
        setSelected = setSelectedWaterSupply;
        break;
      case "ChangingRooms":
        selected = selectedChangingRooms;
        setSelected = setSelectedChangingRooms;
        break;
      case "Kitchen":
        selected = selectedKitchen;
        setSelected = setSelectedKitchen;
        break;
      case "Neutral":
        selected = selectedNeutral;
        setSelected = setSelectedNeutral;
        break;
      case "Artificial":
        selected = selectedArtificial;
        setSelected = setSelectedArtificial;
        break;
      case "Capacity":
        selected = selectedCapacity;
        setSelected = setSelectedCapacity;
        break;
      case "Voltage":
        selected = VoltageCapacity;
        setSelected = setVoltageCapacity;
        break;
      case "GenderSpecific":
        selected = GenderSpecific;
        setSelected = setGenderSpecific;
        break;
      case "HygieneStatus":
        selected = HygieneStatus;
        setSelected = setHygieneStatus;
        break;
      default:
        return;
    }

    if (selected.includes(feature)) {
      setSelected(selected.filter((f) => f !== feature));
    } else {
      setSelected([...selected, feature]);
    }
  };

  const [errors, setErrors] = useState({});

  const validateFacilities = () => {
    const newErrors = {};

    if (!powerSupply) newErrors.powerSupply = true;  //1
    if (!Conditioning) newErrors.Conditioning = true; //3
    if (!Internet) newErrors.Internet = true;  //2
    if (!numWashrooms) newErrors.numWashrooms = true; //4
    if (selectedWaterSupply.length === 0) newErrors.selectedWaterSupply = true; //8
    if (selectedChangingRooms.length === 0) newErrors.selectedChangingRooms = true;
    if (selectedKitchen.length === 0) newErrors.selectedKitchen = true; // 9
    if (selectedNeutral.length === 0) newErrors.selectedNeutral = true; //10
    if (selectedArtificial.length === 0) newErrors.selectedArtificial = true; //11
    if (selectedCapacity.length === 0) newErrors.selectedCapacity = true; //12
    if (VoltageCapacity.length === 0) newErrors.VoltageCapacity = true; //7
    if (GenderSpecific.length === 0) newErrors.GenderSpecific = true; // 6
    if (HygieneStatus.length === 0) newErrors.HygieneStatus = true;
    if (Generators.length === 0) newErrors.Generators = true;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const saveFacilitiesToRedux = () => {
    dispatch(setEntireStepData({
      step: "facilities",
      data: {
        powerSupply,
        Conditioning,
        Internet,
        numWashrooms,
        selectedWaterSupply,
        selectedChangingRooms,
        selectedKitchen,
        selectedNeutral,
        selectedArtificial,
        selectedCapacity,
        VoltageCapacity,
        GenderSpecific,
        HygieneStatus,
        Generators
      }
    }));
  };

  const facilities = useSelector((state) => state.form.facilities);
  console.log("facilities.selectedNeutral", facilities.selectedNeutral)
  useFocusEffect(
    useCallback(() => {
      if (facilities) {
        setpowerSupply(facilities.powerSupply || '');
        setConditioning(facilities.Conditioning || '');
        setInternet(facilities.Internet || '');
        setNumWashrooms(facilities.numWashrooms || '');
        setGenerators(facilities.Generators || '');

        setSelectedWaterSupply(facilities.selectedWaterSupply || []);
        setSelectedChangingRooms(facilities.selectedChangingRooms || []);
        setSelectedKitchen(facilities.selectedKitchen || []);
        setSelectedNeutral(facilities.selectedNeutral || []);
        setSelectedArtificial(facilities.selectedArtificial || []);
        setSelectedCapacity(facilities.selectedCapacity || []);
        setVoltageCapacity(facilities.VoltageCapacity || []);
        setGenderSpecific(facilities.GenderSpecific || []);
        setHygieneStatus(facilities.HygieneStatus || []);
      }
    }, [facilities])
  );




  return (
    <View style={{ flex: 1, backgroundColor }}>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitlerow}>Shoot Locations</Text>

        <TouchableOpacity>
          <Text style={styles.headerLink}>All Search</Text>
        </TouchableOpacity>
      </View>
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
          initialScrollIndex={Math.max(currentStep - 1, 0)}
          snapToInterval={STEP_WIDTH}
          decelerationRate="fast"
          contentContainerStyle={{ paddingHorizontal: screenWidth / 2 - STEP_WIDTH / 2 }}
        />
      </View>

      <ScrollView style={[styles.container, { backgroundColor }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={24} color={color} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color }]}>Facilities & Amenities</Text>
        </View>
        {/* Crew Size */}
        <Text style={[styles.label, { color }]}>Power Supply *</Text>
        <View style={[
          styles.pickerContainer,
          errors.powerSupply && styles.errorStyle
        ]}>
          <RNPickerSelect
            onValueChange={(value) => setpowerSupply(value)}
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
        <Text style={[styles.label, { color }]}>Backup Generators *</Text>
        <View style={[
          styles.pickerContainer,
          errors.Generators && errorStyle
        ]}>
          <RNPickerSelect
            onValueChange={(value) => setGenerators(value)}
            value={Generators}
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

        <Text style={[styles.label, { color }]}>Wifi & Internet Access *</Text>
        <View style={[
          styles.pickerContainer,
          errors.Internet && styles.errorStyle
        ]}>
          <RNPickerSelect
            onValueChange={(value) => setInternet(value)}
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
        <View style={[
          styles.pickerContainer,
          errors.Conditioning && styles.errorStyle
        ]}>
          <RNPickerSelect
            onValueChange={(value) => setConditioning(value)}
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
          activeOutlineColor='#00A2E8'
          outlineColor={errors.numWashrooms ? "red" : "gray"}
          onChangeText={(text) => setNumWashrooms(text.replace(/[^0-9]/g, ""))}
        />

        <Text style={[
          styles.label,
          { color },
          errors.HygieneStatus && styles.red
        ]}>Hygiene Status *</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          {Hygiene.map((feature) => (
            <TouchableOpacity
              key={feature}
              style={styles.optionContainer}
              onPress={() => toggleFeature("HygieneStatus", feature)}
            >
              <MaterialIcons
                name={HygieneStatus.includes(feature) ? "check-box" : "check-box-outline-blank"}
                size={24}
                color="#00A2E8"
              />
              <Text style={[styles.optionText, { color }]}>{feature}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={[
          styles.label,
          { color },
          errors.GenderSpecific && styles.red
        ]}>Gender-Specific *</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          {Gender.map((feature) => (
            <TouchableOpacity
              key={feature}
              style={styles.optionContainer}
              onPress={() => toggleFeature("GenderSpecific", feature)}
            >
              <MaterialIcons
                name={GenderSpecific.includes(feature) ? "check-box" : "check-box-outline-blank"}
                size={24}
                color="#00A2E8"
              />
              <Text style={[styles.optionText, { color }]}>{feature}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={[
          styles.label,
          { color },
          errors.VoltageCapacity && styles.red
        ]}>Voltage Capacity *</Text>
        {Voltage.map((item) => (
          <>
            <TouchableOpacity
              key={item.value}
              style={styles.optionContainer}
              onPress={() => toggleFeature("Voltage", item.value)}
            >
              <MaterialIcons
                name={VoltageCapacity.includes(item.value) ? "check-box" : "check-box-outline-blank"}
                size={24}
                color="#00A2E8"
              />
              <Text style={[styles.optionText, { color }]}>{item.value}</Text>
            </TouchableOpacity>
            <Text style={{ color: '#000', fontSize: 12, width: '100%' }}>{`(${item.description})`}</Text>
          </>
        ))}
        <Text style={[
          styles.label,
          { color },
          errors.selectedWaterSupply && styles.red
        ]}>
          Water Supply *
        </Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          {WaterSupply.map((feature) => (
            <TouchableOpacity
              key={feature}
              style={styles.optionContainer}
              onPress={() => toggleFeature("WaterSupply", feature)}
            >
              <MaterialIcons
                name={selectedWaterSupply.includes(feature) ? "check-box" : "check-box-outline-blank"}
                size={24}
                color="#00A2E8"
              />
              <Text style={[styles.optionText, { color }]}>{feature}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Accepted Pets */}
        <Text style={[
          styles.label,
          { color },
          errors.selectedChangingRooms && styles.red
        ]}>Changing/Makeup Rooms *</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          {ChangingRooms.map((feature) => (
            <TouchableOpacity
              key={feature}
              style={styles.optionContainer}
              onPress={() => toggleFeature("ChangingRooms", feature)}
            >
              <MaterialIcons
                name={selectedChangingRooms.includes(feature) ? "check-box" : "check-box-outline-blank"}
                size={24}
                color="#00A2E8"
              />
              <Text style={[styles.optionText, { color }]}>{feature}</Text>
            </TouchableOpacity>
          ))}
        </View>



        <Text style={[
          styles.label,
          { color },
          errors.selectedKitchen && styles.red
        ]}>Kitchen Availability *</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          {Kitchen.map((feature) => (
            <TouchableOpacity
              key={feature}
              style={styles.optionContainer}
              onPress={() => toggleFeature("Kitchen", feature)}
            >
              <MaterialIcons
                name={selectedKitchen.includes(feature) ? "check-box" : "check-box-outline-blank"}
                size={24}
                color="#00A2E8"
              />
              <Text style={[styles.optionText, { color }]}>{feature}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[
          styles.label,
          { color },
          errors.selectedNeutral && styles.red
        ]}>Neutral Lighting Conditions *</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          {Neutral.map((feature) => (
            <TouchableOpacity
              key={feature}
              style={styles.optionContainer}
              onPress={() => toggleFeature("Neutral", feature)}
            >
              <MaterialIcons
                name={selectedNeutral.includes(feature) ? "check-box" : "check-box-outline-blank"}
                size={24}
                color="#00A2E8"
              />
              <Text style={[styles.optionText, { color }]}>{feature}</Text>
            </TouchableOpacity>
          ))}
        </View>


        <Text style={[
          styles.label,
          { color },
          errors.selectedArtificial && styles.red
        ]}>Artificial Lighting Availability *</Text>
        {Artificial.map((feature) => (
          <TouchableOpacity
            key={feature}
            style={styles.optionContainer}
            onPress={() => toggleFeature("Artificial", feature)}
          >
            <MaterialIcons
              name={selectedArtificial.includes(feature) ? "check-box" : "check-box-outline-blank"}
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[
          styles.label,
          { color },
          errors.selectedCapacity && styles.red
        ]}>Parking Capacity *</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          {Capacity.map((feature) => (
            <TouchableOpacity
              key={feature}
              style={styles.optionContainer}
              onPress={() => toggleFeature("Capacity", feature)}
            >
              <MaterialIcons
                name={selectedCapacity.includes(feature) ? "check-box" : "check-box-outline-blank"}
                size={24}
                color="#00A2E8"
              />
              <Text style={[styles.optionText, { color }]}>{feature}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Next Button */}
        <View style={{ display: 'flex', width: '100%', alignItems: 'flex-end' }}>
          <TouchableOpacity
            style={styles.nextButton}
            onPress={() => {
              if (!validateFacilities()) {
                Toast.show({
                  type: "info",
                  text1: "Please fill all required fields marked in red.",
                  position: "bottom",
                });
                return;
              }
              saveFacilitiesToRedux();
              dispatch(setMaxCompletedStep(2));
              dispatch(nextStep());
              navigation.navigate("FilmingRequirementsForm");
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
  container: {
    flex: 1,
    backgroundColor: "white",
    paddingHorizontal: 20,
  },
  headerRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    padding: 5,
    paddingHorizontal: 20,
  },
  headerTitlerow: {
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
    fontSize: 16,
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
    backgroundColor: "#B0C4DE", // Light blue-gray color when disabled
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
    marginBottom: 5,
    color: "black"
  },
  areaContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    overflow: "hidden",
  },
  areaInput: {
    flex: 1,
    padding: 10,
    fontSize: 16,
  },
  pickerWrapper: {
    width: 170, // Small size for the picker
    borderLeftWidth: 1,
    borderLeftColor: "#ccc",
  },
  picker: {
    width: "100%",
    height: 50,
  },
  categoryContainer: {
    marginBottom: 10,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "gray",
    marginBottom: 5,
  },
  optionContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    color: "gray",
    width: 170,
  },
  optionText: {
    fontSize: 16,
    marginLeft: 8,
    color: "gray"
  },
  checkboxContainer: {
    marginTop: 10,
  },
  checkboxWrapper: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  checkboxLabel: {
    fontSize: 16,
    color: "black",
  },
  input: {
    width: '100%',
    height: 50,
    backgroundColor: '#eee',
    borderRadius: 8,
    paddingHorizontal: 10,
    fontSize: 16,
    color: "black",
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
    width: "95%",
  },
  currentLabel: {
    color: '#00A2E8',
    fontWeight: 'bold',
  },
  errorStyle: {
    borderColor: "red", borderWidth: 1
  },
  red: {
    color: "red"
  }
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


export default FacilitiesScreen;