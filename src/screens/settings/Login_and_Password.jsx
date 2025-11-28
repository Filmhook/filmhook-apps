import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useContext, useEffect, useState } from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeContext } from '../../theme/ThemeProvider';

const Login_and_Password = () => {
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const { backgroundColor, color } = useContext(ThemeContext);

  useEffect(() => {
    const fetchEmail = async () => {
      try {
        const storedEmail = await AsyncStorage.getItem('mail');
        if (storedEmail !== null) {
          setEmail(storedEmail);
        }
      } catch (error) {
        console.error('Failed to fetch email from AsyncStorage', error);
      }
    };

    fetchEmail();
  }, []);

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
          Login and Password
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
            Email
          </Text>
          <Text
            style={{
              color: color,
              fontSize: responsiveFontSize(2),
              fontWeight: '400',
              left: responsiveWidth(35),
            }}
          >
            {email}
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
            Password
          </Text>
          <Text
            style={{
              color: color,
              fontSize: responsiveFontSize(2),
              fontWeight: '400',
              left: responsiveWidth(35),
            }}
          >
            *************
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

export default Login_and_Password;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
