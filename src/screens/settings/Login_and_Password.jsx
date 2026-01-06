import { StyleSheet, TouchableOpacity } from 'react-native';
import React, { useContext, useEffect, useState } from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Feather } from '@react-native-vector-icons/feather';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Text, View } from '../../components/themed';

const Login_and_Password = () => {
  const [email, setEmail] = useState('');
  const { color } = useContext(ThemeContext);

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
    <View style={styles.container}>
      <View
        style={styles.mainContainer}
      >
        <Text
          style={styles.loginText}
        >
          Login and Password
        </Text>
      </View>
      <View>
        <TouchableOpacity
          style={styles.emailBox}
        >
          <Text
            style={styles.emailText}
          >
            Email
          </Text>
          <Text
            style={styles.email}
          >
            {email}
          </Text>
          <View
            style={styles.arrowBtn}
          >
            <Feather name="chevron-right" color={color} size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.passwordTouch}
        >
          <Text
            style={styles.passwordText}
          >
            Password
          </Text>
          <Text
            style={styles.starBtn}
          >
            *************
          </Text>
          <View
          style={styles.arrowBtn}
          >
            <Feather name="chevron-right" color={color} size={30} />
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
  mainContainer: {
    width: '98%',
    height: responsiveHeight(9),
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(0.2),
    justifyContent: 'center',
    left: responsiveWidth(1),
  },
  loginText: {
    fontSize: responsiveFontSize(3.5),
    fontWeight: '900',
    height: responsiveHeight(8),
    left: responsiveWidth(3),
    top: responsiveHeight(1),
  },
  emailBox: {
    width: '97%',
    height: responsiveHeight(6),
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
    justifyContent: 'center',
  },
  emailText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    left: responsiveWidth(3),
    top: responsiveHeight(3),
  },
  email: {
    fontSize: responsiveFontSize(2),
    fontWeight: '400',
    left: responsiveWidth(35),
  },
  arrowBtn: {
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    bottom: responsiveHeight(3),
  },
  passwordTouch: {
    width: '97%',
    height: responsiveHeight(6),
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
    justifyContent: 'center',
  },
  passwordText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    left: responsiveWidth(3),
    top: responsiveHeight(3),
  },
  starBtn: {
    fontSize: responsiveFontSize(2),
    fontWeight: '400',
    left: responsiveWidth(35),
  }
});
