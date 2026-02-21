import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useState } from 'react';
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TouchableWithoutFeedback
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import PublicAPI from '../../api/publicAPI';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';

export default function Forgetpass() {
  const navigation = useNavigation();
  const { backgroundColor } = useContext(ThemeContext);

  const [email, setEmail] = useState('');
  const [otp, setOTP] = useState('');
  const [isSendClicked, setIsSendClicked] = useState(false);
  const [isEmailValid, setIsEmailValid] = useState(false);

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
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
    setIsEmailValid(isValid);
    setEmail(text);
  };
  const getHelpReport = async () => {
    navigation.navigate('ReportMailSignIn');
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
      style={styles.keyboardContainerStyle}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 20 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.keyboardContainerStyle}>
          <ScrollView
            style={[styles.keyboardContainerStyle, backgroundColor]}
            contentContainerStyle={styles.scrollContentContainer}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* MAIN CONTAINER */}
            <View style={styles.formContainer}>
              {/* Logo */}
              {/* Film Hook Banner */}
              <View
                style={styles.imageContainer}
              >
                <Image
                  style={{
                    height: responsiveHeight(16),
                    width: responsiveWidth(87),
                  }}
                  source={Images.filmhook}
                  resizeMode="stretch"
                />
              </View>

              {/* EMAIL INPUT */}

              <View style={styles.boxContent}>
                <TextInput
                  placeholder="Enter the Email id"
                  placeholderTextColor="gray"
                  value={email}
                  onChangeText={validateEmail}
                  style={styles.input}
                />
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
                    <TextInput
                      placeholder="Enter OTP"
                      placeholderTextColor="gray"
                      value={otp}
                      onChangeText={text => setOTP(text)}
                      style={styles.input}
                    />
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
  keyboardContainerStyle: {
    flex: 1
  },
  scrollContentContainer: {
    flexGrow: 1,
    alignItems: 'center',
    paddingBottom: responsiveHeight(5),
  },
  imageContainer: {
    height: responsiveHeight(8),
    width: responsiveWidth(89),
    marginBottom: responsiveHeight(2),
    justifyContent: 'center',
    alignItems: 'center',
  },
  boxContent: {
    borderRadius: 10,
    marginVertical: 7,
    width: 350,
    height: 43,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    alignSelf: 'center',
    justifyContent: 'center'
  },
  getHelpButton: {
    alignItems: 'flex-end',
    width: responsiveWidth(85),
  },
  getHelpText: {
    color: '#00A2E8',
    fontSize: responsiveFontSize(2),
    fontWeight: '400',
    fontFamily: 'Quicksand-Medium',
  },
  input: {
    height: responsiveHeight(5.0),
    borderColor: 'white',
    width: '100%',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
    fontFamily: 'Quicksand-Medium',
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  formContainer: {
    width: '100%',
    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(3),
  },
  loginButton: {
    backgroundColor: '#00A2E8',
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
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
