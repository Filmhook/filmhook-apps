import { StyleSheet, Text, View, TouchableOpacity, FlatList, Dimensions } from 'react-native';
import React, { useEffect, useRef, useCallback, useContext } from 'react';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useDispatch, useSelector } from 'react-redux';
import { nextStep, setStep } from '../../redux/stepSlice'; // adjust path
import { ThemeContext } from '../../theme/ThemeProvider';
import { useState } from 'react';
import privateAPI from '../../api/privateAPI';
import { updateStepField } from '../../redux/slices/formSlice';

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

const STEP_WIDTH = 100;
const screenWidth = Dimensions.get('window').width;

const StepItem = ({ label, index, isCurrent, isFinished }) => {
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

const ShootingLocationPostNew = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector(state => state.step.currentStep);
  const { backgroundColor, color, borderColor } = useContext(ThemeContext);
  const [locationTypes, setLocationTypes] = useState([]);

  useEffect(() => {
    fetchLocationTypes();
  }, []);

  const fetchLocationTypes = async () => {
    try {
      const response = await privateAPI.get('api/shooting-location/types');
      if (response.data.status === 1) {
        setLocationTypes(response.data.data); // Assuming `data` is an array
      } else {
        console.log('Failed to fetch data:', response.data.message);
      }
    } catch (error) {
      console.error('Error fetching location types:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(1));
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

  const handleCardPress = item => {
    dispatch(
      updateStepField({
        step: 'shootingLocationType',
        field: 'selectedTypeId',
        value: item.id,
      }),
    );
    dispatch(nextStep());
    navigation.navigate(item.screen, { selectedTypeId: item.id });
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={{ padding: 20 }}>
        <Text style={[styles.heading, { color }]}>
          List your property and start welcoming shooting crews in any time.
        </Text>
        <Text style={[styles.subHeading, { color }]}>
          To get started, select the type of shooting property you want to list.
        </Text>

        {locationTypes.map(item => (
          <TouchableOpacity
            key={item.id}
            style={[styles.card, { backgroundColor, shadowColor: borderColor }]}
            onPress={() =>
              handleCardPress({
                ...item,
                screen: item.id === 2 ? 'SingleSelectList_outdoor' : 'SingleSelectList',
                icon: item.id === 2 ? 'image-filter-hdr' : 'home-outline', // Assign icon based on ID
              })
            }
          >
            {item.id === 2 ? (
              <MaterialCommunityIcons
                name="image-filter-hdr"
                size={30}
                color="#00A2E8"
                style={styles.icon}
              />
            ) : (
              <Icon name="home-outline" size={30} color="#00A2E8" style={styles.icon} />
            )}
            <View style={styles.textContainer}>
              <Text style={[styles.title, { color }]}>{item.name}</Text>
              <Text style={[styles.description, { color }]}>{item.description}</Text>
            </View>
            <Icon name="chevron-forward" size={25} color={color} style={styles.arrowIcon} />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default ShootingLocationPostNew;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  subHeading: {
    fontSize: 16,
    marginBottom: 20,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  icon: {
    marginRight: 15,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  description: {
    fontSize: 14,
    marginTop: 5,
  },
  arrowIcon: {
    marginLeft: 10,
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
