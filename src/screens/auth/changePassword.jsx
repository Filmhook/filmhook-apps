import React, { useState } from 'react';
import { ImageBackground, Text, TouchableOpacity } from 'react-native';
import { Image } from 'react-native';
import { View, TextInput, Button, Alert, StyleSheet } from 'react-native';

import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Images } from '../../../../src/constants/assetsImports';

const ChangePasswordScreen = () => {
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleChangePassword = async () => {
    try {
      const response = await fetch(
        'https://filmhook.annularprojects.com/DemoProject-0.0.1-SNAPSHOT/user/changeUserPassword',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization:
              'Bearer eyJhbGciOiJIUzUxMiJ9.eyJ1c2VyTmFtZSI6IkpvaG4gRG9lIiwidXNlclR5cGUiOiJjb21tb25Vc2VyIiwiaWF0IjoxNzEwMzMwMjkzLCJleHAiOjE3MTAzMzExOTN9.Ko_mw5RzwyX9Jnn2sfRgEx3iNg8zeKMlryDjVuHJZ6e2STcSFlv-EW51Idv9GwYrAdN5hjAcvuIsu42o9T-emw',
          },
          body: JSON.stringify({
            email: email,
            currentPassword: currentPassword,
            newPassword: newPassword,
          }),
        },
      );

      Alert.alert('Success', 'Password changed successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to change password');
    }
  };

  const validatePassword = input => {
    let newSuggestions = [];

    if (input.length < 8) {
      newSuggestions.push('-Password contains "0-9, A-Z, a-z, @-$"');
    }
    // if (!/\d/.test(input)) {
    //  newSuggestions.push('Add at least one number')
    // }

    // if (!/[A-Z]/.test(input) || !/[a-z]/.test(input)) {
    //  newSuggestions.push('-Include both upper and lower case letters')
    // }

    // if (!/[^A-Za-z0-9]/.test(input)) {
    //  newSuggestions.push('-Include at least one special character')
    // }

    setSuggestions(newSuggestions);

    //  console.log('password '+newSuggestions)

    // Determine password strength based on suggestions
    if (input.length == 0) {
      setStrength('Too Weak');
    } else if (input.length <= 3) {
      setStrength('Weak');
    } else if (input.length >= 3 && input.length <= 5) {
      setStrength('Moderate');
    } else if (input.length >= 5 && input.length < 8) {
      setStrength('Strong');
    } else {
      setStrength('Very Strong');
    }
  };

  const [suggestions, setSuggestions] = useState([]);
  const [strength, setStrength] = useState('');

  return (
    <>
      <View style={styles.container}>
        <View style={styles.formContainer}>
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
          {/* <View style={{ borderWidth:1,justifyContent:'center',alignItems:'center'}}>

          <Text style={styles.header}>Forgot Password</Text>
        </View> */}
          <View style={styles.boxContent}>
            <ImageBackground
              style={styles.inputContainer}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor="black"
                value={email}
                onChangeText={text => setEmail(text)}
              />
            </ImageBackground>
          </View>

          <View style={styles.boxContent}>
            <ImageBackground
              style={styles.inputContainer}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <TextInput
                style={styles.input}
                placeholder="Current Password"
                placeholderTextColor="black"
                onChangeText={text => setCurrentPassword(text)}
                value={currentPassword}
              />
            </ImageBackground>
          </View>
          <View style={styles.boxContent}>
            <ImageBackground
              style={styles.inputContainer}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <TextInput
                style={styles.input}
                placeholder="New Password"
                placeholderTextColor="black"
                onChangeText={text => {
                  setNewPassword(text);
                  validatePassword(text);
                }}
                value={newPassword}
              />
            </ImageBackground>
          </View>

          <TouchableOpacity style={styles.resetButton} onPress={handleChangePassword}>
            <Text style={styles.resetButtonText}>Change Password</Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    // justifyContent: 'center',
    alignItems: 'center',
    //padding: responsiveWidth(3),
    backgroundColor: '#f5f5f5',

    width: '100%',
    height: '100%',
  },
  headerContainer: {
    // flexDirection: 'row',
    // alignSelf: 'center',
    // borderWidth:1,
    //bottom:responsiveHeight(5),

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

  inputContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    //marginBottom: responsiveHeight(2),

    //borderWidth: responsiveWidth(0.4),
    //paddingHorizontal: responsiveWidth(8),
    // borderRadius: responsiveWidth(1),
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
    // right: responsiveWidth(2),
    color: 'black',
    fontWeight: '500',
  },
  formContainer: {
    width: '100%',
    // height: '60%',
    // padding: responsiveWidth(3),
    backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(3),
    //  paddingTop: 0,
    // bottom:responsiveHeight(2)
    // borderWidth:1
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
    width: responsiveWidth(40),

    borderRadius: responsiveWidth(3),
    // height: responsiveHeight(6),
  },
  resetButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
    textAlign: '',
  },
});
export default ChangePasswordScreen;
