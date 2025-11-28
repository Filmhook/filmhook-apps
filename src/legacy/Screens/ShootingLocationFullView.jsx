import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Linking,
  Alert,
  TextInput,
  FlatList,
  Dimensions,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Calendar } from 'react-native-calendars';
import { Ionicons } from '@react-native-vector-icons/ionicons';
// import Carousel from 'react-native-snap-carousel';
import FastImage from '@d11/react-native-fast-image'; // Recommended for better image performance

const { width: screenWidth } = Dimensions.get('window');
const ShootingLocationFullView = ({ route }) => {
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [startDates, setStartDate] = useState();
  const [endDates, setEndDate] = useState();
  const [finalendDates, finalsetEndDate] = useState();

  const showStartDatePickers = () => {
    setShowStartDatePicker(true);
  };

  const showEndDatePickers = () => {
    setShowEndDatePicker(true);
  };

  const hideStartDatePicker = () => {
    setShowStartDatePicker(false);
  };

  const hideEndDatePicker = () => {
    setShowEndDatePicker(false);
  };

  const handleStartDateSelect = date => {
    setStartDate(date.dateString);
    hideStartDatePicker();
  };

  const handleEndDateSelect = date => {
    setEndDate(date.dateString);

    hideEndDatePicker();
  };

  const {
    location,
    startDate,
    endDate,
    link,
    rate,
    refer,
    description,
    day,
    terms,
    filmcode,
    name,
    images, // array of images
  } = route.params;
  const carouselRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const renderItem = ({ item }) => (
    <FastImage
      source={{ uri: item.filePath }}
      style={styles.image}
      resizeMode={FastImage.resizeMode.cover}
    />
  );
  const [text, setText] = useState('Booking is Available on these Dates?');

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
                        autoplayInterval={3000}  // Auto-swipe every 3 seconds
                        onSnapToItem={(index) => setActiveIndex(index)}  // Update active dot index
                    />
                )} */}
        {/* Dots Indicator */}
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

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: responsiveHeight(1),
          paddingHorizontal: responsiveWidth(4),
          width: '100%',
        }}
      >
        <Text style={{ fontSize: responsiveFontSize(3), fontWeight: 'bold', color: 'black' }}>
          {location}
        </Text>

        <Text
          style={{
            width: responsiveWidth(20),
            borderRadius: responsiveWidth(2),
            backgroundColor: '#616161',
            textAlign: 'center',
            textAlignVertical: 'center',
            color: 'white',
            fontWeight: '800',
            paddingVertical: responsiveHeight(0.5),
          }}
        >
          ₹{rate} / {day}
        </Text>
      </View>

      <View style={{ width: responsiveWidth(100), marginTop: responsiveHeight(2) }}>
        <TouchableOpacity
          onPress={async () => {
            const supported = await Linking.canOpenURL(link);
            if (supported) {
              await Linking.openURL(link);
            } else {
              Alert.alert(`Your URL is Incorrect Please Check: ${link}`);
            }
          }}
        >
          <Text
            style={{
              color: 'blue',
              textDecorationLine: 'underline',
              fontSize: responsiveFontSize(2.5),
              marginHorizontal: responsiveWidth(4),
            }}
          >
            {link}
          </Text>
        </TouchableOpacity>

        <Text
          style={{
            marginHorizontal: responsiveWidth(4),
            color: 'black',
            marginTop: responsiveHeight(2),
          }}
        >
          <Text style={{ fontWeight: '800', color: 'black' }}>Description:</Text>
          {description}
        </Text>

        <Text
          style={{
            marginHorizontal: responsiveWidth(4),
            color: 'black',
            marginTop: responsiveHeight(2),
            fontWeight: '800',
            fontSize: responsiveFontSize(1.8),
            width: '90%',
          }}
        >
          Do's & Don'ts Apply:{terms}
        </Text>
        <View
          style={{
            flexDirection: 'row',
            marginTop: responsiveHeight(1),
            marginHorizontal: responsiveWidth(4),
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: 'blue',
              fontWeight: '800',
              fontSize: responsiveFontSize(1.8),
              width: '90%',
              textAlign: 'left', // Align to the left regardless of language
              writingDirection: 'ltr', // Force left-to-right direction
            }}
          >
            {name}
          </Text>
        </View>

        {/* <Text style={{ marginHorizontal: responsiveWidth(4), color: 'blue', width: responsiveWidth(40), fontWeight: "700", textDecorationLine: 'underline', marginTop: responsiveHeight(2), fontSize: responsiveFontSize(2) }}>kjnj{refer}</Text> */}
      </View>

      {/* Add other details you want to display */}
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
    marginBottom: responsiveHeight(1), // Add space between message text and TextInput
  },
  messageHeaderText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: 'black',
    marginLeft: responsiveWidth(2), // Space between icon and text
  },
  textInput: {
    width: '100%',
    fontSize: responsiveFontSize(2),
    backgroundColor: 'lightgray',
    borderRadius: responsiveHeight(2),
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(2),
    marginBottom: responsiveHeight(2),
  },
  sendButton: {
    backgroundColor: 'blue',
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
    height: screenWidth * 0.8, // Adjust height as needed
  },
  image: {
    width: '100%',
    height: '100%',
  },
  dotContainer: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 10, // Position dots slightly above the bottom
    alignSelf: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ffffff',
    marginHorizontal: 3,
  },
});

export default ShootingLocationFullView;
