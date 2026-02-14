import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import privateAPI from '../../../api/privateAPI';
import { updateStepField } from '../../../state/redux/formSlice';
import { nextStep, setStep } from '../../../state/redux/stepSlice';
import { ThemeContext } from '../../../theme/ThemeProvider';

const SingleSelectList = () => {
  const [selectedOption, setSelectedOption] = useState(null);
  const navigation = useNavigation();
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const route = useRoute();
  const { selectedTypeId } = route.params;
  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector((state) => state.step.currentStep);
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const response = await privateAPI.get(`api/shooting-location/categories/${selectedTypeId}`);
        const data = response.data.data.map(item => ({
          id: item.id,
          name: item.name.trim()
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
  const { backgroundColor, color, borderColor, buttonColor } = useContext(ThemeContext)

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


  const handleStepPress = (index) => {
    dispatch(setStep(index));
  };


  return (
    <View style={{ flex: 1, backgroundColor, padding: 20 }}>


      {loading ? (
        <ActivityIndicator size="large" color="#007bff" />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
          {options.map((option) => (
            <TouchableOpacity
              key={option.id}
              onPress={() => setSelectedOption(option)}
              style={[
                styles.optionCard,
                {
                  backgroundColor: selectedOption?.id === option.id ? '#00A2E8' : '#fff',
                }
              ]}
            >
              <Text style={{fontStyle:"normal",fontWeight:"bold", fontSize: 18, color: selectedOption?.id === option.id ? 'white' : 'black' }}>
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
            dispatch(updateStepField({
              step: 'shootingLocation',
              field: 'categoryId',
              value: selectedOption.id,
            }));
            dispatch(nextStep());
            navigation.navigate('ShootingLocationScreen', { selectedId: selectedOption.id, });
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