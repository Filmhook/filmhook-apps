import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Image, Linking, SafeAreaView, StyleSheet, ToastAndroid, TouchableOpacity } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { ScrollView, Text, TextInput, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';

const ReportMailSignIn = () => {
  const [data, setData] = useState('');
  const [usertype, setUsertype] = useState(null);
  const recipient = 'reportanissue@supportfilm-hookapp.com';
  const { backgroundColor, color } = useContext(ThemeContext);
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const openEmailClient = async () => {
    if (!subject || !message) {
      ToastAndroid.show('Please enter headline and message');
      return;
    }

    try {
      setLoading(true);

      const url = `mailto:${recipient}?subject=${encodeURIComponent(
        subject,
      )}&body=${encodeURIComponent(message)}`;

      await Linking.openURL(url);

      setTimeout(() => {
        setLoading(false);
        setShowSuccessModal(true);
        setSubject('');
        setMessage('');
      }, 1000);

    } catch (err) {
      setLoading(false);
      ToastAndroid.show('An error occurred while opening mail');
    }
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
    <SafeAreaView style={styles.containerparent}>
      <ScrollView style={{ backgroundColor }}>
        <View style={styles.container}>
          <View style={styles.formContainer}>

            <View style={styles.header}>
              <View style={styles.headerImgContainer}>
                <Image
                  style={{
                    height: responsiveHeight(17),
                    width: responsiveWidth(87),
                  }}
                  source={Images.filmhook}
                  resizeMode="stretch"
                />
              </View>
              <View style={styles.userTypeContainer}>
                <Text style={styles.userTypeText}>Public User</Text>
              </View>
            </View>
            <View style={styles.reportBox}>
              <Text
                style={styles.reportTextStyled}
              >
                Report & Issues
              </Text>
            </View>
            <View>
              <View style={{ marginTop: responsiveHeight(3) }}>
                <Text
                  style={styles.subjectText}
                >
                  Headline:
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
                    placeholder="Write Issus...."
                    multiline
                    value={message}
                    onChangeText={text => setMessage(text)}
                    style={styles.multilineInput}
                  />
                </View>
              </View>
            </View>
            <View style={styles.submitBtn}>
              <TouchableOpacity
                style={[styles.submitButton, loading && { opacity: 0.6 }]}
                onPress={openEmailClient}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.submitButtonText}>Submit</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
      <Text style={styles.copyright}>
        Copyright © 2024 Film-Hook Media Apps. All Rights Reserved
      </Text>
      {showSuccessModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.tickCircle}>
              <Text style={styles.tickText}>✓</Text>
            </View>

            <Text style={styles.modalTitle}>
              Thank you for reporting this issue.
            </Text>

            <Text style={styles.modalSubText}>
              Our team will connect with you shortly.
            </Text>

            <TouchableOpacity
              style={styles.okButton}
              onPress={() => setShowSuccessModal(false)}
            >
              <Text style={styles.okText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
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
    width: '100%',
    height: '100%',
  },
  containerparent: {
    flex: 1,
    backgroundColor: '#fff',
    marginTop: 25,
  },
  formContainer: {
    width: '100%',
    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(3),
  },
  header: {
    marginTop: 15,
  },
  headerImgContainer: {
    height: responsiveHeight(7.5),
    width: responsiveWidth(85),
    marginBottom: responsiveHeight(5),
    justifyContent: 'center',
    alignItems: 'center',
  },

  userTypeContainer: {
    position: 'absolute',
    top: '63%',
    width: '83%',
    alignItems: 'flex-end',
  },

  userTypeText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#00a2e8',
  },

  reportBox: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  subjectText: {
    flexDirection: 'row',
    fontWeight: '500',
    fontSize: responsiveHeight(2),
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
    fontSize: responsiveFontSize(2),
  },
  multilineInputContainer: {
    height: responsiveHeight(15),
    width: '100%',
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
    height: responsiveHeight(4),
    width: responsiveWidth(30),
    borderRadius: responsiveHeight(1),
    backgroundColor: '#00A2E8',
  },
  submitButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
  },
  copyright: {
    textAlign: 'center',
    fontSize: 11,
    color: '#888',
    marginBottom: 20,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalContainer: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    elevation: 10,
  },

  tickCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#00A651',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  tickText: {
    color: '#fff',
    fontSize: 30,
    fontWeight: 'bold',
  },

  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalSubText: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    marginBottom: 15,
  },
  okButton: {
    backgroundColor: '#00A651',
    paddingHorizontal: 30,
    paddingVertical: 8,
    borderRadius: 6,
  },
  okText: {
    color: '#fff',
    fontWeight: '600',
  },
});
