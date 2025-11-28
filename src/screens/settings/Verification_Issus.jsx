import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useContext } from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
import { ThemeContext } from '../../theme/ThemeProvider';
const Verification_Issus = () => {
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);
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
          Verification Issue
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
              top: responsiveHeight(3),
            }}
          >
            Step 1
          </Text>
          <Text
            style={{
              color: color,
              fontSize: responsiveFontSize(2),
              fontWeight: '400',
              left: responsiveWidth(3),
              left: responsiveWidth(35),
            }}
          >
            id did not match
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(3),
            }}
          >
            <FeatherIcon name="chevron-right" color={color} size={30} />
          </View>
        </TouchableOpacity>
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
              top: responsiveHeight(3),
            }}
          >
            Step 2{' '}
          </Text>
          <Text
            style={{
              color: color,
              fontSize: responsiveFontSize(2),
              fontWeight: '400',
              left: responsiveWidth(3),
              left: responsiveWidth(35),
            }}
          >
            id did not match
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(3),
            }}
          >
            <FeatherIcon name="chevron-right" color={color} size={30} />
          </View>
        </TouchableOpacity>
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
              top: responsiveHeight(3),
            }}
          >
            Step 2(a)
          </Text>
          <Text
            style={{
              color: color,
              fontSize: responsiveFontSize(1.8),
              fontWeight: '400',
              left: responsiveWidth(3),
              left: responsiveWidth(27),
            }}
          >
            Refer your Known account by there id
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(3),
            }}
          >
            <FeatherIcon name="chevron-right" color={color} size={30} />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Verification_Issus;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
