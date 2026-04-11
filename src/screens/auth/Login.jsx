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
import { connectSocket } from '../../agora/SocketService';
import privateAPI from '../../api/privateAPI';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
import FilmHookanimation from './../../components/FilmHookanimation';

export default function Login() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const emailRef = useRef(null);
  const navigation = useNavigation();
  const theme = useContext(ThemeContext)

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
      connectSocket(response.data.id, response.data.token)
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
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.container}>

        {/* TOP SECTION */}
        <View style={styles.topSection}>
          <View style={styles.logoWrapper}>
            <FilmHookanimation />
          </View>

          {/* Email */}
          <View style={[styles.inputGroup, { backgroundColor: theme.backgroundColorSecondary }]}>
            <TextInput
              ref={emailRef}
              placeholder="Email Address"
              value={email}
              onChangeText={handleEmailChange}
              keyboardType="email-address"
              autoCapitalize="none"
              style={[styles.input, emailError && styles.errorInput]}
            />
          </View>
          {emailError && <Text style={styles.errorText}>{emailError}</Text>}

          {/* Password */}
          <View style={styles.inputGroup}>
            <View style={[styles.passwordBox, { backgroundColor: theme.backgroundColorSecondary }]}>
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

          {/* Links */}
          <View style={styles.linkRow}>
            <TouchableOpacity onPress={() => navigation.navigate('SignUpRoot', { screen: 'SignUpOne' })}>
              <Text style={styles.linkText}>Register New Account</Text>
            </TouchableOpacity>
            <View style={styles.separator} />
            <TouchableOpacity onPress={handle_forgotpass}>
              <Text style={styles.linkText}>Forgot Password</Text>
            </TouchableOpacity>
          </View>

          {/* Button */}
          <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
            {isLoading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Text style={styles.loginButtonText}>Login</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Copyright © 2026 Film-hook - All rights reserved.
          </Text>
        </View>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    marginTop: 80
  },
  topSection: {
    width: '100%',
    alignItems: 'center',
  },
  logoWrapper: {
    width: '80%',
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  inputGroup: {
    width: '85%',
    borderRadius: 8,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },

  passwordBox: {
    width: '100%',
    justifyContent: 'center',
    borderRadius: 8
  },

  input: {
    height: 45,
    fontSize: 14,
    paddingHorizontal: 12,
  },

  errorInput: {
    borderColor: 'red',
  },

  eyeIcon: {
    position: 'absolute',
    right: 12,
    top: 10,
    width: 24,
    height: 24,
  },

  eyeImage: {
    width: '100%',
    height: '100%',
    tintColor: '#00A2E8',
  },

  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: 4,
    width: '85%',
  },

  linkRow: {
    width: '85%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
  },

  linkText: {
    color: '#00A2E8',
    fontSize: 13,
    fontWeight: '500',
  },

  separator: {
    width: 1,
    height: 20,
    marginHorizontal: 15,
    backgroundColor: '#c4c4c4',
  },

  loginButton: {
    marginTop: 25,
    width: '50%',
    height: 45,
    backgroundColor: '#00A2E8',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    elevation: 5,
  },

  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  footer: {
    width: '100%',
    alignItems: 'center',
    paddingBottom: 10,
  },

  footerText: {
    textAlign: 'center',
    fontSize: 11,
    color: '#afb1b9',
    fontWeight: '600',
  },
});