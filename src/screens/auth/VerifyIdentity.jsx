import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useEffect, useState } from 'react'
import { FlatList, TextInput } from 'react-native-gesture-handler'
import MaterialIcons from '@react-native-vector-icons/material-icons'
import PublicAPI from '../../api/publicAPI'
import { useNavigation, useRoute } from '@react-navigation/native'
import Feather from '@react-native-vector-icons/feather'


const VerifyIdentity = () => {

    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const route = useRoute();
    const { email } = route.params || {};
    const [userId, setUserId] = useState()
    const [attempts, setAttempts] = useState(0);
    const remainingAttempts = 3 - attempts;
    const navigation = useNavigation()


    useEffect(() => {
        if (!email) return;
        const fetchQuestions = async () => {
            try {
                const response = await PublicAPI.get(`/api/security/myQuestions`, { params: { email } });
                setQuestions(response.data.data);
                console.log('response data ---------',response.data.data)
                const fetchedUserId = response.data.data[0]?.userId;
                console.log(fetchedUserId)
                setUserId(fetchedUserId);

            } catch (error) {
                console.log(error)
            }
        }

        fetchQuestions();
    }, [email])

    const verifyQuestions = async () => {

        if (attempts >= 3) {
            Alert.alert("Maximum attempts reached", "Please try again later.");
            return;
        }

        // check empty answers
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

            console.log("payload:", payload);

            const response = await PublicAPI.post(
                `/api/security/verifySecurityQuestion/${userId}`,
                payload
            );

            console.log(response.data);

            if (response.data.status === 1) {
                Alert.alert(response.data.message);
                navigation.navigate('Forgotpasswordscreen');
            } else {
                setAttempts(prev => prev + 1);
                Alert.alert(
                    "Verification Failed",
                    `Incorrect answers. Attempts left: ${3 - (attempts + 1)}`
                );
            }

        } catch (error) {
            console.log(error.response?.data || error);
        }
    };

    const renderItem = ({ item }) => {
        return (
            <View style={styles.questionBox}>
                <Text style={styles.questionText}>Question {item.question.id}</Text>
                <Text style={styles.questionText1}>{item.question.questionText}</Text>

                <View style={styles.rowBox}>

                    <Text style={styles.answerText}>Answer:</Text>
                    <TextInput
                        placeholder="Enter the value"
                        value={answers[item.question.id] || ""}
                        onChangeText={(text) =>
                            setAnswers(prev => ({
                                ...prev,
                                [item.question.id]: text
                            }))
                        }
                    />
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

                    <Text style={styles.verifyText}>Verify Your Identity</Text>
                    <Text>Please answer your selected security questions to continue</Text>

                    <FlatList
                        data={questions}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={renderItem}
                        contentContainerStyle={styles.paddingBox}
                        scrollEnabled={false}
                    />

                    <View style={styles.securityCard}>
                        <View style={styles.rowTwo}><MaterialIcons name='security' color={"#00a2e8"} size={23} /><Text style={styles.securityPara}>Your answers are case-sensitive and must match
                        </Text></View>
                        <Text style={styles.securityPara}>exactly. You are allowed a maximum of 3 attempts per day. If all 3 attempts fail, you will need to wait 24 hours before trying again.</Text>
                        <Text style={styles.securityPara}>If this occurs for three consecutive days, your account will be temporarily locked.
                            In such cases, you will be required to contact Help & Support to restore access to your account.</Text>
                    </View>

                    <View style={styles.attemptBox}>
                        <Feather name="alert-triangle" size={18} color="orange" />
                        <Text style={styles.attemptText}>
                            Attempts Remaining Today {remainingAttempts}/3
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
    },
    securityPara: {
        marginTop: 5,
        textAlign: 'justify',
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

    attemptBox: {
        flexDirection: 'row',
        alignItems: 'center',
        columnGap: 5,
        marginHorizontal: 'auto'
    },

    buttonText: {
        color: "#fff",
        fontWeight: "600",
        fontSize: 16,
        textAlign: 'center'
    },
})