import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { StyleSheet} from 'react-native';
import { Text, TouchableOpacity, View } from '../../../components/themed';

const BookingScreen = () => {
  const [selectedOptions, setSelectedOptions] = useState([]);
  const navigation = useNavigation();

  const toggleOption = (option) => {
    setSelectedOptions((prevSelected) =>
      prevSelected.includes(option)
        ? prevSelected.filter((item) => item !== option) // Remove if already selected
        : [...prevSelected, option] // Add if not selected
    );
  };

  const handleContinue = () => {
    let selectedData;
    if (selectedOptions.length === 2) {
      selectedData = { status: 'user_selected_both' };
    } else {
      selectedData = { status: 'user_selected_single', option: selectedOptions[0] };
    }

    navigation.navigate('BookingUI', selectedData);
    console.log("selectedData",selectedData)
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>What can guests book?</Text>

      {/* Entire Place Option */}
      <TouchableOpacity
        style={[
          styles.optionContainer,
          selectedOptions.includes('entire_place') && styles.selectedOption,
        ]}
        onPress={() => toggleOption('entire_place')}
      >
        <MaterialIcons name="home" size={30} color="black" style={styles.icon} />
        <View style={styles.textContainer}>
          <Text style={styles.optionTitle}>Entire place</Text>
          <Text style={styles.optionDescription}>
            Guests have access to the entire place and don't have to share it with the host or other guests.
          </Text>
        </View>
        {selectedOptions.includes('entire_place') && (
          <MaterialIcons name="check-circle" size={24} color="blue" style={styles.checkIcon} />
        )}
      </TouchableOpacity>

      {/* Private Room Option */}
      <TouchableOpacity
        style={[
          styles.optionContainer,
          selectedOptions.includes('private_room') && styles.selectedOption,
        ]}
        onPress={() => toggleOption('private_room')}
      >
        <MaterialIcons name="meeting-room" size={30} color="black" style={styles.icon} />
        <View style={styles.textContainer}>
          <Text style={styles.optionTitle}>A private room</Text>
          <Text style={styles.optionDescription}>
            Guests rent a room within the property. There are common areas that are shared with either the host or other guests.
          </Text>
        </View>
        {selectedOptions.includes('private_room') && (
          <MaterialIcons name="check-circle" size={24} color="blue" style={styles.checkIcon} />
        )}
      </TouchableOpacity>

      {/* Continue Button */}
      <TouchableOpacity
        style={[
          styles.continueButton,
          selectedOptions.length === 0 && styles.continueBtnVisible,
        ]}
        disabled={selectedOptions.length === 0}
        onPress={handleContinue}
      >
        <Text style={styles.continueText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderWidth: 2,
    borderColor: '#ccc',
    borderRadius: 10,
    marginBottom: 15,
    position: 'relative',
  },
  selectedOption: {
    borderColor: 'blue',
  },
  icon: {
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  optionDescription: {
    fontSize: 14,
    color: '#666',
  },
  checkIcon: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  continueButton: {
    backgroundColor: 'blue',
    paddingVertical: 15,
    borderRadius: 5,
    alignItems: 'center',
  },
  continueBtnVisible: {
    backgroundColor: '#ccc',
    paddingVertical: 15,
    borderRadius: 5,
    alignItems: 'center',
  },
  continueText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default BookingScreen;