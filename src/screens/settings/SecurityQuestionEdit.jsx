import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { KeyboardAvoidingView } from 'react-native'
import { Platform } from 'react-native'
import Feather from '@react-native-vector-icons/feather'
import { FlatList, TextInput } from 'react-native-gesture-handler'
import { useNavigation } from '@react-navigation/native'
import MaterialIcons from '@react-native-vector-icons/material-icons'
import Ionicons from '@react-native-vector-icons/ionicons'
import { Images } from '../../constants/assetsImports'
import { securityQuestionsServices } from '../../hooks/services'

const SecurityQuestionEdit = () => {
    const navigation = useNavigation();
    const [showMovie, setShowMovie] = useState(false);
    const [showMovieGenre, setShowMovieGenre] = useState(false);
    const [showDirector, setShowDirector] = useState(false);
    const [showNumber, setShowNumber] = useState(false);
    const [showColor, setShowColor] = useState(false);
    const [showIdentityModal, setShowIdentityModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [isValidate, setIsValidate] = useState(false);
    const [showAnswer, setShowAnswer] = useState(false);
    const [questions, setQuestions] = useState([]);
    const [changeText, setChangeText] = useState(false)
    const [answers, setAnswers] = useState({});
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [answer, setAnswer] = useState('');
    const [showEye, setShowEye] = useState(false);

    const toggleEye = () => {
        setShowAnswer(!showAnswer)
    }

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
        setAnswer(text)
        if (text.length > 0) {
            setShowEye(true)
        } else {
            setShowEye(false)
        }
        const update = questions.map((item) => item.id === id ? { ...item, answer: text } : item)

        setAnswers(update)
    }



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
            const payload = questions.map((id) => ({
                question: { id },
                answer: answers[id]
            }));

            await securityQuestionsServices.saveSecurityQuestions(payload);

            setShowSuccessModal(true)
        } catch (error) {
            console.log(error)
        }
    }

    const renderItem = ({ item }) => {
        return (
            <View style={styles.questionBox}>
                <Text style={styles.questionText}>Question {item.question.id}</Text>
                <Text style={{ marginTop: 3 }}>{item.question.questionText}</Text>

                <View style={styles.rowBox}>

                    <Text style={styles.answerText}>Answer:</Text>
                    <View style={styles.textInputBox}>

                        {isValidate ? (
                            <TextInput
                                editable={changeText}
                                onPress={(text) => handleTextChange(text, item.id)}
                                value={showAnswer ? item.answer : "....."}
                            />
                        ) : (
                            <Text style={styles.hiddenText}>
                                ....
                            </Text>
                        )}

                        {showEye &&

                            (<TouchableOpacity style={styles.eyeIcon} onPress={() => setShowAnswer(!showAnswer)}>
                                <Ionicons
                                    name={showAnswer ? "eye" : "eye-off"}
                                    size={22}
                                    color="#00a2e8"
                                />
                            </TouchableOpacity>)}

                    </View>
                </View>
            </View>
        )
    }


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
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={renderItem}
                        contentContainerStyle={{ paddingBottom: 20 }}
                        scrollEnabled={false}
                    />



                    <Text style={styles.lastupdateText}>Last Updated 12 jan 2026</Text>

                    <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                        <Text style={styles.saveText}>Done</Text>
                    </TouchableOpacity>


                    <Modal transparent visible={showIdentityModal} onRequestClose={() => setShowIdentityModal(false)} animationType="fade">
                        <View style={styles.overlay}>
                            <View style={styles.modalContainer}>

                                <Text style={styles.title}>
                                    Verify your identity
                                </Text>

                                <Text style={styles.subtitle}>
                                    Please enter the verification code sent to ha******an@gmail.com to verify ypur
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

                                <Text>Don't receive the code? <Text style={styles.resendText}>Resend otp</Text></Text>

                                <TouchableOpacity style={styles.button} onPress={verifyOtp}>
                                    <Text style={styles.buttonText}>Verify & Continue</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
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
        width: 40,
        height: 42,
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