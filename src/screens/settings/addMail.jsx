import AsyncStorage from '@react-native-async-storage/async-storage';
import Feather from '@react-native-vector-icons/feather';
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  StyleSheet,
  ToastAndroid
} from "react-native";
import { responsiveFontSize, responsiveHeight, responsiveWidth } from "react-native-responsive-dimensions";
import privateAPI from "../../api/privateAPI";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from "../../constants/assetsImports";
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from "../../utils/utils";

const NOTIFICATION_MAIL_KEY = 'notificationMailPreference';


const BackupEmailScreen = () => {
  const navigation = useNavigation();
  const [backupEmail, setBackupEmail] = useState("");
  const [backupOtp, setBackupOtp] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [verified, setVerified] = useState(false);
  const [timer, setTimer] = useState(120);
  const [showResend, setShowResend] = useState(false);
  const [primaryOtp, setPrimaryOtp] = useState("");
  const [primarySending, setPrimarySending] = useState(false);
  const [primaryVerifying, setPrimaryVerifying] = useState(false);
  const [primaryOtpSent, setPrimaryOtpSent] = useState(false);
  const [primaryVerified, setPrimaryVerified] = useState(false);
  const [primaryTimer, setPrimaryTimer] = useState(120);
  const [primaryShowResend, setPrimaryShowResend] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [secondaryVerified, setSecondaryVerified] = useState(false);
  const [selectedMail, setSelectedMail] = useState(null);
  const [finalVerified, setFinalVerified] = useState(false);
  const [email, setEmail] = useState("");
  const [alreadyAdded, setAlreadyAdded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [emailExistsError, setEmailExistsError] = useState(false);
  const [originalBackupEmail, setOriginalBackupEmail] = useState("");
  const [emailErrorType, setEmailErrorType] = useState("");
  const [backendError, setBackendError] = useState('')
  const [saving, setSaving] = useState(false);
  const { backgroundColor } = useContext(ThemeContext)

  const isPrimaryDisabled =
    primarySending || (primaryOtpSent && !primaryShowResend);
  const isGetOtpDisabled =
    sendingOtp || (otpSent && !showResend) || verified;

  useEffect(() => {
    const loadMailPreference = async () => {
      const saved = await AsyncStorage.getItem(NOTIFICATION_MAIL_KEY);
      if (saved) {
        setSelectedMail(saved); // 'primary' or 'secondary'
      } else {
        setSelectedMail('primary'); // default to primary if nothing saved
      }
    };
    loadMailPreference();
  }, []);


  useEffect(() => {
    if (!primaryOtpSent || primaryShowResend || primaryVerified) return;
    const interval = setInterval(() => {
      setPrimaryTimer(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setPrimaryShowResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [primaryTimer, primaryOtpSent, primaryShowResend, primaryVerified]);


  useEffect(() => {
    if (!otpSent || showResend || verified) return;

    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setShowResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timer, otpSent, showResend, verified]);


  const sendBackupOtp = async () => {
    try {
      const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!backupEmail) {
        setBackendError("Email is required");
        return;
      }
      if (!isValidEmail(backupEmail)) {
        setBackendError("Enter a valid email");
        return;
      }
      if (backupEmail === email) {
        setBackendError("Backup email cannot be same as primary email");
        return;
      }

      setSendingOtp(true);
      setBackendError("");  // clear before request

      const userId = await getUserId();

      const response = await privateAPI.post("/user/addSecondaryEmail", {
        userId,
        secondaryEmail: backupEmail,
      });

      if (response.data.status === 1) {
        ToastAndroid.show(response.data.message, ToastAndroid.SHORT);  // ✅ toast for success
        setOtpSent(true);
        setTimer(120);
        setShowResend(false);
      } else {
        setBackendError(response.data.message);  // ✅ error below input
        setOtpSent(false);
      }
    } catch (error) {
      setBackendError(error?.response?.data?.message || "Something went wrong");
    } finally {
      setSendingOtp(false);
    }
  };

  const verifyBackupOtp = async () => {
    try {
      if (!backupOtp) {
        ToastAndroid.show("Please enter OTP", ToastAndroid.SHORT);
        return;
      }

      setVerifyingOtp(true);

      const userId = await getUserId();

      const response = await privateAPI.post("/user/verifynewEmailOtps", {
        userId,
        secondaryemailOtp: backupOtp,
      });

      if (response.data.status === 1) {
        ToastAndroid.show(response.data.message, ToastAndroid.SHORT);
        setVerified(true);   // ✅ this is all you need here
      } else {
        ToastAndroid.show(response.data.message, ToastAndroid.SHORT);
      }

    } catch (error) {
      ToastAndroid.show(
        error?.response?.data?.message || "Invalid OTP",
        ToastAndroid.SHORT
      );
    } finally {
      setVerifyingOtp(false);
    }
  };

  const sendPrimaryOtp = async () => {
    try {
      setPrimarySending(true);

      const userId = await getUserId();

      const response = await privateAPI.post(
        "/user/sendPrimaryEmailOtp",
        { userId }
      );

      ToastAndroid.show(response.data.message, ToastAndroid.SHORT);

      setPrimaryOtpSent(true);
      setPrimaryTimer(120);
      setPrimaryShowResend(false);

    } catch (error) {
      ToastAndroid.show("Failed to send OTP", ToastAndroid.SHORT);
    } finally {
      setPrimarySending(false);
    }
  };


  const verifyPrimaryOtp = async () => {
    try {
      if (!primaryOtp) {
        ToastAndroid.show("Enter OTP", ToastAndroid.SHORT);
        return;
      }

      setPrimaryVerifying(true);

      const userId = await getUserId();

      const response = await privateAPI.post(
        "/user/verifyOldEmailOtps",
        {
          userId,
          emailOtp: primaryOtp,
        }
      );

      if (response.data.status === 1) {
        ToastAndroid.show(response.data.message, ToastAndroid.SHORT);
        setPrimaryVerified(true);
      } else {
        ToastAndroid.show(response.data.message, ToastAndroid.SHORT);
      }

    } catch (error) {
      ToastAndroid.show(
        error?.response?.data?.message || "Invalid OTP",
        ToastAndroid.SHORT
      );
    } finally {
      setPrimaryVerifying(false);
    }
  };

  const saveNotificationEmail = async () => {
    try {
      setSaving(true);

      const userId = await getUserId();

      const response = await privateAPI.put(
        "/user/secondary-mail-permission",
        {
          userId: userId,
          secondaryMailPermission: selectedMail === "secondary"
        }
      );

      // ✅ persist selection locally
      await AsyncStorage.setItem(NOTIFICATION_MAIL_KEY, selectedMail);

      ToastAndroid.show(response.data.message, ToastAndroid.SHORT);
      navigation.navigate('Settings');

    } catch (error) {
      ToastAndroid.show(
        error?.response?.data?.message || "Failed to save",
        ToastAndroid.SHORT
      );
    } finally {
      setSaving(false);
    }
  };

  const maskEmail = (email) => {
    if (!email) return "";

    const [name, domain] = email.split("@");

    if (name.length <= 2) {
      return name[0] + "*@" + domain;
    }

    const first = name.slice(0, 2);
    const last = name.slice(-2);
    const stars = "*".repeat(name.length - 4);

    return `${first}${stars}${last}@${domain}`;
  };


  useEffect(() => {
    const getEmail = async () => {
      const storedEmail = await AsyncStorage.getItem("mail");
      setEmail(storedEmail);
    };

    getEmail();
  }, []);


  useEffect(() => {
    const checkSecondaryStatus = async () => {
      try {
        setIsEditing(false);
        const userId = await getUserId();

        const response = await privateAPI.get(
          `/user/getUserByUserId?userId=${userId}`
        );
        if (response.data.status === 1) {
          const userData = response.data.data;
          if (userData.verified === true) {
            setFinalVerified(true);
            setSecondaryVerified(true);
            setPrimaryVerified(true);
            setAlreadyAdded(true);
            setBackupEmail(userData.secondaryEmail);
          }
        }
      } catch (error) {
        console.log("Status API error", error);
      }
    };
    checkSecondaryStatus();
  }, []);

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
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : null}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[styles.container, { flexGrow: 1 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <View style={styles.headerImgContainer}>
              <Image
                style={{
                  height: responsiveHeight(20),
                  width: responsiveWidth(87),
                }}
                source={Images.loginfilmhook}
                resizeMode="stretch"
              />
            </View>
            <View style={styles.userTypeContainer}>
              <Text style={styles.userTypeText}>{userType}</Text>
            </View>
          </View>

          {(!finalVerified || isEditing) && (
            <>
              <Text style={styles.sectionTitle}>
                Add Backup Email <Text style={styles.recommended}>(Recommended)</Text>
              </Text>

              <View style={styles.inputRow}>
                <TextInput
                  placeholder="Enter your BachUp mail"
                  onChangeText={(text) => {
                    setBackupEmail(text);
                    setEmailExistsError(false);
                    setEmailErrorType("");
                  }}
                  style={[styles.input, emailExistsError && { borderColor: 'red', borderWidth: 1 }]}
                  value={backupEmail}
                  editable={!verified}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  style={[styles.button, isGetOtpDisabled && styles.disabledButton]}
                  disabled={isGetOtpDisabled}
                  onPress={sendBackupOtp}
                >
                  {sendingOtp ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.verifyText}>
                      {otpSent && !showResend ? "Sent" : "Get OTP"}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>

              {backendError !== "" && (
                <Text style={{ fontSize: 11, color: "red", marginBottom: 6 }}>
                  {backendError}
                </Text>
              )}


              {!emailExistsError && otpSent && (
                <Text style={{ fontSize: 11, color: '#555' }}>OTP sent to secondary email</Text>
              )}


              <View style={styles.inputRow}>
                <TextInput
                  placeholder="Enter OTP"
                  placeholderTextColor="#999"
                  style={styles.input}
                  value={backupOtp}
                  editable={!verified}
                  onChangeText={setBackupOtp}
                  keyboardType="number-pad"
                />
                <TouchableOpacity
                  style={[
                    styles.button,
                    (backupOtp.length < 6 || verifyingOtp || verified) && styles.disabledButton,
                  ]}
                  disabled={backupOtp.length < 6 || verifyingOtp || verified}
                  onPress={verifyBackupOtp}
                >
                  {verifyingOtp ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.verifyText}>{verified ? "Verified" : "Verify"}</Text>
                  )}
                </TouchableOpacity>

              </View>
              {otpSent && !verified && (
                <Text style={styles.timerText}>
                  Don't receive the code?{" "}
                  {!showResend ? (
                    <Text style={styles.link}>
                      {`${Math.floor(timer / 60)}:${timer % 60 < 10 ? "0" : ""}${timer % 60}`}
                    </Text>
                  ) : (
                    <Text style={[styles.link, { fontWeight: "bold" }]} onPress={sendBackupOtp}>
                      Resend OTP
                    </Text>
                  )}
                </Text>
              )}


              <View style={styles.inputRow}>
                <TextInput
                  placeholder="Enter Primary mail"
                  style={[styles.input, { flex: 1 }]}
                  value={maskEmail(email)}
                  editable={false}
                />
                <TouchableOpacity
                  style={[styles.button, isPrimaryDisabled && styles.disabledButton]}
                  disabled={isPrimaryDisabled}
                  onPress={sendPrimaryOtp}
                >
                  {primarySending ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.verifyText}>
                      {primaryOtpSent && !primaryShowResend ? "Sent" : "Get OTP"}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>

              <View style={styles.inputRow}>
                <TextInput
                  placeholder="Enter OTP"
                  value={primaryOtp}
                  onChangeText={setPrimaryOtp}
                  keyboardType="number-pad"
                  style={styles.input}
                  editable={!primaryVerified}
                />
                <TouchableOpacity
                  style={[
                    styles.button,
                    (!primaryOtpSent || primaryVerifying || primaryVerified) && styles.disabledButton
                  ]}
                  disabled={!primaryOtpSent || primaryVerifying || primaryVerified}
                  onPress={verifyPrimaryOtp}
                >
                  {primaryVerifying ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.verifyText}>
                      {primaryVerified ? "Verified" : "Verify"}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>

              {primaryOtpSent && !primaryVerified && (
                <Text style={styles.timerText}>
                  Don't receive the code?{" "}
                  {!primaryShowResend ? (
                    <Text style={styles.link}>
                      {`${Math.floor(primaryTimer / 60)}:${primaryTimer % 60 < 10 ? "0" : ""}${primaryTimer % 60}`}
                    </Text>
                  ) : (
                    <Text style={[styles.link, { fontWeight: "bold" }]} onPress={sendPrimaryOtp}>
                      Resend OTP
                    </Text>
                  )}
                </Text>
              )}

              <View style={styles.infoCard}>
                <View style={styles.infoRow}>
                  <View style={styles.iconContainer}>
                    <Ionicons name="information-circle" size={22} color="#00AEEF" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.infoTitle}>Why add a backup email?</Text>
                    <Text style={styles.infoText}>
                      A backup email provides additional access to your account
                      if you forget your password or need to receive security alerts.
                    </Text>
                  </View>
                </View>
              </View>

              <TouchableOpacity
                style={[
                  styles.doneBtn,
                  !(verified && primaryVerified) && styles.disabledButton
                ]}
                disabled={!(verified && primaryVerified)}
                onPress={() => setShowSuccessModal(true)}
              >
                <Text style={styles.doneText}>Done</Text>
              </TouchableOpacity>

            </>
          )}


          {finalVerified && !isEditing && (
            <View>
              <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: 'transparent' }}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                <Text style={styles.successTitle}>
                  Your Backup Email added successfully
                </Text>
              </View>
              <View style={styles.successCard}>
                <Text>
                  A backup email provides additional access to your account
                  if you forget your password or need to receive security alerts
                </Text>

              </View>
            </View>
          )}

          <View style={styles.card1}>
            {finalVerified && !isEditing ? (
              <>
                <View style={styles.cardHeader}>
                  <Text style={styles.verifiedEmailText}>Verified E-mails</Text>
                  <TouchableOpacity
                    style={styles.editIcon}
                    onPress={() => {
                      setIsEditing(true);
                      setAlreadyAdded(false);
                      setFinalVerified(false);
                      setVerified(false);
                      setOtpSent(false);
                      setBackupOtp("");
                      setBackupEmail("");
                      setTimer(120);
                      setOriginalBackupEmail('');
                      setShowResend(false);
                      setPrimaryVerified(false);
                      setPrimaryOtp("");
                      setPrimaryOtpSent(false);
                      setPrimaryShowResend(false);
                      setEmailExistsError(false);
                      setEmailErrorType("");
                      setSelectedMail('primary');                              // reset state
                      AsyncStorage.removeItem(NOTIFICATION_MAIL_KEY);         // ✅ clear persisted value
                    }}

                  >
                    <Feather name="edit" size={20} color="#00AEEF" />
                  </TouchableOpacity>
                </View>
                <View style={styles.inputRow}>
                  <View style={[styles.input, styles.emailDisplayBox]}>
                    <Text style={styles.maskedEmail}>{maskEmail(backupEmail)}</Text>
                  </View>
                </View>
                <View style={styles.inputRow}>
                  <View style={[styles.input, styles.emailDisplayBox]}>
                    <Text style={styles.maskedEmail}>{maskEmail(email)}</Text>
                  </View>
                </View>
              </>
            ) : null}
          </View>


          {alreadyAdded && !isEditing && (
            <View>
              <Text style={{ fontSize: 18, fontWeight: 600 }}>Select Notification Email</Text>
              <Text style={{ marginTop: 5, marginBottom: 10 }}>Choose the email address where you would like to receive system notifications and updates.</Text>

              <View style={styles.card}>

                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                  <TouchableOpacity
                    style={styles.radioBtn}
                    onPress={() => setSelectedMail('primary')}
                  >
                    <View style={[
                      styles.radioOuter,
                      selectedMail === 'primary' && styles.radioOuterActive
                    ]}>
                      {selectedMail === 'primary' && <View style={styles.radioInner} />}
                    </View>
                  </TouchableOpacity>
                  <Text>Primary Mail ID (Default)</Text>
                </View>

                <TextInput
                  placeholder="Enter Primary mail"
                  onChangeText={setEmail}
                  style={[styles.input, { flex: 1 }]}
                  value={maskEmail(email)}
                  editable={false}
                />

                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5, marginTop: 10 }}>
                  <TouchableOpacity
                    style={styles.radioBtn}
                    onPress={() => setSelectedMail('secondary')}
                  >
                    <View style={[
                      styles.radioOuter,
                      selectedMail === 'secondary' && styles.radioOuterActive
                    ]}>
                      {selectedMail === 'secondary' && <View style={styles.radioInner} />}
                    </View>
                  </TouchableOpacity>
                  <Text>Secondary Mail ID</Text>
                </View>

                <TextInput
                  placeholder="Enter Backup mail"
                  onChangeText={setBackupEmail}
                  style={[styles.input, { flex: 1 }]}
                  value={maskEmail(backupEmail)}
                  editable={false}
                />

              </View>
            </View>
          )}

          {alreadyAdded && !isEditing && (
            <View style={{ width: '100%', alignItems: 'flex-end' }}>
              <TouchableOpacity
                style={[
                  styles.saveBtn,
                  (!selectedMail || saving) && styles.disabledButton
                ]}
                disabled={!selectedMail || saving}
                onPress={saveNotificationEmail}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.saveText}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          <Modal
            visible={showSuccessModal}
            transparent
            animationType="fade"
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContainer}>

                <View style={styles.checkCircle}>
                  <Ionicons name="checkmark" size={40} color="#fff" />
                </View>

                <Text style={styles.modalTitle}>
                  Backup Email Added Successfully
                </Text>

                <Text style={styles.modalSubtitle}>
                  Thank you for adding your backup email address.
                </Text>

                <TouchableOpacity
                  style={styles.okButton}
                  onPress={async () => {
                    setShowSuccessModal(false);

                    const userId = await getUserId();
                    const response = await privateAPI.get(
                      `/user/getUserByUserId?userId=${userId}`
                    );

                    if (response.data.status === 1) {
                      const userData = response.data.data;
                      navigation.navigate('Settings');
                      if (userData.verified === true) {
                        setFinalVerified(true);
                        setAlreadyAdded(true);
                        setBackupEmail(userData.secondaryEmail);
                        setOriginalBackupEmail(userData.secondaryEmail);
                      }
                    }
                  }}
                >
                  <Text style={styles.okText}>Ok</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

        </ScrollView>
      </KeyboardAvoidingView>
      <Text style={[styles.footer, { backgroundColor }]}>
        Copyright © 2024 Film-hook. All rights reserved.@Copyrights Registered
      </Text>
    </SafeAreaView>
  );
};

