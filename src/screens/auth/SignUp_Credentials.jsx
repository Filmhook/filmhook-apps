import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@react-native-vector-icons/feather';
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, BackHandler, Image, KeyboardAvoidingView, Linking, Platform, StyleSheet, useColorScheme } from 'react-native';
import { CountryPicker } from "react-native-country-codes-picker";
import { TextInput } from 'react-native-paper';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import PublicAPI from '../../api/publicAPI';
import { ScrollView, Text, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
import AuthHeader from './AuthHeader';

const Signup_Credentials = ({ navigation }) => {
    const route = useRoute();
    const [name, setName] = useState('');
    const [dob, setDob] = useState('');
    const [gender, setGender] = useState('');
    const [birthPlace, setBirthPlace] = useState('');
    const [livingPlace, setLivingPlace] = useState('');
    const [country, setCountry] = useState('');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [isOtpSending, setIsOtpSending] = useState(false);
    const isVerifying = false;
    const [validationErrors,] = useState({});
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false)
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [phone, setPhone] = useState('');
    const [countryCode, setCountryCode] = useState('+91');
    const [show, setShow] = useState(false);
    const [flag, setFlag] = useState('🇮🇳');
    const [agree, setAgree] = useState(false);
    const [, setIsLoading] = useState(false)
    const [errors, setErrors] = useState({});
    const [publicLoading, setPublicLoading] = useState(false);
    const [industryLoading, setIndustryLoading] = useState(false);
    const handleEmailChange = text => {
        setEmail(text);
        setIsEmailVerified(false);
    };
    const theme = useContext(ThemeContext)
    const handleOtpChange = text => setOtp(text);
    const [userId, setuserid] = useState("")
    const [isEmailVerified, setIsEmailVerified] = useState(false);
    const passwordsMatch = password === confirmPassword;
    const toggleShowPassword = () => {
        setShowPassword(!showPassword);
    };

    const toggleShowConfirmPassword = () => {
        setShowConfirmPassword(!showConfirmPassword)
    };

    const formatDOB = (date) => {
        if (!date) return '';

        const d = new Date(date);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();

        return `${day}-${month}-${year}`;
    };

    const {
        name: paramName,
        date: paramDate,
        selectedGender: paramGender,
        birthPlace: paramBirthPlace,
        livingPlace: paramLivingPlace,
        country: paramCountry,
    } = route.params || {};
    useFocusEffect(
        useCallback(() => {
            const onBackPress = () => {
                navigation.goBack();
                return true;
            };
            const subscription = BackHandler.addEventListener(
                'hardwareBackPress',
                onBackPress
            );

            return () => subscription.remove();
        }, [navigation])
    );

    useEffect(() => {
        if (route.params) {
            setName(paramName || '');
            setDob(paramDate || '');
            setGender(paramGender || '');
            setBirthPlace(paramBirthPlace || '');
            setLivingPlace(paramLivingPlace || '');
            setCountry(paramCountry || '');
        }
    }, [paramBirthPlace, paramCountry, paramDate, paramGender, paramLivingPlace, paramName, route.params]);

    const colorScheme = useColorScheme();
    console.log(" dob ? new Date(dob).toISOString().split('T')[0] : ''", dob ? new Date(dob).toISOString().split('T')[0] : '')
    const handleGetOtpPress = async () => {
        if (!email.trim()) {
            Alert.alert('Error', 'Please enter your email address');
            return;
        }

        try {
            setIsOtpSending(true);

            const response = await PublicAPI.post(`/user/sendEmailOtp`, {
                name: name?.trim() || '',
                dob: formatDOB(dob),
                gender: gender?.trim() || '',
                birthPlace: birthPlace?.trim() || '',
                livingPlace: livingPlace?.trim() || '',
                country: country?.trim() || '',
                email: email.trim()
            });

            const userId = response.data?.data?.userId;
            setuserid(userId)
            const Otp = response.data?.data?.emailOtp;
            console.log("Otp", Otp)
            Alert.alert('Success', 'OTP sent! Check your inbox/spam.');

        } catch (error) {
            console.error('❌ Error:', error.response || error);

            const backendMessage =
                error.response?.data?.message ||
                'Failed to send OTP';

            Alert.alert('Error', backendMessage);
        } finally {
            setIsOtpSending(false);
        }
    };


    const verifyOtp = async (userId) => {
        try {
            setIsLoading(true);

            if (!userId) {
                Alert.alert('Error', 'User ID is missing. Please send OTP again.');
                return;
            }

            if (!otp?.trim()) {
                Alert.alert('Error', 'Please enter the OTP');
                return;
            }

            const emailOtp = parseInt(otp.trim(), 10);

            await PublicAPI.post('/user/verifyEmailOtp', {
                userId,
                emailOtp
            });

            await AsyncStorage.setItem('userId', userId.toString());
            setIsEmailVerified(true);
            Alert.alert("Email verified successfully");

        } catch (error) {
            console.error("verifyOtp error:", error.response?.data || error);
            Alert.alert("OTP verification failed", error.response?.data?.message || "Please try again");
        } finally {
            setIsLoading(false);
        }
    };

    const handlePressNav = async () => {
        const newValidationErrors = {};
        if (!email?.trim()) newValidationErrors.email = 'Email is required';
        if (!password?.trim()) newValidationErrors.password = 'Password is required';
        if (!confirmPassword?.trim()) newValidationErrors.confirmPassword = 'Confirm password is required';
        if (!phone?.trim()) newValidationErrors.phone = 'Phone number is required';
        if (!gender?.trim()) newValidationErrors.gender = 'Gender is required';
        if (!agree) newValidationErrors.agree = 'Please accept terms & conditions';

        if (Object.keys(newValidationErrors).length > 0) {
            setErrors(newValidationErrors);
            return;
        }


        if (password !== confirmPassword) {
            setErrors({ ...newValidationErrors, password: 'Passwords do not match' });
            return;
        }

        const passwordValid = Object.values(passwordRules).every(rule => rule(password));

        if (!passwordValid) {
            setErrors({ ...newValidationErrors, password: 'Password must meet all requirements' });
            return;
        }

        const storedUserId = await AsyncStorage.getItem('userId');

        if (!storedUserId) {
            Alert.alert('Error', 'Please verify OTP first');
            return;
        }

        try {
            setPublicLoading(true);
            const fullPhone = `${countryCode?.trim() || ''}${phone.trim()}`;

            await PublicAPI.post('/user/register', {
                userId: parseInt(storedUserId, 10),
                email: email.trim(),
                phoneNumber: fullPhone,
                mobileNumber: fullPhone,
                countryCode: countryCode?.trim() || '',
                password: password.trim()
            });

            await AsyncStorage.removeItem('userId');

            navigation.navigate('SignUpThree', {
                userType: 'Public',
                userId: parseInt(storedUserId, 10),
                email: email,
                password: password
            });

        } catch (error) {
            console.error('❌ REGISTRATION ERROR FULL:', {
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data,
                message: error.message,
                url: error.config?.url,
                method: error.config?.method
            });
            console.error('❌ RAW ERROR:', error);

            Alert.alert('Error', error.response?.data?.message || 'Registration failed');
        } finally {
            setPublicLoading(false);
            console.log('🏁 handlePressNav FINISHED');
        }
    };

    const handlePressVerifyIndustry = async () => {
        const newValidationErrors = {};
        if (!email?.trim()) newValidationErrors.email = 'Email is required';
        if (!password?.trim()) newValidationErrors.password = 'Password is required';
        if (!confirmPassword?.trim()) newValidationErrors.confirmPassword = 'Confirm password is required';
        if (!phone?.trim()) newValidationErrors.phone = 'Phone number is required';
        if (!gender?.trim()) newValidationErrors.gender = 'Gender is required';
        if (!agree) newValidationErrors.agree = 'Please accept terms & conditions';

        if (Object.keys(newValidationErrors).length > 0) {
            setErrors(newValidationErrors);
            return;
        }

        if (password !== confirmPassword) {
            setErrors({ ...newValidationErrors, password: 'Passwords do not match' });
            return;
        }

        const passwordValid = Object.values(passwordRules).every(rule => rule(password));

        if (!passwordValid) {
            setErrors({ ...newValidationErrors, password: 'Password must meet all requirements' });
            return;
        }

        const storedUserId = await AsyncStorage.getItem('userId');

        if (!storedUserId) {
            Alert.alert('Error', 'Please verify OTP first');
            return;
        }

        try {
            setIndustryLoading(true);

            const fullPhone = `${countryCode?.trim() || ''}${phone.trim()}`;

            await PublicAPI.post('/user/register', {
                userId: parseInt(storedUserId, 10),
                email: email.trim(),
                phoneNumber: fullPhone,
                mobileNumber: fullPhone,
                countryCode: countryCode?.trim() || '',
                password: password.trim()
            });

            await AsyncStorage.removeItem('userId');

            navigation.navigate('SignUpFour', {
                userType: 'Industry',
                userId: parseInt(storedUserId, 10),
                email: email,
                password: password,
                phone: `${countryCode}${phone}`,
            });

        } catch (error) {
            console.error('❌ REGISTRATION ERROR FULL:', {
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data,
                message: error.message,
                url: error.config?.url,
                method: error.config?.method
            });
            console.error('❌ RAW ERROR:', error);

            Alert.alert('Error', error.response?.data?.message || 'Registration failed');
        } finally {
            setIndustryLoading(false);
        }
    }


    const passwordRules = useMemo(() => ({
        length: pwd => pwd.length >= 8 && pwd.length <= 15,
        lower: pwd => /[a-z]/.test(pwd),
        upper: pwd => /[A-Z]/.test(pwd),
        number: pwd => /[0-9]/.test(pwd),
        special: pwd => /[^A-Za-z0-9]/.test(pwd),
    }), []);

    useEffect(() => {
        Object.entries(passwordRules).forEach(([key, rule]) => {
            if (password.length >= 3) {
                console.log(`${key}:`, rule(password));
            }
        });

        if (password.length >= 8 && confirmPasswordInputRef.current) {
            confirmPasswordInputRef.current.focus();
        }
    }, [password, passwordRules]);

    const confirmPasswordInputRef = useRef(null);

    return (
        <KeyboardAvoidingView
            style={styles.mainContainer}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
            <ScrollView
                contentContainerStyle={styles.flex}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.container}>
                    <View style={styles.formContainer}>
                        <AuthHeader
                            showTitle={false}
                            // subtitle="Public User"
                            image={Images.loginfilmhook}
                        />
                        <View style={styles.credentialContainer}>
                            <Text style={styles.detailsText}>Credentials Details</Text>


                            <View style={styles.group}>
                                <View style={
                                    styles.boxContent
                                }>
                                    <TextInput
                                        mode="outlined"
                                        label="Enter Your Email ID"
                                        activeOutlineColor="#07a4f5"
                                        value={email}
                                        onChangeText={handleEmailChange}
                                        style={[styles.input, { backgroundColor: theme.backgroundColor }]}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        theme={{
                                            colors: {
                                                outline: 'transparent',
                                                primary: '#00A2E8',
                                                onSurfaceVariant: theme.color,
                                            }
                                        }}
                                        textColor={theme.color}
                                    />
                                </View>

                                <TouchableOpacity
                                    style={[
                                        styles.otpButton,
                                        isEmailVerified && styles.otpButtonDisabled
                                    ]}
                                    onPress={handleGetOtpPress}
                                    disabled={isOtpSending || isEmailVerified}
                                >
                                    <Text style={styles.otpButtonText}>
                                        {isOtpSending ? 'Sending...' : 'Get Otp'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                            {errors.email ? <Text style={styles.errorMessage}>{errors.email}</Text> : null}

                            <View style={styles.group}>
                                <View style={
                                    styles.boxContent

                                }>
                                    <TextInput
                                        mode="outlined"
                                        label="Enter OTP"
                                        value={otp}
                                        onChangeText={handleOtpChange}
                                        keyboardType="number-pad"
                                        maxLength={15}
                                        outlineColor="transparent"
                                        activeOutlineColor="#07a4f5"
                                        theme={{
                                            colors: {
                                                outline: 'transparent',
                                                primary: '#00A2E8',
                                                onSurfaceVariant: theme.color,
                                            },
                                        }}
                                        style={[styles.input, { backgroundColor: theme.backgroundColor }]}
                                        textColor={theme.color}
                                    />
                                </View>
                                <TouchableOpacity
                                    style={[
                                        styles.otpButton,
                                        isEmailVerified && styles.otpButtonVerified
                                    ]}
                                    onPress={() => verifyOtp(userId)}
                                    disabled={isVerifying || isEmailVerified}
                                >
                                    <Text style={styles.otpButtonText}>
                                        {isEmailVerified
                                            ? 'Verified'
                                            : isVerifying
                                                ? 'Verifying...'
                                                : 'Verify'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                            {errors.otp ? <Text style={styles.errorMessage}>{errors.otp}</Text> : null}

                            <View style={styles.group}>

                                <View style={styles.boxContent1}>
                                    <TextInput
                                        mode="outlined"
                                        label="Create Password"
                                        activeOutlineColor="#07a4f5"
                                        outlineColor={validationErrors.propertyName ? 'red' : 'transparent'}
                                        value={password}
                                        onChangeText={setPassword}
                                        maxLength={15}
                                        style={[styles.input1, { backgroundColor: theme.backgroundColor }]}
                                        secureTextEntry={!showPassword}
                                        theme={{
                                            colors: {
                                                outline: 'transparent',
                                                primary: '#00A2E8',
                                                onSurfaceVariant: theme.color,
                                            },
                                        }}
                                        textColor={theme.color}
                                    />
                                    <TouchableOpacity
                                        onPress={toggleShowPassword}
                                        style={styles.showPassword}
                                    >
                                        {showPassword ? (
                                            <Image
                                                source={Images.password_eye}
                                                style={styles.eyeIcon}
                                            />
                                        ) : (
                                            <Image
                                                source={Images.eye}
                                                style={styles.eyeIcon}
                                            />
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {errors.password ? <Text style={styles.errorMessage}>{errors.password}</Text> : null}


                            {password.length >= 3 && (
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
                                        const valid = passwordRules[item.key]?.(password) || false;
                                        return (
                                            <View
                                                key={item.key}
                                                style={[styles.boxContainer, valid ? styles.transparentBackground : styles.errorBackground,]}
                                            >
                                                <Text style={[
                                                    styles.tickSize,
                                                    valid ? styles.tickValid : styles.tickInvalid,
                                                ]}>
                                                    {valid ? '✓' : '✗'}
                                                </Text>
                                                <Text
                                                    style={[
                                                        styles.boxText,
                                                        valid ? styles.validText : styles.invalidText,
                                                    ]}
                                                >
                                                    {item.label}
                                                </Text>
                                            </View>
                                        );
                                    })}
                                </View>
                            )}


                            <View style={styles.group}>

                                <View style={styles.boxContent1}>
                                    <TextInput
                                        mode="outlined"
                                        label="Confirm Password"
                                        activeOutlineColor="#07a4f5"
                                        outlineColor={!passwordsMatch ? 'red' : 'transparent'}
                                        value={confirmPassword}
                                        onChangeText={(text) => {
                                            setConfirmPassword(text);
                                        }}
                                        style={[styles.input1, { backgroundColor: theme.backgroundColor }]}
                                        secureTextEntry={!showConfirmPassword}
                                        theme={{
                                            colors: {
                                                outline: 'transparent',
                                                primary: '#00A2E8',
                                                onSurfaceVariant: theme.color,
                                            },
                                        }}
                                        textColor={theme.color}
                                    />
                                    <TouchableOpacity
                                        onPress={toggleShowConfirmPassword}
                                        style={styles.showPassword}
                                    >
                                        {showConfirmPassword ? (
                                            <Image
                                                source={Images.password_eye}
                                                style={styles.eyeIcon}
                                            />
                                        ) : (
                                            <Image
                                                source={Images.eye}
                                                style={styles.eyeIcon}
                                            />
                                        )}
                                    </TouchableOpacity>

                                </View>
                            </View>

                            {confirmPassword.length > 0 && password !== confirmPassword && (
                                <Text style={styles.passwordText2}>
                                    Password mismatch
                                </Text>
                            )}

                            {errors.confirmPassword ? <Text style={styles.errorMessage}>{errors.confirmPassword}</Text> : null}
                            <View style={styles.countryContainer}>
                                <View style={styles.parent}>
                                    <TouchableOpacity
                                        onPress={() => setShow(true)}
                                        style={styles.flagContainer}
                                    >
                                        <Text style={styles.flag}>
                                            {flag}
                                        </Text>
                                        <Text
                                            style={styles.countryCode}
                                        >
                                            {countryCode}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={styles.boxContent}>
                                    <TextInput
                                        mode="outlined"
                                        label="Phone Number"
                                        activeOutlineColor="#07a4f5"
                                        placeholderTextColor="gray"
                                        outlineColor={validationErrors.propertyName ? 'red' : 'transparent'}
                                        value={phone}
                                        onChangeText={(text) => {
                                            const cleaned = text.replace(/[^0-9]/g, '');

                                            if (cleaned.length <= 10) {
                                                setPhone(cleaned);
                                            }
                                        }}
                                        style={[styles.input, { backgroundColor: theme.backgroundColor }]}
                                        keyboardType="number-pad"  
                                        maxLength={10}            
                                        theme={{
                                            colors: {
                                                outline: 'transparent',
                                                primary: '#00A2E8',
                                                onSurfaceVariant: theme.color,
                                            },
                                        }}
                                        textColor={theme.color}
                                    />
                                </View>
                                <CountryPicker
                                    show={show}
                                    style={{
                                        ...pickerBaseStyle,
                                        modal: {
                                            ...pickerModalStyle,
                                        },
                                        countryName: {
                                            ...(colorScheme === 'dark' ? pickerTextDark : pickerTextLight),
                                        },
                                        dialCode: {
                                            ...(colorScheme === 'dark' ? pickerTextDark : pickerTextLight),
                                        },
                                    }}
                                    pickerButtonOnPress={item => {
                                        setCountryCode(item.dial_code);
                                        setFlag(item.flag);
                                        setShow(false);
                                    }}
                                    onBackdropPress={() => setShow(false)}
                                />


                            </View>

                            {errors.phone ? <Text style={styles.errorMessage}>{errors.phone}</Text> : null}


                            <View style={styles.agreeContainer}>
                                <TouchableOpacity
                                    onPress={() => setAgree(!agree)}
                                    style={styles.agreeBox}
                                >
                                    {agree && (
                                        <View
                                            style={styles.agreeBox2}
                                        />
                                    )}
                                </TouchableOpacity>

                                {/* Text with clickable links */}
                                <Text style={styles.agreeText}>
                                    I Agree to the{' '}
                                    <Text
                                        style={styles.termsConditionText}
                                        onPress={() => Linking.openURL('https://example.com/terms')}
                                    >
                                        Terms & Conditions
                                    </Text>{' '}
                                    and{' '}
                                    <Text
                                        style={styles.termsConditionText}
                                        onPress={() => Linking.openURL('https://example.com/privacy')}
                                    >
                                        Privacy Policy
                                    </Text>
                                </Text>
                            </View>

                            <View style={styles.finishBtn}>
                                <TouchableOpacity
                                    onPress={handlePressNav}
                                    style={styles.nextButton}
                                    disabled={publicLoading}
                                >
                                    <Text style={styles.finishText}>
                                        {publicLoading ? 'Finishing...' : 'Finish'}
                                    </Text>
                                </TouchableOpacity>

                            </View>

                            <View style={styles.backBtnContainer}>
                                <TouchableOpacity
                                    onPress={() => navigation.navigate('SignUpOne')}
                                    activeOpacity={0.7}
                                    style={styles.backBtn}
                                >
                                    <Feather name="arrow-left" size={28} color="#00a2e8" style={styles.featherIcon} />
                                    <Text style={styles.backText}>
                                        Back
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={handlePressVerifyIndustry}
                                    disabled={industryLoading}
                                    style={[
                                        styles.verifyButton,
                                        industryLoading && styles.verifyButtonDisabled
                                    ]}
                                >
                                    <Text style={styles.verifyText}>
                                        {industryLoading ? 'Verifying...' : 'Verify as Industry User'}
                                    </Text>
                                </TouchableOpacity>
                            </View>

                        </View>
                    </View>
                </View>
            </ScrollView>

        </KeyboardAvoidingView>
    )
}

