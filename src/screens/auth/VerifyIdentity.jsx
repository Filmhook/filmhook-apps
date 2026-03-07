import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useEffect, useState } from 'react'
import { FlatList, TextInput } from 'react-native-gesture-handler'
import { securityQuestionsServices } from '../../hooks/services'
import MaterialIcons from '@react-native-vector-icons/material-icons'
import PublicAPI from '../../api/publicAPI'


const VerifyIdentity = () => {

    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({})

    useEffect(() => {
        const fetchQuestions = async () => {
            try {
                const response = await PublicAPI.get('/api/security/myQuestionsWithAnswers');
                setQuestions(response.data);
                console.log('--------------------',response.data)
            } catch (error) {
                console.log(error)
            }
        }

        fetchQuestions();
    }, [])

    const verifyQuestions = async (id) => {
        try {
            const payload = {
                question: {id: id},
                answer: answers[id]
            }
            const res = await securityQuestionsServices.verifySecurityQuestions(payload)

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
                    <TextInput
                        placeholder='Enter the value'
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
                        contentContainerStyle={{ paddingBottom: 20 }}
                        scrollEnabled={false}
                    />

                    <View style={styles.securityCard}>
                        <View style={styles.rowTwo}><MaterialIcons name='security' size={23} /><Text style={styles.securityText}>Security Requirment</Text></View>
                        <Text style={styles.securityPara}>Your answers are case-sensitive and must match
                            exactly. You are allowed a maximum of 3 attempts per day. If all 3 attempts fail, you will need to wait 24 hours before trying again.</Text>
                        <Text style={styles.securityPara}>If this occurs for three consecutive days, your account will be temporarily locked.
                            In such cases, you will be required to contact Help & Support to restore access to your account.</Text>
                    </View>

                    <TouchableOpacity style={styles.button} >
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
        columnGap: 10,
    },
    securityPara: {
        marginTop: 5,
        textAlign: 'justify',
        fontSize: 12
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
})