import { Linking, StyleSheet } from 'react-native';
import React, { useContext, useEffect, useState } from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import privateAPI from '../../api/privateAPI';
import { TextInput } from 'react-native';
import { ThemeContext } from '../../theme/ThemeProvider';
import { ScrollView, Text, TouchableOpacity, View } from '../../components/themed';

const ReportMail = () => {
  const [data, setData] = useState('');
  const [usertype, setUsertype] = useState(null);
  const recipient = 'support@film-hookmediaapps.com';

  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const { backgroundColor, color } = useContext(ThemeContext);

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
    <ScrollView style={[styles.container, { backgroundColor }]}>
      <View style={[styles.mainContainer, { backgroundColor }]}>
        <View style={styles.reportTextBox}>
          <Text
            style={[styles.reportText, { color: color }]}
          >
            Report Issues
          </Text>
        </View>
        <View>
          <View style={styles.imageContainer}>
            <TouchableOpacity style={styles.profileImageWrapper}>
              <FastImage source={{ uri: data?.userProfilePic }} style={styles.profileImage} />
            </TouchableOpacity>
            <View style={styles.userInfo}>
              <Text style={[styles.userName, { color: color }]}>{data.userName}</Text>
              <Text style={[styles.usertype, { color: color }]}>{usertype}</Text>
            </View>
          </View>

          <View style={{ marginTop: responsiveHeight(3) }}>
            <Text
              style={[styles.subjectText, { color: color }]}
            >
              Subject:
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                placeholder="Title"
                placeholderTextColor="black"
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
                placeholderTextColor="black"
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
    </ScrollView>
  );
};

export default ReportMail;

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  mainContainer: {
    flex: 1,
    paddingVertical: responsiveHeight(2),
  },
  reportTextBox: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  reportText: {
    fontSize: responsiveFontSize(4),
    fontWeight: '900',
    textDecorationLine: 'underline',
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
  subjectText: {
    flexDirection: 'row',
    marginLeft: responsiveWidth(5),
    fontWeight: '500',
    fontSize: responsiveHeight(3),
    marginBottom: responsiveHeight(2),
  },
  inputContainer: {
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
    height: responsiveHeight(3.5),
    width: responsiveWidth(17),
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
