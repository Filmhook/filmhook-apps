import React, { useContext, useState } from 'react';
import {
  ImageBackground,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Image } from 'react-native';
import { View, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from '../../../src/constants/assetsImports';

const Addmail = () => {
  const navigation = useNavigation();
  const [addMail, setAddMail] = useState('');
  const [otp, setOtp] = useState('');
  const [newOtp, setNewOtp] = useState('');
  const [showOtpField, setShowOtpField] = useState(false);
  const [showNewOtpField, setShowNewOtpField] = useState(false);
  const [newMail, setNewMail] = useState('');
  const [loading, setLoading] = useState({
    sendOtp: false,
    verifyOtp: false,
    verifyNewOtp: false,
  });
  const { backgroundColor, color } = useContext(ThemeContext);
  const SendOtp = async () => {
    setLoading({ ...loading, sendOtp: true });
    try {
      const userId = await AsyncStorage.getItem('userId');

      if (!addMail) {
        Alert.alert('Error', 'Please enter an email address.');
        return;
      }

      const response = await privateAPI.post('user/addSecondaryEmail', {
        userId: userId,
        secondaryEmail: addMail,
      });
      setNewMail(response.data.newEmail);
      console.log('Number added', response.data);
      Alert.alert('Success', response.data.oldEmailMessage);
      setShowOtpField(true);
    } catch (error) {
      console.log('Error:', error);
      Alert.alert('Error', 'An error occurred while changing the email.');
    } finally {
      setLoading({ ...loading, sendOtp: false });
    }
  };

  const verifyOtp = async () => {
    setLoading({ ...loading, verifyOtp: true });
    try {
      const userId = await AsyncStorage.getItem('userId');
      console.log('userotp', userId);
      if (!otp) {
        Alert.alert('Error', 'Please enter OTP.');
        return;
      }

      const response = await privateAPI.post('user/verifyOldEmailOtps', {
        userId: userId,
        emailOtp: otp,
      });

      console.log('OTP verified', response.data);
      Alert.alert('Success', response.data.message);
      setShowNewOtpField(true);
    } catch (error) {
      console.log('Error:', error);
      Alert.alert('Error', 'An error occurred while verifying OTP.');
    } finally {
      setLoading({ ...loading, verifyOtp: false });
    }
  };

  const verifyNewOtp = async () => {
    setLoading({ ...loading, verifyNewOtp: true });
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!newOtp) {
        Alert.alert('Error', 'Please enter new OTP.');
        return;
      }

      const response = await privateAPI.post('user/verifynewEmailOtps', {
        userId: userId,
        secondaryemailOtp: newOtp,
      });

      console.log('New OTP verified', response.data);
      Alert.alert('Success', response.data.message);
      // Navigate to another screen or perform other actions after new OTP verification
    } catch (error) {
      console.log('Error:', error);
      Alert.alert('Error', 'An error occurred while verifying new OTP.');
    } finally {
      setLoading({ ...loading, verifyNewOtp: false });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={[styles.formContainer, { backgroundColor }]}>
        <View style={styles.headerContainer}>
          <Image
            style={{
              height: responsiveHeight(25),
              width: responsiveWidth(35),
              alignSelf: 'center',
            }}
            source={Images.FH_logos}
            resizeMode="stretch"
          />
        </View>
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
            style={{ height: responsiveHeight(7), width: responsiveWidth(87) }}
            source={Images.Film_hook}
            resizeMode="stretch"
          />
        </View>

        <View style={styles.boxContent}>
          <ImageBackground
            style={styles.inputContainer}
            source={Images.Medium_B_User_Profile}
            resizeMode="stretch"
          >
            <TextInput
              style={styles.input}
              placeholder="Enter secondary mail"
              placeholderTextColor="black"
              value={addMail}
              onChangeText={text => setAddMail(text)}
            />
          </ImageBackground>
        </View>

        {showOtpField && (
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
                onChangeText={text => setOtp(text)}
              />
            </ImageBackground>
          </View>
        )}

        {showNewOtpField && (
          <>
            <Text style={styles.newMailText}>{newMail}</Text>
            <View style={styles.boxContent}>
              <ImageBackground
                style={styles.inputContainer}
                source={Images.Medium_B_User_Profile}
                resizeMode="stretch"
              >
                <TextInput
                  style={styles.input}
                  placeholder="Enter new OTP"
                  placeholderTextColor="black"
                  value={newOtp}
                  onChangeText={text => setNewOtp(text)}
                />
              </ImageBackground>
            </View>
          </>
        )}

        {!showOtpField ? (
          <TouchableOpacity style={styles.resetButton} onPress={SendOtp} disabled={loading.sendOtp}>
            {loading.sendOtp ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.resetButtonText}>Send OTP</Text>
            )}
          </TouchableOpacity>
        ) : !showNewOtpField ? (
          <TouchableOpacity
            style={styles.resetButton}
            onPress={verifyOtp}
            disabled={loading.verifyOtp}
          >
            {loading.verifyOtp ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.resetButtonText}>Verify OTP</Text>
            )}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.resetButton}
            onPress={verifyNewOtp}
            disabled={loading.verifyNewOtp}
          >
            {loading.verifyNewOtp ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.resetButtonText}>Verify New OTP</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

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
    marginBottom: responsiveHeight(2),
    borderRadius: responsiveWidth(3.2),
    borderWidth: responsiveWidth(0.3),
    color: 'black',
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
    borderColor: 'black',
    width: '90%',
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '500',
  },
  formContainer: {
    width: '100%',
    backgroundColor: '#f5f5f5',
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
    backgroundColor: '#00A2E8',
    borderRadius: responsiveWidth(2),
    padding: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    top: responsiveHeight(2),
    marginTop: responsiveHeight(2),
    width: responsiveWidth(45),
  },
  resetButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
  },
  newMailText: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    marginBottom: responsiveHeight(2),
    color: 'black',
  },
});

export default Addmail;
