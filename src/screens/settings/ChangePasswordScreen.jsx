import React, { useContext, useEffect, useState } from 'react';
import { ImageBackground, Text, TouchableOpacity } from 'react-native';
import { Image } from 'react-native';
import { View, TextInput, Button, Alert, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import PublicAPI from '../../api/publicAPI';

import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import { nativeViewHandlerName } from 'react-native-gesture-handler/lib/typescript/handlers/NativeViewGestureHandler';
import { privateDecrypt } from 'crypto';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from '../../../src/constants/assetsImports';
const ChangePasswordScreen = () => {
  const navigation = useNavigation();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const { backgroundColor, color } = useContext(ThemeContext);

  const handleChangePassword = async () => {
    try {
      const email = await AsyncStorage.getItem('mail');

      if (!currentPassword) {
        Alert.alert('Error', 'Please enter your current password.');
        return;
      }

      if (newPassword !== confirmPassword) {
        Alert.alert('Error', 'New password and confirm password do not match.');
        return;
      }

      const response = await privateAPI.post('/user/changeUserPassword', {
        email: email,
        currentPassword: currentPassword,
        newPassword: newPassword,
      });

      console.log('Password changed', response.data);
      Alert.alert('Success', 'Password changed successfully.');
      navigation.navigate('Tabbar');
    } catch (error) {
      console.log('Error:', error);
      Alert.alert('Error', 'An error occurred while changing password.');
    }
  };

  return (
    <>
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
                placeholder="Current Password"
                placeholderTextColor="black"
                value={currentPassword}
                onChangeText={text => setCurrentPassword(text)}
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
                value={newPassword}
                onChangeText={text => setNewPassword(text)}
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
                placeholder="Confirm Password"
                placeholderTextColor="black"
                value={confirmPassword}
                onChangeText={text => setConfirmPassword(text)}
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
    marginBottom: responsiveHeight(2),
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
    width: responsiveWidth(45),

    borderRadius: responsiveWidth(3),
    // height: responsiveHeight(6),
  },
  resetButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
  },
});
export default ChangePasswordScreen;
