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
const HelpAndSupport = () => {
  const { backgroundColor, color } = useContext(ThemeContext);
  const navigation = useNavigation();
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
          Help And Support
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
          onPress={() => navigation.navigate('Help_Department')}
        >
          <Text
            style={{
              color: color,
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Help Department
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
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
              top: responsiveHeight(1.6),
            }}
          >
            Support Department
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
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
          onPress={() => navigation.navigate('ReportMail')}
        >
          <Text
            style={{
              color: color,
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Report an Issue
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color={color} size={30} />
          </View>
        </TouchableOpacity>
        {/* <TouchableOpacity style={{ width: "97%", height: responsiveHeight(6), backgroundColor: "#3B3B3C", borderRadius: responsiveHeight(1), marginTop: responsiveHeight(1), alignSelf: "center", justifyContent: "center", }}>
          <Text style={{ color: "white", fontSize: responsiveFontSize(2.5), fontWeight: "700", left: responsiveWidth(3), top: responsiveHeight(1.6) }}>Terms & Policies</Text>
          <View style={{ justifyContent: "flex-start", alignItems: "flex-end", bottom: responsiveHeight(1.7) }}>
            <FeatherIcon
              name='chevron-right'
              color='white'
              size={30}
            />
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={{ width: "97%", height: responsiveHeight(6), backgroundColor: "#3B3B3C", borderRadius: responsiveHeight(1), marginTop: responsiveHeight(1), alignSelf: "center", justifyContent: "center", }}>
          <Text style={{ color: "white", fontSize: responsiveFontSize(2.5), fontWeight: "700", left: responsiveWidth(3), top: responsiveHeight(1.6) }}>Terms of Service</Text>
          <View style={{ justifyContent: "flex-start", alignItems: "flex-end", bottom: responsiveHeight(1.7) }}>
            <FeatherIcon
              name='chevron-right'
              color='white'
              size={30}
            />
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={{ width: "97%", height: responsiveHeight(6), backgroundColor: "#3B3B3C", borderRadius: responsiveHeight(1), marginTop: responsiveHeight(1), alignSelf: "center", justifyContent: "center", }}>
          <Text style={{ color: "white", fontSize: responsiveFontSize(2.5), fontWeight: "700", left: responsiveWidth(3), top: responsiveHeight(1.6) }}>Privacy Policies</Text>
          <View style={{ justifyContent: "flex-start", alignItems: "flex-end", bottom: responsiveHeight(1.7) }}>
            <FeatherIcon
              name='chevron-right'
              color='white'
              size={30}
            />
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={{ width: "97%", height: responsiveHeight(6), backgroundColor: "#3B3B3C", borderRadius: responsiveHeight(1), marginTop: responsiveHeight(1), alignSelf: "center", justifyContent: "center", }}>
          <Text style={{ color: "white", fontSize: responsiveFontSize(2.5), fontWeight: "700", left: responsiveWidth(3), top: responsiveHeight(1.6) }}>Cookies Policies</Text>
          <View style={{ justifyContent: "flex-start", alignItems: "flex-end", bottom: responsiveHeight(1.7) }}>
            <FeatherIcon
              name='chevron-right'
              color='white'
              size={30}
            />
          </View>
        </TouchableOpacity> */}
      </View>
    </View>
  );
};

export default HelpAndSupport;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
