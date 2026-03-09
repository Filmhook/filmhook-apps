import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View, TouchableWithoutFeedback, Alert } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { KeyboardAvoidingView } from 'react-native'
import { Platform } from 'react-native'
import Feather from '@react-native-vector-icons/feather'
import { FlatList, TextInput } from 'react-native-gesture-handler'
import { useNavigation } from '@react-navigation/native'
import MaterialIcons from '@react-native-vector-icons/material-icons'
import Ionicons from '@react-native-vector-icons/ionicons'
import { securityQuestionsServices } from '../../hooks/services'
import AsyncStorage from '@react-native-async-storage/async-storage'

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
    const toggleEye = (id) => {
        setShowAnswer((prev) => ({
            ...prev,
            [id]: !prev[id]
        }));
    };

    const handleChange = (text, index) => {

        const newOtp = [...otp];
        newOtp[index] = text;
        setOtp(newOtp);

        if (text && index < 5) {
            inputs.current[index + 1]?.focus();
        }

    };


    const inputs = useRef([]);

    useEffect(() => {
        const fetchQuestions = async () => {
            try {
                const response = await securityQuestionsServices.getMyQuestionsWithAnswer();
                setQuestions(response.data);

            } catch (error) {
                console.log(error)
            }
        }

        fetchQuestions();
    }, [])


    const handleTextChange = (text, id) => {
        setAnswers((prev) => ({
            ...prev,
            [id]: text
        }));
    };

    useEffect(() => {
        const getEmail = async () => {
            const storedEmail = await AsyncStorage.getItem("mail");
            setEmail(storedEmail);
        }

        getEmail();
    }, [])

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

    const handleResendOtp = async () => {
        try {
            await securityQuestionsServices.sendSecurityEmailOtp();
            Alert.alert("OTP sent again");
        } catch (error) {
            console.log(error);
        }
    };


    const handleEdit = async () => {
        setShowIdentityModal(true);

        try {
            await securityQuestionsServices.sendSecurityEmailOtp()

        } catch (error) {
            console.log(error)
        }
    }


    const verifyOtp = async () => {

        try {

            const otpCode = otp.join('')

            const res = await securityQuestionsServices.verifySecurityEmailOtp(otpCode)
            console.log(res)
            setShowIdentityModal(false)
            setShowSuccessModal(true)
            setIsValidate(true);

        } catch (error) {
            console.log(error)
        }
    }

    const handleSave = async () => {
        try {

            if (Object.keys(answers).length === 0) {
                Alert.alert("No changes made");
                return;
            }

            const payload = questions.map((id) => ({
                question: { id: Number(id) },
                answer: answers[id]
            }));

            console.log("payload sending:", payload);

            const res = await securityQuestionsServices.saveSecurityQuestions(payload);

            console.log("response:", res);

            setShowSuccessModal(true);

        } catch (error) {
            console.log(error.response?.data || error);
        }
    };

    const renderItem = ({ item, index }) => {
        return (
            <View style={styles.questionBox}>
                <Text style={styles.questionText}>Question {item.question.id}. <Text>{item.question.questionText}</Text></Text>

                <View style={styles.rowBox}>

                    <Text style={styles.answerText}>Answer:</Text>
                    <View style={styles.textInputBox}>



                        {isValidate ? (
                            <TextInput
                                key={index}
                                style={styles.otpInput1}
                                value={answers[item.question.id] || ""}
                                onChangeText={(text) => handleTextChange(text, item.question.id)}
                                secureTextEntry={!showAnswer[item.question.id]}
                            />
                        ) : (
                            <Text style={styles.hiddenText}>
                                ....
                            </Text>
                        )}

                        {answers[item.question.id] &&

                            <TouchableOpacity
                                style={styles.eyeIcon}
                                onPress={() => toggleEye(item.question.id)}
                            >
                                <Ionicons
                                    name={showAnswer[item.question.id] ? "eye" : "eye-off"}
                                    size={22}
                                    color="#00a2e8"
                                />
                            </TouchableOpacity>}

                    </View>
                </View>
            </View>
        )
    }


    return (
        <SafeAreaView style={styles.safe}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : null}
                style={styles.flexContainer}
            >
                <ScrollView
                    contentContainerStyle={styles.container}
                    showsVerticalScrollIndicator={false}
                >

                    <Text style={styles.securityHeader}>Security Questions</Text>
                    <Text style={styles.subHeader}>Your selected recovery questions are listed below.</Text>

                    <View style={styles.securityBox}>
                        <MaterialIcons name='security' size={23} color={'#00a2e8'} />
                        <Text style={styles.textfont}>You selected questions are active and will be used for account recovery if needed.</Text>
                    </View>

                    <View style={styles.row}>
                        <Text style={styles.textfont}>To make changes to your security questions, tap the Edit.</Text>
                        <TouchableOpacity onPress={handleEdit}>
                            <Feather name='edit' size={23} color='#00a2e8' />
                        </TouchableOpacity>
                    </View>

                    <FlatList
                        data={questions}
                        keyExtractor={(item) => item.question.id.toString()}
                        renderItem={renderItem}
                        contentContainerStyle={styles.flatListBox}
                        scrollEnabled={false}
                    />


                    <Text style={styles.lastupdateText}>Last Updated 12 jan 2026</Text>

                    <TouchableOpacity style={[styles.saveBtn, !isValidate && { opacity: 0.5 }]} disabled={!isValidate} onPress={handleSave}>
                        <Text style={styles.saveText}>Done</Text>
                    </TouchableOpacity>


                    <Modal transparent visible={showIdentityModal} onRequestClose={() => setShowIdentityModal(false)} animationType="fade">
                        <TouchableWithoutFeedback onPress={() => setShowIdentityModal(false)}>

                            <View style={styles.overlay}>
                                <View style={styles.modalContainer}>

                                    <Text style={styles.title}>
                                        Verify your identity
                                    </Text>

                                    <Text style={styles.subtitle}>
                                        Please enter the verification code sent to {maskEmail(email)} to verify your
                                    </Text>

                                    <View style={styles.otpContainer}>
                                        {otp.map((digit, index) => (
                                            <TextInput
                                                key={index}
                                                ref={(ref) => (inputs.current[index] = ref)}
                                                style={styles.otpInput}
                                                keyboardType="number-pad"
                                                maxLength={1}
                                                value={digit}
                                                onChangeText={(text) => handleChange(text, index)}
                                            />
                                        ))}
                                    </View>

                                    <Text>
                                        Don't receive the code?{" "}
                                        <TouchableOpacity onPress={handleResendOtp}>
                                            <Text style={styles.resendText}>Resend OTP</Text>
                                        </TouchableOpacity>
                                    </Text>

                                    <TouchableOpacity style={styles.button} onPress={verifyOtp}>
                                        <Text style={styles.buttonText}>Verify & Continue</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>

                        </TouchableWithoutFeedback>
                    </Modal>

                    <Modal transparent visible={showSuccessModal} animationType="fade">
                        <View style={styles.overlay}>
                            <View style={styles.modalContainer}>

                                <View style={styles.iconContainer}>
                                    <Ionicons name="checkmark" size={40} color="#fff" />
                                </View>

                                <Text style={styles.title}>
                                    Verification Successful
                                </Text>

                                <Text style={styles.subtitle}>
                                    You can now edit your security questions.
                                </Text>

                                <TouchableOpacity style={styles.button} onPress={() => { setShowSuccessModal(false) }}>
                                    <Text style={styles.buttonText}>Done</Text>
                                </TouchableOpacity>

                            </View>
                        </View>
                    </Modal>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    )
}

