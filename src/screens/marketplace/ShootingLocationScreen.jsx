import React, { useEffect, useState, useRef, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import FastImage from '@d11/react-native-fast-image';
import { useNavigation, useRoute } from '@react-navigation/native';
import StepIndicator from 'react-native-step-indicator';
import { useDispatch, useSelector } from 'react-redux';
import { nextStep } from '../../state/redux/stepSlice'; // adjust path
import { setStep } from '../../state/redux/stepSlice';
import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Dimensions } from 'react-native';
import { ThemeContext } from '../../theme/ThemeProvider';
import privateAPI from '../../api/privateAPI'; //------------
import { updateStepField } from '../../state/redux/formSlice';

const labels = [
  'Agree',
  'Shooting Property',
  'Indoor/Outdoor',
  'Select City',
  'Upload Images',
  'Write Description',
  'Set Pricing',
  'Choose Schedule',
  'Confirm Dates',
  'Add Equipment',
  'Review',
  'Preview',
  'Post',
  'Done',
];

const StepItem = ({ label, index, isCurrent, isFinished, isLast }) => {
  return (
    <TouchableOpacity style={styles.stepItem}>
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
      <Text numberOfLines={2} style={[styles.label, isCurrent && styles.currentLabel]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};
const screenWidth = Dimensions.get('window').width;
const STEP_WIDTH = 100; // Approximate width per step (adjust as needed)

const ShootingLocationScreen = () => {
  const [selectedService, setSelectedService] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [search, setSearch] = useState('');
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);

  const route = useRoute();
  const { selectedId } = route.params;
  console.log('selectedId', selectedId);

  const toggleService = serviceId => {
    setSelectedService(prev => (prev === serviceId ? null : serviceId));
  };

  const toggleSubOption = (serviceId, option) => {
    setSelectedOptions(prev => {
      const existingOptions = prev[serviceId] || [];
      return {
        ...prev,
        [serviceId]: existingOptions.includes(option)
          ? existingOptions.filter(opt => opt !== option)
          : [...existingOptions, option],
      };
    });
  };

  const handleAgree = () => {
    if (selectedService && selectedOptions[selectedService]?.length > 0) {
      const selectedServiceData = data.find(service => service.id === selectedService);

      // Save to Redux
      dispatch(
        updateStepField({
          step: 'shootingLocationDetails',
          field: 'subcategoryId',
          value: selectedService,
        }),
      );

      dispatch(
        updateStepField({
          step: 'shootingLocationDetails',
          field: 'entireProperty',
          value: selectedOptions[selectedService].includes('Entire Property'),
        }),
      );

      dispatch(
        updateStepField({
          step: 'shootingLocationDetails',
          field: 'singleProperty',
          value: selectedOptions[selectedService].includes('Single Property'),
        }),
      );

      // Navigate next
      dispatch(nextStep());
      navigation.navigate('BookingUI', {
        name: selectedServiceData.name,
        image: selectedServiceData.imageUrl,
        selectedOptions: selectedOptions[selectedService],
      });
    } else {
      alert('Please select at least one service before continuing.');
    }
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
  const handleStepPress = index => {
    dispatch(setStep(index));
  };

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSubcategories = async () => {
    try {
      const response = await privateAPI.get(`api/shooting-location/subcategories/${selectedId}`);
      if (response.data.status === 1) {
        setData(response.data.data);
      } else {
        console.error('API returned status 0');
      }
    } catch (error) {
      console.error('Error fetching subcategories:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubcategories();
  }, []);
  const renderServiceItem = ({ item }) => (
    <View style={styles.serviceContainer}>
      <View style={[styles.itemContainer, { backgroundColor }]}>
        <FastImage source={{ uri: item.imageUrl }} style={styles.icon} />
        <View style={styles.textContainer}>
          <Text style={[styles.title, { color }]}>{item.name}</Text>
          <Text style={[styles.description, { color }]}>{item.description}</Text>
        </View>
        <TouchableOpacity
          onPress={() => toggleService(item.id)}
          style={{ bottom: responsiveHeight(3) }}
        >
          <Ionicons
            name={selectedService === item.id ? 'checkbox' : 'square-outline'}
            size={24}
            color="#00A2E8"
          />
        </TouchableOpacity>
      </View>
      {selectedService === item.id && (
        <View style={[styles.subOptionsContainer, { backgroundColor }]}>
          <Text style={[styles.subHeader, { color }]}>Choose any</Text>
          <View style={styles.optionsRow}>
            {['Entire Property', 'Single Property'].map(option => (
              <TouchableOpacity
                key={option}
                style={styles.optionContainer}
                onPress={() => toggleSubOption(item.id, option)}
              >
                <Ionicons
                  name={selectedOptions[item.id]?.includes(option) ? 'checkbox' : 'square-outline'}
                  size={24}
                  color="#00A2E8"
                />
                <Text style={styles.optionText}>{option}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </View>
  );
  if (loading) {
    return <ActivityIndicator size="large" color="#0000ff" style={{ flex: 1 }} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor }}>
      <View style={styles.container}>
        <Text style={styles.header}>Indoor Shooting Location</Text>
        <Text style={styles.subHeader}>Select the types of property which you have</Text>

        <FlatList data={data} keyExtractor={item => item.id} renderItem={renderServiceItem} />
        <TouchableOpacity
          style={[
            styles.continueButton,
            (!selectedService || selectedOptions[selectedService]?.length === 0) && {
              backgroundColor: '#ccc',
            }, // Disable if nothing is selected
          ]}
          onPress={handleAgree}
          disabled={!selectedService || selectedOptions[selectedService]?.length === 0} // Disable button
        >
          <Text style={styles.continueText}>Continue</Text>
        </TouchableOpacity>
      </View>
      {/* </ScrollView> */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: 'gray',
  },
  subHeader: {
    fontSize: 15,
    marginBottom: 10,
    color: 'gray',
  },
  inputField: {
    backgroundColor: 'lightgray',
    borderRadius: 10,
    paddingRight: 15,
    paddingLeft: responsiveHeight(1),
    width: responsiveWidth(90),
    marginBottom: 10,
  },
  input: {
    height: responsiveHeight(5.4),
    fontSize: responsiveFontSize(2),
    color: 'black',
    textAlign: 'left',
  },
  serviceContainer: {
    marginBottom: 10,
    backgroundColor: '#fff',
    borderRadius: 10,
    elevation: 2,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  icon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  description: {
    fontSize: 15,
    color: '#666',
    marginTop: 4,
  },
  searchIcon: {
    height: 22,
    width: 22,
    position: 'absolute',
    right: 15,
    top: 13,
  },
  subOptionsContainer: {
    padding: 10,
    // borderRadius: 8,
    // marginTop: 5,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#00A2E8',
  },
  continueText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  continueButton: {
    backgroundColor: '#00A2E8',
    paddingVertical: 15,
    borderRadius: 5,
    alignItems: 'center',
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
  label: {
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

export default ShootingLocationScreen;
