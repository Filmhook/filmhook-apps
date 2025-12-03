import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState, useRef, useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { AntDesign } from '@react-native-vector-icons/ant-design';
import { Dimensions } from 'react-native';
import StepIndicator from 'react-native-step-indicator';
import { useDispatch, useSelector } from 'react-redux';
import { nextStep } from '../../state/redux/stepSlice'; // adjust path
import { setStep } from '../../state/redux/stepSlice';
import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ThemeContext } from '../../theme/ThemeProvider';
import { useRoute } from '@react-navigation/native';
import privateAPI from '../../api/privateAPI';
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
//"SingleSelectList","SingleSelectList","SingleSelectList","SingleSelectList","SingleSelectList","SingleSelectList",
const customStyles = {
  stepIndicatorSize: 30,
  currentStepIndicatorSize: 35,
  separatorStrokeWidth: 2,
  currentStepStrokeWidth: 3,
  stepStrokeCurrentColor: '#4BB543',
  stepStrokeWidth: 3,
  stepStrokeFinishedColor: '#4BB543',
  stepStrokeUnFinishedColor: '#aaaaaa',
  separatorFinishedColor: '#4BB543',
  separatorUnFinishedColor: '#aaaaaa',
  stepIndicatorFinishedColor: '#4BB543',
  stepIndicatorUnFinishedColor: '#ffffff',
  stepIndicatorCurrentColor: '#4BB543',
  stepIndicatorLabelFontSize: 13,
  currentStepIndicatorLabelFontSize: 13,
  stepIndicatorLabelCurrentColor: '#ffffff',
  stepIndicatorLabelFinishedColor: '#ffffff',
  stepIndicatorLabelUnFinishedColor: '#aaaaaa',
  labelColor: '#999999',
  labelSize: 13,
  currentStepLabelColor: '#4BB543',
};
const screenWidth = Dimensions.get('window').width;
const STEP_WIDTH = 100; // Adjust depending on label width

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

const SingleSelectList = () => {
  const [selectedOption, setSelectedOption] = useState(null);
  const navigation = useNavigation();
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const route = useRoute();
  const { selectedTypeId } = route.params;
  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector(state => state.step.currentStep);
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const response = await privateAPI.get(`api/shooting-location/categories/${selectedTypeId}`);
        const data = response.data.data.map(item => ({
          id: item.id,
          name: item.name.trim(),
        }));
        setOptions(data);
      } catch (error) {
        console.error('Failed to fetch options:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOptions();
  }, []);
  const { backgroundColor, color, borderColor, buttonColor } = useContext(ThemeContext);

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

  const handleStepPress = index => {
    dispatch(setStep(index));
  };

  return (
    <View style={{ flex: 1, backgroundColor, padding: 20 }}>
      {loading ? (
        <ActivityIndicator size="large" color="#007bff" />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
          {options.map(option => (
            <TouchableOpacity
              key={option.id}
              onPress={() => setSelectedOption(option)}
              style={[
                styles.optionCard,
                {
                  backgroundColor: selectedOption?.id === option.id ? '#00A2E8' : '#fff',
                },
              ]}
            >
              <Text
                style={{
                  fontStyle: 'normal',
                  fontWeight: 'bold',
                  fontSize: 18,
                  color: selectedOption?.id === option.id ? 'white' : 'black',
                }}
              >
                {option.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Next Button at Bottom */}
      <TouchableOpacity
        onPress={() => {
          if (selectedOption) {
            dispatch(
              updateStepField({
                step: 'shootingLocation',
                field: 'categoryId',
                value: selectedOption.id,
              }),
            );
            dispatch(nextStep()); // ✅ dispatch step actio
            navigation.navigate('ShootingLocationScreen', { selectedId: selectedOption.id });
          }
        }}
        disabled={!selectedOption}
        style={{
          position: 'absolute',
          bottom: 20,
          left: 20,
          right: 20,
          padding: 15,
          backgroundColor: selectedOption ? '#00A2E8' : '#cccccc',
          borderRadius: 10,
          alignItems: 'center',
        }}
      >
        <Text style={{ fontSize: 16, color: 'white' }}>Next</Text>
      </TouchableOpacity>
    </View>
  );
};

export default SingleSelectList;

const styles = StyleSheet.create({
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
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    marginVertical: 5,
    borderRadius: 10,
    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    // Elevation for Android
    elevation: 3,
  },
});
