import {
  View,
  TextInput,
  Button,
  TouchableOpacity,
  Dimensions,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  ActivityIndicator,
} from 'react-native';
import React, { useContext, useEffect, useState } from 'react';
import PublicAPI from '../../../api/publicAPI';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ThemeContext } from '../../../theme/ThemeProvider';
import { Images } from '../../../../src/constants/assetsImports';

export default function Otp({ route }) {
  const { password } = route.params;
  const [otp, setOTP] = useState('');
  const navigation = useNavigation();

  const [mail, setMail] = useState('');

  useEffect(() => {
    const retrieveMail = async () => {
      const mailId = await AsyncStorage.getItem('mail');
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
      navigation.navigate('ProfilePictureIndustryUser', { userId: userId, password: password });
    } catch (error) {
      console.log(error);
      console.log('Input OTP:', otp);
      Alert.alert('OTP verification failed');
    } finally {
      setIsLoading(false); // Stop loading
    }
  };

  const { backgroundColor, color } = useContext(ThemeContext);

  return (
    <View
      style={{
        flex: 1,
        // justifyContent: 'center',
        alignItems: 'center',
        // padding: responsiveWidth(3),
        backgroundColor,

        width: '100%',
        height: '100%',
      }}
    >
      {
        <>
          <View style={styles.headerContainer}>
            <Image
              style={{
                height: responsiveHeight(21),
                width: responsiveWidth(41),
                alignSelf: 'center',
              }}
              source={Images.FH_logos}
              resizeMode="stretch"
            />
          </View>

          {/* <View style={styles.titleContainer}> */}
          <Text style={styles.header}>Welcome to</Text>
          {/* </View> */}
          <View
            style={{
              height: responsiveHeight(8),
              width: responsiveWidth(85),
              marginBottom: responsiveHeight(2),
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Image
              style={{ height: responsiveHeight(7), width: responsiveWidth(85) }}
              source={Images.fil}
              resizeMode="stretch"
            />
            <View style={{ left: responsiveWidth(30) }}>
              <Text
                style={{ color: '#00A2E8', fontSize: responsiveFontSize(1.8), fontWeight: '700' }}
              >
                Industry User
              </Text>
            </View>
          </View>

          <View style={styles.text}>
            <Text style={{ fontSize: responsiveFontSize(2.2), fontWeight: 'bold', color: color }}>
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
                placeholder="Enter OTP "
                value={otp}
                placeholderTextColor={'black'}
                onChangeText={setOTP}
                keyboardType={'numeric'}
                style={{
                  color: 'black',
                  height: responsiveHeight(5),
                  paddingHorizontal: responsiveWidth(4),
                  fontSize: responsiveFontSize(1.8),
                  fontWeight: '500',
                  // borderWidth:5
                }}
              />
            </ImageBackground>
            {/* <TouchableOpacity
              style={{
                borderRadius: responsiveWidth(2),
                justifyContent: 'center',
                alignItems: 'center',
                height: responsiveHeight(5),
                width: responsiveWidth(25),
                borderWidth: responsiveWidth(0),
                left: responsiveWidth(60),
              }}>
              <Text style={{color: 'blue'}}>Resend OTP</Text>
            </TouchableOpacity> */}
            <TouchableOpacity
              onPress={verifyOtp}
              disabled={isLoading} // Prevent double taps
              style={{
                borderRadius: responsiveWidth(2),
                marginBottom: responsiveHeight(2),
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: isLoading ? '#7DCFE8' : '#00A2E8',
                height: responsiveHeight(5),
                width: responsiveWidth(25),
                borderWidth: responsiveWidth(0),
                left: responsiveWidth(35),
                marginTop: responsiveHeight(3),
              }}
            >
              {isLoading ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text style={{ color: 'white' }}>Verify</Text>
              )}
            </TouchableOpacity>
          </View>
        </>
      }
    </View>
  );
}
const styles = StyleSheet.create({
  otpContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    // alignItems:'center',
    // marginRight: responsiveWidth(16),
    // marginLeft: responsiveWidth(20),
    marginBottom: responsiveHeight(1),
    height: responsiveHeight(9),
    width: responsiveWidth(88),
    borderRadius: responsiveWidth(2),
    marginTop: responsiveHeight(6.5),
    left: responsiveWidth(2),
    // overflow: 'hidden',
  },
  text: {
    color: 'black',
    margin: responsiveHeight(1),
    // left: responsiveWidth(7),
    // borderWidth:1,
  },
  headerContainer: {
    height: responsiveHeight(22),
    width: responsiveWidth(35),
    bottom: responsiveHeight(1),
    // borderWidth: 1
    marginTop: responsiveHeight(3),
  },
  header: {
    fontSize: responsiveFontSize(3.5),
    fontWeight: 'bold',
    // bottom: responsiveHeight(8.5),
    color: '#00A2E8',
    fontFamily: 'ArianaVioleta-dz2K',
    textAlign: 'center',
  },
});
