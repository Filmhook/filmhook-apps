import { useContext, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Image,
  Dimensions,
  ImageBackground,
  ScrollView,
  KeyboardAvoidingView,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { Menu, MenuOptions, MenuOption, MenuTrigger, MenuProvider } from 'react-native-popup-menu';
import LinearGradient from 'react-native-linear-gradient';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { SelectList } from 'react-native-dropdown-select-list';
import CountryPicker from '@perttu/react-native-country-picker-modal';
import DropDownPicker from 'react-native-dropdown-picker';

import { Calendar } from 'react-native-calendars';

import { Picker } from '@react-native-picker/picker';
import { ThemeContext } from '../../../theme/ThemeProvider';
import { Images } from '../../../../src/constants/assetsImports';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

export default function SignUpOne() {
  const [name, setName] = useState('');
  const [dob, setDob] = useState(new Date());
  const [selectedGender, setSelectedGender] = useState(null);
  const navigation = useNavigation();

  const [nameError, setNameError] = useState('');

  const [lastnameError, setLastNameError] = useState('');
  const [dobError, setDobError] = useState('');
  const [genderError, setGenderError] = useState('');
  const [countryError, setCountryError] = useState('');
  const [stateError, setStateError] = useState('');
  const [districtError, setDistrictError] = useState('');

  const capitalizeFirstLetter = str => {
    return str.charAt(0).toUpperCase() + str.slice(1);
  };
  const handleTextChange = text => {
    setName(capitalizeFirstLetter(text));
  };

  const [selectedCountry, setSelectedCountry] = useState(null);
  const [selectedState, setSelectedState] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);

  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');

  const handleCountryChange = countryId => {
    setSelectedCountry(countryId);
    setSelectedState(null); // Reset state when country changes
    setSelectedDistrict(null); // Reset district when country changes
  };
  //------------------------------------------------------------

  //-------------------------------------------------------------------------

  // const handlepressNav = () => {
  //   if (name.trim() === '' || dob === '' || selectedGender === null || selectedCountry === null || selectedState === null || selectedDistrict === null) {
  //     alert('Name, Date Of Birth, Gender, Country and state cannot be empty.');
  //   }
  //   else {
  //     navigation.navigate("SignUpTwo", { name, editedDate, selectedGender, selectedCountry, selectedState, selectedDistrict, })
  //   }

  // }

  const handlePressNav = () => {
    let isError = false;

    // Validation for name
    if (name.trim() === '') {
      setNameError('First Name cannot be empty.');
      isError = true;
    } else {
      isError = false;
      setNameError('');
    }

    // Validation for date of birth
    if (lastName === '') {
      setLastNameError('Last name cannot be empty.');
      isError = true;
    } else {
      isError = false;
      setLastNameError('');
    }

    // Validation for gender

    // Navigate to next screen if there are no errors
    if (!isError) {
      navigation.navigate('SignUpDob', {
        name,
        middleName,
        lastName,
      });
    }
  };

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [editedDate, setEditedDate] = useState('');

  const openDatePicker = () => {
    setShowDatePicker(true);
  };

  const onChange = (event, selectedDate) => {
    const currentDate = selectedDate || selectedDate;
    setShowDatePicker(false);
    setSelectedDate(currentDate);
    setEditedDate(formatDate(currentDate)); // Update the edited date
  };

  const formatDate = date => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const onEditedDateChange = text => {
    // Extract year, month, and day from the edited date string
    const [year, month, day] = text.split('-').map(Number);
    // Check if month is below 12 and day is below 31
    if (month <= 12 && day <= 31) {
      setEditedDate(text);
    }
  };

  console.log('erroe dob', dobError);

  const { backgroundColor, color } = useContext(ThemeContext);
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView style={{ backgroundColor }}>
        <View style={styles.container}>
          <View style={styles.formContainer}>
            <View style={styles.headerContainer}>
              <Image
                style={{
                  height: responsiveHeight(21),
                  width: responsiveWidth(41),
                  alignSelf: 'center',
                }}
                source={Images.FH_logos}
                resizeMode="stretch"
              />
            </View>
            {/* <View style={styles.titleContainer}> */}
            <Text style={styles.header}>Welcome to </Text>
            {/* </View> */}
            <View
              style={{
                height: responsiveHeight(8),
                width: responsiveWidth(85),
                marginBottom: responsiveHeight(2),
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Image
                style={{ height: responsiveHeight(7), width: responsiveWidth(85) }}
                source={Images.fil}
                resizeMode="stretch"
              />
            </View>
            <View
              style={{
                position: 'absolute',
                top: '38%',
                width: '82%',
                justifyContent: 'flex-end',
                alignItems: 'flex-end',
              }}
            >
              <Text
                style={{ fontSize: responsiveFontSize(2.2), fontWeight: '600', color: '#00A2E8' }}
              >
                Connect to Anyone to Anywhere
              </Text>
            </View>

            <View style={{ justifyContent: 'center', alignItems: 'center', marginTop: '5%' }}>
              <View style={{ width: responsiveWidth(83), marginBottom: responsiveHeight(2) }}>
                <Text
                  style={{ fontSize: responsiveFontSize(2.5), fontWeight: '600', color: color }}
                >
                  What is your Name?
                </Text>
              </View>
              {/* <View style={{ width: responsiveWidth(82), top: 8 }}>
              <Text style={{ color: 'red', fontSize: responsiveFontSize(2.4) }}>*</Text>
            </View> */}
              <View style={styles.boxContent}>
                <ImageBackground
                  style={styles.inputContainer}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <TextInput
                    placeholder="FIRST NAME*"
                    placeholderTextColor="black"
                    value={name}
                    onChangeText={handleTextChange}
                    style={styles.input}
                  />
                </ImageBackground>
              </View>
              {nameError ? <Text style={styles.errorMessage}>{nameError}</Text> : null}

              <View style={styles.boxContent}>
                <ImageBackground
                  style={styles.inputContainer}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <TextInput
                    placeholder="MIDDLE NAME"
                    placeholderTextColor="black"
                    value={middleName}
                    onChangeText={setMiddleName}
                    style={styles.input}
                  />
                </ImageBackground>
              </View>
              {/* <View style={{ width: responsiveWidth(82), top: 8 }}>
              <Text style={{ color: 'red', fontSize: responsiveFontSize(2.4) }}>*</Text>
            </View> */}
              <View style={styles.boxContent}>
                <ImageBackground
                  style={styles.inputContainer}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <TextInput
                    placeholder="LAST NAME*"
                    placeholderTextColor="black"
                    value={lastName}
                    onChangeText={setLastName}
                    style={styles.input}
                  />
                </ImageBackground>
              </View>
              {lastnameError ? <Text style={styles.errorMessage}>{lastnameError}</Text> : null}

              <View
                style={{
                  flexDirection: 'row',
                  margin: responsiveHeight(4),
                  columnGap: responsiveWidth(23),
                  marginTop: responsiveHeight(3),
                }}
              >
                <TouchableOpacity
                  onPress={() => navigation.navigate('Login')}
                  style={styles.backButton}
                >
                  <Text
                    style={{ color: 'white', fontWeight: 'bold', fontSize: responsiveFontSize(2) }}
                  >
                    Back
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handlePressNav} style={styles.nextButton}>
                  <Text
                    style={{ color: 'white', fontWeight: 'bold', fontSize: responsiveFontSize(2) }}
                  >
                    STEP 2 OF 4
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // justifyContent: 'center',
    alignItems: 'center',

    width: '100%',
    height: '100%',
  },
  errorMessage: {
    color: 'red',
    right: responsiveWidth(20),
    bottom: responsiveHeight(1),

    //  marginBottom: 5,
  },
  selectContainer: {
    marginBottom: 20,
  },
  picker: {
    width: responsiveWidth(87),
    borderRadius: 8,
    height: responsiveHeight(7),
    borderCurve: responsiveWidth(2),
    color: '#333',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(2),
    // backgroundColor:'red',
  },
  boxContent2: {
    height: responsiveHeight(8.3),
    width: responsiveWidth(86),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
    borderRadius: responsiveWidth(3.2),
    borderWidth: responsiveWidth(0.3),
    color: 'black',
    margin: 1,
  },
  boxContent: {
    height: responsiveHeight(7),
    width: responsiveWidth(86),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
    borderRadius: responsiveWidth(3.2),
    borderWidth: responsiveWidth(0.3),
    color: 'black',
    margin: responsiveHeight(1),
  },
  selectListBackground: {
    width: responsiveWidth(86),
    height: responsiveHeight(8.3),
    marginTop: responsiveWidth(4),
    marginBottom: responsiveWidth(2),
    resizeMode: 'cover', // or 'contain' depending on your preference
  },
  inputContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(8.4),
    width: responsiveWidth(86.7),
    margin: responsiveWidth(1),
    color: 'black',
    resizeMode: 'contain',
    zIndex: -1,
  },
  changeinputContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: responsiveWidth(45),
    height: responsiveHeight(6.1),
    borderRadius: responsiveWidth(2),
    // borderWidth: responsiveWidth(0.2),
    color: 'black',
    overflow: 'hidden',
  },
  // selectinputContainer:{
  //   flexDirection: 'row',
  //   justifyContent: 'center',
  //   alignItems: 'center',
  //   width: responsiveWidth(85),
  //   height: responsiveHeight(8),
  //   marginTop:responsiveWidth(4),
  //   marginBottom:responsiveWidth(2),
  // },
  formContainer: {
    width: '100%',

    // padding: responsiveWidth(3),

    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(3),
  },
  headerContainer: {
    height: responsiveHeight(22),
    width: responsiveWidth(35),
    bottom: responsiveHeight(1),
    // borderWidth: 1
  },

  countryPickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: responsiveWidth(83),
    paddingHorizontal: responsiveWidth(4),
    borderRadius: responsiveWidth(2),
    height: responsiveHeight(5.5),
    backgroundColor: 'transparent',
  },
  header: {
    fontSize: responsiveFontSize(3.5),
    fontWeight: 'bold',
    // bottom: responsiveHeight(8.5),
    color: '#00A2E8',
    fontFamily: 'ArianaVioleta-dz2K',
    textAlign: 'center',
  },
  menuTrigger: {
    fontSize: 24,
    color: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    height: responsiveHeight(6),
    borderColor: 'black',
    width: '90%',
    fontSize: responsiveFontSize(2),
    // right: responsiveWidth(2),
    color: 'black',
    fontWeight: '400',
  },

  // inputBirth: {
  //   flexDirection: 'row',
  //   // justifyContent:'center',
  //   alignItems: 'center',
  //   marginBottom: responsiveHeight(2),

  //   borderWidth: responsiveWidth(0.5),
  //   paddingHorizontal: responsiveWidth(4),
  //   borderRadius: responsiveWidth(2.6),
  //   height: responsiveHeight(8.1),
  //   width: responsiveWidth(86.7),
  //   borderColor: 'black',
  //   margin: responsiveWidth(1),
  //   fontSize: responsiveFontSize(2),
  //   fontWeight: '500'
  // },
  datePickerButton: {
    backgroundColor: 'black',
    borderRadius: responsiveWidth(4),
    justifyContent: 'center',
    alignItems: 'center',

    width: responsiveWidth(35),
    width: '35%',
    //paddingHorizontal: responsiveWidth(4),
    borderRadius: responsiveWidth(2),
    height: responsiveHeight(6),
    borderWidth: responsiveWidth(0.6),
  },
  selectedDateContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: responsiveWidth(0.3),
    borderRadius: responsiveWidth(3.2),
    height: responsiveHeight(6),
    width: responsiveWidth(43),

    // shadowOffset: { width: 1, height: 4 }, // Shadow offset
    // shadowOpacity: 0.6, // Shadow opacity
    // shadowRadius: 2, // Shadow radius
    // elevation: 1,
    // shadowColor: 'gray',
  },
  selectedDateText: {
    fontSize: responsiveFontSize(2.1),
    color: 'black',
  },

  nextButton: {
    backgroundColor: '#00A2E8',
    // padding: responsiveWidth(2.5),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    // alignSelf: 'center',
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    borderWidth: responsiveWidth(0.6),
    borderColor: 'black',
    //bottom: responsiveHeight(1.5)
  },
  backButton: {
    backgroundColor: 'black',
    // padding: responsiveWidth(2.5),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    // alignSelf: 'center',
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    //bottom: responsiveHeight(1.5)
  },
  buttonText: {
    color: 'white',
    fontWeight: '500',
    fontSize: responsiveFontSize(2),
  },
  IndustryButton: {
    width: responsiveWidth(20),
    //bottom: responsiveHeight(3.5),
    // left: responsiveWidth(55),
  },
});
