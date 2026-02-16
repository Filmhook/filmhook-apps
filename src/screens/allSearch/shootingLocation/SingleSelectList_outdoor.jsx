import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import privateAPI from '../../../api/privateAPI';
import { ThemeContext } from '../../../theme/ThemeProvider';
import { ScrollView, Text, TouchableOpacity, View } from '../../../components/themed';

const SingleSelectList_outdoor = () => {
  const [selectedOption, setSelectedOption] = useState(null); // will hold full object: { id, name }
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const { backgroundColor } = useContext(ThemeContext);
  const route = useRoute();
  const { selectedTypeId } = route.params;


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
  });

  return (
    <View style={[styles.wrapper, backgroundColor]}>
      {loading ? (
        <ActivityIndicator size="large" color="#007bff" />
      ) : (
        <ScrollView contentContainerStyle={styles.paadingBox}>
          {options.map((option) => (
            <TouchableOpacity
              key={option.id}
              onPress={() => setSelectedOption(option)}
              style={[
                styles.optionCard,
                { backgroundColor },
                selectedOption?.id === option.id && styles.optionCardVisible
              ]}
            >
              <Text style={[styles.optionName, selectedOption?.id === option.id && styles.optionName2]}>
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
              selectedId: selectedOption.id, selectedTypeId: selectedTypeId
            });
          }
        }}
        disabled={!selectedOption}
        style={[styles.nextBtn, selectedOption && styles.nextBtn2]}
      >
        <Text style={styles.nextText}>Next</Text>
      </TouchableOpacity>
    </View>
  );
};

export default SingleSelectList_outdoor;
const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    padding: 20
  },
  paadingBox: {
    paddingBottom: 100
  },
  optionName: {
    fontStyle: "normal",
    fontWeight: "bold",
    fontSize: 18,
  },
  optionName2: {
    fontStyle: "normal",
    fontWeight: "bold",
    fontSize: 18,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    marginVertical: 5,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
    backgroundColor: '#fff'
  },
  optionCardVisible: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    marginVertical: 5,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
    backgroundColor: '#00A2E8'
  },
  nextText: {
    fontSize: 16,
    color: 'white'
  },
  nextBtn: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#cccccc'
  },
  nextBtn2: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#00A2E8'
  },
});