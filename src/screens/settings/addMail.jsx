import AsyncStorage from '@react-native-async-storage/async-storage';
import Feather from '@react-native-vector-icons/feather';
import { Ionicons } from "@react-native-vector-icons/ionicons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  View
} from "react-native";
import { responsiveFontSize, responsiveHeight, responsiveWidth } from "react-native-responsive-dimensions";
import privateAPI from "../../api/privateAPI";
import { Images } from "../../constants/assetsImports";
import { getUserId } from "../../utils/utils";
const { width } = Dimensions.get("window");
const BackupEmailScreen = () => {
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
  const [showFinalSuccess, setShowFinalSuccess] = useState(false);
  const [secondaryVerified, setSecondaryVerified] = useState(false);
  const [finalVerified, setFinalVerified] = useState(false); // backend verified
  const [email, setEmail] = useState("");
  const [alreadyAdded, setAlreadyAdded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const isPrimaryDisabled =
    primarySending || (primaryOtpSent && !primaryShowResend);
  const isGetOtpDisabled =
    alreadyAdded || sendingOtp || (otpSent && !showResend);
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
      setSendingOtp(true);

      const userId = await getUserId();

      const response = await privateAPI.post("/user/addSecondaryEmail", {
        userId: userId,
        secondaryEmail: backupEmail,
      });

      ToastAndroid.show(response.data.message, ToastAndroid.SHORT);

      setOtpSent(true);
      setTimer(120);
      setShowResend(false);

    } catch (error) {
      ToastAndroid.show("Something went wrong", ToastAndroid.SHORT);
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
        userId: userId,
        secondaryemailOtp: backupOtp,
      });

      if (response.data.status === 1) {
        ToastAndroid.show(response.data.message, ToastAndroid.SHORT);
        setVerified(true);
      } else {
        ToastAndroid.show(response.data.message, ToastAndroid.SHORT);
      }

    } catch (error) {
      console.log("Verify Error:", error?.response?.data || error);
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
  const isAllVerified =
    secondaryVerified && primaryVerified;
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
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : null}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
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

          {/* Backup Email Section */}
          <Text style={styles.sectionTitle}>
            {alreadyAdded && !isEditing
              ? "Backup Email Verified"
              : "Add Backup Email "}
            <Text style={styles.recommended}>(Recommended)</Text>
          </Text>

          <View style={styles.card}>
            {alreadyAdded && !isEditing && (
              <TouchableOpacity
                style={styles.editIcon}
                onPress={() => {
                  setIsEditing(true);

                  // Reset backend states
                  setAlreadyAdded(false);
                  setFinalVerified(false);

                  // Reset OTP flow
                  setVerified(false);
                  setOtpSent(false);
                  setBackupOtp("");
                  setTimer(120);
                  setShowResend(false);

                  setPrimaryVerified(false);
                  setPrimaryOtp("");
                  setPrimaryOtpSent(false);
                  setPrimaryShowResend(false);
                }}
              >
                <Feather name="edit" size={20} color="#00AEEF" />
              </TouchableOpacity>
            )}

            <View style={styles.inputRow}>
              <TextInput
                placeholder="Enter Backup mail"
                onChangeText={setBackupEmail}
                style={styles.input}
                value={
                  alreadyAdded && !isEditing
                    ? maskEmail(backupEmail)
                    : backupEmail
                }
                editable={!alreadyAdded || isEditing}
              />
              <TouchableOpacity
                style={[
                  styles.button,
                  (
                    (alreadyAdded && !isEditing) ||
                    sendingOtp ||
                    (otpSent && !showResend)
                  ) && styles.disabledButton
                ]}
                disabled={
                  (alreadyAdded && !isEditing) ||
                  sendingOtp ||
                  (otpSent && !showResend)
                }
                onPress={sendBackupOtp}
              >
                {sendingOtp ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.verifyText}>
                    {alreadyAdded && !isEditing
                      ? "Added"
                      : otpSent && !showResend
                        ? "Sent"
                        : "Get OTP"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.inputRow}>
              <TextInput
                placeholder="Enter OTP"
                placeholderTextColor="#999"
                style={styles.input}
                value={
                  alreadyAdded && !isEditing
                    ? "******"
                    : backupOtp
                }
                editable={!alreadyAdded || isEditing}
                onChangeText={setBackupOtp}
                keyboardType="number-pad"
              />
              <TouchableOpacity
                style={[
                  styles.button,
                  (verified || alreadyAdded) && { backgroundColor: "green" }
                ]}
                disabled={alreadyAdded || verifyingOtp || verified}
                onPress={verifyBackupOtp}
              >
                {verifyingOtp ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.verifyText}>
                    {(verified || alreadyAdded) ? "Verified" : "Verify"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {otpSent && !verified && (
              <Text style={styles.timerText}>
                Don’t receive the code?{" "}
                {!showResend ? (
                  <Text style={styles.link}>
                    {`${Math.floor(timer / 60)}:${timer % 60 < 10 ? "0" : ""}${timer % 60}`}
                  </Text>
                ) : (
                  <Text
                    style={[styles.link, { fontWeight: "bold" }]}
                    onPress={sendBackupOtp}
                  >
                    Resend OTP
                  </Text>
                )}
              </Text>
            )}
          </View>
          {verified && !finalVerified && (
            <>
              <Text style={styles.sectionTitle}>Primary Email Verify</Text>

              <View style={styles.card}>

                {/* Email Row */}
                <View style={styles.inputRow}>
                  <View style={styles.emailBox}>
                    <Text style={styles.maskedEmail}>
                      {maskEmail(email)}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.button,
                      isPrimaryDisabled && styles.disabledButton
                    ]}
                    disabled={isPrimaryDisabled}
                    onPress={sendPrimaryOtp}
                  >
                    {primarySending ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.verifyText}>
                        {primaryOtpSent && !primaryShowResend ? "OTP Sent" : "Get OTP"}
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>

                {/* OTP Row */}
                <View style={styles.inputRow}>
                  <TextInput
                    placeholder="Enter OTP"
                    value={primaryOtp}
                    onChangeText={setPrimaryOtp}
                    keyboardType="number-pad"
                    style={styles.input}
                  />

                  <TouchableOpacity
                    style={[
                      styles.button,
                      primaryVerified && { backgroundColor: "green" }
                    ]}
                    disabled={primaryVerifying || primaryVerified}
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

                {/* Timer */}
                {primaryOtpSent && !primaryVerified && (
                  <Text style={styles.timerText}>
                    Don’t receive the code?{" "}
                    {!primaryShowResend ? (
                      <Text style={styles.link}>
                        {`${Math.floor(primaryTimer / 60)}:${primaryTimer % 60 < 10 ? "0" : ""}${primaryTimer % 60}`}
                      </Text>
                    ) : (
                      <Text
                        style={[styles.link, { fontWeight: "bold" }]}
                        onPress={sendPrimaryOtp}
                      >
                        Resend OTP
                      </Text>
                    )}
                  </Text>
                )}
              </View>
            </>
          )}

          {!finalVerified && (
            <>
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

              {primaryVerified && !finalVerified && (
                <TouchableOpacity
                  style={styles.doneBtn}
                  onPress={() => setShowSuccessModal(true)}
                >
                  <Text style={styles.doneText}>Done</Text>
                </TouchableOpacity>
              )}
            </>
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

                      if (userData.verified === true) {
                        setFinalVerified(true);
                        setAlreadyAdded(true);
                      }
                    }
                  }}
                >
                  <Text style={styles.okText}>Ok</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
          {finalVerified && !isEditing && (
            <View style={styles.successCard}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                <Text style={styles.successTitle}>
                  Your Backup Email added successfully
                </Text>
              </View>
              <Text style={styles.successText}>
                A backup email provides additional access to your account
                if you forget your password or need to receive security alerts
              </Text>
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
      <Text style={styles.footer}>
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
    height: responsiveHeight(7.5),
    width: responsiveWidth(85),
    marginBottom: responsiveHeight(5),
    justifyContent: 'center',
    alignItems: 'center',
  },
  userTypeContainer: {
    position: 'absolute',
    top: '63%',
    width: '92%',
    alignItems: 'flex-end',
  },
  userTypeText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#00a2e8',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
  },
  recommended: {
    color: "#00AEEF",
  },
  card: {
    backgroundColor: "#FFF",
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
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  input: {
    flex: 1,
    backgroundColor: "#F7F8FA",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
    marginRight: 10,
  },
  disabledButton: {
    backgroundColor: "#B0B0B0",
  },
  button: {
    height: 40,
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
    color: "#333",
  },
  infoCard: {
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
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
  },
  infoText: {
    fontSize: 13,
    color: "#666",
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
    bottom: 10
  },
  emailBox: {
    flex: 1,
    backgroundColor: "#F7F8FA",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
    justifyContent: "center",
    marginRight: 10,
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
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 4,
  },
  successTitle: {
    fontWeight: "600",
    marginLeft: 8,
  },
  successText: {
    fontSize: 13,
    color: "#666",
    marginTop: 10,
  },
  editIcon: {
    position: "absolute",
    top: 0,
    right: 10,
    zIndex: 10,
  },
});