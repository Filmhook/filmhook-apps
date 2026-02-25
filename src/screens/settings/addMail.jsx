import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
} from 'react-native';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import { Images } from '../../constants/assetsImports';

const BackupEmailScreen = () => {
  const [primaryOtp, setPrimaryOtp] = useState('');
  const [backupEmail, setBackupEmail] = useState('');
  const [backupOtp, setBackupOtp] = useState('');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <Image
            source={Images.filmhook}
            resizeMode="stretch"
            style={styles.logo}
          />
          <Text style={styles.userType}>Public User</Text>
        </View>

        {/* -------- PRIMARY EMAIL SECTION -------- */}
        <View style={styles.sectionCard}>
          <View style={styles.row}>
            <TextInput
              value="ha*****n@gmail.com"
              editable={false}
              style={styles.input}
            />
            <TouchableOpacity style={styles.smallButtonDisabled}>
              <Text style={styles.smallButtonText}>Get OTP</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.row}>
            <TextInput
              placeholder="Enter OTP"
              value={primaryOtp}
              onChangeText={setPrimaryOtp}
              style={styles.input}
              keyboardType="numeric"
            />
            <TouchableOpacity style={styles.smallButton}>
              <Text style={styles.smallButtonText}>Verify</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity>
            <Text style={styles.resendText}>Resend OTP</Text>
          </TouchableOpacity>
        </View>

        {/* -------- BACKUP EMAIL SECTION -------- */}
        <View style={styles.sectionCard}>
          <Text style={styles.backupHeading}>
            Add Backup Email <Text style={styles.recommended}>(Recommended)</Text>
          </Text>

          <View style={styles.row}>
            <TextInput
              placeholder="Enter Your Backup Email ID"
              value={backupEmail}
              onChangeText={setBackupEmail}
              style={styles.input}
              keyboardType="email-address"
            />
            <TouchableOpacity style={styles.smallButton}>
              <Text style={styles.smallButtonText}>Get OTP</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.row}>
            <TextInput
              placeholder="Enter OTP"
              value={backupOtp}
              onChangeText={setBackupOtp}
              style={styles.input}
              keyboardType="numeric"
            />
            <TouchableOpacity style={styles.smallButton}>
              <Text style={styles.smallButtonText}>Verify</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity>
            <Text style={styles.resendText}>Resend OTP</Text>
          </TouchableOpacity>
        </View>

        {/* -------- INFO BOX -------- */}
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>Why add a backup email?</Text>
          <Text style={styles.infoText}>
            A backup email provides additional access to your account if you
            forget your password or need to receive security alerts.
          </Text>
        </View>

        {/* -------- DONE BUTTON -------- */}
        <TouchableOpacity style={styles.doneButton}>
          <Text style={styles.doneText}>Done</Text>
        </TouchableOpacity>

        <Text style={styles.copyright}>
          Copyright © 2024 Film-hook. All rights reserved.
        </Text>

      </ScrollView>
    </SafeAreaView>
  );
};

export default BackupEmailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F2',
    paddingHorizontal: 20,
  },

  header: {
    alignItems: 'center',
    marginTop: 20,
  },

  logo: {
    height: responsiveHeight(8),
    width: responsiveWidth(80),
  },

  userType: {
    color: '#00A2E8',
    marginTop: 5,
    fontSize: responsiveFontSize(1.8),
  },

  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginTop: 15,
    elevation: 3,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  input: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    height: 45,
    borderRadius: 8,
    paddingHorizontal: 10,
    fontSize: responsiveFontSize(1.8),
  },

  smallButton: {
    backgroundColor: '#00A2E8',
    marginLeft: 8,
    height: 45,
    width: responsiveWidth(23),
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  smallButtonDisabled: {
    backgroundColor: '#C4C4C4',
    marginLeft: 8,
    height: 45,
    width: responsiveWidth(23),
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  smallButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.6),
    fontWeight: '600',
  },

  resendText: {
    color: '#00A2E8',
    fontSize: responsiveFontSize(1.6),
  },

  backupHeading: {
    fontWeight: '700',
    marginBottom: 10,
    fontSize: responsiveFontSize(2),
  },

  recommended: {
    color: '#00A2E8',
  },

  infoBox: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginTop: 15,
    elevation: 2,
  },

  infoTitle: {
    fontWeight: '700',
    marginBottom: 5,
  },

  infoText: {
    color: '#555',
    fontSize: responsiveFontSize(1.6),
  },

  doneButton: {
    backgroundColor: '#00A2E8',
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
  },

  doneText: {
    color: '#fff',
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
  },

  copyright: {
    textAlign: 'center',
    fontSize: 11,
    color: '#999',
    marginVertical: 20,
  },
});