import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  ToastAndroid
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import PublicAPI from '../../api/publicAPI';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
import FilmHookanimation from './../../components/FilmHookanimation';
import privateAPI from '../../api/privateAPI';

export default function Login() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const emailRef = useRef(null);
  const navigation = useNavigation();
  const { color } = useContext(ThemeContext)

  const handle_forgotpass = () => {
    const emailRegex = /\S+@\S+\.\S+/;

    if (!email || !email.trim()) {
      setEmailError('Please enter email to reset password');
      emailRef.current?.focus();
      return;
    }

    if (!emailRegex.test(email)) {
      setEmailError('Please enter a valid email');
      return;
    }

    setEmailError('');

    navigation.navigate('Forgotpasswordscreen', {
      email: email.trim(),
    });
  };
  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handlePasswordChange = text => {
    setPassword(text);
    if (text.trim().length > 0) setPasswordError('');
  };

  const handleEmailChange = text => {
    setEmail(text);
    if (text.trim().length > 0) setEmailError('');
  };

  const getFirebaseDeviceToken = async () => {
    try {
      await messaging().requestPermission();

      const token = await messaging().getToken();
      console.log('🔥 Firebase Device Token:------------------', token);

      return token;
    } catch (error) {
      console.log('FCM token error:', error);
      return null;
    }
  };

  const loginUser = async () => {
    setIsLoading(true);

    try {
      const token = await getFirebaseDeviceToken();

      if (!token) {
        setIsLoading(false);
        return;
      }
      let processedEmail = email.trim();

      if (!processedEmail.endsWith('@gmail.com')) {
        processedEmail += '@gmail.com';
      }
      const response = await privateAPI.post('/user/login', {
        email: processedEmail,
        password: password,
        firebaseDeviceToken: token,
      });
      const emailId = response.data.email;
      const jwt = response.data.jwt;
      const refreshToken = response.data.token;
      await AsyncStorage.setItem('token', refreshToken);
      const testToken = await AsyncStorage.getItem('token');
      console.log("Stored token:=======================", testToken);
      await AsyncStorage.setItem('jwt', jwt);
      await AsyncStorage.setItem('mail', emailId);
      await AsyncStorage.setItem('userId', response.data.id.toString());
      await AsyncStorage.setItem('profilePic', response.data.profilePic);
      await AsyncStorage.setItem('fcmToken', token);
      await AsyncStorage.setItem('username', response.data.username);
      const FhCode = response.data.filmHookCode;
      await AsyncStorage.setItem('FhCode', FhCode);
      const mobileNumber = response.data.mobileNo;
      await AsyncStorage.setItem('mobileNumber', mobileNumber);
      const livingPlace = response.data.livingPlace;
      await AsyncStorage.setItem('livingPlace', livingPlace);
      const userType = response.data.userType;
      await AsyncStorage.setItem('userType', userType);
      const review = response.data.review;
      await AsyncStorage.setItem('review', review.toFixed(1));
      setIsLoading(false);
      ToastAndroid.show('Login Successful', ToastAndroid.SHORT);
      navigation.navigate('Tabbar');
    } catch (error) {
      setIsLoading(false);
      if (error.response && error.response.status === 404) {
        Alert.alert('Error', 'Server is not responding');
      } else if (error.response && error.response.status === 400) {
        Alert.alert('Error', 'Invalid User Info');
      } else {
        Alert.alert('Error', 'Invalid User Info');
      }
      console.log('Login failed:', error);
    }
  };

  const handleLogin = () => {
    const emailRegex = /\S+@\S+\.\S+/;
    let valid = true;

    if (email.length === 0 || !email.trim()) {
      setEmailError('Please enter email');
      valid = false;
    } else if (!emailRegex.test(email)) {
      setEmailError('Please enter a valid email');
      valid = false;
    } else {
      setEmailError('');
    }

    if (password.length === 0 || !password.trim()) {
      setPasswordError('Please enter password');
      valid = false;
    } else {
      setPasswordError('');
    }

    if (valid) {
      loginUser();
    }
  };

  return (
    <ScrollView>
      <View style={styles.container}>
        <View style={styles.logoWrapper}>
          {/* <Video
            source={Images.loginvideoanimation}
            style={styles.video}
            resizeMode="contain"
            repeat={false}
          /> */}
          <FilmHookanimation />
        </View>

        {/* Email */}
        <View style={styles.inputGroup}>
          <TextInput
            ref={emailRef}
            placeholder="Email Address"
            value={email}
            onChangeText={handleEmailChange}
            keyboardType="email-address"
            autoCapitalize="none"
            style={[styles.input, emailError && styles.errorInput, color]}
          />
        </View>
        {emailError && <Text style={styles.errorText}>{emailError}</Text>}

        <View style={styles.inputGroup}>
          <View style={styles.passwordBox}>
            <TextInput
              value={password}
              onChangeText={handlePasswordChange}
              secureTextEntry={!showPassword}
              placeholder="Password"
              style={[styles.input, passwordError && styles.errorInput]}
            />
            <TouchableOpacity onPress={toggleShowPassword} style={styles.eyeIcon}>
              <Image
                source={showPassword ? Images.password_eye : Images.eye}
                style={styles.eyeImage}
              />
            </TouchableOpacity>
          </View>
        </View>
        {passwordError && <Text style={styles.errorText}>{passwordError}</Text>}
        {/* Register / Forgot Password */}
        <View style={styles.linkRow}>
          <TouchableOpacity onPress={() => navigation.navigate('SignUpRoot', {
            screen: 'SignUpOne',
          })}>
            <Text style={styles.linkText}>Register New Acoount</Text>
          </TouchableOpacity>
          <View style={styles.separator} />
          <TouchableOpacity onPress={handle_forgotpass}>
            <Text style={styles.linkText}>Forgot Password</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          {isLoading ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text style={styles.loginButtonText}>Login</Text>
          )}
        </TouchableOpacity>
        {/* Copyright */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Copyright © 2026 Film-hook - All rights reserved. ©Copyright Registered
          </Text>
        </View>
      </View>
    </ScrollView >
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: responsiveHeight(4),
  },

  logoWrapper: {
    width: "80%",
    height: responsiveHeight(25),
    marginTop: responsiveHeight(5),
    justifyContent: 'center',
    alignItems: 'center',
  },

  inputGroup: {
    width: responsiveWidth(85),
    marginTop: responsiveHeight(2),
    borderRadius: 5,
    marginVertical: 7,
    // borderWidth: 1,
    // borderColor: "gray",
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },

  passwordBox: {
    position: 'relative',
    width: '100%',
    borderRadius: 5,
    borderColor: "gray",
  },

  input: {
    height: responsiveHeight(5),
    fontSize: responsiveFontSize(2),
    fontFamily: 'Quicksand-Medium',
    paddingHorizontal: 10
  },

  errorInput: {
    borderColor: 'red',
  },

  eyeIcon: {
    position: 'absolute',
    right: responsiveWidth(4),
    top: responsiveHeight(1.2),
    width: responsiveWidth(6),
    height: responsiveHeight(3),
  },

  eyeImage: {
    width: '100%',
    height: '100%',
    tintColor: '#00A2E8',
  },

  errorText: {
    color: 'red',
    fontSize: responsiveFontSize(1.5),
    marginTop: responsiveHeight(0.5),
  },

  linkRow: {
    width: responsiveWidth(85),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(2),
  },

  linkText: {
    color: '#00A2E8',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
  },

  separator: {
    width: 1,
    height: responsiveHeight(2),
    marginHorizontal: responsiveWidth(5),
    backgroundColor: '#c4c4c4',
  },

  loginButton: {
    marginTop: responsiveHeight(10),
    width: responsiveWidth(50),
    height: responsiveHeight(4.5),
    backgroundColor: '#00A2E8',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: responsiveWidth(2),
    elevation: 5,
  },

  loginButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
    fontFamily: 'Oswald-Bold',
  },

  footer: {
    marginTop: responsiveHeight(24),
    width: responsiveWidth(100),
    alignItems: 'center',
  },

  footerText: {
    textAlign: 'center',
    fontSize: responsiveFontSize(1.2),
    color: '#afb1b9',
    lineHeight: responsiveHeight(2),
    fontWeight: "600"
  },
});