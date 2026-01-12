import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Dimensions, FlatList, StyleSheet } from "react-native";
import Toast from "react-native-toast-message";
import { useDispatch, useSelector } from 'react-redux';
import { ScrollView, Text, TouchableOpacity, View } from "../../../components/themed";
import { setEntireStepData } from '../../../state/redux/formSlice';
import { nextStep, setMaxCompletedStep, setStep } from '../../../state/redux/stepSlice';
import { ThemeContext } from "../../../theme/ThemeProvider";

const labels = [
  "Property Information",
  "Property Overview Tab",
  "Facilities & Amenities",
  "Shoot Conditions & Rules",
  "Transport Accessibility ",
  "Pricing & Payment Terms",
  "Photo & Video References",
  "Business Information",
  "Payout Account Details",
  "Completion Confirmed"
];

const screenWidth = Dimensions.get('window').width;
const STEP_WIDTH = 100; // Approximate width per step (adjust as needed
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

const RoadAccess = [
  "Highway",
  "Narrow Street",
  "Hilly Terrain",
];


const PublicTransport = [
  "Metro",
  "Buses",
  "Taxis Near by Location",
];

const NearestAirport = [
  "Distance",
  "Estimated Travel Time",
];

const AccommodationNearby = [
  "Hotels",
  "Lodges",
  "Guest houses For Cast",
  "Crew",
];


const CateringServicesNearby = [
  "Restaurants",
  "Fast Food",
  "Catering Option",
];

const Emergency = [
  "Hospital",
  "Nearest Police Station",
  "Fire Station Proximity",
  "Clinic Availability"
];

