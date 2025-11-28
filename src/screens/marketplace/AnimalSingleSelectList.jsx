import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, FlatList } from 'react-native';
import { AntDesign } from '@react-native-vector-icons/ant-design';

const options = [
  'Lion',
  'Tiger',
  'Elephant',
  'Giraffe',
  'Zebra',
  'Kangaroo',
  'Panda',
  'Bear',
  'Wolf',
  'Fox',
  'Deer',
  'Rabbit',
  'Dolphin',
  'Whale',
  'Eagle',
  'Owl',
  'Crocodile',
  'Penguin',
  'Snake',
  'Turtle',
];

const AnimalSingleSelectList = () => {
  const [selectedOption, setSelectedOption] = useState(null);
  const navigation = useNavigation();

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100, padding: 20 }}>
        {options.map((option, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => setSelectedOption(option)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: 15,
              marginVertical: 5,
              backgroundColor: selectedOption === option ? '#00A2E8' : '#fff',
              borderRadius: 10,
            }}
          >
            <Text style={{ fontSize: 16, color: selectedOption === option ? 'white' : 'black' }}>
              {option}
            </Text>
            <AntDesign
              name="right"
              size={20}
              color={selectedOption === option ? 'white' : 'black'}
            />
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Next Button at Bottom */}
      <TouchableOpacity
        onPress={() => {
          if (selectedOption) {
            navigation.navigate('PetCards', { selectedOption });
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

export default AnimalSingleSelectList;
