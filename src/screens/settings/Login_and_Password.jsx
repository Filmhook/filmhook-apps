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
          <View style={{ flexDirection: 'row', alignItems: 'center', width: '70%' }}>

            <Text
              style={styles.emailText}
            >
              Email:
            </Text>
            <Text
              style={styles.email}
            >
              {email}
            </Text>
          </View>

          <Feather name="chevron-right" color={color} size={30} />

        </TouchableOpacity>
        <TouchableOpacity
          style={styles.passwordTouch}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', width: '70%' }}>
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
          </View>

          <Feather name="chevron-right" color={color} size={30} />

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
    width: '100%',
    height: responsiveHeight(6),
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10
  },
  emailText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
  },
  email: {
    fontSize: responsiveFontSize(2),
    fontWeight: '400',
  },
  arrowBtn: {
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    bottom: responsiveHeight(3),
  },
  passwordTouch: {
    width: '97%',
    height: responsiveHeight(6),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
  },
  passwordText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
  },
  starBtn: {
    fontSize: responsiveFontSize(2),
    fontWeight: '400',
  }
});
