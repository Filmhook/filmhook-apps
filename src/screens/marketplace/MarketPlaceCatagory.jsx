import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { responsiveFontSize, responsiveHeight } from 'react-native-responsive-dimensions';
import { AntDesign } from '@react-native-vector-icons/ant-design';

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
    <View style={{ flex: 1, padding: 20 }}>
      <Text
        style={{
          fontSize: responsiveFontSize(3),
          fontWeight: 'bold',
          color: 'black',
          alignSelf: 'center',
          marginBottom: responsiveHeight(2),
        }}
      >
        Category
      </Text>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        {options.map(option => (
          <TouchableOpacity
            key={option.id}
            onPress={() => setSelectedOption(option)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: 15,
              marginVertical: 5,
              backgroundColor: selectedOption?.id === option.id ? '#00A2E8' : '#fff',
              borderRadius: 10,
            }}
          >
            <Text
              style={{ fontSize: 16, color: selectedOption?.id === option.id ? 'white' : 'black' }}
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

export default MarketPlaceCatagory;
