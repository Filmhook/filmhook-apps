import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageBackground,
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
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';

export default function Otp({ route }) {
  const { password } = route.params;
  const [otp, setOTP] = useState('');
  const navigation = useNavigation();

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
      style={[styles.container, backgroundColor]}
    >
      {
        <>
          <View style={styles.headerContainer}>
            <Image
              style={styles.headerImg}
              source={Images.FH_logos}
              resizeMode="stretch"
            />
          </View>

          {/* <View style={styles.titleContainer}> */}
          <Text style={styles.header}>Welcome to</Text>
          {/* </View> */}
          <View
            style={styles.headerBox}
          >
            <Image
              style={{ height: responsiveHeight(7), width: responsiveWidth(85) }}
              source={Images.fil}
              resizeMode="stretch"
            />
            <View style={{ left: responsiveWidth(30) }}>
              <Text
                style={styles.userType}
              >
                Industry User
              </Text>
            </View>
          </View>

          <View style={styles.text}>
            <Text style={[styles.enterText, color]}>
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
                style={styles.otpTextBox}
                keyboardType={'numeric'}
              />
            </ImageBackground>
            <TouchableOpacity
              onPress={verifyOtp}
              style={[
                styles.verifyBtn,
                isLoading ? styles.verifyBtnLoading : styles.verifyBtnIdle,
              ]}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text style={styles.verifyText} >Verify</Text>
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
  otpTextBox: {
    color: 'black',
    height: responsiveHeight(5),
    paddingHorizontal: responsiveWidth(4),
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
  },
  verifyBtn: {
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
  enterText: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
  },
  headerBox: {
    height: responsiveHeight(8),
    width: responsiveWidth(85),
    marginBottom: responsiveHeight(2),
    justifyContent: 'center',
    alignItems: 'center',
  },
  userType: {
    color: '#00A2E8',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '700'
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
  headerImg: {
    height: responsiveHeight(21),
    width: responsiveWidth(41),
    alignSelf: 'center',
  },
  header: {
    fontSize: responsiveFontSize(3.5),
    fontWeight: 'bold',
    // bottom: responsiveHeight(8.5),
    color: '#00A2E8',
    fontFamily: 'ArianaVioleta-dz2K',
    textAlign: 'center',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    width: '100%',
    height: '100%',
  }
});
