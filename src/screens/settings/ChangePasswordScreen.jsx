import AsyncStorage from '@react-native-async-storage/async-storage';
import Feather from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { Alert, Image, Modal, StyleSheet } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';


const ChangePasswordScreen = () => {
  const navigation = useNavigation();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const { backgroundColor, color, backgroundColorSecondary } = useContext(ThemeContext);
  const [showCurrent, setShowCurrent] = useState(true);
  const [showNew, setShowNew] = useState(true);
  const [showConfirm, setShowConfirm] = useState(true);
  const [successModal, setSuccessModal] = useState(false);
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
      setSuccessModal(true);
    } catch (error) {
      console.log('Error:', error);
      Alert.alert('Error', 'An error occurred while changing password.');
    }
  };

  const [userType, setUserType] = useState('');

  useEffect(() => {
    const fetchUserType = async () => {
      const storedUserType = await AsyncStorage.getItem('userType');
      if (storedUserType) {
        setUserType(storedUserType);
      }
    };

    fetchUserType();
  }, []);

  return (
    <>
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
              <Text style={styles.userTypeText}>{userType}</Text>
            </View>
          </View>
          <View style={styles.headerContainer}>
            <View style={styles.textContainer}>

              <View style={styles.passwordTitleRow}>
                <Feather name="lock" size={20} color="#00A2E8" />
                <Text style={styles.securityHeader}>
                  Change Your Password
                </Text>
              </View>

              <Text style={styles.subHeader}>
                Protect your account by updating your password regularly.
                A strong password keeps your data safe from unauthorized access.
              </Text>

            </View>
          </View>
          <View style={[styles.boxContent, { backgroundColor: backgroundColorSecondary }]}>

            <View style={styles.inputRow}>
              <Feather name="lock" size={20} color="#00A2E8" />

              <TextInput
                placeholder="Current Password"
                secureTextEntry={showCurrent}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                style={[styles.input, { backgroundColor }]}
              />

              <TouchableOpacity onPress={() => setShowCurrent(!showCurrent)} style={styles.eyeIcon}>
                <Image
                  source={showCurrent ? Images.password_eye : Images.eye}
                  style={styles.eyeImage}
                />
              </TouchableOpacity>

            </View>
          </View>
          <View style={[styles.boxContent, { backgroundColor: backgroundColorSecondary }]}>

            <View style={styles.inputRow}>
              <Feather name="lock" size={20} color="#00A2E8" />

              <TextInput
                placeholder="New Password"
                secureTextEntry={showNew}
                value={newPassword}
                onChangeText={setNewPassword}
                style={[styles.input, { backgroundColor }]}
              />

              <TouchableOpacity onPress={() => setShowNew(!showNew)} style={styles.eyeIcon}>
                <Image
                  source={showNew ? Images.password_eye : Images.eye}
                  style={styles.eyeImage}
                />
              </TouchableOpacity>

            </View>
          </View>
          <View style={[styles.boxContent, { backgroundColor: backgroundColorSecondary }]}>

            <View style={styles.inputRow}>
              <Feather name="lock" size={20} color="#00A2E8" />

              <TextInput
                placeholder="Confirm Password"
                secureTextEntry={showConfirm}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                style={[styles.input, { backgroundColor }]}
              />

              <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)} style={styles.eyeIcon}>
                <Image
                  source={showConfirm ? Images.password_eye : Images.eye}
                  style={styles.eyeImage}
                />
              </TouchableOpacity>

            </View>
          </View>
          <Modal
            visible={successModal}
            transparent
            animationType="fade"
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalBox}>

                <Feather name="check-circle" size={60} color="#4CAF50" />

                <Text style={styles.modalTitle}>
                  New Password Created Successfully
                </Text>

                <Text style={styles.modalDesc}>
                  Your new password has been created successfully.
                  You can now log in using your updated credentials.
                </Text>

                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={() => {
                    setSuccessModal(false);
                    navigation.navigate("Settings");
                  }}
                >
                  <Text style={styles.modalButtonText}>OK</Text>
                </TouchableOpacity>

              </View>
            </View>
          </Modal>
          <TouchableOpacity style={styles.resetButton} onPress={handleChangePassword}>
            <Text style={styles.resetButtonText}>Update Password</Text>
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
    alignItems: 'center',
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    fontSize: responsiveFontSize(1.7),
    paddingHorizontal: 10,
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
  headerContainer: {
    flexDirection: "row",
    alignItems: "flex-start",   // ⭐ aligns image with header text top
    padding: 20,
  },

  textContainer: {
    flex: 1,
  },

  subHeader: {
    marginTop: 5,
    fontSize: 14,
    lineHeight: 20,
  },
  passwordTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "center"
  },

  securityHeader: {
    fontSize: 18,
    fontWeight: "600",
    color: "#00A2E8",
  },
  eyeIcon: {
    position: 'absolute',
    right: responsiveWidth(4),
    top: responsiveHeight(1.2),
    width: responsiveWidth(6),
    height: responsiveHeight(3),
  },
  eyeImage: {
    width: '100%',
    height: '100%',
    tintColor: '#00A2E8',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    width: "85%",
    backgroundColor: "white",
    borderRadius: 8,
    padding: 20,
    alignItems: "center",
    elevation: 10,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 10,
    textAlign: "center",
  },

  modalDesc: {
    fontSize: 13,
    color: "#666",
    textAlign: "center",
    marginVertical: 10,
  },

  modalButton: {
    backgroundColor: "#00A2E8",
    paddingVertical: 10,
    paddingHorizontal: 40,
    borderRadius: 4,
    marginTop: 10,
  },

  modalButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});
export default ChangePasswordScreen;
