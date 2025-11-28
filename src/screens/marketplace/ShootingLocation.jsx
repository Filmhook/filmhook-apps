import React, { useCallback, useEffect, useState, useRef, useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
  Alert,
  Animated,
  Easing,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import privateApi from '../../api/privateAPI';
import { blue } from 'react-native-reanimated/lib/typescript/reanimated2/Colors';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { AntDesign } from '@react-native-vector-icons/ant-design';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import FastImage from '@d11/react-native-fast-image';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from '../../../src/constants/assetsImports';
const ShootingLocationPage = () => {
  const [searchText, setSearchText] = useState('');
  const [filteredData, setFilteredData] = useState([]);
  const [locationDates, setLocationDates] = useState({});
  const [responseData, setResponseData] = useState([]);
  const navigation = useNavigation();
  const { backgroundColor, color: textColor, borderColor } = useContext(ThemeContext);
  useEffect(() => {
    const fetchUserPost = async () => {
      try {
        const response = await privateApi.get('marketPlace/getShootingLocation?flag=0');
        console.log('Fetched User Post');
        console.log('Post data for ShootingLocation place:', response.data.body.data);

        // Filter out items with fileOutputWebModel as null
        const filteredData = response.data.body.data.filter(
          item => item.fileOutputWebModel !== null,
        );

        // Logging filmHookCode for each filtered item
        filteredData.forEach(item => {
          // console.log('FilmHookCode:', item.filmHookCode);
        });
        setResponseData(filteredData.reverse());
        setFilteredData(filteredData);
      } catch (error) {
        console.log('Fetching failed in user post', error);
        if (error.response) {
          console.log('Server responded with error status:', error.response.status);
          console.log('Response data:', error.response.data);
        } else if (error.request) {
          console.log('No response received from server');
        } else {
          console.log('Error setting up the request:', error.message);
        }
      }
    };

    fetchUserPost();
  }, []);

  const handleSearch = text => {
    setSearchText(text);
    const filteredData = responseData.filter(
      item =>
        item.shootingLocationName.toLowerCase().includes(text.toLowerCase()) ||
        item.name.toLowerCase().includes(text.toLowerCase()),
    );
    setFilteredData(filteredData);
  };

  const navigateToDetails = item => {
    navigation.navigate('DetailsScreen', {
      location: item.shootingLocationName,
      startDate: locationDates[item.shootingLocationId]?.startDate,
      endDate: locationDates[item.shootingLocationId]?.endDate,
      images: item.fileOutputWebModel || [], // Pass the entire array of images
      link: item.locationUrl,
      rate: item.cost,
      refer: item.terms,
      description: item.shootingLocationDescription,
      day: item.hourMonthDay,
      terms: item.shootingTermsAndCondition,
      filmcode: item.filmHookCode,
      name: item.name,
      userId: item.userId, // Pass only the userId of the clicked item
      placeName: item.placeName,
    });
  };

  const [selectedLocationId, setSelectedLocationId] = useState(null);
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [isStartDate, setIsStartDate] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const handleStartDatePress = locationId => {
    setSelectedLocationId(locationId);
    setIsStartDate(true);
    setDatePickerVisibility(true);
  };

  const handleEndDatePress = locationId => {
    if (startDate !== '') {
      setSelectedLocationId(locationId);
      setIsStartDate(false);
      setDatePickerVisibility(true);
    } else {
      Alert.alert('Please select the start date first.');
    }
  };

  const colorAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const startAnimation = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(colorAnimation, {
            toValue: 1,
            duration: 1000,
            easing: Easing.linear,
            useNativeDriver: false,
          }),
          Animated.timing(colorAnimation, {
            toValue: 0,
            duration: 1000,
            easing: Easing.linear,
            useNativeDriver: false,
          }),
        ]),
      ).start();
    };

    startAnimation();
  }, []);

  const color = colorAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['#FF0000', '#0000FF'], // Red to Blue
  });

  const handleConfirm = date => {
    const formattedDate = date.toISOString().split('T')[0]; // Format date to 'YYYY-MM-DD'
    const newLocationDates = { ...locationDates };

    if (isStartDate) {
      newLocationDates[selectedLocationId] = { startDate: formattedDate };
      setStartDate(formattedDate);
      setEndDate('');
    } else {
      newLocationDates[selectedLocationId].endDate = formattedDate;
      setEndDate(formattedDate);
    }

    setLocationDates(newLocationDates);
    setDatePickerVisibility(false);
  };
  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          columnGap: responsiveWidth(1),
          marginTop: responsiveHeight(1),
        }}
      >
        <View style={styles.searchBar}>
          <Icon name="search" size={20} color="gray" style={styles.icon} />
          <TextInput
            style={[styles.input, { fontSize: 18 }]}
            placeholder="Search Locations"
            placeholderTextColor="gray"
            onChangeText={handleSearch}
            value={searchText}
          />
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('ShootingLocationList')}
          // onPress={() => navigation.navigate('ShootingLocationChatList')}
          style={styles.chatIconContainer}
        >
          <AntDesign name="message1" size={30} color="#00A2E8" />
        </TouchableOpacity>

        <TouchableOpacity
          // onPress={() => navigation.navigate('ServiceNameScreen')}
          onPress={() => navigation.navigate('AgreeToListLocation')}
          style={styles.floatingButton}
        >
          <Animated.Text
            style={{
              color: color,
              fontSize: responsiveFontSize(1.7),
              fontWeight: 'bold',
              width: responsiveWidth(20),
              textAlign: 'center',
            }}
          >
            List New Property here!
          </Animated.Text>
          <View
            style={{
              height: responsiveHeight(5),
              width: responsiveWidth(10),
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <FastImage
              source={Images.write_icon_148501_removebg}
              style={styles.floatingButtonIcon}
              resizeMode={FastImage.resizeMode.contain}
            />
          </View>
        </TouchableOpacity>
      </View>

      <View>
        <View
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            height: '95%',
          }}
        >
          <FlatList
            data={Array.isArray(filteredData) ? filteredData : []}
            renderItem={({ item }) => (
              <View style={styles.itemContainer}>
                <TouchableOpacity onPress={() => navigateToDetails(item)}>
                  <View style={styles.imageStyle}>
                    {item.fileOutputWebModel &&
                      Array.isArray(item.fileOutputWebModel) &&
                      item.fileOutputWebModel[0] && (
                        <Image
                          source={{ uri: item.fileOutputWebModel[0].filePath }}
                          style={styles.imageStyle}
                        />
                      )}
                    <View
                      style={{
                        width: responsiveWidth(70),
                        top: responsiveHeight(1),
                        left: responsiveWidth(5),
                      }}
                    >
                      <Text style={{ color: '#00A2E8', fontWeight: 'bold' }}>
                        {item.filmHookCode ? item.filmHookCode : 'N/A'}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
                <View style={styles.itemContainerDetails}>
                  <Text style={styles.locationName}>{item.shootingLocationName}</Text>

                  <TouchableOpacity
                    onPress={async () => {
                      const supported = await Linking.canOpenURL(item.locationUrl);
                      if (supported) {
                        await Linking.openURL(item.locationUrl);
                      } else {
                        Alert.alert(`Your URL is Incorrect Please Check: ${item.locationUrl}`);
                      }
                    }}
                  >
                    <Text
                      style={{
                        color: '#00A2E8',
                        textDecorationLine: 'underline',
                      }}
                    >
                      {item.locationUrl}
                    </Text>
                  </TouchableOpacity>
                  <Text style={{ color: 'red', fontWeight: '500' }}>Select your Booking Dates</Text>
                  <View
                    style={{
                      flexDirection: 'row',
                      marginTop: responsiveHeight(1),
                      columnGap: responsiveWidth(1),
                    }}
                  >
                    <View
                      style={{
                        width: responsiveWidth(22.5),
                        height: responsiveHeight(4),
                        borderWidth: 1,
                        borderRadius: responsiveWidth(3),
                        borderColor: 'black',
                        flexDirection: 'row',
                        alignItems: 'center',
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => handleStartDatePress(item.shootingLocationId)}
                        style={{ flexDirection: 'row', alignItems: 'center' }}
                      >
                        {/* <Image
                          source={require('../../Assets/AllSearch_Icon_And_Fonts/book.png')}

                          style={{
                            width: responsiveWidth(5),
                            height: responsiveHeight(2),
                          }}
                        />*/}
                        {locationDates[item.shootingLocationId]?.startDate && (
                          <Text
                            style={{
                              width: responsiveWidth(16),
                              fontSize: responsiveFontSize(1.5),
                              color: 'black',
                              // bottom: responsiveHeight(1),
                            }}
                          >
                            {locationDates[item.shootingLocationId].startDate}
                          </Text>
                        )}
                      </TouchableOpacity>
                    </View>

                    <View
                      style={{
                        width: responsiveWidth(22.5),
                        height: responsiveHeight(4),
                        borderWidth: 1,
                        borderRadius: responsiveWidth(3),
                        borderColor: 'black',
                        flexDirection: 'row',
                        alignItems: 'center',
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => handleEndDatePress(item.shootingLocationId)}
                        style={{ flexDirection: 'row', alignItems: 'center' }}
                      >
                        <Image
                          source={Images.BookingNew}
                          style={{
                            width: responsiveWidth(5),
                            height: responsiveHeight(2),
                          }}
                        />
                        {locationDates[item.shootingLocationId]?.endDate && (
                          <Text
                            style={{
                              width: responsiveWidth(16),
                              height: responsiveHeight(4),
                              fontSize: responsiveFontSize(1.5),
                              color: 'black',
                              top: responsiveFontSize(1),
                            }}
                          >
                            {locationDates[item.shootingLocationId].endDate}
                          </Text>
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View
                    style={{
                      flexDirection: 'row',
                      columnGap: responsiveWidth(5),
                    }}
                  >
                    <Text
                      style={{
                        width: responsiveWidth(25),
                        height: responsiveHeight(3),
                        borderRadius: responsiveWidth(2),
                        backgroundColor: '#616161',
                        textAlign: 'center',
                        textAlignVertical: 'center',
                        marginTop: responsiveHeight(1),
                        color: 'white',
                        fontWeight: '800',
                      }}
                    >
                      ₹{item.cost}k/{item.hourMonthDay}
                    </Text>

                    <TouchableOpacity onPress={() => navigateToDetails(item)}>
                      <Text
                        style={{
                          width: responsiveWidth(18),
                          height: responsiveHeight(5),
                          borderRadius: responsiveWidth(3),
                          backgroundColor: '#00A2E8',
                          textAlign: 'center',
                          textAlignVertical: 'center',
                          marginTop: responsiveHeight(3),
                          color: 'white',
                          fontWeight: '800',
                          fontSize: responsiveFontSize(2.3),
                          right: responsiveHeight(2),
                        }}
                      >
                        Next
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* <Text
                      style={{
                        color: 'blue',
                        width: responsiveWidth(40),
                        right: responsiveWidth(45),
                        fontWeight: '700',
                        textDecorationLine: 'underline',
                      }}>
                      {item.refer}
                    </Text> */}
                </View>
              </View>
            )}
            keyExtractor={item => item.shootingLocationId.toString()} // Ensure unique key
          />
        </View>
      </View>
      <TouchableOpacity
        onPress={() => navigation.navigate('AgreeToListLocation')}
        style={styles.floatingButton}
      >
        <Image source={Images.write_icon_148501_removebg} style={styles.floatingButtonIcon} />
      </TouchableOpacity>

      <DateTimePickerModal
        isVisible={isDatePickerVisible}
        mode="date"
        onConfirm={handleConfirm}
        onCancel={() => setDatePickerVisibility(false)}
        minimumDate={!isStartDate && startDate ? new Date(startDate) : undefined} // Set minimumDate to startDate for end date picker
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  hr_tag: {
    borderBottomWidth: responsiveWidth(1.5),
    borderBottomColor: '#D7D7D7',
    marginVertical: responsiveHeight(0.5),
  },
  floatingButton: {
    borderRadius: responsiveWidth(2),
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    height: '99%',
    flexDirection: 'row',
    width: '30%',
  },
  floatingButtonIcon: {
    height: responsiveHeight(4),
    width: responsiveWidth(9),
  },
  calendar: {
    borderWidth: 2,
    bottom: '140%',
    borderColor: '#ccc',
    borderRadius: 5,
  },
  imageStyle: {
    width: responsiveWidth(43),
    height: responsiveHeight(20),
    resizeMode: 'stretch',
    borderRadius: responsiveWidth(5),
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    height: responsiveHeight(5.5),
    width: '53%',
    borderRadius: responsiveWidth(2),
    paddingHorizontal: 10,
    backgroundColor: 'lightgray',
  },
  icon: {
    marginRight: responsiveWidth(2),
  },
  input: {
    color: 'black',
  },
  itemContainerDetails: {
    width: responsiveWidth(45),
    marginLeft: responsiveWidth(2),
  },
  itemContainer: {
    flexDirection: 'row',
    backgroundColor: '#f9f9f9',
    padding: 10,
    marginBottom: 10,
    width: responsiveWidth(95),
    borderRadius: 5,
    marginBottom: responsiveWidth(2),
    // borderBottomWidth: responsiveWidth(1.5),
    borderBottomColor: '#D7D7D7',
    marginVertical: responsiveHeight(0.5),
  },
  locationName: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: 'bold',
    marginBottom: responsiveHeight(1),
    color: 'black',
  },
  imageContainer: {
    width: responsiveWidth(43),
    height: responsiveHeight(20),
    borderRadius: responsiveWidth(5),
  },
  chatIconContainer: {
    backgroundColor: 'white',
    borderRadius: responsiveWidth(2),
    padding: 8,
    elevation: 5,
    shadowColor: '#000',
  },
});

export default ShootingLocationPage;
