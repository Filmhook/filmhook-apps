import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Images } from '../../../../src/constants/assetsImports';
import PublicAPI from '../../../api/publicAPI';
import loginCallInvitation from '../../../callInvitation/loginCallInvitation';
import { ThemeContext } from '../../../theme/ThemeProvider';

export default function Login() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);

  const handle_forgotpass = async () => {
    navigation.navigate('Forgetpass');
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

  const loginUser = async () => {
    setIsLoading(true);

    try {
      // const token = await messaging().getToken();
      const token = "igjrtjbhjrtjhbjkjrnfjkgtjhb";
      let processedEmail = email.trim();

      if (!processedEmail.endsWith('@gmail.com')) {
        processedEmail += '@gmail.com';
      }

      const response = await PublicAPI.post('/user/login', {
        email: processedEmail,
        password: password,
        firebaseDeviceToken: token,
      });

      const emailId = response.data.email;
      const jwt = response.data.jwt;
      const refreshToken = response.data.token;
      await AsyncStorage.setItem('token', refreshToken);
      await AsyncStorage.setItem('jwt', jwt);
      await AsyncStorage.setItem('mail', emailId);
      await AsyncStorage.setItem('id', response.data.id.toString());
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
      await loginCallInvitation(
        response.data.id.toString(),
        response.data.username,
        navigation,
        response.data.profilePic,
      );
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
    <ScrollView style={{ flex: 1, backgroundColor: 'white' }}>
      <View style={[styles.container, { backgroundColor }]}>
        <View style={[styles.formContainer, { backgroundColor }]}>
          <View style={styles.headerContainer}>
            <Image
              style={{
                height: responsiveHeight(25),
                width: responsiveWidth(41),
                alignSelf: 'center',
              }}
              source={Images.FH_logos}
            />
          </View>
          <View
            style={{
              height: responsiveHeight(7),
              width: responsiveWidth(85),
              marginBottom: responsiveHeight(2),
              justifyContent: 'center',
              alignItems: 'center',
              flexWrap: 'wrap',
              bottom: responsiveHeight(1),
            }}
          >
            <Image
              style={{
                height: responsiveHeight(7),
                width: responsiveWidth(85),
              }}
              source={Images.fil}
              resizeMode="stretch"
            />
          </View>

          <View style={[styles.boxContent, emailError ? styles.errorBorder : null]}>
            <TextInput
              placeholder="Email Address"
              value={email}
              onChangeText={handleEmailChange}
              style={[styles.input, emailError ? styles.errorInput : null]}
              placeholderTextColor={'black'}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
          {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

          <View style={[styles.boxContent, passwordError ? styles.errorBorder : null]}>
            <TextInput
              placeholder="Password"
              value={password}
              placeholderTextColor={'black'}
              onChangeText={handlePasswordChange}
              secureTextEntry={!showPassword}
              style={[styles.input, passwordError ? styles.errorInput : null]}
            />
            <TouchableOpacity
              onPress={toggleShowPassword}
              style={{
                position: 'absolute',
                right: responsiveWidth(6),
                height: responsiveHeight(2.8),
                width: responsiveWidth(7),
                top: 20,
              }}
            >
              {showPassword ? (
                <Image
                  source={Images.password_eye}
                  style={{ width: '100%', height: '100%', tintColor: '#00a2e8' }}
                />
              ) : (
                <Image
                  source={Images.eye}
                  style={{ width: '100%', height: '100%', tintColor: '#00a2e8' }}
                />
              )}
            </TouchableOpacity>
          </View>
          {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}

          <View
            style={{
              width: responsiveWidth(85),
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'space-around',
              columnGap: responsiveWidth(5),
            }}
          >
            <TouchableOpacity
              onPress={() => navigation.navigate('SignUpOne')}
              style={styles.creatAccParant}
            >
              <Text style={styles.signUpButtonText}>Create an Account</Text>
            </TouchableOpacity>
            <Text style={{ fontSize: responsiveFontSize(2), fontWeight: 'bold', color }}>|</Text>
            <TouchableOpacity style={styles.forgotPasswordButton} onPress={handle_forgotpass}>
              <Text style={styles.signUpButtonText}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>

          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: 20,
              rowGap: responsiveHeight(16),
            }}
          >
            <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
              {isLoading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text style={styles.loginButtonText}>Login</Text>
              )}
            </TouchableOpacity>
            <View style={styles.copyrightContainer}>
              <Text style={{ color: color, fontSize: responsiveFontSize(1.8) }}>
                Copyright © 2024 Film-hook - All rights reserved.
              </Text>
              <Text style={{ color: color, fontSize: responsiveFontSize(1.4) }}>
                Copyright Registration Ticket No - #3898217
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    width: '100%',
  },
  boxContent: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginVertical: 7,
    width: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  errorBorder: {
    borderWidth: 1.5,
    borderColor: 'red',
  },
  input: {
    height: responsiveHeight(5.8),
    borderColor: 'white',
    width: '100%',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
    fontFamily: 'Quicksand-Medium',
    color: 'black',
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  errorInput: {
    color: 'red',
  },
  formContainer: {
    width: '100%',
    backgroundColor: 'red',
    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(3),
  },
  forgotPasswordButton: {
    alignSelf: 'flex-end',
  },
  headerContainer: {
    height: responsiveHeight(25),
    width: responsiveWidth(35),
    bottom: responsiveHeight(1),
  },
  forgotPasswordText: {
    color: 'blue',
    fontSize: responsiveFontSize(2.1),
    fontWeight: 'bold',
  },
  loginButton: {
    backgroundColor: '#00A2E8',
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(2),
    width: responsiveWidth(27),
    height: responsiveHeight(5),
  },
  loginButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '800',
    fontFamily: 'Oswald-Bold',
  },
  signUpButtonText: {
    color: '#00A2E8',
    fontSize: responsiveFontSize(2),
    fontWeight: '400',
    fontFamily: 'Quicksand-Medium',
    alignItems: 'flex-end',
  },
  copyrightContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  creatAccParant: {
    alignSelf: 'flex-start',
  },
  errorText: {
    color: 'red',
    marginTop: 2,
    marginLeft: 45,
    fontSize: responsiveFontSize(1.6),
    fontWeight: '500',
    textAlign: 'left',
    width: '100%',
  },
});