const Accessibility = ({ navigation }) => {
  const [selectedFeatures, setSelectedFeatures] = useState({
    roadAccessAndCondition: [],
    publicTransport: [],
    nearestAirportOrRailway: [],
    accommodationNearby: [],
    foodAndCatering: [],
    emergencyServicesNearby: [],
  });
  // Move this above useEffect
  const { backgroundColor, color } = useContext(ThemeContext)



  const toggleFeature = (categoryKey, feature) => {
    setSelectedFeatures((prev) => {
      const prevCategory = prev[categoryKey] || [];
      if (prevCategory.includes(feature)) {
        // Remove feature
        return {
          ...prev,
          [categoryKey]: prevCategory.filter((item) => item !== feature),
        };
      } else {
        // Add feature
        return {
          ...prev,
          [categoryKey]: [...prevCategory, feature],
        };
      }
    });
  };



  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector((state) => state.step.currentStep);


  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(4)); // Reset step to 0 when this screen comes into focus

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
    'Accessibility',
    'Pricing',
    'Photo_Video',
    'BusinessForm_Sh',
    'VerifyBankDetailsScreen',
    'PropertyDetails',
  ];
  const accessibility = useSelector(
    (state) => state.form.accessibilityRequirements
  );
  useFocusEffect(
    useCallback(() => {
      if (accessibility) {
        setSelectedFeatures({
          roadAccessAndCondition: accessibility.roadAccessAndCondition || [],
          publicTransport: accessibility.publicTransport || [],
          nearestAirportOrRailway: accessibility.nearestAirportOrRailway || [],
          accommodationNearby: accessibility.accommodationNearby || [],
          foodAndCatering: accessibility.foodAndCatering || [],
          emergencyServicesNearby: accessibility.emergencyServicesNearby || [],
        });
      }
    }, [accessibility])
  );

  const saveAccessibilityData = () => {
    dispatch(
      setEntireStepData({
        step: "accessibilityRequirements",
        data: { ...selectedFeatures },
      })
    );
  };


  const maxCompleted = useSelector((state) => state.step.maxCompletedStep);


  const handleStepPress = (index) => {
    saveAccessibilityData();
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

  const [errors, setErrors] = useState({
    roadAccessAndCondition: false,
    publicTransport: false,
    nearestAirportOrRailway: false,
    accommodationNearby: false,
    foodAndCatering: false,
    emergencyServicesNearby: false,
  });
  const validateForm = () => {
    const newErrors = {
      roadAccessAndCondition: selectedFeatures.roadAccessAndCondition.length === 0,
      publicTransport: selectedFeatures.publicTransport.length === 0,
      nearestAirportOrRailway: selectedFeatures.nearestAirportOrRailway.length === 0,
      accommodationNearby: selectedFeatures.accommodationNearby.length === 0,
      foodAndCatering: selectedFeatures.foodAndCatering.length === 0,
      emergencyServicesNearby: selectedFeatures.emergencyServicesNearby.length === 0,
    };

    setErrors(newErrors);

    return !Object.values(newErrors).includes(true);
  };


  return (
    <View style={[styles.boxContainer, backgroundColor]}>
      <View style={styles.boxContainer2}>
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
        <Text style={[styles.title, { color }]}>Accessibility & Transportation</Text>
        <View style={styles.textBox}>
          <Text style={[styles.description, { color }]}>
            Accessibility and transportation ensure that everyone, including people with disabilities, can move safely and easily. This includes wheelchair-friendly transport, ramps, clear signage, and efficient public transit. A well-planned system improves connectivity and convenience for all.
          </Text>
        </View>

        <Text style={[
          styles.label,
          { color },
          errors.roadAccessAndCondition && styles.errormessage
        ]}>Road Access & Condition *</Text>
        {RoadAccess.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature("roadAccessAndCondition", feature)}
          >
            <MaterialIcons
              name={
                selectedFeatures.roadAccessAndCondition.includes(feature)
                  ? "check-box"
                  : "check-box-outline-blank"
              }
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[
          styles.label,
          { color },
          errors.publicTransport && styles.errormessage
        ]}>Public Transport Availability *</Text>
        {PublicTransport.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature("publicTransport", feature)}
          >
            <MaterialIcons
              name={
                selectedFeatures.publicTransport.includes(feature)
                  ? "check-box"
                  : "check-box-outline-blank"
              }
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[
          styles.label,
          { color },
          errors.nearestAirportOrRailway && styles.errormessage
        ]}>Nearest Airport/Railway Station *</Text>
        {NearestAirport.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature("nearestAirportOrRailway", feature)}
          >
            <MaterialIcons
              name={selectedFeatures.nearestAirportOrRailway.includes(feature) ? "check-box" : "check-box-outline-blank"}
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}
        <Text style={[
          styles.label,
          { color },
          errors.accommodationNearby && styles.errormessage
        ]}>Accommodation Nearby *</Text>
        {AccommodationNearby.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature("accommodationNearby", feature)}
          >
            <MaterialIcons
              name={selectedFeatures.accommodationNearby.includes(feature) ? "check-box" : "check-box-outline-blank"}
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[
          styles.label,
          { color },
          errors.foodAndCatering && styles.errormessage
        ]}>Food & Catering Services Nearby *</Text>
        {CateringServicesNearby.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature("foodAndCatering", feature)}
          >
            <MaterialIcons
              name={selectedFeatures.foodAndCatering.includes(feature) ? "check-box" : "check-box-outline-blank"}
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[
          styles.label,
          { color },
          errors.emergencyServicesNearby && styles.errormessage
        ]}>Emergency Services Nearby *</Text>
        {Emergency.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature("emergencyServicesNearby", feature)}
          >
            <MaterialIcons
              name={selectedFeatures.emergencyServicesNearby.includes(feature) ? "check-box" : "check-box-outline-blank"}
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}
        {/* Next Button */}
        <TouchableOpacity
          style={styles.nextButton}
          onPress={() => {
            if (!validateForm()) {
              Toast.show({
                type: "info",
                text1: "Please fill all required fields before proceeding.",
                position: "bottom",
              });
              return;
            }
            saveAccessibilityData();
            dispatch(setMaxCompletedStep(4));
            dispatch(nextStep());
            navigation.navigate("Pricing");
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
    backgroundColor: "white",
    paddingHorizontal: 20,
  },
  boxContainer: {
    flex: 1
  },
  boxContainer2: {
    paddingVertical: 10
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
    color: "black"
  },
  textBox: {
    // backgroundColor: "#F5F5F5",
    padding: 10,
    borderRadius: 8,
    marginBottom: 20,
  },
  description: {
    fontSize: 13,
    color: "gray",
  },
  nextButton: {
    backgroundColor: "#00A2E8",
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 20,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
    color: "black"
  },
  optionContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    color: "gray"
  },
  optionText: {
    fontSize: 16,
    marginLeft: 8,
    color: "gray"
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
  errormessage: {
    color: 'red'
  }
});


export default Accessibility;