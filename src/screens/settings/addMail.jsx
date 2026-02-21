import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, StyleSheet} from 'react-native';
import {
    responsiveFontSize,
    responsiveHeight,
    responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import { useNavigation } from '@react-navigation/native';
import { TextInput } from 'react-native-paper';
import { ScrollView, Text, TouchableOpacity, View } from '../../components/themed';


const Addmail = () => {
    const navigation = useNavigation();
    const [addMail, setAddMail] = useState('');
    const [otp, setOtp] = useState('');
    const [newOtp, setNewOtp] = useState('');
    const [showOtpField, setShowOtpField] = useState(false);
    const [showNewOtpField, setShowNewOtpField] = useState(false);
    const [newMail, setNewMail] = useState('');
    const [loading, setLoading] = useState({
        sendOtp: false,
        verifyOtp: false,
        verifyNewOtp: false
    });
    const SendOtp = async () => {
        setLoading({ ...loading, sendOtp: true });
        try {
            const userId = await AsyncStorage.getItem('userId');

            if (!addMail) {
                Alert.alert('Error', 'Please enter an email address.');
                return;
            }

            const response = await privateAPI.post(
                'user/addSecondaryEmail',
                {
                    userId: userId,
                    secondaryEmail: addMail
                }
            );
            setNewMail(response.data.newEmail);
            console.log('Number added', response.data);
            Alert.alert('Success', response.data.oldEmailMessage);
            setShowOtpField(true);
        } catch (error) {
            console.log('Error:', error);
            Alert.alert('Error', 'An error occurred while changing the email.');
        } finally {
            setLoading({ ...loading, sendOtp: false });
        }
    };

    const verifyOtp = async () => {
        setLoading({ ...loading, verifyOtp: true });
        try {
            const userId = await AsyncStorage.getItem('userId');
            console.log('userotp', userId);
            if (!otp) {
                Alert.alert('Error', 'Please enter OTP.');
                return;
            }

            const response = await privateAPI.post(
                'user/verifyOldEmailOtps',
                {
                    userId: userId,
                    emailOtp: otp
                }
            );
            console.log('OTP verified', response.data);
            Alert.alert('Success', response.data.message);
            setShowNewOtpField(true);
        } catch (error) {
            console.log('Error:', error);
            Alert.alert('Error', 'An error occurred while verifying OTP.');
        } finally {
            setLoading({ ...loading, verifyOtp: false });
        }
    };

    const verifyNewOtp = async () => {
        setLoading({ ...loading, verifyNewOtp: true });
        try {
            const userId = await AsyncStorage.getItem('userId');
            if (!newOtp) {
                Alert.alert('Error', 'Please enter new OTP.');
                return;
            }

            const response = await privateAPI.post(
                'user/verifynewEmailOtps',
                {
                    userId: userId,
                    secondaryemailOtp: newOtp
                }
            );

            console.log('New OTP verified', response.data);
            Alert.alert('Success', response.data.message);
            navigation.navigate("Settings")
        } catch (error) {
            console.log('Error:', error);
            Alert.alert('Error', 'An error occurred while verifying new OTP.');
        } finally {
            setLoading({ ...loading, verifyNewOtp: false });
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.keyboardViewBox}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={Platform.OS === "ios" ? 20 : 0}
        >
            <ScrollView
                contentContainerStyle={{ flexGrow: 1 }}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.container}>
                    <View style={styles.formContainer}>
                        <View style={styles.headerImgContainer}>
                            <Image style={{ height: responsiveHeight(12), width: responsiveWidth(87) }} source={Images.filmhook} resizeMode="stretch" />
                        </View>


                        <View style={styles.boxContent}>

                            {/* <TextInput
                                style={styles.input}
                                placeholder="Enter secondary mail"
                                placeholderTextColor="black"
                                value={addMail.toLowerCase()}
                                onChangeText={text => setAddMail(text)}
                            /> */}

                            <TextInput
                                mode="outlined"
                                label="Enter Add Backup mail"
                                activeOutlineColor="gray"
                                placeholderTextColor="gray"
                                value={addMail.toLowerCase()}
                                onChangeText={text => setAddMail(text)}
                                style={styles.input}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                theme={{ colors: { outline: 'transparent' } }}
                            />

                        </View>

                        {showOtpField && (
                            <View style={styles.boxContent}>

                                {/* <TextInput
                                        style={styles.input}
                                        placeholder="Enter OTP"
                                        placeholderTextColor="black"
                                        value={otp}
                                        onChangeText={text => setOtp(text)}
                                    /> */}

                                <TextInput
                                    mode="outlined"
                                    label="Enter OTP"
                                    activeOutlineColor="gray"
                                    placeholderTextColor="gray"
                                    value={otp}
                                    onChangeText={text => setOtp(text)}
                                    style={styles.input}
                                    theme={{
                                        colors: {
                                            outline: 'transparent',
                                            primary: 'gray',
                                        },
                                    }}
                                />
                            </View>
                        )}

                        {showNewOtpField && (
                            <>
                                <Text style={styles.newMailText}>{newMail}</Text>
                                <View style={styles.boxContent}>

                                    {/* <TextInput
                                        style={styles.input}
                                        placeholder="Enter new OTP"
                                        placeholderTextColor="black"
                                        value={newOtp}
                                        onChangeText={text => setNewOtp(text)}
                                    /> */}

                                    <TextInput
                                        mode="outlined"
                                        label="Enter New Number"
                                        activeOutlineColor="gray"
                                        placeholderTextColor="gray"
                                        value={newOtp}
                                        onChangeText={text => setNewOtp(text)}
                                        style={styles.input}
                                        theme={{
                                            colors: {
                                                outline: 'transparent',
                                                primary: 'gray',
                                            },
                                        }}
                                    />

                                </View>
                            </>
                        )}

                        {!showOtpField ? (
                            <TouchableOpacity
                                style={styles.resetButton}
                                onPress={SendOtp}
                                disabled={loading.sendOtp}>
                                {loading.sendOtp ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.resetButtonText}>Send OTP</Text>
                                )}
                            </TouchableOpacity>
                        ) : !showNewOtpField ? (
                            <TouchableOpacity
                                style={styles.resetButton}
                                onPress={verifyOtp}
                                disabled={loading.verifyOtp}>
                                {loading.verifyOtp ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.resetButtonText}>Verify OTP</Text>
                                )}
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity
                                style={styles.resetButton}
                                onPress={verifyNewOtp}
                                disabled={loading.verifyNewOtp}>
                                {loading.verifyNewOtp ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.resetButtonText}>Verify New OTP</Text>
                                )}
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        width: '100%',
        height: '100%',
    },
    keyboardViewBox: {
        flex: 1
    },
    headerImgContainer: {
        height: responsiveHeight(7.5),
        width: responsiveWidth(85),
        marginBottom: responsiveHeight(5),
        justifyContent: 'center',
        alignItems: 'center',
    },
    // boxContent: {
    //     height: responsiveHeight(8),
    //     width: responsiveWidth(85.1),
    //     justifyContent: 'center',
    //     alignItems: 'center',
    //     marginBottom: responsiveHeight(2),
    //     borderRadius: responsiveWidth(3.2),
    //     borderWidth: responsiveWidth(0.3),
    //     color: 'black',
    // },
    boxContent: {
        marginVertical: 7,
        width: 350,
        borderRadius: 10,
        alignItems: 'center'
    },
    input: {
        height: responsiveHeight(6),
        borderColor: 'black',
        width: '90%',
        fontSize: responsiveFontSize(2),
        color: 'black',
        fontWeight: '500',
    },
    formContainer: {
        width: '100%',
        borderRadius: responsiveWidth(5),
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: responsiveHeight(3),
    },
    resetButton: {
        backgroundColor: '#00A2E8',
        borderRadius: responsiveWidth(2),
        padding: responsiveWidth(2),
        justifyContent: 'center',
        alignItems: 'center',
        width: responsiveWidth(45),
        marginBottom: 25
    },
    resetButtonText: {
        color: 'white',
        fontSize: responsiveFontSize(2.2),
        fontWeight: 'bold',
    },
    newMailText: {
        fontSize: responsiveFontSize(2.2),
        fontWeight: 'bold',
        marginBottom: responsiveHeight(2),
        // color: 'black',
    },
});

export default Addmail;