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

const CreatePassword = () => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [loadingSubmit, setLoadingSubmit] = useState(false);
    const route = useRoute();
    const { backgroundColor } = useContext(ThemeContext);
    const navigation = useNavigation();
    const showToast = message => {
        if (Platform.OS === 'android') {
            ToastAndroid.show(message, ToastAndroid.SHORT);
        } else {
            Alert.alert(message);
        }
    };

    const isPasswordValid = useMemo(() => {
        return Object.values(passwordRules).every(rule => rule(password));
    }, [password]);

    const validateConfirmPassword = text => {
        setConfirmPassword(text);
        if (password && text && password !== text) {
            setErrors(prev => ({ ...prev, confirmPassword: 'Passwords do not match' }));
        } else {
            setErrors(prev => ({ ...prev, confirmPassword: null }));
        }
    };

    const isSubmitDisabled = !isPasswordValid || password !== confirmPassword;

    const handleChangePassword = async () => {
        try {
            setLoadingSubmit(true);
            console.log(route.params.userId, password, "------------------")
            const response = await PublicAPI.post('/api/security/changePassword', {
                userId: route.params.userId,
                newPassword: password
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

    return (
        <SafeAreaView style={[styles.container, { backgroundColor }]}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            >
                <ScrollView
                    showsVerticalScrollIndicator={false}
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

                    <Text style={styles.heading}>Create Password</Text>

                    {/* Create Password */}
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
                                source={showPassword ? Images.password_eye : Images.eye}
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
                                        <Text style={[styles.ruleIcon, { color: valid ? '#00A651' : '#D32F2F' }]}>
                                            {valid ? '✓' : '✗'}
                                        </Text>
                                        <Text style={[styles.ruleText, { color: valid ? '#00A651' : '#D32F2F' }]}>
                                            {item.label}
                                        </Text>
                                    </View>
                                );
                            })}
                        </View>
                    )}

                    {/* Confirm Password */}
                    <View style={[styles.inputContainer, errors.confirmPassword && styles.errorBorder]}>
                        <TextInput
                            placeholder="Confirm Password"
                            style={styles.inputField}
                            secureTextEntry={!showConfirmPassword}
                            value={confirmPassword}
                            onChangeText={validateConfirmPassword}
                        />
                        <TouchableOpacity
                            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                            style={styles.eyeContainer}
                        >
                            <Image
                                source={showConfirmPassword ? Images.password_eye : Images.eye}
                                style={styles.eyeIcon}
                            />
                        </TouchableOpacity>
                    </View>

                    {errors.confirmPassword ? (
                        <Text style={styles.errorMessage}>{errors.confirmPassword}</Text>
                    ) : null}

                    {/* Submit */}
                    <TouchableOpacity
                        style={[styles.submitButton, (isSubmitDisabled || loadingSubmit) && { opacity: 0.6 }]}
                        disabled={isSubmitDisabled || loadingSubmit}
                        onPress={handleChangePassword}
                    >
                        {loadingSubmit ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <Text style={styles.submitText}>Submit</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Text style={styles.link}>← Back</Text>
                    </TouchableOpacity>

                </ScrollView>

                <Text style={styles.copyright}>
                    Copyright © 2024 Film-Hook Media Apps. All Rights Reserved
                </Text>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default CreatePassword;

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
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 8,
        elevation: 2,
        marginBottom: 12,
        paddingRight: 10,
    },
    inputField: {
        flex: 1,
        height: 48,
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
    passwordContainer: {
        padding: 12,
        borderRadius: 8,
        marginBottom: 15,
        elevation: 2,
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
    submitText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    backButton: {
        marginHorizontal: 'auto',
    },
    link: {
        color: '#00a2e8',
        fontSize: 14,
        fontWeight: '600',
    },
    copyright: {
        textAlign: 'center',
        fontSize: 11,
        color: '#888',
        marginBottom: 20,
    },
});
