import React, { useContext, useState } from 'react';
import { ImageBackground, Text, TouchableOpacity } from 'react-native';
import { Image } from 'react-native';
import { View, TextInput, Alert, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from '../../constants/assetsImports';


const ChangePasswordScreen = () => {
  const navigation = useNavigation();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const { backgroundColor } = useContext(ThemeContext);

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
              style={styles.image}
              source={Images.FH_logos}
              resizeMode="stretch"
            />
          </View>
          <View
            style={styles.imgContainer}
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
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    width: '100%',
    height: '100%',
  },
  headerContainer: {
    height: responsiveHeight(25),
    width: responsiveWidth(35),
  },
  image: {
    height: responsiveHeight(25),
    width: responsiveWidth(35),
    alignSelf: 'center',
  },
  imgContainer: {
    height: responsiveHeight(8),
    width: responsiveWidth(89),
    marginBottom: responsiveHeight(2),
    justifyContent: 'center',
    alignItems: 'center',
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
  resetButton: {
    backgroundColor: '#00A2E8',
    padding: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    top: responsiveHeight(2),
    marginTop: responsiveHeight(2),
    width: responsiveWidth(45),
    borderRadius: responsiveWidth(3),
  },
  resetButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
  },
});
export default ChangePasswordScreen;
