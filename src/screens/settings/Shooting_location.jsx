import { StyleSheet } from 'react-native';
import React from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Feather } from '@react-native-vector-icons/feather';
import { Text, TouchableOpacity, View } from '../../components/themed';

const Shooting_location = () => {

  return (
    <View style={styles.container}>
      <View
        style={styles.shootingLocationDiv}
      >
        <Text
          style={styles.shootingLocationHeading}
        >
          Shooting location
        </Text>
      </View>
      <View>
        <TouchableOpacity
          style={styles.bookingDiv}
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
          style={styles.paymentDiv}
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
          style={styles.problemBoox}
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
          style={styles.locationDiv}
        >
          <Text
            style={styles.locationText}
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
          style={styles.locationDiv}
        >
          <Text
            style={styles.locationText}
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
          style={styles.locationDiv}
        >
          <Text
            style={styles.locationText}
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

export default Shooting_location;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  shootingLocationDiv: {
    width: '98%',
    height: responsiveHeight(9),
    backgroundColor: '#3B3B3C',
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(0.2),
    justifyContent: 'center',
    left: responsiveWidth(1),
  },
  shootingLocationHeading: {
    color: 'white',
    fontSize: responsiveFontSize(3.5),
    fontWeight: '900',
    height: responsiveHeight(8),
    left: responsiveWidth(3),
    top: responsiveHeight(1),
  },
  bookingDiv: {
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
  paymentDiv: {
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
  problemBoox: {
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
  },
  locationDiv: {
    width: '97%',
    height: responsiveHeight(6),
    backgroundColor: '#3B3B3C',
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
    justifyContent: 'center',
  },
  locationText: {
    color: 'white',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    left: responsiveWidth(3),
    top: responsiveHeight(1.6),
  }
});
