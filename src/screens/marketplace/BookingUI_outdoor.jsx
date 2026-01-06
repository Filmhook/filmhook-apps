import React, { useEffect, useState, useRef, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  FlatList,
} from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useRoute, useNavigation } from '@react-navigation/native';
import FastImage from '@d11/react-native-fast-image';
import StepIndicator from 'react-native-step-indicator';
import { useDispatch, useSelector } from 'react-redux';
import { nextStep } from '../../state/redux/stepSlice'; // adjust path
import { Dimensions } from 'react-native';
import { setStep } from '../../state/redux/stepSlice';
import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ThemeContext } from '../../theme/ThemeProvider';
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

const STEP_WIDTH = 100; // Approximate width per step (adjust as needed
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
const BookingUI_outdoor = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { name, description, selectedOptions } = route.params; // Assuming selectedOptions contains user choices
  const { backgroundColor, color } = useContext(ThemeContext);

  // Function to format selected options into readable text
  const getSelectionText = () => {
    if (!selectedOptions || selectedOptions.length === 0) {
      return 'No selection made';
    }
    return selectedOptions.join(' & '); // Joins selections with " & "
  };

  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector(state => state.step.currentStep);

  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(4)); // Reset step to 0 when this screen comes into focus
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
    <View style={{ flex: 1, backgroundColor }}>
      {/* <View style={{ backgroundColor: '#f8f8f8', paddingVertical: 10 }}>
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
           </View> */}
      <View style={styles.container}>
        {/* Top Section */}
        <Text style={[styles.listingText, { color }]}>You're listing:</Text>

        <View style={[styles.content, { backgroundColor }]}>
          <Text style={[styles.title, { color }]}>{name}</Text>

          <Text style={[styles.subtitle, { color }]}>Does this sound like your property?</Text>
          <Text style={styles.selectionText}>
            You’ve selected the {getSelectionText()} on {name} where the media user can book this
            place.
          </Text>
        </View>

        {/* Bottom Section */}
        <View style={styles.bottomButtons}>
          <TouchableOpacity
            style={styles.continueButton}
            onPress={() => {
              dispatch(nextStep());
              navigation.navigate('ServiceNameScreen');
            }}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.changeButton} onPress={() => navigation.goBack()}>
            <Text style={styles.changeButtonText}>No, I need to make a change</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  listingText: {
    fontSize: 16,
    color: '#333',
    marginTop: 20,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: 150,
    height: 150,
    resizeMode: 'contain',
    marginBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
  },
  selectionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0057B8',
    textAlign: 'center',
    marginTop: 10,
  },
  bottomButtons: {
    paddingBottom: 20,
  },
  continueButton: {
    backgroundColor: '#00A2E8',
    paddingVertical: 12,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
    marginBottom: 10,
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  changeButton: {
    borderColor: '#007AFF',
    borderWidth: 1,
    paddingVertical: 12,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  changeButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: 'bold',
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

export default BookingUI_outdoor;
