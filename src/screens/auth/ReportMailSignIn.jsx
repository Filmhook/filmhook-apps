import { Image, StyleSheet } from 'react-native';
import React, { useContext, useEffect, useState } from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { TouchableOpacity } from 'react-native';
import privateAPI from '../../api/privateAPI';
import { Linking } from 'react-native';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from '../../constants/assetsImports';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScrollView, Text, TextInput, View } from '../../components/themed';

const ReportMailSignIn = () => {
  const [data, setData] = useState('');
  const [usertype, setUsertype] = useState(null);
  const recipient = 'reportanissue@supportfilm-hookapp.com';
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

          <View
            style={styles.imgContainer}
          >
            <Image
              style={{
                height: responsiveHeight(16),
                width: responsiveWidth(87),
              }}
              source={Images.filmhook}
              resizeMode="stretch"
            />
          </View>
          <View style={styles.reportBox}>
            <Text
              style={styles.reportTextStyled}
            >
              Report Issues
            </Text>
          </View>
          <View>
            <View style={{ marginTop: responsiveHeight(3) }}>
              <Text
                style={styles.subjectText}
              >
                Subject:
              </Text>

              <View style={styles.boxContent}>
                <TextInput
                  placeholder="Title"
                  placeholderTextColor="gray"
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
                  multiline
                  value={message}
                  onChangeText={text => setMessage(text)}
                  style={styles.multilineInput}
                />
              </View>
            </View>
          </View>
          <View style={styles.submitBtn}>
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
  reportTextStyled: {
    fontSize: responsiveFontSize(4),
    fontWeight: '900',
    textDecorationLine: 'underline'
  },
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
  imgContainer: {
    height: responsiveHeight(8),
    width: responsiveWidth(85),
    marginBottom: responsiveHeight(2),
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  reportBox: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  subjectText: {
    flexDirection: 'row',
    fontWeight: '500',
    fontSize: responsiveHeight(3),
    marginBottom: responsiveHeight(2),
  },
  boxContent: {
    borderRadius: 10,
    marginVertical: 7,
    width: 350,
    height: 43,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    alignSelf: 'center',
    justifyContent: 'center'
  },
  input: {
    height: responsiveHeight(5.0),
    borderColor: 'white',
    width: '100%',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
    fontFamily: 'Quicksand-Medium',
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  messageText: {
    flexDirection: 'row',
    color: 'black',
    fontWeight: '500',
    fontSize: responsiveFontSize(3),
    marginBottom: responsiveWidth(2),
  },
  multilineInputContainer: {
    height: responsiveHeight(15),
    width: '100%',
    // marginLeft: responsiveWidth(22),
    borderColor: 'black',
    borderRadius: responsiveHeight(1),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  multilineInput: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
    padding: responsiveWidth(2),
    textAlignVertical: 'top',
  },
  submitBtn: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(5),
  },
  submitButton: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    height: responsiveHeight(5),
    width: responsiveWidth(23),

    borderRadius: responsiveHeight(1),
    backgroundColor: '#00A2E8',
  },
  submitButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
  },
});
