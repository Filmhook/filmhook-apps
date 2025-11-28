import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';

const Shooting_location = () => {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <View
        style={{
          width: '98%',
          height: responsiveHeight(9),
          backgroundColor: '#3B3B3C',
          borderRadius: responsiveHeight(1),
          marginTop: responsiveHeight(0.2),
          justifyContent: 'center',
          left: responsiveWidth(1),
        }}
      >
        <Text
          style={{
            color: 'white',
            fontSize: responsiveFontSize(3.5),
            fontWeight: '900',
            height: responsiveHeight(8),
            left: responsiveWidth(3),
            top: responsiveHeight(1),
          }}
        >
          Shooting locati
        </Text>
      </View>
      <View>
        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor: '#3B3B3C',
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              color: 'white',
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Booking Issue
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor: '#3B3B3C',
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              color: 'white',
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Payment Issue
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor: '#3B3B3C',
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              color: 'white',
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Fix a Problem
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor: '#3B3B3C',
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              color: 'white',
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Get Location Verified
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor: '#3B3B3C',
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              color: 'white',
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Get Location Verified
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor: '#3B3B3C',
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              color: 'white',
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Report a Problem
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color="white" size={30} />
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
});
