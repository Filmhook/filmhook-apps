import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Feather from '@react-native-vector-icons/feather';

const Market_Place = () => {
  return (
    <View style={styles.container}>
      <View
        style={styles.mainContainer}
      >
        <Text
          style={styles.marketPlace}
        >
          Market Place
        </Text>
      </View>
      <View>
        <TouchableOpacity
          style={styles.bookingBox}
        >
          <Text
            style={styles.bookingText}
          >
            Booking Issue
          </Text>
          <View
            style={styles.bookingArrow}
          >
            <Feather name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.paymentBox}
        >
          <Text
            style={styles.paymentText}
          >
            Payment Issue
          </Text>
          <View
            style={styles.bookingArrow}
          >
            <Feather name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.fixBox}
        >
          <Text
            style={styles.problemText}
          >
            Fix a Problem
          </Text>
          <View
          style={styles.bookingArrow}
          >
            <Feather name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
        style={styles.fixBox}
        >
          <Text
          style={styles.problemText}
          >
            Get Location Verified
          </Text>
          <View
          style={styles.bookingArrow}
          >
            <Feather name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
        style={styles.fixBox}
        >
          <Text
          style={styles.problemText}
          >
            Get Location Verified
          </Text>
          <View
          style={styles.bookingArrow}
          >
            <Feather name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
        style={styles.fixBox}
        >
          <Text
          style={styles.problemText}
          >
            Report a Problem
          </Text>
          <View
          style={styles.bookingArrow}
          >
            <Feather name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Market_Place;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mainContainer: {
    width: '98%',
    height: responsiveHeight(9),
    backgroundColor: '#3B3B3C',
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(0.2),
    justifyContent: 'center',
    left: responsiveWidth(1),
  },
  marketPlace: {
    color: 'white',
    fontSize: responsiveFontSize(3.5),
    fontWeight: '900',
    height: responsiveHeight(8),
    left: responsiveWidth(3),
    top: responsiveHeight(1),
  },
  bookingBox: {
    width: '97%',
    height: responsiveHeight(6),
    backgroundColor: '#3B3B3C',
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
    justifyContent: 'center',
  },
  bookingText: {
    color: 'white',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    left: responsiveWidth(3),
    top: responsiveHeight(1.6),
  },
  bookingArrow: {
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    bottom: responsiveHeight(1.7),
  },
  paymentBox: {
    width: '97%',
    height: responsiveHeight(6),
    backgroundColor: '#3B3B3C',
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
    justifyContent: 'center',
  },
  paymentText: {
    color: 'white',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    left: responsiveWidth(3),
    top: responsiveHeight(1.6),
  },
  fixBox: {
    width: '97%',
    height: responsiveHeight(6),
    backgroundColor: '#3B3B3C',
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
    justifyContent: 'center',
  },
  problemText: {
    color: 'white',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    left: responsiveWidth(3),
    top: responsiveHeight(1.6),
  }
});