export default Signup_Credentials

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        width: '100%',
        height: '100%',
    },
    passwordText2: {
        color: 'red',
        fontSize: 12,
        marginLeft: 15,
        marginTop: 4
    },
    validText: {
        color: '#00A651',
    },
    featherIcon: {
        marginRight: 6,
    },
    invalidText: {
        color: '#D32F2F',
    },
    tickValid: {
        color: '#00A651',
    },
    tickInvalid: {
        color: '#D32F2F',
    },
    passwordContainer: {
        marginTop: 8,
        marginLeft: 15,
        marginRight: 15
    },
    showPassword: {
        position: 'absolute',
        right: responsiveWidth(6),
        height: responsiveHeight(2.8),
        width: responsiveWidth(7),
        top: 20,
    },
    eyeIcon: {
        width: '100%',
        height: '100%',
        tintColor: '#00a2e8'
    },
    credentialContainer: {
        justifyContent: 'center',
        marginTop: 15,
        flexDirection: 'column'
    },
    detailsText: {
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#00a2e8'
    },
    mainContainer: {
        height: '100%',
        flex: 1
    },
    flex: {
        flexGrow: 1
    },
    agreeText: {
        fontSize: 14,
    },
    finishBtn: {
        flexDirection: 'row', justifyContent: 'center', marginTop: responsiveHeight(5)
    },
    verifyText: {
        color: '#00a2e8',
        fontWeight: 'bold',
        fontSize: 15,
        paddingHorizontal: 10,
    },
    finishText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: responsiveFontSize(2)
    },
    backBtnContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 20,
    },
    backBtn: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    backText: {
        color: '#00a2e8',
        fontWeight: 'bold',
        fontSize: 15
    },
    formContainer: {
        width: '100%',
        borderRadius: responsiveWidth(5),
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: responsiveHeight(1),
    },
    termsConditionText: {
        color: '#00a2e8'
    },
    otpButton: {
        marginLeft: 8,
        paddingHorizontal: 10,
        height: 38,
        minWidth: 70,
        borderRadius: 6,
        backgroundColor: '#00a2e8',
        justifyContent: 'center',
        alignItems: 'center',
    },
    otpButtonText: {
        color: '#fff',
        fontWeight: '800',
        fontSize: 16,
        width: 100,
        textAlign: 'center',
    },
    otpButtonDisabled: {
        backgroundColor: '#ccc',
    },
    otpButtonVerified: {
        backgroundColor: '#4CAF50',
    },
    group: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        paddingHorizontal: 16,
    },
    input: {
        width: '100%',
        height: responsiveHeight(4.1),
        fontSize: responsiveFontSize(1.7),
        paddingHorizontal: 12,
    },
    input1: {
        height: responsiveHeight(4.5),
        width: '100%',
        fontSize: responsiveFontSize(1.7),
        fontWeight: '500',
        fontFamily: 'Quicksand-Medium',
        paddingHorizontal: 12,
        borderRadius: 20,
        outlineStyle: { borderRadius: 8 },
    },
    passwordText: {
        fontWeight: '600',
        fontSize: 15,
        marginBottom: 0
    },
    boxContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 0,
        paddingVertical: 0,
        borderRadius: 4,
        paddingHorizontal: 8,
        marginVertical: 2
    },
    transparentBackground: {
        backgroundColor: 'transparent',
    },
    errorBackground: {
        backgroundColor: 'transparent',
    },
    tickSize: {
        fontSize: 16,
        minWidth: 20
    },
    boxText: {
        marginLeft: 8,
        fontSize: 14,
    },
    parent: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    flagContainer: {
        width: responsiveWidth(20),
        height: responsiveHeight(4.4),
        borderWidth: 0,
        borderColor: 'transparent',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: responsiveWidth(1),
        marginRight: responsiveWidth(2),
        marginLeft: 1,
        flexDirection: 'row',
        marginTop: 5,
    },
    countryContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: '92%',
        marginTop: 10,
    },
    flag: {
        fontSize: responsiveFontSize(2.3),
        marginRight: 4
    },
    countryCode: {
        color: 'gray',
        fontSize: responsiveFontSize(1.6),
    },
    agreeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 25,
        marginLeft: 19
    },
    agreeBox: {
        width: 18,
        height: 18,
        borderRadius: 4,
        borderWidth: 1.5,
        borderColor: '#00a2e8',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 6,
    },
    agreeBox2: {
        width: 12,
        height: 12,
        backgroundColor: '#00a2e8',
        borderRadius: 3,
    },
    boxContent: {
        flex: 1,
        maxWidth: 250,
        marginVertical: 7,
        borderRadius: 10,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    boxContent1: {
        width: '100%',
        maxWidth: 345,
        alignSelf: 'center',
        marginVertical: 7,
        borderRadius: 10,
        alignItems: 'center',

        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    nextButton: {
        backgroundColor: '#00a2e8',
        borderRadius: responsiveWidth(2),
        justifyContent: 'center',
        alignItems: 'center',
        height: responsiveHeight(4.5),
        width: responsiveWidth(45),
        borderWidth: responsiveWidth(0.1),
        borderColor: '#00a2e8',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
        zIndex: 10
    },
    verifyButton: {
        justifyContent: 'center',
        alignItems: 'center',
        height: responsiveHeight(4),
        width: responsiveWidth(45),
        color: '#00a2e8',
        zIndex: 10
    },
    errorMessage: {
        color: 'red',
        left: 50,
        bottom: responsiveHeight(0.5),
        textAlign: 'left'
    },

})

const pickerBaseStyle = {
    height: 20,
    paddingLeft: 5,
};

const pickerModalStyle = {
    height: responsiveHeight(55),
};

const pickerTextLight = {
    color: '#000000',
};

const pickerTextDark = {
    color: '#000000',
};
