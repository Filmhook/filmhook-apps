import AsyncStorage from '@react-native-async-storage/async-storage'
import Feather from '@react-native-vector-icons/feather'
import FontAwesome from '@react-native-vector-icons/fontawesome'
import Ionicons from '@react-native-vector-icons/ionicons'
import MaterialIcons from '@react-native-vector-icons/material-icons'
import { useNavigation } from '@react-navigation/native'
import React, { useContext, useEffect, useState } from 'react'
import { Alert, Image, KeyboardAvoidingView, Modal, Platform, StyleSheet } from 'react-native'
import { FlatList, TextInput } from 'react-native-gesture-handler'
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ScrollView, Text, TouchableOpacity, View } from '../../components/themed'
import { Images } from '../../constants/assetsImports'
import { securityQuestionsServices } from '../../hooks/services'
import { ThemeContext } from '../../theme/ThemeProvider'


const SecurityQuestion = () => {
    const navigation = useNavigation();
    const [showModal, setShowModal] = useState(false);
    const [questions, setQuestions] = useState([]);
    const [selected, setSelected] = useState([]);
    const [answers, setAnswers] = useState({});
    const [hasSaved, setHasSaved] = useState(false);
    const { color, backgroundColor } = useContext(ThemeContext)

    useEffect(() => {
        const checkIfSaved = async () => {
            const saved = await AsyncStorage.getItem('securityQuestionsSaved');
            if (saved === 'true') setHasSaved(true);
        };
        checkIfSaved();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await securityQuestionsServices.fetchSecurityQuestions();
                setQuestions(response.data)
            } catch (error) {
                console.log(error)
            }

        }

        fetchData();
    }, [])

    const toggleCheckbox = (id) => {
        if (selected.includes(id)) {
            setSelected(selected.filter((item) => item !== id));
        } else {
            if (selected.length >= 3) {
                Alert.alert("You can't select more than 3 questions");
                return;
            }

            setSelected([...selected, id])
        }
    }

    const handleTextChange = (text, id) => {
        setAnswers({ ...answers, [id]: text })
    }

    const handleSave = async () => {
        // ✅ block if already saved
        if (hasSaved) {
            Alert.alert("Already Saved", "You have already set up your security questions. Go to Settings to edit them.");
            return;
        }

        if (selected.length !== 3) {
            Alert.alert('You have to select 3 questions');
            return;
        }

        try {
            const payload = selected.map((id) => ({
                question: { id: id },
                answer: answers[id]
            }));

            console.log("payload sending:", payload);

            await securityQuestionsServices.saveSecurityQuestions(payload);

            // ✅ mark as saved permanently
            await AsyncStorage.setItem('securityQuestionsSaved', 'true');
            setHasSaved(true);
            setShowModal(true);

        } catch (error) {
            console.log(error);
            Alert.alert('Error', 'Failed to save. Please try again.');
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

    const renderItem = ({ item }) => {
        const isSelected = selected.includes(item.id);
        return (
            <View style={styles.selectedBox}>
                <TouchableOpacity
                    onPress={() => toggleCheckbox(item.id)}
                >
                    <View style={styles.selectedRow}>
                        <Ionicons
                            name={isSelected ? 'checkbox' : 'square-outline'}
                            size={22}
                            color="#1DA1F2"
                        />

                        <Text> {item.questionText}</Text>
                    </View>

                    <View style={styles.textBox}>
                        {isSelected && <Text style={styles.answerLabel}>Answer:</Text>}
                        {isSelected && (
                            <TextInput
                                placeholder='Enter your answer'
                                style={[styles.input, { color }]}
                                maxLength={55}
                                value={answers[item.id] || ""}
                                onChangeText={(text) => handleTextChange(text, item.id)}
                            />

                        )}
                    </View>
                </TouchableOpacity>
            </View>
        )
    };


    return (
        <SafeAreaView style={[styles.safe, { backgroundColor }]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.flexContainer}
                keyboardVerticalOffset={Platform.OS === "android" ? 0 : 0}
            >
                <ScrollView
                    contentContainerStyle={styles.container}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    automaticallyAdjustKeyboardInsets={true}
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
                            <Text style={styles.userTypeText}>{userType}</Text>
                        </View>
                    </View>

                    <Text style={styles.securityHeader}>What Are Security Questions?</Text>
                    <Text style={styles.subHeader}>Security questions are an extra layer of protection for your account.</Text>
                    <Text style={styles.subHeader2}>They help verify your identity when you:</Text>
                    <View style={styles.card}>
                        <View style={styles.row}><Ionicons name='key' color={'#fab140'} size={23} style={styles.boxIcon} /><Text>Change your password</Text></View>
                        <View style={styles.row}><Feather name='refresh-ccw' color={'#3bb44b'} size={23} style={styles.boxIcon} /><Text>Recover a forgotten password</Text></View>
                        <View style={[styles.row, styles.rorBorder]}><FontAwesome name='mobile-phone' color={'#00a2e8'} size={23} style={styles.boxIcon} /><Text>Access your account from a new device</Text></View>
                    </View>
                    <View style={styles.securityCard}>
                        <View style={styles.rowTwo}><MaterialIcons name='security' color={'#00a2e8'} size={23} /><Text style={styles.securityText}>Security Requirment</Text></View>
                        <Text style={styles.securityPara}>For enhanced account security, you are required to select and answer any 5 security questions.
                            These answers will be used to verify your identity if you forget your password or need to recover your account</Text>
                        <Text style={styles.securityPara}>Please ensure your responses are accurate and easy for you to remember.</Text>
                    </View>
                    <Text style={styles.securityText1}>Select 3 Security Questions</Text>
                    <Text style={styles.subText}>Please choose and answer any 3 questions for account recovery</Text>
                    <Text style={styles.selectedText}><Text style={styles.selectedText2}>Selected:</Text> {selected.length}/11</Text>


                    <FlatList
                        data={questions}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={renderItem}
                        contentContainerStyle={styles.textDiv}
                        scrollEnabled={false}
                    />

                    <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                        <Text style={styles.saveText}>Save Security Questions</Text>
                    </TouchableOpacity>

                    <Modal transparent visible={showModal} animationType="fade">
                        <View style={styles.overlay}>
                            <View style={styles.modalContainer}>

                                <View style={styles.iconContainer}>
                                    <Ionicons name="checkmark" size={40} color="#fff" />
                                </View>

                                <Text style={styles.title}>
                                    Security Questions Saved Successfully!
                                </Text>

                                <Text style={styles.subtitle}>
                                    Your account recovery setup is now complete.
                                </Text>

                                <TouchableOpacity style={styles.button} onPress={() => { setShowModal(false); navigation.navigate('Settings') }}>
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

export default SecurityQuestion

const styles = StyleSheet.create({
    container: {
        padding: 20,
        paddingBottom: 40,
    },
    flexContainer: {
        flex: 1,
    },
    safe: {
        flex: 1,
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
    securityHeader: {
        fontSize: 25,
        textAlign: 'left',
        fontWeight: 600,
    },
    subHeader: {
        marginTop: 5
    },
    subHeader2: {

        fontWeight: 600,
        marginTop: 5
    },
    card: {
        backgroundColor: "#FFF",
        borderRadius: 14,
        marginBottom: 10,
        position: "relative",
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 4,
        marginTop: 10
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
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        columnGap: 10,
        borderTopColor: 'transparent',
        borderRightColor: 'transparent',
        borderLeftColor: 'transparent',
        borderBottomColor: '#e0e0e0',
        borderWidth: 2,
        paddingVertical: 5
    },
    rorBorder: {
        borderWidth: 2
    },
    textBox: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 28
    },
    input: {
        flex: 1,
        height: 40,
        borderRadius: 8,
        paddingHorizontal: 10,
        fontSize: 14

    },
    rowTwo: {
        flexDirection: 'row',
        alignItems: 'center',
        columnGap: 6,
        backgroundColor: 'transparent'
    },
    securityText: {
        fontSize: 15,
        fontWeight: 600,
        color: 'black'
    },
    securityText1: {
        fontSize: 15,
        fontWeight: 600,
    },
    subText: {
        marginTop: 5
    },
    securityPara: {
        marginTop: 5,
        textAlign: 'justify',
        color: 'black'
    },
    boxIcon: {
        paddingLeft: 10
    },
    selectedText: {
        textAlign: 'right',
        marginTop: 10
    },
    textDiv: {
        paddingBottom: 20
    },
    selectedText2: {
        fontWeight: 600,

    },
    selectedBox: {
        padding: 5,
        marginTop: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderRadius: 8,
    },

    answerLabel: {
        fontWeight: 600
    },

    selectedRow: {
        flexDirection: 'row',
        columnGap: 5,
        alignItems: 'center',

    },

    saveBtn: {
        backgroundColor: '#00a2e8',
        width: '90%',
        paddingHorizontal: 15,
        paddingVertical: 10,
        marginTop: 10,
        alignItems: 'center',
        marginHorizontal: 'auto',
        borderRadius: 5
    },
    saveText: {
        color: 'white',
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

    iconContainer: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: "#4CAF50",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 15,
    },

    title: {
        fontSize: 16,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 6,
    },

    subtitle: {
        fontSize: 14,
        color: "#555",
        textAlign: "center",
        marginBottom: 18,
    },

    button: {
        backgroundColor: "#2196F3",
        paddingVertical: 10,
        paddingHorizontal: 40,
        borderRadius: 5,
    },

    buttonText: {
        color: "#fff",
        fontWeight: "600",
    },
})