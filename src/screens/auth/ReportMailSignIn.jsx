import { Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import React, { useContext, useEffect, useState } from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { TouchableOpacity } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import privateAPI from '../../../api/privateAPI';
import { Linking } from 'react-native';
import { ThemeContext } from '../../../theme/ThemeProvider';
import { Images } from '../../../../src/constants/assetsImports';

const ReportMailSignIn = () => {
  const [data, setData] = useState('');
  const [usertype, setUsertype] = useState(null);
  const recipient = 'reportanissue@supportfilm-hookapp.com'; // Constant
  const { backgroundColor, color } = useContext(ThemeContext);

  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const openEmailClient = () => {
    const url = `mailto:${recipient}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(message)}`;

    Linking.openURL(url).catch(err => console.error('An error occurred', err));
  };

  useEffect(() => {
    const fetchData = async () => {
      const userId = await AsyncStorage.getItem('userId');
      const url = 'user/getUserId';
      const data = {
        userId: userId,
      };
      try {
        const response = await privateAPI.post(url, data, {});
        console.log(response.data);
        setData(response.data.data);
      } catch (error) {
        console.log('Error:', error);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const fetchUsertype = async () => {
      try {
        const usertypeValue = await AsyncStorage.getItem('usertype');
        if (usertypeValue !== null) {
          setUsertype(usertypeValue);
        }
      } catch (error) {
        console.error('Error fetching usertype from AsyncStorage:', error);
      }
    };

    fetchUsertype();
  }, []);
  return (
    <ScrollView style={{ backgroundColor }}>
      <View style={styles.container}>
        <View style={styles.formContainer}>
          <View style={styles.headerContainer}>
            <Image
              style={{
                height: responsiveHeight(25),
                width: responsiveWidth(41),
                alignSelf: 'center',
              }}
              source={Images.FH_logos}
            />
          </View>
          <View
            style={{
              height: responsiveHeight(8),
              width: responsiveWidth(85),
              marginBottom: responsiveHeight(2),
              justifyContent: 'center',
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            <Image
              style={{
                height: responsiveHeight(7),
                width: responsiveWidth(85),
              }}
              source={Images.Film_hook}
              resizeMode="stretch"
            />
          </View>
          <View style={{ justifyContent: 'center', alignItems: 'center' }}>
            <Text
              style={{
                fontSize: responsiveFontSize(4),
                fontWeight: '900',
                color: color,
                textDecorationLine: 'underline',
              }}
            >
              Report Issues
            </Text>
          </View>
          <View>
            {/* <View style={styles.imageContainer}>
            <TouchableOpacity style={styles.profileImageWrapper}>
              <FastImage source={{ uri: data?.userProfilePic }} style={styles.profileImage} />
            </TouchableOpacity>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{data.userName}</Text>
              <Text style={styles.usertype}>{usertype}</Text>
            </View>
          </View> */}
            {/* <View style={{ marginTop: responsiveHeight(3) }}>
            <Text style={{ flexDirection: "row", marginLeft: responsiveWidth(5), color: "black", fontSize: responsiveFontSize(3), fontWeight: "500", marginBottom: responsiveHeight(2) }}>From:</Text>
            <View style={styles.inputContainer}>
              <TextInput
                placeholder='Email'
                placeholderTextColor="black"
                value={email}
                onChangeText={text => setEmail(text)}
                style={styles.input}
              />
            </View>
          </View> */}
            <View style={{ marginTop: responsiveHeight(3) }}>
              <Text
                style={{
                  flexDirection: 'row',
                  marginLeft: responsiveWidth(5),
                  color: color,
                  fontWeight: '500',
                  fontSize: responsiveHeight(3),
                  marginBottom: responsiveHeight(2),
                }}
              >
                Subject:
              </Text>
              <View style={styles.inputContainer}>
                <TextInput
                  placeholder="Title"
                  // placeholderTextColor="black"
                  value={subject}
                  onChangeText={text => setSubject(text)}
                  style={styles.input}
                />
              </View>
            </View>
            <View style={{ marginTop: responsiveHeight(3) }}>
              <Text style={[styles.messageText, { color: color }]}>Message:</Text>
              <View style={styles.multilineInputContainer}>
                <TextInput
                  placeholder="Compose email"
                  // placeholderTextColor="black"
                  multiline
                  value={message}
                  onChangeText={text => setMessage(text)}
                  style={styles.multilineInput}
                />
              </View>
            </View>
            <TouchableOpacity style={styles.submitButton} onPress={openEmailClient}>
              <Text style={styles.submitButtonText}>Submit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default ReportMailSignIn;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    // backgroundColor: '#f5f5f5',
    width: '100%',
    height: '100%',
  },
  formContainer: {
    width: '100%',
    // backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(3),
  },
  headerContainer: {
    height: responsiveHeight(25),
    width: responsiveWidth(35),
    bottom: responsiveHeight(1),
  },
  profileImageWrapper: {
    borderRadius: responsiveHeight(4),
    width: responsiveWidth(12),
    height: responsiveHeight(6),
    top: responsiveHeight(0.5),
    left: responsiveWidth(1.5),
  },
  profileImage: {
    height: '100%',
    width: '100%',
    borderRadius: responsiveHeight(5),
  },
  imageContainer: {
    flexDirection: 'row',
    marginLeft: responsiveWidth(3),
    marginTop: responsiveHeight(2),
    backgroundColor: 'white',
    borderRadius: responsiveHeight(5),
    width: responsiveWidth(15),
    height: responsiveHeight(7),
    shadowColor: 'blue',
    shadowOffset: { width: 0, height: 0.1 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 10,
  },
  userInfo: {
    flexDirection: 'column',
    width: responsiveWidth(78),
    left: responsiveWidth(5),
    height: 70,
  },
  userName: {
    color: 'black',
    fontSize: responsiveHeight(2),
    fontWeight: '600',
  },
  usertype: {
    color: 'black',
    fontSize: responsiveFontSize(1.5),
    fontWeight: '600',
  },
  inputContainer: {
    // borderWidth: 1.5,
    height: responsiveHeight(5),
    width: responsiveWidth(70),
    marginLeft: responsiveWidth(22),
    borderColor: 'black',
    borderRadius: responsiveHeight(1),
    backgroundColor: 'lightgray',
  },
  input: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
  },
  messageText: {
    flexDirection: 'row',
    marginLeft: responsiveWidth(5),
    color: 'black',
    fontWeight: '500',
    fontSize: responsiveFontSize(3),
    marginBottom: responsiveWidth(2),
  },
  multilineInputContainer: {
    // borderWidth: 1.5,
    height: responsiveHeight(15),
    width: responsiveWidth(70),
    marginLeft: responsiveWidth(22),
    borderColor: 'black',
    borderRadius: responsiveHeight(1),
    backgroundColor: 'lightgray',
  },
  multilineInput: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
    padding: responsiveWidth(2),
    textAlignVertical: 'top',
  },
  submitButton: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    height: responsiveHeight(5),
    width: responsiveWidth(23),
    marginLeft: responsiveWidth(50),
    marginTop: responsiveHeight(5),
    borderRadius: responsiveHeight(1),
    backgroundColor: '#00A2E8',
  },
  submitButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
  },
});
