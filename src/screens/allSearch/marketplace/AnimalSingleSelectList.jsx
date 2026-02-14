import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { AntDesign } from '@react-native-vector-icons/ant-design';
import { ScrollView, Text, TouchableOpacity, View } from '../../../components/themed';
// import styles from 'react-native-gifted-chat/src/styles';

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
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollViewContainer}>
        {options.map((option, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => setSelectedOption(option)}
            style={[styles.optionBox, { backgroundColor: selectedOption === option ? styles.activeSelect : styles.notActive }]}
          >
            <Text style={[styles.optionText, { color: selectedOption === option ? styles.selectedOption : styles.notSelected }]}>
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

      <TouchableOpacity
        onPress={() => {
          if (selectedOption) {
            navigation.navigate('PetCards', { selectedOption });
          }
        }}
        disabled={!selectedOption}
        style={[styles.nextText, { backgroundColor: selectedOption ? styles.activeSelect : styles.notActive, }]}
      >
        <Text style={styles.nextText2}>Next</Text>
      </TouchableOpacity>
    </View >
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  scrollViewContainer: {
    paddingBottom: 100,
    padding: 20
  },
  optionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    marginVertical: 5,
    borderRadius: 10,
  },
  activeSelect: {
    backgroundColor: '#00a2e8'
  },
  notActive: {
    backgroundColor: '#fff'
  },
  optionText: {
    fontSize: 16
  },
  selectedOption: {
    color: 'white'
  },
  notSelected: {
    color: 'black'
  },
  nextText: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  nextText2: {
    fontSize: 16,
    color: 'white'
  }
})

export default AnimalSingleSelectList;
