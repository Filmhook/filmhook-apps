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

          {/* HEADER */}
          <View style={styles.header}>
            <Image
              style={styles.logo}
              source={Images.loginfilmhook}
              resizeMode="stretch"
            />

            <View style={styles.userTypeRow}>
              <Text style={styles.userTypeText}>{userType}</Text>
            </View>
          </View>

          {/* TITLE */}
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

          {/* INPUTS */}
          {[
            {
              placeholder: "Current Password",
              value: currentPassword,
              setValue: setCurrentPassword,
              show: showCurrent,
              setShow: setShowCurrent,
            },
            {
              placeholder: "New Password",
              value: newPassword,
              setValue: setNewPassword,
              show: showNew,
              setShow: setShowNew,
            },
            {
              placeholder: "Confirm Password",
              value: confirmPassword,
              setValue: setConfirmPassword,
              show: showConfirm,
              setShow: setShowConfirm,
            },
          ].map((item, index) => (
            <View
              key={index}
              style={[styles.boxContent, { backgroundColor: backgroundColorSecondary }]}
            >
              <View style={styles.inputRow}>
                <Feather name="lock" size={20} color="#00A2E8" />

                <TextInput
                  placeholder={item.placeholder}
                  secureTextEntry={item.show}
                  value={item.value}
                  onChangeText={item.setValue}
                  style={[styles.input, { backgroundColor }]}
                />

                <TouchableOpacity onPress={() => item.setShow(!item.show)}>
                  <Image
                    source={item.show ? Images.password_eye : Images.eye}
                    style={styles.eyeImage}
                  />
                </TouchableOpacity>
              </View>
            </View>
          ))}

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
    backgroundColor: "#fff",
  },

  formContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },

  /* HEADER */
  header: {
    width: "100%",
    marginTop: 20,
    alignItems: "center",
  },

  logo: {
    height: responsiveHeight(17),
    width: responsiveWidth(87),
  },

  userTypeRow: {
    width: "100%",
    alignItems: "flex-end",
    marginTop: -35,
    paddingRight: 20,
  },

  userTypeText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: "600",
    color: "#00a2e8",
  },

  /* TEXT */
  textContainer: {
    marginTop: 10,
  },

  passwordTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },

  securityHeader: {
    fontSize: 18,
    fontWeight: "600",
    color: "#00A2E8",
  },

  subHeader: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
  },

  /* INPUT BOX */
  boxContent: {
    width: "100%",
    marginTop: 12,
    borderRadius: 10,

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    height: 50,
    paddingHorizontal: 12,
  },

  input: {
    flex: 1,
    marginHorizontal: 10,
    fontSize: responsiveFontSize(1.7),
  },

  eyeImage: {
    width: 20,
    height: 20,
    tintColor: "#00A2E8",
  },

  /* BUTTON */
  resetButton: {
    marginTop: 30,
    alignSelf: "center",
    width: "60%",
    height: 45,
    backgroundColor: "#00A2E8",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },

  resetButtonText: {
    color: "#fff",
    fontSize: responsiveFontSize(2),
    fontWeight: "bold",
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
    borderRadius: 10,
    padding: 20,
    alignItems: "center",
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
    borderRadius: 6,
    marginTop: 10,
  },

  modalButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});
export default ChangePasswordScreen;
