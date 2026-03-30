import Feather from '@react-native-vector-icons/feather';
import FontAwesome from '@react-native-vector-icons/fontawesome';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useContext, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    StyleSheet,
    ToastAndroid
} from 'react-native';
import {
    responsiveFontSize,
    responsiveHeight,
    responsiveWidth,
} from 'react-native-responsive-dimensions';
import PublicAPI from '../../api/publicAPI';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
const passwordRules = {
    length: pass => pass.length >= 8 && pass.length <= 15,
    lower: pass => /[a-z]/.test(pass),
    upper: pass => /[A-Z]/.test(pass),
    number: pass => /[0-9]/.test(pass),
    special: pass => /[@#$!%]/.test(pass),
};
const CredentialsScreen = () => {
    const [otp, setOtp] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const route = useRoute();
    const { email } = route.params || {};
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [loadingOtp, setLoadingOtp] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [loadingVerify, setLoadingVerify] = useState(false);
    const [loadingSubmit, setLoadingSubmit] = useState(false);
    const [isBackupMode, setIsBackupMode] = useState(false);
    const [backupEmail, setBackupEmail] = useState('');
    const { backgroundColor, color } = useContext(ThemeContext)
    const navigation = useNavigation()
    const handleGetOtp = async () => {
        try {
            setLoadingOtp(true);

            let response;

            if (!isBackupMode) {

                response = await PublicAPI.post('/user/forgotPassword', {
                    email: email,
                });

            } else {

                if (!backupEmail) {
                    showToast('Please enter backup email');
                    setLoadingOtp(false);
                    return;
                }

                response = await PublicAPI.post(
                    `/user/forgot-password?email=${encodeURIComponent(email)}&secondaryMail=${encodeURIComponent(backupEmail)}`
                );
            }

            if (response?.data?.status === 1) {
                setOtpSent(true);
                setOtpVerified(false);
                showToast(response?.data?.message);
            } else {
                showToast(response?.data?.message || 'Something went wrong');
            }

        } catch (error) {
            console.log('OTP Error:', error);
            showToast('Failed to send OTP');
        } finally {
            setLoadingOtp(false);
        }
    };

    const isPasswordValid = useMemo(() => {
        return Object.values(passwordRules).every(rule => rule(password));
    }, [password]);

    // ✅ Confirm Password Validation
    const validateConfirmPassword = text => {
        setConfirmPassword(text);

        if (password && text && password !== text) {
            setErrors(prev => ({
                ...prev,
                confirmPassword: 'Passwords do not match',
            }));
        } else {
            setErrors(prev => ({
                ...prev,
                confirmPassword: null,
            }));
        }
    };

    const isSubmitDisabled =
        !otpVerified ||
        !isPasswordValid ||
        password !== confirmPassword;

    const maskEmail = email => {
        if (!email) return '';

        const [name, domain] = email.split('@');

        if (name.length <= 2) {
            return `${name[0]}*******@${domain}`;
        }

        const firstTwo = name.slice(0, 2);
        const lastChar = name.slice(-1);

        return `${firstTwo}*******${lastChar}@${domain}`;
    };
    const showToast = message => {
        if (Platform.OS === 'android') {
            ToastAndroid.show(message, ToastAndroid.SHORT);
        } else {
            Alert.alert(message);
        }
    };
    const handleVerifyOtp = async () => {
        try {
            if (!otp) {
                showToast('Please enter OTP');
                return;
            }

            setLoadingVerify(true);
            const response = await PublicAPI.post('/user/verifyForgotOtp', {
                forgotOtp: otp,
            });
            if (response?.data?.status === 1) {
                setOtpVerified(true);
                showToast(response?.data?.message);
            } else {
                setOtpVerified(false);
                showToast(response?.data?.message || 'Invalid OTP');
            }

        } catch (error) {
            console.log('Verify Error:', error);
            setOtpVerified(false);
            showToast('OTP verification failed');
        } finally {
            setLoadingVerify(false);
        }
    };
    const handleChangePassword = async () => {
        try {
            if (!otpVerified) {
                showToast('Please verify OTP first');
                return;
            }

            setLoadingSubmit(true);

            const response = await PublicAPI.post('/user/changePassword', {
                forgotOtp: otp,
                password: password,
            });

            if (response?.data?.status === 1) {
                showToast(response?.data?.message);

                setTimeout(() => {
                    navigation.navigate('Login');
                }, 1000);

            } else {
                showToast(response?.data?.message || 'Failed to change password');
            }

        } catch (error) {
            console.log('Change Password Error:', error);
            showToast('Something went wrong');
        } finally {
            setLoadingSubmit(false);
        }
    };
    const getHelpReport = async () => {
        navigation.navigate('ReportMailSignIn');
    };
    return (
        <SafeAreaView style={[styles.container, { backgroundColor }]}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            >
                <ScrollView showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={{ paddingBottom: 40 }}
                >
                    {/* Header */}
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

                    <Text style={styles.heading}>Credentials Details</Text>


                    {!isBackupMode && (<View style={styles.securityCard}>
                        <View style={styles.rowTwo}>
                            <MaterialIcons name='security' color={"#00a2e8"} size={23} />
                            <Text style={styles.securityPara}>Your answers are case-sensitive and must match</Text>
                        </View>
                        <Text style={styles.securityPara}>exactly. You are allowed a maximum of 3 attempts per day. If all 3 attempts fail, you will need to wait 24 hours before trying again.</Text>
                        <Text style={styles.securityPara}>If this occurs for three consecutive days, your account will be temporarily locked. In such cases, you will be required to contact Help & Support to restore access to your account.</Text>
                    </View>)}

                    {/* Email + OTP */}
                    <View style={styles.row}>
                        {!isBackupMode ? (
                            <View style={styles.disabledInputContainer}>
                                <Text style={styles.disabledText}>
                                    {maskEmail(email)}
                                </Text>
                            </View>
                        ) : (
                            <TextInput
                                placeholder="Enter backup email"
                                style={[styles.backupInput, { backgroundColor }]}
                                value={backupEmail}
                                onChangeText={setBackupEmail}
                                keyboardType="email-address"
                            />
                        )}

                        <TouchableOpacity
                            style={[
                                styles.smallButton,
                                (otpVerified || loadingOtp) && { opacity: 0.6 }
                            ]}
                            disabled={otpVerified || loadingOtp}
                            onPress={handleGetOtp}
                        >
                            {loadingOtp ? (
                                <ActivityIndicator size="small" color="#fff" />
                            ) : (
                                <Text style={styles.smallButtonText}>
                                    {otpSent ? 'Resend' : 'Get OTP'}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* OTP */}
                    <View style={styles.row}>

                        <TextInput
                            placeholder="Enter OTP"
                            style={[styles.backupInput, { backgroundColor }]}
                            value={otp}
                            onChangeText={setOtp}
                            keyboardType="numeric"
                        />

                        <TouchableOpacity
                            style={[
                                styles.smallButton,
                                otpVerified && { backgroundColor: '#00A651' },
                                loadingVerify && { opacity: 0.6 }
                            ]}
                            onPress={handleVerifyOtp}
                            disabled={otpVerified || loadingVerify}
                        >
                            {loadingVerify ? (
                                <ActivityIndicator size="small" color="#fff" />
                            ) : (
                                <Text style={styles.smallButtonText}>
                                    {otpVerified ? 'Verified' : 'Verify'}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    {otpSent && !otpVerified && !loadingOtp && (
                        <TouchableOpacity onPress={handleGetOtp}>
                            <Text style={styles.resendText}>Resend OTP</Text>
                        </TouchableOpacity>
                    )}
                    {/* 🔐 Create Password */}
                    <View style={styles.inputContainer}>
                        <TextInput
                            placeholder="Create Password"
                            style={styles.inputField}
                            secureTextEntry={!showPassword}
                            value={password}
                            onChangeText={setPassword}
                        />
                        <TouchableOpacity
                            onPress={() => setShowPassword(!showPassword)}
                            style={styles.eyeContainer}
                        >
                            <Image
                                source={
                                    showPassword ? Images.password_eye : Images.eye
                                }
                                style={styles.eyeIcon}
                            />
                        </TouchableOpacity>
                    </View>

                    {/* Password Rules */}
                    {password.length > 0 && (
                        <View style={styles.passwordContainer}>
                            <Text style={styles.passwordText}>
                                Your password must include:
                            </Text>

                            {[
                                { key: 'length', label: '8–15 Characters' },
                                { key: 'lower', label: 'At least one lowercase (a–z)' },
                                { key: 'upper', label: 'At least one uppercase (A–Z)' },
                                { key: 'number', label: 'At least one number (0–9)' },
                                { key: 'special', label: 'At least one special (@#$!%)' },
                            ].map(item => {
                                const valid = passwordRules[item.key](password);

                                return (
                                    <View key={item.key} style={styles.ruleRow}>
                                        <Text
                                            style={[
                                                styles.ruleIcon,
                                                {
                                                    color: valid ? '#00A651' : '#D32F2F',
                                                },
                                            ]}
                                        >
                                            {valid ? '✓' : '✗'}
                                        </Text>

                                        <Text
                                            style={[
                                                styles.ruleText,
                                                {
                                                    color: valid ? '#00A651' : '#D32F2F',
                                                },
                                            ]}
                                        >
                                            {item.label}
                                        </Text>
                                    </View>
                                );
                            })}
                        </View>
                    )}

                    {/* Confirm Password */}
                    <View
                        style={[
                            styles.inputContainer,
                            errors.confirmPassword && styles.errorBorder,
                        ]}
                    >
                        <TextInput
                            placeholder="Confirm Password"
                            style={styles.inputField}
                            secureTextEntry={!showConfirmPassword}
                            value={confirmPassword}
                            onChangeText={validateConfirmPassword}
                        />
                        <TouchableOpacity
                            onPress={() =>
                                setShowConfirmPassword(!showConfirmPassword)
                            }
                            style={styles.eyeContainer}
                        >
                            <Image
                                source={
                                    showConfirmPassword
                                        ? Images.password_eye
                                        : Images.eye
                                }
                                style={styles.eyeIcon}
                            />
                        </TouchableOpacity>
                    </View>

                    {errors.confirmPassword ? (
                        <Text style={styles.errorMessage}>
                            {errors.confirmPassword}
                        </Text>
                    ) : null}

                    {/* Submit */}
                    <TouchableOpacity
                        style={[
                            styles.submitButton,
                            (isSubmitDisabled || loadingSubmit) && { opacity: 0.6 },
                        ]}
                        disabled={isSubmitDisabled || loadingSubmit}
                        onPress={handleChangePassword}
                    >
                        {loadingSubmit ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <Text style={styles.submitText}>Submit</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => {
                        setIsBackupMode(false);

                        // 🔥 RESET AGAIN
                        setOtp('');
                        setOtpSent(false);
                        setOtpVerified(false);
                        setPassword('');
                        setConfirmPassword('');
                        setErrors({});
                        setBackupEmail('');
                    }} style={styles.backButton}>
                        <Text style={styles.link}>← Back</Text>
                    </TouchableOpacity>

                    {/* <View style={styles.footerRow}>
                    {isBackupMode ? (
                        <>

                        </>
                    ) : (
                        <>
                            <TouchableOpacity >
                                <Text style={styles.link}>Help & Support</Text>
                            </TouchableOpacity>

                            <TouchableOpacity >
                                <Text style={styles.link}>Backup mail Support</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View> */}

                    {!isBackupMode && <TouchableOpacity style={styles.needHelp}>
                        <Text style={styles.needHelpText}>Need help?</Text>
                    </TouchableOpacity>}

                    {!isBackupMode && <View style={styles.footer}>

                        <TouchableOpacity style={styles.inputContainer1} onPress={() => {
                            setIsBackupMode(true);

                            // 🔥 RESET ALL STATES
                            setOtp('');
                            setOtpSent(false);
                            setOtpVerified(false);
                            setPassword('');
                            setConfirmPassword('');
                            setErrors({});
                        }}>
                            <View style={styles.inputField1}>
                                <Feather name='mail' color={'#00a2e8'} size={20} />
                                <Text>Backup mail Support</Text>
                                <FontAwesome name='angle-right' size={20} color={color} />
                            </View>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.inputContainer1} onPress={() => navigation.navigate('VerifyIdentity', { email: email })}>
                            <View style={styles.inputField1}>
                                <MaterialIcons name='security' color={'#00a2e8'} size={20} />
                                <Text>Security Questions Support</Text>
                                <FontAwesome name='angle-right' size={20} color={color} />
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.inputContainer1} onPress={getHelpReport}>
                            <View style={styles.inputField1}>
                                <MaterialIcons name='support-agent' color={'#00a2e8'} size={20} />
                                <Text>Help & Support</Text>
                                <FontAwesome name='angle-right' size={20} color={color} />
                            </View>
                        </TouchableOpacity>
                    </View>}

                </ScrollView>
                <Text style={styles.copyright}>
                    Copyright © 2024 Film-Hook Media Apps. All Rights Reserved
                </Text>
            </KeyboardAvoidingView>
        </SafeAreaView >
    );
};

export default CredentialsScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 25,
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

    heading: {
        fontSize: 18,
        fontWeight: '800',
        marginBottom: 15,
        color: '#00a2e8',
        alignSelf: 'center',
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
        columnGap: 6,
        backgroundColor: 'transparent'
    },

    securityPara: {
        marginTop: 5,
        textAlign: 'justify',
        color: 'black'
    },

    row: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },

    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 8,
        elevation: 2,
        marginBottom: 12,
        paddingRight: 10,
    },

    inputContainer1: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 8,
        elevation: 2,
        width: '100%',
        marginBottom: 12
    },

    inputField: {
        flex: 1,
        height: 48,
        paddingHorizontal: 12,
    },

    inputField1: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: 48,
        width: '100%',
        paddingHorizontal: 12,
    },

    eyeContainer: {
        padding: 5,
    },

    eyeIcon: {
        width: 22,
        height: 22,
        tintColor: '#00a2e8',
    },

    errorBorder: {
        borderWidth: 1,
        borderColor: '#D32F2F',
    },

    errorMessage: {
        color: '#D32F2F',
        fontSize: 12,
        marginTop: -8,
        marginBottom: 10,
    },

    smallButton: {
        marginLeft: 8,
        backgroundColor: '#00a2e8',
        paddingHorizontal: 12,
        height: 48,
        justifyContent: 'center',
        borderRadius: 8,
        width: '25%',
        alignItems: 'center',
    },

    smallButtonText: {
        color: '#fff',
        fontWeight: '600',
    },

    resendText: {
        color: '#00a2e8',
        fontSize: 13,
        marginBottom: 12,
    },

    passwordContainer: {
        padding: 12,
        borderRadius: 8,
        marginBottom: 15,
        elevation: 2
    },

    needHelp: {
        marginBottom: 10,
        marginTop: 40
    },

    needHelpText: {
        fontWeight: 600,
        fontSize: 14
    },

    passwordText: {
        fontWeight: '600',
        marginBottom: 8,
        fontSize: 14,
    },

    ruleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 3,
    },

    ruleIcon: {
        fontSize: 16,
        width: 20,
    },

    ruleText: {
        fontSize: 13,
        marginLeft: 6,
    },

    submitButton: {
        backgroundColor: '#00a2e8',
        height: 50,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: 15,
        width: '50%',
        alignSelf: 'center',
    },

    backButton: {
        marginHorizontal: 'auto',

    },

    submitText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },

    link: {
        color: '#00a2e8',
        fontSize: 14,
        fontWeight: 600
    },

    copyright: {
        textAlign: 'center',
        fontSize: 11,
        color: '#888',
        marginBottom: 20,
    },
    disabledInputContainer: {
        flex: 1,
        height: 48,
        borderRadius: 8,
        justifyContent: 'center',
        paddingHorizontal: 12,
        elevation: 2,
    },
    disabledText: {
        fontSize: 14,
        fontWeight: "400"
    },
    backupInput: {
        flex: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        height: 48,
        elevation: 2,
    },
    footer: {
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        // backgroundColor: 'red'
    },

});