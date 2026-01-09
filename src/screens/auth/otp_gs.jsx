import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  StyleSheet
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
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';

export default function Otp_GS({ route }) {
  const { password } = route.params;
  const [otp, setOTP] = useState('');
  const navigation = useNavigation();
  const [mail, setMail] = useState('');

  useEffect(() => {
    const retrieveMail = async () => {
      const mailId = await AsyncStorage.getItem('mail');
      console.log(`getting email id - ${mailId}`);
      if (mailId !== null) {
        setMail(mailId);
      }
    };

    // Call the async function inside useEffect
    retrieveMail();
  }, []);

  const [isLoading, setIsLoading] = useState(false);

  const verifyOtp = async () => {
    try {
      setIsLoading(true); // Start loading

      const userId = await AsyncStorage.getItem('userId');
      const response = await PublicAPI.post(`/user/verifyEmailOtp`, {
        emailOtp: otp,
      });

      console.log('success', response.data);
      Alert.alert('Email number Verified successfully');
      navigation.navigate('ProfilePicture', { userId: userId, password: password });
    } catch (error) {
      console.log(error);
      console.log('Input OTP:', otp);
      Alert.alert('OTP verification failed');
    } finally {
      setIsLoading(false); // Stop loading
    }
  };

  console.log('mail', mail);
  const { backgroundColor, color } = useContext(ThemeContext);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.keyboardView}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.container}>
        <View
          style={[styles.boxContainer, backgroundColor]}
        >
          {
            <>
              <View style={styles.headerContainer}>
                <Image
                  style={styles.boxImage}
                  source={Images.FH_logos}
                  resizeMode="stretch"
                />
              </View>
              {/* <View style={styles.titleContainer}> */}
              <Text style={styles.header}>Welcome to</Text>
              {/* </View> */}
              <View
                style={styles.boxContainer2}
              >
                <Image
                  style={{ height: responsiveHeight(7), width: responsiveWidth(85) }}
                  source={Images.Film_hook}
                  resizeMode="stretch"
                />
              </View>
              <View style={{ bottom: responsiveHeight(3), left: responsiveWidth(32) }}>
                <Text
                  style={styles.userType}
                >
                  Public User
                </Text>
              </View>
              <View style={styles.text}>
                <Text
                  style={[styles.otpText, color]}
                >
                  Please enter the OTP sent to your Mail Id
                </Text>
              </View>
              <View>
                <ImageBackground
                  style={styles.otpContainer}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <TextInput
                    placeholder="Enter OTP"
                    value={otp}
                    placeholderTextColor={'black'}
                    onChangeText={setOTP}
                    keyboardType={'numeric'}
                    style={styles.otpInput}
                  />
                </ImageBackground>

                <TouchableOpacity
                  onPress={verifyOtp}
                  disabled={isLoading}
                  style={[
                    styles.verifyOtp,
                    isLoading ? styles.verifyBtnLoading : styles.verifyBtnIdle,
                  ]}
                >
                  {isLoading ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <Text style={styles.verifyText}>Verify</Text>
                  )}
                </TouchableOpacity>
              </View>
            </>
          }
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({
  container: {
    flexGrow: 1
  },
  otpContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
    height: responsiveHeight(9),
    width: responsiveWidth(88),
    borderRadius: responsiveWidth(2),
    marginTop: responsiveHeight(6.5),
    left: responsiveWidth(2),
  },
  verifyText: {
    color: 'white'
  },
  verifyOtp: {
    borderRadius: responsiveWidth(2),
    marginBottom: responsiveHeight(2),
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(5),
    width: responsiveWidth(25),
    borderWidth: responsiveWidth(0),
    left: responsiveWidth(35),
    marginTop: responsiveHeight(3),
  },
  verifyBtnLoading: {
    borderRadius: responsiveWidth(2),
    marginBottom: responsiveHeight(2),
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(5),
    width: responsiveWidth(25),
    borderWidth: responsiveWidth(0),
    left: responsiveWidth(35),
    marginTop: responsiveHeight(3),
    backgroundColor: '#7DCFE8',
  },
  verifyBtnIdle: {
    borderRadius: responsiveWidth(2),
    marginBottom: responsiveHeight(2),
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(5),
    width: responsiveWidth(25),
    borderWidth: responsiveWidth(0),
    left: responsiveWidth(35),
    marginTop: responsiveHeight(3),
    backgroundColor: '#00A2E8',
  },
  userType: {
    color: '#00A2E8',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '700'
  },
  otpInput: {
    color: 'black',
    height: responsiveHeight(5),
    paddingHorizontal: responsiveWidth(4),
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
  },
  keyboardView: {
    flex: 1
  },
  boxContainer: {
    flex: 1,
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  text: {
    color: 'black',
    margin: responsiveHeight(1),
  },
  otpText: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
  },
  headerContainer: {
    height: responsiveHeight(22),
    width: responsiveWidth(35),
    bottom: responsiveHeight(1),
    marginTop: responsiveHeight(3),
  },
  boxImage: {
    height: responsiveHeight(21),
    width: responsiveWidth(41),
    alignSelf: 'center',
  },
  boxContainer2: {
    height: responsiveHeight(8),
    width: responsiveWidth(85),
    marginBottom: responsiveHeight(2),
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    fontSize: responsiveFontSize(3.5),
    fontWeight: 'bold',
    color: '#00A2E8',
    fontFamily: 'ArianaVioleta-dz2K',
    textAlign: 'center',
  },
});
