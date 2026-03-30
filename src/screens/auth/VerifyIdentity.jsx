import AsyncStorage from '@react-native-async-storage/async-storage'
import Feather from '@react-native-vector-icons/feather'
import MaterialIcons from '@react-native-vector-icons/material-icons'
import { useNavigation, useRoute } from '@react-navigation/native'
import React, { useContext, useEffect, useState } from 'react'
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native'
import { FlatList } from 'react-native-gesture-handler'
import { SafeAreaView } from 'react-native-safe-area-context'
import PublicAPI from '../../api/publicAPI'
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed'
import { ThemeContext } from '../../theme/ThemeProvider'


const VerifyIdentity = () => {
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const route = useRoute();
    const { email } = route.params || {};
    const [userId, setUserId] = useState()
    const [attempts, setAttempts] = useState(0);
    const [failedQuestions, setFailedQuestions] = useState([]);
    const [correctQuestions, setCorrectQuestions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasFetched, setHasFetched] = useState(false);
    const { backgroundColor } = useContext(ThemeContext);
    const remainingAttempts = 3 - attempts;
    const navigation = useNavigation();


    useEffect(() => {
        if (!email) return;
        const fetchQuestions = async () => {
            setIsLoading(true);
            try {
                const response = await PublicAPI.get(`/api/security/myQuestions`, { params: { email } });

                const data = response.data?.data;
                console.log(data, "-------------------")
                setQuestions(Array.isArray(data) ? data : []);

                const fetchedUserId = data?.[0]?.userId;
                console.log(fetchedUserId);
                setUserId(fetchedUserId);

            } catch (error) {
                console.log(error);
                setQuestions([]);
            } finally {
                setIsLoading(false)
                setHasFetched(true);
            }
        };
        fetchQuestions();
    }, [email]);


    useEffect(() => {
        const loadAttempts = async () => {
            const stored = await AsyncStorage.getItem('securityAttempts');
            if (stored) setAttempts(Number(stored));
        };
        loadAttempts();
    }, []);

    const incrementAttempts = async () => {
        const newVal = attempts + 1;
        setAttempts(newVal);
        await AsyncStorage.setItem(
            'securityAttempts',
            JSON.stringify({
                date: new Date().toDateString(),
                count: newVal
            })
        );
    };

    const verifyQuestions = async () => {
        if (!userId) {
            Alert.alert('Error', 'User not loaded yet. Please wait.');
            return;
        }

        if (attempts >= 3) {
            Alert.alert("Maximum attempts reached", "Please try again later.");
            return;
        }

        const hasEmptyAnswer = questions.some(
            (item) => !answers[item.question.id] || answers[item.question.id].trim() === ""
        );

        if (hasEmptyAnswer) {
            Alert.alert("Please fill all the answers");
            return;
        }

        try {
            const payload = questions.map((item) => ({
                question: { id: item.question.id },
                answer: answers[item.question.id] || ""
            }));

            const response = await PublicAPI.post(
                `/api/security/verifySecurityQuestion/${userId}`,
                payload
            );

            console.log("==== VERIFY RESPONSE ====");
            console.log("Full response:", response);
            console.log("Response data:", response.data);
            console.log("Status:", response.data.status);
            console.log("Wrong IDs (if any):", response.data.wrongQuestionIds);
            console.log("========================");

            if (response.data.status === 1) {
                setCorrectQuestions(questions.map(item => item.question.id));
                setFailedQuestions([]);
                await AsyncStorage.removeItem('securityAttempts');
                setTimeout(() => {
                    navigation.navigate('CreatePassword', { userId });
                }, 800);
            } else {
                await incrementAttempts();

                const resultData = response.data.data || [];

                const failedIds = resultData
                    .filter(item => item.status === "INCORRECT")
                    .map(item => item.questionId);

                const correctIds = resultData
                    .filter(item => item.status === "CORRECT")
                    .map(item => item.questionId);

                setFailedQuestions(failedIds);
                setCorrectQuestions(correctIds);

                Alert.alert(
                    "Verification Failed",
                    `Incorrect answers. Attempts left: ${3 - (attempts + 1)}`
                );
            }

        } catch (error) {
            console.log(error.response?.data || error);
            Alert.alert('Error', 'Verification failed. Please try again.');
        }
    };

    useEffect(() => {
        if (!hasFetched) return;
        if (!isLoading && questions.length === 0 && email) {
            Alert.alert(
                'No Data Found',
                'You have not set up any security questions for this account.',
                [
                    {
                        text: 'OK',
                        onPress: () => navigation.navigate('Login'),
                    },
                ]
            );
        }
    }, [isLoading, questions, isLoading, email]);


    const renderItem = ({ item, index }) => {
        const questionId = item?.question?.id;
        const isFailed = failedQuestions.includes(questionId);
        const isCorrect = correctQuestions.includes(questionId);
        return (
            <View style={styles.questionBox}>
                <Text style={styles.questionText}>Question {index + 1}</Text>
                <Text style={styles.questionText1}>{item.question.questionText}</Text>

                <View style={styles.rowBox}>
                    <Text style={styles.answerText}>Answer:</Text>
                    <TextInput
                        placeholder="Enter the value"
                        placeholderTextColor="#aaa"
                        style={[
                            styles.answerInput,
                            isFailed && styles.answerInputError,
                            isCorrect && styles.answerInputSuccess
                        ]}
                        value={answers[questionId] || ""}
                        onChangeText={(text) => {
                            setFailedQuestions(prev => prev.filter(id => id !== questionId));

                            setAnswers(prev => ({ ...prev, [questionId]: text }));
                        }}
                    />
                </View>
            </View>
        );
    };


    return (
        <SafeAreaView style={[styles.safe, { backgroundColor }]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.flexContainer}
            >
                <ScrollView
                    contentContainerStyle={styles.container}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    automaticallyAdjustKeyboardInsets={true}
                >
                    <Text style={styles.verifyText}>Verify Your Identity</Text>
                    <Text>Please answer your selected security questions to continue</Text>

                    {isLoading &&
                        questions.length === 0 ? (
                        <Text style={styles.noDataText}>No security questions found for this account.</Text>
                    ) : (
                        <FlatList
                            data={questions}
                            keyExtractor={(item) => item?.question?.id?.toString()}
                            renderItem={renderItem}
                            contentContainerStyle={styles.paddingBox}
                            scrollEnabled={false}
                        />
                    )}

                    <View style={styles.securityCard}>
                        <View style={styles.rowTwo}>
                            <MaterialIcons name='security' color={"#00a2e8"} size={23} />
                            <Text style={styles.securityPara}>Your answers are case-sensitive and must match</Text>
                        </View>
                        <Text style={styles.securityPara}>exactly. You are allowed a maximum of 3 attempts per day. If all 3 attempts fail, you will need to wait 24 hours before trying again.</Text>
                        <Text style={styles.securityPara}>If this occurs for three consecutive days, your account will be temporarily locked. In such cases, you will be required to contact Help & Support to restore access to your account.</Text>
                    </View>

                    <View style={styles.attemptBox}>
                        <Feather name="alert-triangle" size={18} color="orange" />
                        <Text style={styles.attemptText}>
                            Attempts Remaining Today <Text style={styles.attemptText1}>{remainingAttempts}</Text>/3
                        </Text>
                    </View>

                    <TouchableOpacity style={styles.button} onPress={verifyQuestions}>
                        <Text style={styles.buttonText}>Verify & Continue</Text>
                    </TouchableOpacity>

                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    )
}

