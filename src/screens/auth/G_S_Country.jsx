import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useContext, useState } from 'react';
import {
  Dimensions,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';

const { height: windowHeight } = Dimensions.get('window');

export default function SignUpCountry() {
  const navigation = useNavigation();
  const route = useRoute();
  const { name, selectedDate, selectedGender, middleName, lastName } = route.params;                                                                
  const [searchQuery1, setSearchQuery1] = useState('');
  const [searchQuery2, setSearchQuery2] = useState('');
  const [birthPlaceError, setBirthPlaceError] = useState('');
  const [livingPlaceError, setLivingPlaceError] = useState('');
  const [country, SetCountry] = useState('');
  const [Countrypage, SetCountrypage] = useState('');

  const handlePressNav = () => {
    console.log('click button');
    let isError = false;

    if (!country) {
      SetCountrypage('Please Enter Country Name.');
      isError = true;
    } else {
      SetCountrypage('');
    }

    if (!searchQuery1) {
      setBirthPlaceError('Please Enter birth place.');
      isError = true;
    } else {
      setBirthPlaceError('');
    }

    if (!searchQuery2) {
      setLivingPlaceError('Please Enter living place.');
      isError = true;
    } else {
      setLivingPlaceError('');
    }

    if (!isError) {
      navigation.navigate('SignUpTwo', {
        name,
        selectedDate,
        selectedGender,
        middleName,
        lastName,
        birthPlace: searchQuery1,
        livingPlace: searchQuery2,
        Country: country,
      });
    }
  };
  console.log('place', searchQuery1, searchQuery2, country, selectedDate, selectedGender);
  const { backgroundColor } = useContext(ThemeContext);

  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainerStyle}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView style={{ backgroundColor }}>
        <View style={styles.container}>
          <View style={styles.formContainer}>
            <View style={styles.headerContainer}>
              <Image
                style={styles.headerImage}
                source={Images.FH_logos}
                resizeMode="stretch"
              />
            </View>
            <Text style={styles.header}>Welcome to</Text>
            <View
              style={styles.imgContainer}
            >
              <Image
                style={{ height: responsiveHeight(7), width: responsiveWidth(85) }}
                source={Images.fil}
                resizeMode="stretch"
              />
            </View>
            <View style={styles.boxContainer}>
              {/* <View style={{ width: responsiveWidth(83) }}>
            <Text style={{ fontSize: responsiveFontSize(2.5), fontWeight: '600', color: 'black' }}>Your Country Name?</Text>
          </View> */}
              <View style={styles.boxContent2}>
                <ImageBackground
                  style={styles.inputContainer}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <TextInput
                    style={styles.input}
                    placeholder="Enter Your Country Name*"
                    placeholderTextColor={'black'}
                    value={country}
                    onChangeText={SetCountry}
                  />
                </ImageBackground>
              </View>
              {Countrypage ? (
                <Text
                  style={styles.countryPageText}
                >
                  {Countrypage}
                </Text>
              ) : null}

              {/* <View style={{ width: responsiveWidth(83) }}>
            <Text style={{ fontSize: responsiveFontSize(2.5), fontWeight: '600', color: 'black' }}>Your birth place?</Text>
          </View> */}
              <View style={styles.boxContent2}>
                <ImageBackground
                  style={styles.inputContainer}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <TextInput
                    style={styles.input}
                    placeholder="Enter Your Birth place*"
                    placeholderTextColor={'black'}
                    value={searchQuery1}
                    onChangeText={setSearchQuery1}
                  />
                </ImageBackground>
              </View>

              {birthPlaceError ? <Text style={styles.errorMessage}>{birthPlaceError}</Text> : null}

              {/* {!selectedAddress1 && searchQuery1.length > 0 && (
            <FlatList
              data={addresses1}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => handleSelectAddress1(item)}>
                  <Text style={styles.item}>{item.address}</Text>
                </TouchableOpacity>
              )}
            />
          )} */}

              {/* <View style={{ width: responsiveWidth(83) }}>
            <Text style={{ fontSize: responsiveFontSize(2.5), fontWeight: '600', color: 'black' }}>Your living place?</Text>
          </View> */}
              <View style={styles.boxContent2}>
                <ImageBackground
                  style={styles.inputContainer}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <TextInput
                    style={styles.input}
                    placeholder="Enter Your Living place*"
                    placeholderTextColor={'black'}
                    value={searchQuery2}
                    onChangeText={setSearchQuery2}
                  />
                </ImageBackground>
              </View>
              {livingPlaceError ? (
                <Text style={styles.errorMessage}>{livingPlaceError}</Text>
              ) : null}

              {/*{!selectedAddress2 && searchQuery2.length > 0 && (
            <FlatList
              data={addresses2}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => handleSelectAddress2(item)}>
                  <Text style={styles.item}>{item.address}</Text>
                </TouchableOpacity>
              )}
            />
          )} */}

              <View
                style={styles.backButton2}
              >
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                  <Text
                    style={styles.backText}
                  >
                    Back
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handlePressNav} style={styles.nextButton}>
                  <Text
                    style={styles.stepText}
                  >
                    STEP 4 OF 4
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
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  keyboardContainerStyle: {
    flex: 1
  },
  errorMessage: {
    color: 'red',
    right: responsiveWidth(20),
    bottom: responsiveHeight(1.8),
  },
  boxContent2: {
    height: responsiveHeight(8.3),
    width: responsiveWidth(86),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
    borderRadius: responsiveWidth(3.2),
    color: 'black',
    margin: 1,
  },
  backButton2: {
    flexDirection: 'row',
    margin: responsiveHeight(4),
    columnGap: responsiveWidth(23),
    marginTop: responsiveHeight(3),
  },
  backText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2)
  },
  stepText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2)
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
  item: {
    padding: 10,
    color: 'black',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    // borderWidth: 1,
  },
  formContainer: {
    width: '100%',

    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(3),
  },
  headerContainer: {
    height: responsiveHeight(22),
    width: responsiveWidth(35),
    bottom: responsiveHeight(1),
  },
  headerImage: {
    height: responsiveHeight(21),
    width: responsiveWidth(41),
    alignSelf: 'center',
  },
  header: {
    fontSize: responsiveFontSize(3.5),
    fontWeight: 'bold',
    color: '#00A2E8',
    fontFamily: 'ArianaVioleta-dz2K',
    textAlign: 'center',
  },
  imgContainer: {
    height: responsiveHeight(8),
    width: responsiveWidth(85),
    marginBottom: responsiveHeight(2),
    justifyContent: 'center',
    alignItems: 'center',
  },
  boxContainer: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  input: {
    height: responsiveHeight(6),
    borderColor: 'black',
    width: '90%',
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '500',
    paddingLeft: 0, // No space before user input
  },
  countryPageText: {
    color: 'red',
    right: responsiveWidth(18),
    bottom: responsiveHeight(1.8),
  },
  nextButton: {
    backgroundColor: '#00A2E8',
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    borderWidth: responsiveWidth(0.6),
    borderColor: 'black',
  },
  backButton: {
    backgroundColor: 'black',
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(6),
    width: responsiveWidth(30),
  },
  buttonText: {
    color: 'white',
    fontWeight: '500',
    fontSize: responsiveFontSize(2),
  },
  suggestionContainer: {
    borderRadius: 5,
    marginVertical: 5,
    maxHeight: windowHeight * 0.4,
  },
  suggestionContentContainer: {
    paddingBottom: 8,
  },
  suggestion: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    color: 'black',
  },
});
