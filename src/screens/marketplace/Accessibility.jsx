import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { setEntireStepData } from '../../state/redux/formSlice';
import { nextStep, setStep } from '../../state/redux/stepSlice';
import { ThemeContext } from '../../theme/ThemeProvider';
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
const STEP_WIDTH = 100;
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

const RoadAccess = ['Highway', 'Narrow Street', 'Hilly Terrain'];

const PublicTransport = ['Metro', 'Buses', 'Taxis Near by Location'];

const NearestAirport = ['Distance', 'Estimated Travel Time'];

const AccommodationNearby = ['Hotels', 'Lodges', 'Guest houses For Cast', 'Crew'];

const CateringServicesNearby = ['Restaurants', 'Fast Food', 'Catering Option'];

const Emergency = [
  'Hospital',
  'Nearest Police Station',
  'Fire Station Proximity',
  'Clinic Availability',
];

const Accessibility = ({ navigation }) => {
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);
  const [selectedFeatures, setSelectedFeatures] = useState({
    roadAccessAndCondition: [],
    publicTransport: [],
    nearestAirportOrRailway: [],
    accommodationNearby: [],
    foodAndCatering: [],
    emergencyServicesNearby: [],
  });
  // Move this above useEffect
  const { backgroundColor, color } = useContext(ThemeContext);
  useEffect(() => {
    const allValid =
      selectedFeatures.roadAccessAndCondition.length > 0 &&
      selectedFeatures.publicTransport.length > 0 &&
      selectedFeatures.nearestAirportOrRailway.length > 0 &&
      selectedFeatures.accommodationNearby.length > 0 &&
      selectedFeatures.foodAndCatering.length > 0 &&
      selectedFeatures.emergencyServicesNearby.length > 0;

    setIsButtonDisabled(!allValid);

    if (allValid) {
      dispatch(
        setEntireStepData({
          step: 'accessibilityRequirements',
          data: {
            ...selectedFeatures,
          },
        }),
      );
    }
  }, [selectedFeatures, dispatch]);

  const toggleFeature = (categoryKey, feature) => {
    setSelectedFeatures(prev => {
      const prevCategory = prev[categoryKey] || [];
      if (prevCategory.includes(feature)) {
        // Remove feature
        return {
          ...prev,
          [categoryKey]: prevCategory.filter(item => item !== feature),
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
  const currentStep = useSelector(state => state.step.currentStep);

  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(4));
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
      selectedFeatures.roadAccessAndCondition?.length > 0 &&
      selectedFeatures.publicTransport?.length > 0 &&
      selectedFeatures.nearestAirportOrRailway?.length > 0 &&
      selectedFeatures.accommodationNearby?.length > 0 &&
      selectedFeatures.foodAndCatering?.length > 0 &&
      selectedFeatures.emergencyServicesNearby?.length > 0;

    console.log('Accessibility form valid?', allValid);

    if (!allValid) {
      console.warn('Please fill all required fields before navigating.');
      return;
    }

    // Save to Redux
    dispatch(
      setEntireStepData({
        step: 'accessibilityRequirements',
        data: {
          ...selectedFeatures,
        },
      }),
    );

    dispatch(setStep(index));
    navigation.navigate(screens[index]);
  };

  return (
    <View style={[styles.boxContainer, { backgroundColor }]}>
      <View style={styles.headerContainer}>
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
            Accessibility and transportation ensure that everyone, including people with
            disabilities, can move safely and easily. This includes wheelchair-friendly transport,
            ramps, clear signage, and efficient public transit. A well-planned system improves
            connectivity and convenience for all.
          </Text>
        </View>

        <Text style={[styles.label, { color }]}>Road Access & Condition *</Text>
        {RoadAccess.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature('roadAccessAndCondition', feature)}
          >
            <MaterialDesignIcons
              name={
                selectedFeatures.roadAccessAndCondition.includes(feature)
                  ? 'check-box'
                  : 'check-box-outline-blank'
              }
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.label, { color }]}>Public Transport Availability *</Text>
        {PublicTransport.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature('publicTransport', feature)}
          >
            <MaterialDesignIcons
              name={
                selectedFeatures.publicTransport.includes(feature)
                  ? 'check-box'
                  : 'check-box-outline-blank'
              }
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.label, { color }]}>Nearest Airport/Railway Station *</Text>
        {NearestAirport.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature('nearestAirportOrRailway', feature)}
          >
            <MaterialDesignIcons
              name={
                selectedFeatures.nearestAirportOrRailway.includes(feature)
                  ? 'check-box'
                  : 'check-box-outline-blank'
              }
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}
        <Text style={[styles.label, { color }]}>Accommodation Nearby *</Text>
        {AccommodationNearby.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature('accommodationNearby', feature)}
          >
            <MaterialDesignIcons
              name={
                selectedFeatures.accommodationNearby.includes(feature)
                  ? 'check-box'
                  : 'check-box-outline-blank'
              }
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.label, { color }]}>Food & Catering Services Nearby *</Text>
        {CateringServicesNearby.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature('foodAndCatering', feature)}
          >
            <MaterialDesignIcons
              name={
                selectedFeatures.foodAndCatering.includes(feature)
                  ? 'check-box'
                  : 'check-box-outline-blank'
              }
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.optionText, { color }]}>{feature}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.label, { color }]}>Emergency Services Nearby *</Text>
        {Emergency.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionContainer}
            onPress={() => toggleFeature('emergencyServicesNearby', feature)}
          >
            <MaterialDesignIcons
              name={
                selectedFeatures.emergencyServicesNearby.includes(feature)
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
            navigation.navigate('Pricing');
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
  boxContainer: {
    flex: 1
  },
  headerContainer: {
    paddingVertical: 10
  },
  container: {
    flex: 1,
    backgroundColor: 'white',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    color: 'black',
  },
  textBox: {
    padding: 10,
    borderRadius: 8,
    marginBottom: 20,
  },
  description: {
    fontSize: 13,
    color: 'gray',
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
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    color: 'black',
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

export default Accessibility;
