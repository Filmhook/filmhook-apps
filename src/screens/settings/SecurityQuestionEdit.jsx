import AsyncStorage from '@react-native-async-storage/async-storage'
import Feather from '@react-native-vector-icons/feather'
import Ionicons from '@react-native-vector-icons/ionicons'
import MaterialIcons from '@react-native-vector-icons/material-icons'
import { useNavigation } from '@react-navigation/native'
import React, { useContext, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, StyleSheet, TouchableWithoutFeedback } from 'react-native'
import { FlatList } from 'react-native-gesture-handler'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed'
import { securityQuestionsServices } from '../../hooks/services'
import { ThemeContext } from '../../theme/ThemeProvider'


const SecurityQuestionEdit = () => {
    const navigation = useNavigation();
    const [showIdentityModal, setShowIdentityModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [isValidate, setIsValidate] = useState(false);
    const [showAnswer, setShowAnswer] = useState({});
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [email, setEmail] = useState("");
    const [isSendingOtp, setIsSendingOtp] = useState(false);
    const [focusedIndex, setFocusedIndex] = useState(null);
    const [isVerifying, setIsVerifying] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [isResending, setIsResending] = useState(false);
    const [unlockedIds, setUnlockedIds] = useState(new Set());
    const { backgroundColor } = useContext(ThemeContext);
    const changedIds = useRef(new Set());
    const inputs = useRef([]);


    // ─── Toggle Eye / Pen ───────────────────────────────────────────────────────
    const toggleEye = (id) => {
        if (!unlockedIds.has(id)) {
            // Pen icon clicked — unlock the field and clear placeholder
            setUnlockedIds(prev => new Set([...prev, id]));
            setAnswers(prev => ({ ...prev, [id]: '' }));
            return;
        }
        // Eye icon clicked — toggle show/hide
        setShowAnswer(prev => ({ ...prev, [id]: !prev[id] }));
    };


    // ─── OTP Input Handlers ──────────────────────────────────────────────────────
    const handleChange = (text, index) => {
        const newOtp = [...otp];
        newOtp[index] = text;
        setOtp(newOtp);

        if (text && index < 5) {
            inputs.current[index + 1]?.focus();
        }
    };

    const handleKeyPress = ({ nativeEvent }, index) => {
        if (nativeEvent.key === 'Backspace') {
            const newOtp = [...otp];

            if (otp[index]) {
                newOtp[index] = '';
                setOtp(newOtp);
            } else if (index > 0) {
                newOtp[index - 1] = '';
                setOtp(newOtp);
                inputs.current[index - 1]?.focus();
            }
        }
    };


    // ─── Load Initial Data ───────────────────────────────────────────────────────
    useEffect(() => {
        const loadData = async () => {
            try {
                const storedDate = await AsyncStorage.getItem('securityLastUpdated');
                if (storedDate) setLastUpdated(storedDate);

                const data = await securityQuestionsServices.getMyQuestionsWithAnswer();
                setQuestions(data || []);
            } catch (error) {
                console.log(error?.response?.data || error);
            }
        };

        loadData();
    }, []);


    // ─── Load Email ──────────────────────────────────────────────────────────────
    useEffect(() => {
        const getEmail = async () => {
            const storedEmail = await AsyncStorage.getItem("mail");
            setEmail(storedEmail);
        };
        getEmail();
    }, []);


    // ─── Answer Text Change ──────────────────────────────────────────────────────
    const handleTextChange = (text, id) => {
        setAnswers((prev) => ({
            ...prev,
            [id]: text
        }));
        changedIds.current.add(id);
    };


    // ─── Mask Email ──────────────────────────────────────────────────────────────
    const maskEmail = (email) => {
        if (!email) return "";

        const [name, domain] = email.split("@");

        if (name.length <= 4) {
            return `${name[0]}***@${domain}`;
        }

        const first = name.slice(0, 3);
        const last = name.slice(-2);

        return `${first}******${last}@${domain}`;
    };


    // ─── Resend OTP ──────────────────────────────────────────────────────────────
    const handleResendOtp = async () => {
        setIsResending(true);
        try {
            await securityQuestionsServices.sendSecurityEmailOtp();
            Alert.alert("OTP sent again");
        } catch (error) {
            console.log(error);
        } finally {
            setIsResending(false);
        }
    };


    // ─── Send OTP (Edit Button) ──────────────────────────────────────────────────
    const handleEdit = async () => {
        setIsSendingOtp(true);
        try {
            const res = await securityQuestionsServices.sendSecurityEmailOtp();
            console.log('OTP send response:', JSON.stringify(res));
            setShowIdentityModal(true);
        } catch (error) {
            console.log(error);
            Alert.alert('Error', 'Failed to send OTP. Please try again.');
        } finally {
            setIsSendingOtp(false);
        }
    };


    // ─── Verify OTP ──────────────────────────────────────────────────────────────
    const verifyOtp = async () => {
        const otpCode = otp.join('');
        if (otpCode.length < 6) {
            Alert.alert('Error', 'Please enter the complete 6-digit OTP.');
            return;
        }

        setIsVerifying(true);

        try {
            const res = await securityQuestionsServices.verifySecurityEmailOtp(otpCode);

            if (res?.data?.status === 1) {
                const prefilled = {};
                questions.forEach((item) => {
                    prefilled[item.question.id] = '......';
                });
                setAnswers(prefilled);
                closeIdentityModal();
                setShowSuccessModal(true);
                setIsValidate(true);
            } else {
                Alert.alert('Error', res?.data?.message || 'Invalid OTP. Please try again.');
            }
        } catch (error) {
            Alert.alert('Error', 'OTP verification failed. Please try again.');
            console.log(error);
        } finally {
            setIsVerifying(false);
        }
    };


    // ─── Save Security Questions ─────────────────────────────────────────────────
    const handleSave = async () => {
        try {
            const changed = questions.filter((item) => {
                const id = item.question.id;
                const ans = answers[id];
                return (
                    changedIds.current.has(id) &&
                    ans &&
                    ans !== '......' &&
                    !ans.startsWith('$2a$')
                );
            });

            if (changed.length === 0) {
                Alert.alert("No changes made");
                return;
            }

            // ✅ Only send changed questions
            const payload = changed.map((item) => ({
                question: { id: item.question.id },
                answer: answers[item.question.id]
            }));

            console.log('payload sending:', JSON.stringify(payload));


            const res = await securityQuestionsServices.saveSecurityQuestions(payload);
            console.log('save res:', JSON.stringify(res?.data));

            if (res?.data?.status === 1 || Array.isArray(res?.data)) {
                const today = new Date().toISOString();
                await AsyncStorage.setItem('securityLastUpdated', today);
                setLastUpdated(today);

                Alert.alert("Success", "Security questions updated successfully.", [
                    { text: "OK", onPress: () => navigation.navigate('Settings') }
                ]);

                // Reset all edit state
                setIsValidate(false);
                setAnswers({});
                setShowAnswer({});
                setUnlockedIds(new Set());
                changedIds.current.clear();
            } else {
                Alert.alert("Error", res?.data?.message || "Failed to save.");
            }

        } catch (error) {
            console.log(error.response?.data || error);
            Alert.alert("Error", "Failed to save. Please try again.");
        }
    };


    // ─── Format Date ─────────────────────────────────────────────────────────────
    const formatDate = (dateStr) => {
        if (!dateStr) return '';

        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return '';

        const today = new Date();
        const isToday =
            date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear();

        return isToday
            ? 'Today'
            : date.toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            });
    };


    // ─── Close Identity Modal ────────────────────────────────────────────────────
    const closeIdentityModal = () => {
        setShowIdentityModal(false);
        setOtp(['', '', '', '', '', '']);
    };


    // ─── Render Each Question Item ───────────────────────────────────────────────
    const renderItem = ({ item }) => {
        const questionId = item.question.id;
        const isUnlocked = unlockedIds.has(questionId);

        return (
            <View style={styles.questionBox}>
                <Text style={styles.questionText}>
                    <Text>{item.question.questionText}</Text>
                </Text>

                <View style={styles.rowBox}>
                    <Text style={styles.answerText}>Answer:</Text>
                    <View style={styles.textInputBox}>

                        {isValidate ? (
                            <>
                                <TextInput
                                    style={styles.otpInput1}
                                    value={answers[questionId] || ''}
                                    placeholderTextColor='#999'
                                    onChangeText={(text) => handleTextChange(text, questionId)}
                                    editable={isUnlocked}
                                    secureTextEntry={isUnlocked && !showAnswer[questionId]}
                                />

                                <TouchableOpacity
                                    style={styles.eyeIcon}
                                    onPress={() => toggleEye(questionId)}
                                >
                                    {!isUnlocked ? (
                                        // Pen icon — field not yet unlocked
                                        <Feather
                                            name='edit-2'
                                            size={20}
                                            color='#00a2e8'
                                        />
                                    ) : (
                                        // Eye icon — field unlocked, toggle visibility
                                        <Ionicons
                                            name={showAnswer[questionId] ? 'eye' : 'eye-off'}
                                            size={22}
                                            color='#00a2e8'
                                        />
                                    )}
                                </TouchableOpacity>
                            </>
                        ) : (
                            <Text style={styles.hiddenText}>......</Text>
                        )}

                    </View>
                </View>
            </View>
        );
    };


    // ─── Render ──────────────────────────────────────────────────────────────────
    return (
        <SafeAreaView style={[styles.safe, { backgroundColor }]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : null}
                style={[styles.flexContainer, { backgroundColor }]}
            >
                <ScrollView
                    contentContainerStyle={[styles.container, { backgroundColor }]}
                    showsVerticalScrollIndicator={false}
                >

                    <Text style={styles.securityHeader}>Security Questions</Text>
                    <Text style={styles.subHeader}>Your selected recovery questions are listed below.</Text>

                    <View style={styles.securityBox}>
                        <MaterialIcons name='security' size={23} color={'#00a2e8'} />
                        <Text style={styles.textfont}>You selected questions are active and will be used for account recovery if needed.</Text>
                    </View>

                    <View style={styles.row}>
                        <Text style={styles.textfont}>
                            {isValidate
                                ? 'You are now in edit mode. Update your answers below.'
                                : 'To make changes to your security questions, tap the Edit.'}
                        </Text>

                        {!isValidate && (
                            <TouchableOpacity onPress={handleEdit} disabled={isSendingOtp}>
                                {isSendingOtp ? (
                                    <ActivityIndicator size={23} color="#00a2e8" />
                                ) : (
                                    <Feather name='edit' size={23} color='#00a2e8' />
                                )}
                            </TouchableOpacity>
                        )}
                    </View>

                    <FlatList
                        data={questions}
                        keyExtractor={(item) => item.question.id.toString()}
                        renderItem={renderItem}
                        contentContainerStyle={styles.flatListBox}
                        scrollEnabled={false}
                    />

                    <Text style={styles.lastupdateText}>
                        {lastUpdated ? `Last Updated: ${formatDate(lastUpdated)}` : ''}
                    </Text>

                    <TouchableOpacity
                        style={[styles.saveBtn, !isValidate && styles.saveDisable]}
                        disabled={!isValidate}
                        onPress={handleSave}
                    >
                        <Text style={styles.saveText}>Done</Text>
                    </TouchableOpacity>


                    {/* ── Identity Verification Modal ── */}
                    <Modal
                        transparent
                        visible={showIdentityModal}
                        onRequestClose={closeIdentityModal}
                        animationType="fade"
                    >
                        <TouchableWithoutFeedback onPress={closeIdentityModal}>
                            <View style={styles.overlay}>

                                <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
                                    <View style={styles.modalContainer}>

                                        <Text style={styles.title}>Verify your identity</Text>

                                        <Text style={styles.subtitle}>
                                            Please enter the verification code sent to {maskEmail(email)} to verify your identity.
                                        </Text>

                                        <View style={styles.otpContainer}>
                                            {otp.map((digit, index) => (
                                                <TextInput
                                                    key={index}
                                                    ref={(ref) => (inputs.current[index] = ref)}
                                                    style={[
                                                        styles.otpInput,
                                                        focusedIndex === index && styles.otpInputFocused
                                                    ]}
                                                    keyboardType="number-pad"
                                                    maxLength={1}
                                                    value={digit}
                                                    onChangeText={(text) => handleChange(text, index)}
                                                    onKeyPress={(e) => handleKeyPress(e, index)}
                                                    onFocus={() => setFocusedIndex(index)}
                                                    onBlur={() => setFocusedIndex(null)}
                                                />
                                            ))}
                                        </View>

                                        <View style={styles.agreeTextBox}>
                                            <Text>Don't receive the code?{" "}</Text>
                                            <TouchableOpacity onPress={handleResendOtp} disabled={isResending}>
                                                <Text style={styles.resendText}>
                                                    {isResending ? 'Sending...' : 'Resend OTP'}
                                                </Text>
                                            </TouchableOpacity>
                                        </View>

                                        <TouchableOpacity style={styles.button} onPress={verifyOtp} disabled={isVerifying}>
                                            {isVerifying ? (
                                                <ActivityIndicator size={18} color="#fff" />
                                            ) : (
                                                <Text style={styles.buttonText}>Verify & Continue</Text>
                                            )}
                                        </TouchableOpacity>

                                    </View>
                                </TouchableWithoutFeedback>

                            </View>
                        </TouchableWithoutFeedback>
                    </Modal>


                    {/* ── Success Modal ── */}
                    <Modal
                        transparent
                        visible={showSuccessModal}
                        onRequestClose={() => setShowSuccessModal(false)}
                        animationType="fade"
                    >
                        <View style={styles.overlay}>
                            <View style={styles.modalContainer}>

                                <View style={styles.iconContainer}>
                                    <Ionicons name="checkmark" size={40} color="#fff" />
                                </View>

                                <Text style={styles.title}>Verification Successful</Text>

                                <Text style={styles.subtitle}>
                                    You can now edit your security questions.
                                </Text>

                                <TouchableOpacity
                                    style={styles.button}
                                    onPress={() => setShowSuccessModal(false)}
                                >
                                    <Text style={styles.buttonText}>Done</Text>
                                </TouchableOpacity>

                            </View>
                        </View>
                    </Modal>

                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default SecurityQuestionEdit;


const styles = StyleSheet.create({
    container: {
        padding: 20,
        paddingBottom: 40,
    },
    safe: {
        flex: 1,
    },
    flexContainer: {
        flex: 1
    },
    securityHeader: {
        fontSize: 25,
        textAlign: 'center',
        fontWeight: '600',
    },
    eyeIcon: {
        paddingHorizontal: 6,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 5
    },
    subHeader: {
        marginTop: 5,
        textAlign: 'center'
    },
    securityBox: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
        padding: 5,
        columnGap: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    flatListBox: {
        paddingBottom: 20
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 'auto',
        paddingHorizontal: 20,
        marginTop: 10,
        marginBottom: 10
    },
    questionBox: {
        padding: 10,
        marginTop: 10,
        width: '90%',
        marginHorizontal: 'auto',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    questionText: {
        fontSize: 15,
        fontWeight: '500'
    },
    rowBox: {
        flexDirection: 'row',
        alignItems: 'center',
        columnGap: 5,
        marginTop: 5
    },
    saveBtn: {
        backgroundColor: '#00a2e8',
        width: '85%',
        paddingHorizontal: 15,
        paddingVertical: 10,
        marginTop: 10,
        alignItems: 'center',
        marginHorizontal: 'auto',
        borderRadius: 5
    },
    saveDisable: {
        opacity: 0.5
    },
    textInputBox: {
        flexDirection: 'row',
        alignItems: 'center',
        borderColor: '#ccc',
        borderWidth: 1,
        width: '75%',
        height: 35,
        paddingHorizontal: 8,
    },
    saveText: {
        color: 'white',
        fontWeight: '600'
    },
    lastupdateText: {
        textAlign: 'center',
        fontSize: 12,
        marginVertical: 15
    },
    answerText: {
        fontWeight: '600'
    },
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalContainer: {
        width: "85%",
        padding: 20,
        alignItems: "center",
        elevation: 6,
    },
    otpContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        width: "90%",
        marginBottom: 24,
        alignSelf: "center",
    },
    agreeTextBox: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    otpInput: {
        width: 42,
        height: 42,
        borderWidth: 1.5,
        borderColor: "#ccc",
        textAlign: "center",
        fontSize: 18,
        fontWeight: "600",
    },
    otpInputFocused: {
        borderColor: '#00a2e8',
    },
    otpInput1: {
        flex: 1,
        height: 35,
        borderWidth: 0,
        textAlign: 'left',
        fontSize: 16,
        paddingVertical: 0,
    },
    title: {
        fontSize: 20,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 6,
        color: '#00a2e8'
    },
    subtitle: {
        fontSize: 14,
        textAlign: "center",
        marginBottom: 18,
    },
    hiddenText: {
        flex: 1,
        height: 35,
        lineHeight: 15,
        fontSize: 40,
        letterSpacing: 1,
        paddingVertical: 0,
    },
    resendText: {
        color: '#00a2e8',
        textDecorationLine: 'underline'
    },
    button: {
        backgroundColor: "#00a2e8",
        paddingVertical: 10,
        paddingHorizontal: 40,
        borderRadius: 5,
        marginTop: 10
    },
    buttonText: {
        color: "#fff",
        fontWeight: "800",
        fontSize: 15
    },
    iconContainer: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: "#4CAF50",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 15,
    },
});
