import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  ImageBackground,
  Linking,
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
// import Carousel from 'react-native-snap-carousel';
import FastImage from '@d11/react-native-fast-image';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';
import { useNavigation } from '@react-navigation/native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
const { width: screenWidth } = Dimensions.get('window');

const DetailsScreen = ({ route }) => {
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [startDates, setStartDate] = useState(null);
  const [endDates, setEndDate] = useState(null);
  const [text, setText] = useState('Booking is Available on these Dates?');
  const navigating = useNavigation();

  const {
    location,
    rate,
    day,
    link,
    description,
    terms,
    name,
    images,
    userId,
    startDate,
    endDate,
    placeName,
  } = route.params;
  console.log('placename', placeName);
  const carouselRef = useRef(null);
  const navigation = useNavigation();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    // Set initial dates if passed in the route parameters
    if (startDate) setStartDate(startDate);
    if (endDate) setEndDate(endDate);
  }, [startDate, endDate]);

  const renderItem = ({ item }) => (
    <FastImage
      source={{ uri: item.filePath }}
      style={styles.image}
      resizeMode={FastImage.resizeMode.cover}
    />
  );

  // Update text only when both start and end dates are selected
  useEffect(() => {
    if (startDates && endDates) {
      setText(`Booking is Available from ${startDates} to ${endDates}`);
    } else if (startDates || endDates) {
      setText('Please select both start and end dates.');
    } else {
      setText('Booking is Available on these Dates?');
    }
  }, [startDates, endDates]);

  const handleStartDateConfirm = date => {
    const formattedDate = date.toISOString().split('T')[0];
    setStartDate(formattedDate);
    setShowStartDatePicker(false);
    setShowEndDatePicker(true); // Open end date picker after selecting start date
  };

  const handleEndDateConfirm = date => {
    const formattedDate = date.toISOString().split('T')[0];
    if (startDates && new Date(formattedDate) < new Date(startDates)) {
      alert('End date should be after start date');
    } else {
      setEndDate(formattedDate);
      setShowEndDatePicker(false);
    }
  };

  const handleSendMessage = async () => {
    if (!text) {
      alert('Please fill in all required fields.');
      return;
    }

    const formData = new FormData();
    formData.append('shootingLocationReceiverId', userId);
    formData.append('message', text);
    formData.append('shootingLocationStartTime', startDates || '');
    formData.append('shootingLocationEndTime', endDates || '');

    try {
      const response = await privateAPI.post(
        '/marketPlaceChat/saveShootingLocationChat',
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        },
      );

      if (response.status === 200) {
        Alert.alert('Success', 'Message send successfully');
        console.log('Message sent successfully:', response.data);
        setText('');
        setStartDate(null);
        setEndDate(null);
        Alert.alert('Success', 'Message Send Successfully');
      } else {
        console.log('Failed to send message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  handleLink = () => {
    Linking.openURL(link);
  };

  return (
    <ScrollView style={{ flex: 1 }}>
      <View style={styles.carouselContainer}>
        {/* {images && images.length > 0 && (
                    <Carousel
                        ref={carouselRef}
                        data={images}
                        sliderWidth={screenWidth}
                        itemWidth={screenWidth}
                        renderItem={renderItem}
                        loop={true}
                        autoplay={true}
                        autoplayInterval={3000}
                        onSnapToItem={(index) => setActiveIndex(index)}
                    />
                )} */}
        {images.length > 1 && (
          <View style={styles.dotContainer}>
            {images.map((_, index) => (
              <View
                key={index}
                style={[styles.dot, { opacity: activeIndex === index ? 1 : 0.3 }]}
              />
            ))}
          </View>
        )}
      </View>

      <View style={styles.detailsContainer}>
        <Text style={styles.locationText}>{location}</Text>
        <Text style={styles.rateText}>
          ₹{rate} / {day}
        </Text>
      </View>

      {/* <TouchableOpacity onPress={async () => {
                const supported = await Linking.canOpenURL(link);
                if (supported) {
                    await Linking.openURL(link);
                } else {
                    Alert.alert(`Your URL is Incorrect Please Check: ${link}`);
                }
            }}>
                <Text style={styles.linkText}>{link}</Text>
            </TouchableOpacity> */}
      <Text
        style={{
          fontSize: responsiveFontSize(2),
          fontWeight: '600',
          color: 'black',
          marginLeft: responsiveWidth(2),
          paddingVertical: responsiveHeight(1),
        }}
      >
        {' '}
        Owner information
      </Text>
      <TouchableOpacity
        style={styles.sellerInfo}
        onPress={() => navigation.navigate('UserProfile', { userId: userId, userName: name })}
      >
        <Text style={styles.sellerName}>{name}</Text>
      </TouchableOpacity>

      <Text style={styles.descriptionText}>
        <Text style={styles.boldText}>Description:</Text> {description}
      </Text>

      <Text style={styles.termsText}>Do's & Don'ts Apply: {terms}</Text>

      <Text style={styles.bookingText}>Select your Booking Dates</Text>

      <View style={styles.dateSelection}>
        <TouchableOpacity onPress={() => setShowStartDatePicker(true)} style={styles.dateButton}>
          <MaterialDesignIcons name="calendar-outline" size={20} color="blue" style={styles.icon} />
          <Text style={styles.dateText}>{startDates || 'Select Start Date'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setShowEndDatePicker(true)} style={styles.dateButton}>
          <MaterialDesignIcons name="calendar-outline" size={20} color="blue" style={styles.icon} />
          <Text style={styles.dateText}>{endDates || 'Select End Date'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.inputContainer}>
        <View style={styles.messageHeader}>
          <MaterialDesignIcons name="chatbubble-outline" size={responsiveFontSize(3)} color="black" />
          <Text style={styles.messageHeaderText}>Send Owner a message</Text>
        </View>
        <TextInput
          value={text}
          onChangeText={setText}
          style={styles.textInput}
          placeholder="Type your message here"
          multiline
        />
        <TouchableOpacity style={styles.sendButton} onPress={handleSendMessage}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>

      <DateTimePickerModal
        isVisible={showStartDatePicker}
        mode="date"
        onConfirm={handleStartDateConfirm}
        onCancel={() => setShowStartDatePicker(false)}
      />

      <DateTimePickerModal
        isVisible={showEndDatePicker}
        mode="date"
        onConfirm={handleEndDateConfirm}
        onCancel={() => setShowEndDatePicker(false)}
        minimumDate={startDates ? new Date(startDates) : new Date()}
      />

      <View
        style={{
          marginTop: responsiveHeight(1),
          marginHorizontal: responsiveWidth(4),
          marginBottom: responsiveHeight(2),
        }}
      >
        <Text style={{ fontSize: responsiveFontSize(2), color: 'black', fontWeight: '800' }}>
          MeetUp Reference
        </Text>
        <TouchableOpacity
          style={{
            width: responsiveHeight(40),
            height: responsiveHeight(7),
            marginRight: responsiveWidth(2),
            borderRadius: responsiveHeight(2),
            justifyContent: 'center',
            alignItems: 'center',
          }}
          onPress={() => handleLink()}
        >
          <ImageBackground
            source={Images.Screenshot}
            style={{
              width: responsiveHeight(40),
              height: responsiveHeight(7),
              marginRight: responsiveWidth(2),
              borderRadius: responsiveHeight(2),
              marginTop: responsiveHeight(1),
              justifyContent: 'center',
              alignItems: 'center',
              flexDirection: 'row', // Make sure to use row direction to align icon and text horizontally
            }}
            imageStyle={{ borderRadius: responsiveHeight(2) }}
          >
            <FontAwesome
              name="map-marker"
              size={responsiveFontSize(2.5)}
              color="blue"
              style={{ marginRight: responsiveWidth(2) }}
            />
            <Text style={{ fontSize: responsiveFontSize(2.5), color: 'black', fontWeight: 'bold' }}>
              {placeName}
            </Text>
          </ImageBackground>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  calendar: {
    borderWidth: 2,
    bottom: responsiveHeight(40),
    borderColor: '#ccc',
    borderRadius: 5,
  },
  inputContainer: {
    borderWidth: 1,
    width: responsiveWidth(90),
    marginHorizontal: responsiveWidth(4),
    marginVertical: responsiveHeight(1),
    borderRadius: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(2),
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
  },
  messageHeaderText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: 'black',
    marginLeft: responsiveWidth(2),
  },
  textInput: {
    fontSize: responsiveFontSize(2),
    paddingVertical: 10,
    maxHeight: 100,
    backgroundColor: 'lightgray',
    borderRadius: responsiveHeight(2.3),
    paddingLeft: responsiveWidth(3),
    width: '90%',
    marginBottom: responsiveHeight(1),
  },
  sendButton: {
    backgroundColor: '#00A2E8',
    borderRadius: responsiveHeight(1),
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(5),
    alignSelf: 'flex-end',
  },
  sendText: {
    color: 'white',
    fontSize: responsiveFontSize(2),
  },
  carouselContainer: {
    width: screenWidth,
    height: screenWidth * 0.8,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  dotContainer: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'white',
    marginHorizontal: 4,
  },
  detailsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(4),
    width: responsiveWidth(90),
    alignSelf: 'center',
  },
  locationText: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    color: 'black',
  },
  rateText: {
    fontSize: responsiveFontSize(2.2),
    color: 'black',
    fontWeight: 'bold',
  },
  linkText: {
    color: 'blue',
    fontSize: responsiveFontSize(2),
    paddingHorizontal: responsiveWidth(4),
    marginVertical: responsiveHeight(1),
  },
  descriptionText: {
    fontSize: responsiveFontSize(1.8),
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1),
    color: 'black',
  },
  termsText: {
    fontSize: responsiveFontSize(1.7),
    color: 'black',
    paddingHorizontal: responsiveWidth(4),
  },
  boldText: {
    fontWeight: '600',
  },
  sellerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(4),
  },
  sellerImage: {
    width: responsiveWidth(8),
    height: responsiveWidth(8),
    borderRadius: responsiveWidth(4),
    marginRight: responsiveWidth(3),
  },
  sellerName: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: 'black',
  },
  bookingText: {
    fontSize: responsiveFontSize(2.1),
    color: 'black',
    fontWeight: '600',
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1),
  },
  dateSelection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: responsiveWidth(4),
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(2),
    borderWidth: 1,
    borderRadius: responsiveHeight(2.3),
    height: responsiveHeight(5),
    backgroundColor: 'lightgray',
    marginBottom: responsiveHeight(1),
  },
  dateIcon: {
    width: responsiveWidth(5),
    height: responsiveWidth(5),
    marginRight: responsiveWidth(2),
  },
  dateText: {
    fontSize: responsiveFontSize(1.8),
    color: 'black',
  },
  icon: {
    marginRight: 5,
  },
});

export default DetailsScreen;
