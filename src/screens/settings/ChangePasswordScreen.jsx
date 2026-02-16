import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useState } from 'react';
import { Alert, Image, StyleSheet } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Text, TouchableOpacity, View, TextInput } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';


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
      <View style={styles.container}>
        <View style={styles.formContainer}>
          <View style={styles.headerImgContainer}>
            <Image style={{ height: responsiveHeight(12), width: responsiveWidth(87) }} source={Images.filmhook} resizeMode="stretch" />
          </View>
          <View style={styles.boxContent}>

            {/* <TextInput
              style={styles.input}
              placeholder="Current Password"
              placeholderTextColor="black"
              value={currentPassword}
              onChangeText={text => setCurrentPassword(text)}
            /> */}

            <TextInput
              mode="outlined"
              placeholder="Current Password"
              activeOutlineColor="gray"
              placeholderTextColor="gray"
              value={currentPassword}
              onChangeText={text => setCurrentPassword(text)}
              autoCapitalize="none"
              style={[styles.input, { backgroundColor }]}
            />
          </View>

          <View style={styles.boxContent}>
            {/* <TextInput
              style={styles.input}
              placeholder="New Password"
              placeholderTextColor="black"
              value={newPassword}
              onChangeText={text => setNewPassword(text)}
            /> */}

            <TextInput
              mode="outlined"
              placeholder="New Password"
              activeOutlineColor="gray"
              placeholderTextColor="gray"
              value={newPassword}
              onChangeText={text => setNewPassword(text)}
              style={[styles.input, { backgroundColor }]}
              autoCapitalize="none"
              theme={{ colors: { outline: 'transparent' } }}
            />
          </View>
          <View style={styles.boxContent}>

            <TextInput
              mode="outlined"
              placeholder="Confirm Password"
              activeOutlineColor="gray"
              placeholderTextColor="gray"
              value={confirmPassword}
              onChangeText={text => setConfirmPassword(text)}
              style={[styles.input, { backgroundColor }]}
              autoCapitalize="none"
              theme={{
                colors: {
                  outline: 'transparent',
                  onSurfaceVariant: 'white',
                  placeholder: color,
                  primary: 'gray',
                }
              }}
            />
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
    width: '100%',
    height: '100%',
  },
  headerImgContainer: {
    height: responsiveHeight(7.5),
    width: responsiveWidth(85),
    marginBottom: responsiveHeight(5),
    justifyContent: 'center',
    alignItems: 'center',
  },
  boxContent: {
    marginVertical: 7,
    width: 350,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    borderRadius: 10,
    alignItems: 'center'
  },

  input: {
    height: responsiveHeight(4.1),
    borderColor: 'none',
    width: 350,
    fontSize: responsiveFontSize(1.7),
    fontWeight: '500',
    fontFamily: 'Quicksand-Medium',
    paddingHorizontal: 12,
    borderRadius: 20,
    justifyContent: 'center',
    // outlineStyle: { borderRadius: 8 },
  },
  formContainer: {
    width: '100%',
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
