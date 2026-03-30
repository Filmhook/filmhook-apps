import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  StyleSheet
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import PublicAPI from '../../api/publicAPI';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';

export default function ForgotPasswordSecondPage() {
  const navigation = useNavigation();

  const [password, setPassword] = useState('');
  const [cPassword, setCPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const toggleShowConfirmPassword = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const handleResetPassword = async () => {
    try {
      const otp = await AsyncStorage.getItem('otp');
      if (!password || !cPassword || password !== cPassword) {
        Alert.alert('Error', "Passwords doesn't match.");
        return;
      }

      await PublicAPI.post(`/user/changePassword`, {
        forgotOtp: otp,
        password: password,
      });

      Alert.alert('Password Changed', 'Your password has been changed successfully.');
      navigation.navigate('Login');
      navigation.navigate('Login');
    } catch (error) {
      console.log('Error changing password:', error);
      Alert.alert(
        'Error',
        'An error occurred while changing your password. Please try again later.',
      );
    }
  };

  const validatePassword = input => {
    let newSuggestions = [];

    if (input.length < 8) {
      newSuggestions.push('-Password contains "0-9, A-Z, a-z, @-$"');
    }

    setSuggestions(newSuggestions);

  };

  const [suggestions, setSuggestions] = useState([]);

  return (
    <View style={styles.container}>
      <View style={styles.formContainer}>
        {/* <View style={styles.headerContainer}>
          <Image
            style={styles.fhLogoStyle}
            source={Images.FH_logos}
            resizeMode="stretch"
          />
        </View> */}
        <View
          style={styles.filmHookImg}
        >
          <Image
            style={{ height: responsiveHeight(16), width: responsiveWidth(87) }}
            source={Images.filmhook}
            resizeMode="stretch"
          />
        </View>

        <View style={styles.boxContent}>
          <TextInput
            placeholder="Password"
            maxLength={12}
            placeholderTextColor="black"
            value={password}
            onChangeText={text => {
              setPassword(text);
              validatePassword(text);
            }}
            secureTextEntry={!showPassword}
            style={styles.input}
          />

          <TouchableOpacity
            onPress={toggleShowPassword}
            style={styles.showPassword}
          >
            {showPassword ? (
              <Image
                source={Images.password_eye}
                style={styles.eyeIcon}
              />
            ) : (
              <Image
                source={Images.eye}
                style={styles.eyeIcon}
              />
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.suggestionsText}>
          {suggestions.map((suggestion, index) => (
            <Text key={index}>
              {suggestion}
              {'\n'}
            </Text>
          ))}
        </Text>

        <View style={styles.boxContent}>

          <TextInput
            placeholder="Confirm Password"
            value={cPassword}
            placeholderTextColor="black"
            onChangeText={text => setCPassword(text)}
            secureTextEntry={true}
            style={styles.input}
          />

          <TouchableOpacity
            onPress={toggleShowConfirmPassword}
            style={styles.showPassword}
          >
            {showConfirmPassword ? (
              <Image
                source={Images.password_eye}
                style={styles.eyeIcon}
              />
            ) : (
              <Image
                source={Images.eye}
                style={styles.eyeIcon}
              />
            )}
          </TouchableOpacity>

        </View>
      </View>

      <TouchableOpacity style={styles.resetButton} onPress={handleResetPassword}>
        <Text style={styles.resetButtonText}>Reset Password</Text>
      </TouchableOpacity>
    </View>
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
  showPassword: {
    position: 'absolute',
    right: responsiveWidth(6),
    height: responsiveHeight(2.8),
    width: responsiveWidth(7),
    top: 20,
  },
  eyeIcon: {
    width: '100%',
    height: '100%',
    tintColor: '#00a2e8'
  },
  filmHookImg: {
    height: responsiveHeight(8),
    width: responsiveWidth(89),
    marginBottom: responsiveHeight(2),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent'
  },
  boxContent: {
    height: responsiveHeight(8),
    width: responsiveWidth(85.1),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(3),
    borderRadius: responsiveWidth(3.2),
    borderWidth: responsiveWidth(0.3),
    color: 'black',
  },
  input: {
    fontWeight: '500',
    height: responsiveHeight(6),
    width: '90%',
    fontSize: responsiveFontSize(2),
    paddingHorizontal: responsiveWidth(4),
    color: 'black',
  },
  resetButton: {
    backgroundColor: 'black',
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
  formContainer: {
    width: '100%',
    backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(3),
  },
  suggestionsText: {
    color: 'red',
    left: responsiveWidth(1.3),
    // bottom: responsiveHeight(1)
  },
});