export default BackupEmailScreen;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F4F6F9",
  },
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginTop: 15,
  },
  headerImgContainer: {
    height: responsiveHeight(8.0),
    width: responsiveWidth(85),
    marginBottom: responsiveHeight(5),
    justifyContent: 'center',
    alignItems: 'center',
  },
  userTypeContainer: {
    position: 'absolute',
    top: '70%',
    width: '92%',
    alignItems: 'flex-end',
  },

  saveBtn: {
    backgroundColor: '#03a9f4',
    width: '30%',
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 5
  },

  saveText: {
    fontWeight: 600,
    color: 'white'
  },
  userTypeText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#03a9f4',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  recommended: {
    color: '#03a9f4'
  },
  emailDisplayBox: {
    justifyContent: "center",
    paddingVertical: responsiveHeight(1.2),
    paddingHorizontal: responsiveWidth(3),
  },

  card: {
    borderRadius: 14,
    padding: 18,
    marginBottom: 20,
    position: "relative",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  cardHeader: {
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  verifiedEmailText: {
    fontSize: 18,
    fontWeight: 600
  },
  card1: {
    paddingTop: 18,
    marginBottom: 20,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 10
  },
  input: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    paddingHorizontal: 14,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#D9D9D9',
    fontSize: 14,

  },
  disabledButton: {
    backgroundColor: "#B0B0B0",
  },
  button: {
    height: 48,
    minWidth: 90,
    paddingHorizontal: 18,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    backgroundColor: "#00AEEF",
  },
  verifyText: {
    color: "#FFF",
    fontWeight: "700",
  },
  timerText: {
    fontSize: 12,
    color: "#555",
  },
  link: {
    color: "#00AEEF",
    fontWeight: "600",
  },
  maskedEmail: {
    fontWeight: "500",
  },
  infoCard: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },

  radioBtn: {
    padding: 4,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ccc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: '#03a9f4',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#03a9f4',
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  iconContainer: {
    marginRight: 10,
    marginTop: 2,
  },
  infoTitle: {
    fontWeight: "600",
    marginBottom: 6,
    fontSize: 16
  },
  infoText: {
    fontSize: 13,
  },
  doneBtn: {
    backgroundColor: "#00AEEF",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    width: "30%",
    alignSelf: "center",
  },
  doneText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "900",
  },
  footer: {
    textAlign: "center",
    fontSize: 11,
    color: "#999",
    paddingBottom: 10
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 25,
    alignItems: "center",
    elevation: 10,
  },
  checkCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
  },
  okButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 10,
    paddingHorizontal: 40,
    borderRadius: 6,
  },
  okText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  successCard: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    marginTop: 5
  },
  successTitle: {
    fontWeight: "600",
    marginLeft: 8,
    fontSize: 18
  },
  editIcon: {
    position: "absolute",
    top: 0,
    right: 10,
    zIndex: 10,
  },
});