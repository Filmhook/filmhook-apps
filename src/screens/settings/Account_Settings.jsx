import { StyleSheet, Text, TouchableOpacity, View, Modal, Alert } from 'react-native';
import React, { useContext, useEffect, useState } from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import privateAPI from '../../api/privateAPI';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { TextInput } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Pressable } from 'react-native';
import { Icon } from 'react-native-paper';
import { ThemeContext } from '../../theme/ThemeProvider';

const Account_Settings = () => {
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);
  const [isEditing, setIsEditing] = useState(false);
  //const [dob, setDob] = useState('131');
  const [gender, setGender] = useState('');
  const [country, setCountry] = useState();
  const [state, setState] = useState();
  const [district, setDistrict] = useState();
  const [workExperience, setworkExperience] = useState();
  const [workSchedule, setWorkSchedule] = useState('N/A');
  const [dob, setDob] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);

  const [userType, setuserType] = useState('');
  useEffect(() => {
    fetchData();
  }, []);
  const fetchData = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const jwt = await AsyncStorage.getItem('jwt');
      const value = await AsyncStorage.getItem('usertype');
      if (value !== null) {
        setuserType(value);
      }
      console.log('usertype:', value);

      const response = await privateAPI.get(`user/getUserByUserId?userId=${userId}`, {});

      const user = response.data.data;
      console.log('dataaaaaa', user.dob);
      setSelectedDate(user.dob || '');
      setGender(user.gender || '');
      setCountry(user.birthPlace || '');
      setState(user.livingPlace || '');
      setDistrict(user.district || '');
      setworkExperience(user.experience);
      setWorkSchedule(user.bookingAvailableDate);
    } catch (error) {
      const customError = 'usertype not get from AsyncStorage';
      // console.log(error,"usertype not get from AsyncStorage")

      console.log('Error', customError);
    }
  };

  const handleUpdatePersonalInfo = async () => {
    const userId = await AsyncStorage.getItem('userId');
    const jwt = await AsyncStorage.getItem('jwt');

    console.log('updatebiograt', userId, gender, country, state, workExperience);
    console.log(selectedDate);
    const url = 'user/updateBiographyDetails';
    const requestBody = {
      userId: userId,
      dob: selectedDate, // Format dob as 'yyyy-mm-dd'
      gender: gender,
      livingPlace: state,
      birthPlace: country,
      schedule: workSchedule,
    };

    try {
      const response = await privateAPI.put(url, requestBody, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      setIsEditing(false);
      Alert.alert('Success', 'Personal info updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update personal info');
    }
  };

  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);

  const today = new Date();
  const minimumDate = new Date(1800, 0, 1);
  const handleConfirm = date => {
    const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
      2,
      '0',
    )}-${String(date.getDate()).padStart(2, '0')}`;
    setSelectedDate(formattedDate);
    console.log('datecheck', formattedDate);
    hideDatePicker();
  };
  const hideDatePicker = () => {
    setDatePickerVisibility(false);
  };

  const showDatePicker = () => {
    setDatePickerVisibility(true);
  };

  const [userName, setUserName] = useState('');
  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  useEffect(() => {
    const fetchUserName = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        const response = await privateAPI.post('user/getUserId', {
          userId: userId,
        });
        data = response.data.data;
        const firstname = data.firstName;
        const lastname = data.lastName;
        const username = data.userName;

        setUserName(username);
        setFirstName(firstname);
        setLastName(lastname);
        // console.log('username fectched successfully', data.firstName);
      } catch (err) {
        console.log('error fetching username ', err);
      }
    };
    fetchUserName();
  }, []);

  const editUserName = async () => {
    setEditing(true);
  };
  const openEditModal = () => setEditing(true);
  const closeEditModal = () => setEditing(false);

  const updateUserName = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const updateResponse = await privateAPI.put(`user/updateUserName`, {
        userId: userId,
        firstName: firstName,
        lastName: lastName,
      });
      const name = updateResponse.data.data.name;
      setUserName(name);
      setEditing(false); // Close editing mode after successful update
    } catch (error) {
      console.log('Error updating the name', error);
    }
  };

  const [fhCode, setFhCode] = useState('');

  useEffect(() => {
    const fetchFhCode = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        console.log('UserId from AsyncStorage:', userId);
        if (!userId) return;

        const response = await privateAPI.get(`/user/getUserByUserId?userId=${userId}`);
        console.log('User API response:', response.data);

        const userData = response.data?.data;
        setFhCode(userData?.filmHookCode ?? 'N/A');
      } catch (error) {
        console.log('Error fetching FH Code:', error);
        setFhCode('N/A');
      }
    };

    fetchFhCode();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View
        style={{
          width: '98%',
          height: responsiveHeight(9),
          backgroundColor,
          borderRadius: responsiveHeight(1),
          marginTop: responsiveHeight(0.2),
          justifyContent: 'center',
          left: responsiveWidth(1),
        }}
      >
        <Text
          style={{
            color: color,
            fontSize: responsiveFontSize(3.5),
            fontWeight: '900',
            height: responsiveHeight(8),
            left: responsiveWidth(3),
            top: responsiveHeight(1),
          }}
        >
          Account Settings
        </Text>
      </View>
      <View>
        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor,
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              color: color,
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
            }}
          >
            Biography
          </Text>
        </TouchableOpacity>

        <View style={{ alignSelf: 'flex-end' }}>
          {isEditing ? null : (
            <TouchableOpacity onPress={() => setIsEditing(true)} style={{ color: 'black' }}>
              <Text style={[styles.editButton, { color }]}>Edit</Text>
            </TouchableOpacity>
          )}

          {isEditing && (
            <TouchableOpacity onPress={handleUpdatePersonalInfo} style={{ color: 'black' }}>
              <Text style={[styles.editButton, { color }]}>Save</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Name */}
        <View
          style={{
            flexDirection: 'row',
            backgroundColor,
            width: '97%',
            height: responsiveHeight(6),
            marginTop: responsiveHeight(1),
            borderRadius: responsiveHeight(1),
            marginLeft: responsiveWidth(1.5),
          }}
        >
          <View style={{ justifyContent: 'flex-start', alignItems: 'flex-start', width: '42%' }}>
            <Text
              style={{
                color: color,
                fontWeight: '700',
                fontSize: responsiveFontSize(2.5),
                top: responsiveHeight(1.2),
                paddingLeft: responsiveWidth(2),
              }}
            >
              Name
            </Text>
          </View>

          {editing ? (
            <Modal
              animationType="slide"
              transparent={true}
              visible={editing}
              onRequestClose={closeEditModal}
            >
              <View style={styles.modalContainer}>
                <View style={styles.modalView}>
                  <Text style={styles.modalTitle}>Edit Name</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="First Name"
                    placeholderTextColor="#999"
                    onChangeText={setFirstName}
                    value={firstName}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Last Name"
                    placeholderTextColor="#999"
                    onChangeText={setLastName}
                    value={lastName}
                  />
                  <View style={styles.buttonContainer}>
                    <TouchableOpacity onPress={updateUserName} style={styles.saveButton}>
                      <Text style={styles.buttonText}>Save</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={closeEditModal} style={styles.cancelButton}>
                      <Text style={styles.buttonText}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>
          ) : (
            <TouchableOpacity onPress={openEditModal} style={styles.nameEditButton}>
              <Text
                style={{
                  color: color,
                  fontWeight: '700',
                  fontSize: responsiveFontSize(2),
                  top: responsiveHeight(1.5),
                }}
              >
                {userName}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* DOB */}
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>D O B</Text>
          {isEditing ? (
            <Pressable style={{ flex: 1 }} onPress={showDatePicker}>
              <TextInput style={styles.infoInput} value={selectedDate} editable={false} />
            </Pressable>
          ) : (
            <Text style={styles.infoValue}>{selectedDate}</Text>
          )}
          <DateTimePickerModal
            isVisible={isDatePickerVisible}
            mode="date"
            maximumDate={today}
            minimumDate={minimumDate}
            onConfirm={handleConfirm}
            onCancel={hideDatePicker}
          />
        </View>

        {/* Gender */}
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Gender</Text>
          {isEditing ? (
            <Picker
              selectedValue={gender}
              onValueChange={itemValue => setGender(itemValue)}
              style={{
                flex: 1,
                backgroundColor: '#3B3B3C',
                color: 'white',
                fontSize: responsiveFontSize(2),
              }}
            >
              <Picker.Item label="Male" value="Male" />
              <Picker.Item label="Female" value="Female" />
              <Picker.Item label="Others" value="Others" />
            </Picker>
          ) : (
            <Text style={styles.infoValue}>{gender}</Text>
          )}
        </View>

        {/* Home Town */}
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Home Town</Text>
          {isEditing ? (
            <TextInput
              style={styles.infoInput}
              placeholder="Your Birth Place"
              placeholderTextColor={'white'}
              value={country}
              onChangeText={setCountry}
            />
          ) : (
            <Text style={styles.infoValue}>{country}</Text>
          )}
        </View>

        {/* Living Place */}
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Living Place</Text>
          {isEditing ? (
            <TextInput
              style={styles.infoInput}
              placeholder="Your living place"
              placeholderTextColor={'white'}
              value={state}
              onChangeText={setState}
            />
          ) : (
            <Text style={styles.infoValue}>{state}</Text>
          )}
        </View>

        {/* FH Code */}
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>FH Code</Text>
          <Text style={styles.infoValue}>{fhCode}</Text>
        </View>
      </View>
    </View>
  );
};

export default Account_Settings;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(3),
    height: responsiveHeight(6),
  },
  infoLabel: {
    fontWeight: '700',
    fontSize: responsiveFontSize(2.3),
    width: '40%',
    color: 'black',
  },
  infoValue: {
    fontSize: responsiveFontSize(2),
    fontWeight: '400',
    flex: 1,
    textAlign: 'left',
    color: 'black',
  },
  infoInput: {
    color: 'white',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
    flex: 1,
    textAlign: 'left',
    backgroundColor: '#3B3B3C',
    borderRadius: responsiveHeight(0.8),
    paddingHorizontal: responsiveWidth(2),
  },
  editButton: {
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
    marginBottom: 10,
    textDecorationLine: 'underline',
    alignSelf: 'flex-end',
    paddingRight: responsiveWidth(3),
    top: responsiveHeight(0.5),
    color: 'black',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)', // slightly darker overlay
  },
  modalView: {
    width: 320,
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#333',
  },
  input: {
    width: '100%',
    padding: 12,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    marginBottom: 15,
    color: '#333',
    backgroundColor: '#f9f9f9',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#1ba8ff',
    padding: 12,
    borderRadius: 10,
    marginRight: 10,
    alignItems: 'center',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#ccc',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    alignItems: 'center',
  },
  button: {
    width: '100%',
    padding: 15,
    marginVertical: 10,
    backgroundColor: '#007BFF',
    borderRadius: 10,
    alignItems: 'center',
  },
  nameEditButton: {
    alignItems: 'center',
  },
});
