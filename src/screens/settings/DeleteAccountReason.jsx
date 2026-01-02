import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState } from 'react';
import { ImageBackground, Text, TouchableOpacity } from 'react-native';
import { Image } from 'react-native';
import { View, TextInput, Alert, StyleSheet } from 'react-native';

import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { useNavigation } from '@react-navigation/native';
import { Images } from '../../constants/assetsImports';

const DeleteAccountReason = () => {
  const [reason, setReason] = useState();
  const navigation = useNavigation();

  const sendDeleteReason = async () => {
    const userId = await AsyncStorage.getItem('userId');
    const url = 'https://filmhook.annularprojects.com/filmhook-0.1/user/saveDeleteReason';
    const body = {
      userId: userId,
      deleteReason: reason,
    };

    try {
      const response = await privateAPI.post(url, body);

      if (response.status === 200) {
        Alert.alert('Success', 'Reason has been sent to Admin.');
        navigation.goBack('Tabbar');
      } else {
        Alert.alert('Error', 'Failed to send reason. Please try again later.');
      }
    } catch (error) {
      console.error('Error:', error.message);
      Alert.alert('Error', 'An error occurred while sending the reason.');
    }
  };

  return (
    <>
      <View style={styles.container}>
        <View style={styles.formContainer}>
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

          <View style={styles.deleteSection}>
            <Text style={styles.reasonText}>
              Reason for Deleting your account
            </Text>
          </View>

          <View style={styles.boxContent}>
            <ImageBackground
              style={styles.inputContainer}
              source={Images.FH_logos}
              resizeMode="stretch"
            >
              <TextInput
                style={styles.input}
                placeholderTextColor="black"
                onChangeText={text => setReason(text)}
                value={reason}
              />
            </ImageBackground>
          </View>

          <TouchableOpacity style={styles.resetButton} onPress={sendDeleteReason}>
            <Text style={styles.resetButtonText}>Submit Request</Text>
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
  deleteSection: {
    borderColor: 'black',
    width: '85%',
    height: '8%'
  },
  reasonText: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '500'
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
    width: responsiveWidth(40),
    borderRadius: responsiveWidth(3),
  },
  resetButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
  },
});
export default DeleteAccountReason;
