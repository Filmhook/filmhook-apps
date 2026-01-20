import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import {
    Keyboard,
    KeyboardAvoidingView,
    Linking,
    Platform,
    ScrollView,
    StyleSheet,
    TouchableWithoutFeedback
} from 'react-native';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';

const RegisterCompany = () => {
  const [isRegistered, setIsRegistered] = useState(null);
  const [companyLink, setCompanyLink] = useState('');
  const navigate = useNavigation();
  const theme = useContext(ThemeContext);

  useEffect(() => {
    const loadCompanyLink = async () => {
      try {
        const savedLink = await AsyncStorage.getItem('companyLink');
        if (savedLink) setCompanyLink(savedLink);
      } catch (e) {
        throw new Error('Error fetching previous response. Please try again.');
      }
    };
    loadCompanyLink();
  }, []);

  useEffect(() => {
    const saveCompanyLink = async () => {
      try {
        await AsyncStorage.setItem('companyLink', companyLink);
      } catch (e) {
        // handle error if needed
      }
    };
    if (companyLink) saveCompanyLink();
  }, [companyLink]);

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.backgroundColor }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 70 : 0} // adjust if needed
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.pb80}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Title */}
          <Text style={styles.header}>PRODUCTION COMPANY PROFILE SETUP</Text>

          {/* Description */}
          <Text style={styles.desc}>
            Register your Production Company to start Casting Talents by Posting Auditions and Media
            Recruitment Jobs tailored to the next going project needs.
          </Text>

          {/* Question */}
          <View style={styles.questionWrap}>
            <Text style={styles.question}>
              <Text style={globals.colorPrimary}> i </Text>
              Is that your Company has already been Legally Registered as per Government records &
              been shown as still <Text style={styles.textBold}>ACTIVE</Text> status at any
              of the corporate website page links?
            </Text>
          </View>

          {/* Note */}
          <View style={styles.noteWrap}>
            <Text style={styles.noteText}>
              <Text style={styles.textBold}>Note :</Text> If Selected,
              <Text style={styles.boldYes}> YES </Text>
              submit a link by any of the website link of your company registered.
              {'\n'}
              If Selected, <Text style={styles.boldNo}> NO </Text>
              must need to fill the complete detailed verification.
            </Text>
          </View>

          {/* YES/NO */}
          <View style={styles.radioRow}>
            <TouchableOpacity style={styles.radioOption} onPress={() => setIsRegistered(true)}>
              <View style={[styles.radio, isRegistered === true && styles.radioSelected]} />
              <Text style={styles.radioLabel}>YES</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.radioOption} onPress={() => setIsRegistered(false)}>
              <View style={[styles.radio, isRegistered === false && styles.radioSelected]} />
              <Text style={styles.radioLabel}>NO</Text>
            </TouchableOpacity>
          </View>

          {/* YES input */}
          {isRegistered === true && (
            <View style={styles.linkBox}>
              <Text style={styles.linkHelper}>
                To get Verified Faster, Copy the link from
                <Text style={styles.textBold}> ACTIVE </Text>
                status company's valid corporate page.
              </Text>

              <View style={styles.linkInputRow}>
                <TextInput
                  style={styles.linkInput}
                  placeholder="Paste the link here!"
                  value={companyLink}
                  onChangeText={setCompanyLink}
                   placeholderTextColor="rgb(145, 145, 145)"
                />
              </View>

              <View style={styles.linkContainer}>
                <TouchableOpacity
                  onPress={() => Linking.openURL('https://www.thecompanycheck.com')}
                >
                  <Text style={styles.urlText}>www.thecompanycheck.com</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => Linking.openURL('https://www.planetexim.net')}>
                  <Text style={styles.urlText}>www.planetexim.net</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => Linking.openURL('https://www.thecompanycheck.com')}
                >
                  <Text style={styles.urlText}>www.thecompanycheck.com</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => Linking.openURL('https://www.planetexim.net')}>
                  <Text style={styles.urlText}>www.planetexim.net</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Continue Button */}
          <TouchableOpacity
            style={styles.continueBtn}
            onPress={() =>
              navigate.navigate('CompanyRegisterForm', {
                companyLink,
                isRegistered,
              })
            }
          >
            <Text style={styles.continueBtnText}>CONTINUE</Text>
          </TouchableOpacity>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
    linkContainer: { paddingHorizontal: 16, marginTop: 8 },
  textBold: { fontWeight: 'bold' },
  container: { flex: 1, paddingVertical: 16 },
  header: {
    fontWeight: '800',
    fontSize: 22,
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: 0.4,
  },
  desc: {
    textAlign: 'justify',
    fontSize: 15,
    marginBottom: 18,
    fontWeight: '600',
    lineHeight: 22,
    paddingHorizontal: 16,
  },
  questionWrap: { padding: 8, marginBottom: 6 },
  question: { fontSize: 15, letterSpacing: 0.1 },
  noteWrap: {
    backgroundColor: '#3fbffd',
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 13,
    borderColor: 'black',
    borderWidth: 2,
  },
  noteText: { fontSize: 13.5, lineHeight: 18 },
  boldYes: { fontWeight: 'bold', paddingHorizontal: 2, borderRadius: 2 },
  boldNo: { fontWeight: 'bold', paddingHorizontal: 2, borderRadius: 2 },

  radioRow: {
    flexDirection: 'column',
    marginVertical: 12,
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 5,
    gap: 12,
  },
  radioOption: { flexDirection: 'row', alignItems: 'center', marginRight: 22 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#00a2e8',
    marginRight: 7,
  },
  radioSelected: { backgroundColor: '#00a2e8', borderColor: '#00a2e8' },
  radioLabel: { fontSize: 16, fontWeight: 'bold', },

  linkBox: { marginBottom: 12 },
  linkHelper: {
    fontSize: 14,
    marginBottom: 7,
    fontWeight: '500',
    paddingHorizontal: 16,
    paddingVertical: 5,
    textAlign: 'center',
  },
  linkInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 5,
    position: 'relative',
  },
  linkInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#bbb',
    borderRadius: 7,
    padding: 8,
    marginRight: 7,
    fontSize: 14.5,
  },
  continueBtn: {
    backgroundColor: '#20b8ff',
    borderRadius: 11,
    padding: 15,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 28,
    elevation: 2,
    marginHorizontal: 16,
  },
  continueBtnText: { fontWeight: 'bold', fontSize: 18, letterSpacing: 0.7, color: "white" },
  pb80: { paddingBottom: 80 }
});

export default RegisterCompany;
