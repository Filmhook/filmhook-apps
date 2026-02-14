import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { responsiveFontSize, responsiveHeight } from 'react-native-responsive-dimensions';
import { AntDesign } from '@react-native-vector-icons/ant-design';
import { ScrollView, Text, TouchableOpacity, View } from '../../../components/themed';

const options = [
  { id: 1, value: 'Camera Equipment' },
  { id: 2, value: 'Lighting Equipment' },
  { id: 3, value: 'Sound Equipment' },
  { id: 4, value: 'Grip Equipment' },
  { id: 5, value: 'Production Equipment' },
  { id: 6, value: 'Camera Support & Mounting' },
  { id: 7, value: 'Editing & Post-Production Equipment' },
  { id: 8, value: 'Drones & Aerial Filming' },
  { id: 9, value: 'Special Effects Equipment' },
  { id: 10, value: 'On-Set Communication & Monitoring' },
  { id: 11, value: 'Miscellaneous Equipment' },
  { id: 12, value: 'Set and Location Equipment' },
  { id: 13, value: 'Virtual Production' },
  { id: 14, value: 'MakeUp Artist Equipment' },
];

const MarketPlaceCatagory = () => {
  const [selectedOption, setSelectedOption] = useState(null);
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <Text
        style={styles.categoryText}
      >
        Category
      </Text>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {options.map(option => (
          <TouchableOpacity
            key={option.id}
            onPress={() => setSelectedOption(option)}
            style={[styles.optionValueTouch, selectedOption?.id === option.id && styles.optionBoxSelected]}
          >
            <Text
              style={[styles.optionValueText, selectedOption?.id === option.id && styles.selectedValueText]}
            >
              {option.value}
            </Text>
            <AntDesign
              name="right"
              size={20}
              color={selectedOption?.id === option.id ? 'white' : 'black'}
            />
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Next Button at Bottom */}
      <TouchableOpacity
        onPress={() => {
          if (selectedOption) {
            navigation.navigate('MarketPlaceSubCategory', {
              id: selectedOption.id,
              value: selectedOption.value,
            });
          }
        }}
        disabled={!selectedOption}
        style={[styles.nextBtn, selectedOption && styles.nextBtnSelected]}
      >
        <Text style={styles.nextText}>Next</Text>
      </TouchableOpacity>
    </View>
  );
};

export default MarketPlaceCatagory;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20
  },
  categoryText: {
    fontSize: responsiveFontSize(3),
    fontWeight: 'bold',
    color: 'black',
    alignSelf: 'center',
    marginBottom: responsiveHeight(2),
  },
  scrollContainer: {
    paddingBottom: 100
  },
  optionValueTouch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    marginVertical: 5,
    borderRadius: 10,
    backgroundColor: '#fff'
  },
  optionBoxSelected: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    marginVertical: 5,
    borderRadius: 10,
    backgroundColor: '#00A2E8'
  },
  optionValueText: {
    fontSize: 16,
    color: 'black'
  },
  selectedValueText: {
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
  nextBtnSelected: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#00a2e8'
  },
  nextText: {
    fontSize: 16,
    color: 'white'
  }
})
