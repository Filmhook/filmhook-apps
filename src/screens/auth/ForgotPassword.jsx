import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
  Image,
  ImageBackground,
  ScrollView,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import PublicAPI from '../../../api/publicAPI';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeContext } from '../../../theme/ThemeProvider';
import { Images } from '../../../../src/constants/assetsImports';

export default function Forgetpass() {
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);

  const [email, setEmail] = useState('');
  const [send, setSend] = useState('');
  const [otp, setOTP] = useState('');
  const [verify, setVerify] = useState('');
  const [isSendClicked, setIsSendClicked] = useState(false);
  const [isEmailValid, setIsEmailValid] = useState(false);

  const handleResetPassword = async () => {
    // Implement your password reset logic here
    Alert.alert('Password Reset Email Sent', 'Please check your email to reset your password.');
  };

  const handleSendOTP = async () => {
    try {
      await sendOTP();
      setIsSendClicked(true);
    } catch (error) {
      console.log('Error sending OTP:', error);
    }
  };

  const handleVerify = async () => {
    try {
      const response = await PublicAPI.post(`/user/verifyForgotOtp`, {
        forgotOtp: otp,
      });
      const otpNav = otp;
      await AsyncStorage.setItem('otp', otpNav?.toString());

      console.log('Email verified', response.data);
      navigation.navigate('ForgotPasswordsecondpage', { otp });
    } catch (error) {
      console.log('Error verifying OTP:', error);
    }
  };

  const validateEmail = text => {
    // Basic email validation
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
    setIsEmailValid(isValid);
    setEmail(text);

    // Check if the email is not valid, then show an alert
  };
  const getHelpReport = async () => {
    navigation.navigate(' ReportMailSignIn');
  };

  const sendOTP = async () => {
    try {
      const response = await PublicAPI.post(`user/forgotPassword`, {
        email: email,
      });
      console.log('Code sent to email', response.data);
    } catch (error) {
      Alert.alert('Error');

      console.log('Error sending OTP:', error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 20 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={{ flex: 1 }}>
          <ScrollView
            style={{ flex: 1, backgroundColor }}
            contentContainerStyle={{
              flexGrow: 1,
              alignItems: 'center',
              paddingBottom: responsiveHeight(5),
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* MAIN CONTAINER */}
            <View style={styles.formContainer}>
              {/* Logo */}
              <View style={styles.headerContainer}>
                <Image
                  style={{
                    height: responsiveHeight(25),
                    width: responsiveWidth(46),
                    alignSelf: 'center',
                  }}
                  source={Images.FH_logos}
                  resizeMode="stretch"
                />
              </View>

              {/* Film Hook Banner */}
              <View
                style={{
                  height: responsiveHeight(8),
                  width: responsiveWidth(89),
                  marginBottom: responsiveHeight(2),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Image
                  style={{
                    height: responsiveHeight(7),
                    width: responsiveWidth(87),
                  }}
                  source={Images.Film_hook}
                  resizeMode="stretch"
                />
              </View>

              {/* EMAIL INPUT */}
              <View style={styles.boxContent}>
                <ImageBackground
                  style={styles.inputContainer}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <TextInput
                    style={styles.input}
                    placeholder="Email_id"
                    placeholderTextColor="gray"
                    value={email}
                    onChangeText={validateEmail}
                  />
                </ImageBackground>
              </View>

              {/* GET HELP */}
              <TouchableOpacity style={styles.getHelpButton} onPress={getHelpReport}>
                <Text style={styles.getHelpText}>Get Help?</Text>
              </TouchableOpacity>

              {/* SEND OTP BUTTON */}
              <TouchableOpacity
                style={styles.loginButton}
                onPress={() => {
                  if (!isEmailValid) {
                    Alert.alert('Invalid Email', 'Please enter a valid email address');
                  } else {
                    handleSendOTP();
                  }
                }}
              >
                <Text style={styles.loginButtonText}>Send</Text>
              </TouchableOpacity>

              {/* OTP SECTION */}
              {isSendClicked && (
                <>
                  <View style={styles.boxContent}>
                    <ImageBackground
                      style={styles.inputContainer}
                      source={Images.Medium_B_User_Profile}
                      resizeMode="stretch"
                    >
                      <TextInput
                        style={styles.input}
                        placeholder="Enter OTP"
                        placeholderTextColor="black"
                        value={otp}
                        onChangeText={text => setOTP(text)}
                      />
                    </ImageBackground>
                  </View>

                  <TouchableOpacity style={styles.loginButton} onPress={handleVerify}>
                    <Text style={styles.loginButtonText}>Verify</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </ScrollView>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    width: '100%',
    height: '100%',
  },
  headerContainer: {
    height: responsiveHeight(25),
    width: responsiveWidth(35),
  },
  boxContent: {
    height: responsiveHeight(8),
    width: responsiveWidth(85.1),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
    borderRadius: responsiveWidth(3.2),
    borderWidth: responsiveWidth(0.3),
    color: 'black',
  },
  getHelpButton: {
    alignItems: 'flex-end',
    width: responsiveWidth(85),
  },
  getHelpText: {
    color: '#00A2E8',
    fontSize: responsiveFontSize(2),
    fontWeight: '400',
    // textDecorationLine: 'underline',
    fontFamily: 'Quicksand-Medium',
  },
  inputContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(8.4),
    width: responsiveWidth(86.7),
    margin: responsiveWidth(1),
    color: 'black',
    resizeMode: 'cover',
  },
  header: {
    color: '#3545ec',
    fontFamily: 'Italic-trial',
    fontSize: responsiveFontSize(3),
    fontWeight: '500',
  },
  input: {
    height: responsiveHeight(6),
    // borderColor: 'black',
    width: '90%',
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '500',
  },
  formContainer: {
    width: '100%',
    // backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(3),
  },
  signInButtonText: {
    color: 'blue',
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  backTopic: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
  },
  resetButton: {
    backgroundColor: 'black',
    borderRadius: responsiveWidth(2),
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
    top: responsiveHeight(8),
    marginTop: responsiveHeight(2),
    width: responsiveWidth(36),
    borderRadius: responsiveWidth(3),
    height: responsiveHeight(6),
  },
  resetButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
  },
  boxContent1: {
    height: responsiveHeight(4),
    width: responsiveWidth(18),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
    borderRadius: responsiveWidth(2),
    // borderWidth: responsiveWidth(0.3),
    color: 'black',
    backgroundColor: 'black',
  },
  inputContainer1: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(4),
    width: responsiveWidth(18),
    margin: responsiveWidth(1),
    color: 'black',
    resizeMode: 'cover',
    backgroundColor: 'black',
  },
  input2: {
    height: responsiveHeight(6),
    borderColor: 'black',
    width: '90%',
    fontSize: responsiveFontSize(2),
    color: 'white',
    fontWeight: '500',
    top: responsiveHeight(1.5),
    left: responsiveWidth(2),
  },
  loginButton: {
    backgroundColor: '#00A2E8',
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    // top: responsiveHeight(8),
    marginTop: responsiveHeight(2),
    width: responsiveWidth(27),
    height: responsiveHeight(5),
    marginBottom: responsiveHeight(2.5),
  },
  loginButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '800',
    fontStyle: 'normal',
    fontFamily: 'Oswald-Bold',
  },
});
