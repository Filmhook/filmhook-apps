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
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation, useRoute } from '@react-navigation/native';
import RNPickerSelect from 'react-native-picker-select';

import {
  responsiveFontSize,
  responsiveHeight,
  responsiveScreenWidth,
  responsiveWidth,
} from 'react-native-responsive-dimensions';

import { Picker } from '@react-native-picker/picker';
import { ThemeContext } from '../../../theme/ThemeProvider';
import { Images } from '../../../../src/constants/assetsImports';
import { KeyboardAvoidingView } from 'react-native';

export default function SignUpDob() {
  const navigation = useNavigation();

  const [selectedGender, setSelectedGender] = useState(null);
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);

  const [dobError, setDobError] = useState('');
  const [genderError, setGenderError] = useState('');

  const route = useRoute();
  const { name, middleName, lastName } = route.params;

  const handlePressNav = () => {
    let isError = false;

    if (date === null) {
      setDobError('Date of Birth cannot be empty.');
      isError = true;
    } else {
      setDobError('');
    }

    // Validation for gender
    if (selectedGender === null) {
      setGenderError('Please select a gender.');
      isError = true;
    } else {
      setGenderError('');
    }

    if (!isError) {
      navigation.navigate('SignUpCountry', {
        name,
        selectedDate: formatDate(date),
        selectedGender: selectedGender,
        middleName,
        lastName,
      });
    }
  };

  const formatDate = date => {
    let day = date.getDate().toString().padStart(2, '0'); // Ensure two digits
    let month = (date.getMonth() + 1).toString().padStart(2, '0'); // Month is zero-based
    let year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // Handle Date Selection
  const onDateChange = (event, selectedDate) => {
    if (selectedDate) setDate(selectedDate);
    setShowPicker(false); // Hide picker after selection
  };

  console.log('deeeeee', formatDate(date));

  const showPickers = () => {
    setShowPicker(true);
  };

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
            <View style={{ justifyContent: 'center', alignItems: 'center' }}>
              <View style={{ width: responsiveWidth(83), marginBottom: responsiveHeight(1) }}>
                <Text
                  style={{ fontSize: responsiveFontSize(2.5), fontWeight: '600', color: color }}
                >
                  May know your Birthday?
                </Text>
              </View>

              <TouchableOpacity onPress={showPickers} style={styles.dateContainer}>
                <ImageBackground
                  style={styles.inputContainerCalander}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <Text style={styles.dateText}>{date ? formatDate(date) : 'YYYY-MM-DD'}</Text>

                  <Image source={Images.calander_icon} style={styles.calendarIcon} />
                </ImageBackground>
              </TouchableOpacity>
              {showPicker && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  display="spinner"
                  onChange={onDateChange}
                  minimumDate={new Date(1900, 0, 1)}
                  maximumDate={new Date(2200, 11, 31)}
                />
              )}

              {dobError ? <Text style={styles.errorMessage}>{dobError}</Text> : null}

              <View style={{ width: responsiveWidth(83), marginBottom: responsiveHeight(1.5) }}>
                <Text
                  style={{ fontSize: responsiveFontSize(2.5), fontWeight: '600', color: color }}
                >
                  What your Sex?
                </Text>
                <ImageBackground
                  style={styles.inputContainerPicker}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <RNPickerSelect
                    onValueChange={value => setSelectedGender(value)}
                    value={selectedGender}
                    placeholder={{
                      label: 'Select Your Gender',
                      value: null,
                    }}
                    items={[
                      { label: 'Male', value: 'Male' },
                      { label: 'Female', value: 'Female' },
                      { label: 'Others', value: 'Others' },
                    ]}
                    style={{
                      inputAndroid: {
                        color: 'black',
                        fontSize: 18,
                        paddingVertical: 8,
                      },
                      inputIOS: {
                        color: 'black',
                        fontSize: 18,
                        paddingVertical: 8,
                      },
                      placeholder: {
                        color: 'gray',
                      },
                    }}
                  />
                </ImageBackground>
              </View>

              {genderError ? <Text style={styles.errorMessage}>{genderError}</Text> : null}

              <View
                style={{
                  flexDirection: 'row',
                  margin: responsiveHeight(4),
                  columnGap: responsiveWidth(23),
                  marginTop: responsiveHeight(3),
                }}
              >
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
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
                    STEP 3 OF 4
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
    // padding: responsiveWidth(3),

    width: '100%',
    height: '100%',
  },
  dateContainer: {
    // flexDirection: 'row',
    // alignItems: 'center',
    // borderWidth:1,
    // width: responsiveWidth(87),
    // borderRadius: 8,
    // height: responsiveHeight(7),
    // borderRadius: responsiveWidth(3.2),
    // borderWidth: responsiveWidth(0.3),
    // marginBottom:responsiveHeight(2),
    // columnGap:responsiveWidth(37)
  },
  calendarIcon: {
    width: 20,
    height: 20,
    marginRight: 10,
  },
  dateText: {
    fontSize: 18,
    paddingVertical: 10,
    paddingHorizontal: 20,
    color: 'black',
  },
  errorMessage: {
    color: 'red',
    right: responsiveWidth(20),
    bottom: responsiveHeight(1.8),

    //  marginBottom: 5,
  },
  selectContainer: {
    marginBottom: 20,
  },
  picker: {
    width: responsiveWidth(87),
    borderRadius: 8,
    borderCurve: responsiveWidth(2),
    color: '#333',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(2),
    // backgroundColor:'red',
  },
  inputContainerPicker: {
    height: responsiveHeight(8.3),
    width: responsiveWidth(86),
    justifyContent: 'center',
    right: responsiveWidth(2),
    marginTop: responsiveHeight(1),
  },
  boxContent2: {
    height: responsiveHeight(7),
    width: responsiveWidth(86),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(3),
    borderRadius: responsiveWidth(3.2),
    borderWidth: responsiveWidth(0.3),
    color: 'black',
  },
  boxContent: {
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
  selectListBackground: {
    width: responsiveWidth(86),
    height: responsiveHeight(8.3),
    marginTop: responsiveWidth(4),
    marginBottom: responsiveWidth(2),
    resizeMode: 'cover', // or 'contain' depending on your preference
  },
  inputContainerCalander: {
    flexDirection: 'row',
    alignItems: 'center',
    height: responsiveHeight(8.4),
    width: responsiveWidth(86.7),
    margin: responsiveWidth(1),
    color: 'black',
    resizeMode: 'contain',
    columnGap: responsiveWidth(37),
    marginBottom: responsiveHeight(3),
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
    fontWeight: '500',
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
