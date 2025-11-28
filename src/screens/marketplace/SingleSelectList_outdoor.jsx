import { useNavigation } from '@react-navigation/native';
import React, { useContext, useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { AntDesign } from '@react-native-vector-icons/ant-design';
import axios from 'axios';
import { ThemeContext } from '../../theme/ThemeProvider';
import privateAPI from '../../api/privateAPI';
import { useRoute } from '@react-navigation/native';
import { StyleSheet } from 'react-native';
const SingleSelectList_outdoor = () => {
  const [selectedOption, setSelectedOption] = useState(null); // will hold full object: { id, name }
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);
  const route = useRoute();
  const { selectedTypeId } = route.params;
  console.log('selectedTypeId_out', selectedTypeId);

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

  return (
    <View style={{ flex: 1, padding: 20, backgroundColor }}>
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

      {/* Next Button */}
      <TouchableOpacity
        onPress={() => {
          if (selectedOption) {
            navigation.navigate('LocationInfoForm', {
              selectedId: selectedOption.id,
              selectedTypeId: selectedTypeId,
            });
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

export default SingleSelectList_outdoor;
const styles = StyleSheet.create({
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