export default VerifyIdentity

const styles = StyleSheet.create({
    container: {
        padding: 20,
        paddingBottom: 40,
    },
    flexContainer: {
        flex: 1
    },
    safe: {
        flex: 1,
        backgroundColor: "#F4F6F9",
    },
    questionBox: {
        padding: 10,
        marginTop: 10,
        width: '90%',
        marginHorizontal: 'auto',
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    questionText: {
        fontSize: 15,
        fontWeight: 500
    },
    questionText1: {
        marginTop: 3
    },
    rowBox: {
        flexDirection: 'row',
        alignItems: 'center',
        columnGap: 5,
        marginTop: 5
    },
    verifyText: {
        color: '#00a2e8',
        textAlign: 'center',
        fontWeight: 600,
        fontSize: 18
    },
    answerText: {
        fontWeight: 600
    },
    paddingBox: {
        paddingBottom: 20
    },
    securityCard: {
        backgroundColor: "#e1f2fa",
        borderRadius: 14,
        padding: 18,
        marginBottom: 20,
        position: "relative",
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 4,
        marginTop: 10
    },
    rowTwo: {
        flexDirection: 'row',
        alignItems: 'center',
        columnGap: 5,
        backgroundColor: 'transparent'
    },
    securityPara: {
        marginTop: 5,
        textAlign: 'justify',
        color: 'black'
    },

    button: {
        backgroundColor: "#2196F3",
        paddingVertical: 10,
        paddingHorizontal: 40,
        borderRadius: 5,
        marginTop: 10,
        width: '80%',
        textAlign: 'center',
        marginHorizontal: 'auto'
    },

    answerInput: {
        flex: 1,
        height: 38,
        borderWidth: 1,
        borderColor: '#ccc',
        paddingHorizontal: 10,
        fontSize: 14,
    },

    answerInputError: {
        borderColor: '#e53935',
        borderWidth: 1.5,
    },
    answerInputSuccess: {
        borderColor: '#2e7d32',
        borderWidth: 1.5,
    },

    attemptBox: {
        flexDirection: 'row',
        alignItems: 'center',
        columnGap: 5,
        marginHorizontal: 'auto'
    },

    attemptText: {
        fontWeight: 600
    },

    attemptText1: {
        color: 'orange'
    },

    buttonText: {
        color: "#fff",
        fontWeight: "600",
        fontSize: 16,
        textAlign: 'center'
    },
})