export default SecurityQuestionEdit

const styles = StyleSheet.create({
    container: {
        padding: 20,
        paddingBottom: 40,
    },
    safe: {
        flex: 1,
        backgroundColor: "#F4F6F9",
    },
    flexContainer: {
        flex: 1
    },
    securityHeader: {
        fontSize: 25,
        textAlign: 'center',
        fontWeight: 600,
        color: '#333333'
    },
    eyeIcon: {
        marginLeft: 5
    },
    subHeader: {
        fontSize: 12,
        marginTop: 5,
        textAlign: 'center'
    },
    securityBox: {
        backgroundColor: 'white',
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
        padding: 5,
        columnGap: 5
    },
    textfont: {
        fontSize: 12
    },
    flatListBox: {
        paddingBottom: 20
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        columnGap: 5,
        marginHorizontal: 'auto',
        marginTop: 10,
        marginBottom: 10
    },
    questionBox: {
        backgroundColor: 'white',
        padding: 10,
        marginTop: 10,
        width: '90%',
        marginHorizontal: 'auto'
    },
    questionText: {
        fontSize: 15,
        fontWeight: 500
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
    textInputBox: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderColor: '#ccc',
        borderWidth: 1,
        width: '75%',
        height: 35
    },
    saveText: {
        color: 'white',
        fontWeight: 600
    },
    lastupdateText: {
        textAlign: 'center',
        fontSize: 12,
        marginVertical: 15
    },
    answerText: {
        fontWeight: 600
    },

    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalContainer: {
        width: "85%",
        backgroundColor: "#fff",
        borderRadius: 8,
        padding: 20,
        alignItems: "center",
        elevation: 6,
    },

    otpContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        width: "85%",
        marginBottom: 20
    },

    otpInput: {
        width: 45,
        height: 45,
        borderWidth: 1,
        borderColor: "#ccc",
        textAlign: "center",
        fontSize: 20
    },

    otpInput1: {
        width: '100%',
        height: 35,
        borderWidth: 1,
        borderColor: "#ccc",
        textAlign: "center",
        fontSize: 20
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
        color: "#555",
        textAlign: "center",
        marginBottom: 18,
    },

    hiddenText: {
        fontSize: 14,
        color: "#333",
        fontWeight: "500",
    },
    resendText: {
        color: '#00a2e8',
        textDecorationLine: 'underline'
    },
    button: {
        backgroundColor: "#2196F3",
        paddingVertical: 10,
        paddingHorizontal: 40,
        borderRadius: 5,
        marginTop: 10
    },

    buttonText: {
        color: "#fff",
        fontWeight: "600",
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
})