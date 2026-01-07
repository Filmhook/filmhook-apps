import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Linking, Platform, StyleSheet, useColorScheme } from 'react-native';
import { CountryPicker } from "react-native-country-codes-picker";
import { TextInput } from 'react-native-paper';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import PublicAPI from '../../api/publicAPI';
import { Images } from '../../constants/assetsImports';
import { ScrollView, Text, TouchableOpacity, View } from '../../components/themed';


const Signup_Credentials = () => {
    const navigation = useNavigation();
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
    const [isVerifying, setIsVerifying] = useState(false);
    const [validationErrors, setValidationErrors] = useState({});
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCreatePassword, setShowCreatePassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [phone, setPhone] = useState('');
    const [countryCode, setCountryCode] = useState('+91');
    const [show, setShow] = useState(false);
    const [flag, setFlag] = useState('🇮🇳');
    const [agree, setAgree] = useState(false);
    const [isLoading, setIsLoading] = useState(false)
    const [passwordsMatch, setPasswordsMatch] = useState(true);
    const [errors, setErrors] = useState({});
    const [publicLoading, setPublicLoading] = useState(false);
    const [industryLoading, setIndustryLoading] = useState(false);
    const handleEmailChange = text => setEmail(text);
    const handleOtpChange = text => setOtp(text);
    const [userId, setuserid] = useState("")

    const toggleShowPassword = () => {
        setShowPassword(!showPassword);
    };

    const toggleShowConfirmPassword = () => {
        setShowConfirmPassword(!showConfirmPassword)
    };

    const {
        name: paramName,
        date: paramDate,
        selectedGender: paramGender,
        birthPlace: paramBirthPlace,
        livingPlace: paramLivingPlace,
        country: paramCountry,
    } = route.params || {};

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

    const handleGetOtpPress = async () => {
        if (!email.trim()) {
            Alert.alert('Error', 'Please enter your email address');
            return;
        }

        try {
            setIsOtpSending(true);

            const response = await PublicAPI.post(`/user/sendEmailOtp`, {
                name: name?.trim() || '',
                dob: dob ? new Date(dob).toISOString().split('T')[0] : '',
                gender: gender?.trim() || '',
                birthPlace: birthPlace?.trim() || '',
                livingPlace: livingPlace?.trim() || '',
                country: country?.trim() || '',
                email: email.trim()
            });

            const userId = response.data?.data?.userId;
            setuserid(userId)

            Alert.alert('Success', 'OTP sent! Check your inbox/spam.');

        } catch (error) {
            console.error('❌ Error:', error.response || error);
            Alert.alert('Error', 'Failed to send OTP');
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


        if (!passwordsMatch) {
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
            setIsLoading(true);

            const payload = {
                userId: parseInt(storedUserId, 10),
                email: email.trim(),
                phone: phone.trim(),
                countryCode: countryCode?.trim() || '',
                password: '***HIDDEN***'
            };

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
            setIsLoading(false);
            console.log('🏁 handlePressNav FINISHED');
        }
    };

    // const handlePressVerifyIndustry = async () => {
    //     const newValidationErrors = {};
    //     if (!email?.trim()) newValidationErrors.email = 'Email is required';
    //     if (!password?.trim()) newValidationErrors.password = 'Password is required';
    //     if (!confirmPassword?.trim()) newValidationErrors.confirmPassword = 'Confirm password is required';
    //     if (!phone?.trim()) newValidationErrors.phone = 'Phone number is required';
    //     if (!gender?.trim()) newValidationErrors.gender = 'Gender is required';
    //     if (!agree) newValidationErrors.agree = 'Please accept terms & conditions';

    //     if (Object.keys(newValidationErrors).length > 0) {
    //         setErrors(newValidationErrors);
    //         return;
    //     }


    //     if (!passwordsMatch) {
    //         setErrors({ ...newValidationErrors, password: 'Passwords do not match' });
    //         return;
    //     }

    //     const passwordValid = Object.values(passwordRules).every(rule => rule(password));

    //     if (!passwordValid) {
    //         setErrors({ ...newValidationErrors, password: 'Password must meet all requirements' });
    //         return;
    //     }

    //     const storedUserId = await AsyncStorage.getItem('userId');

    //     if (!storedUserId) {
    //         Alert.alert('Error', 'Please verify OTP first');
    //         return;
    //     }

    //     try {
    //         setIsLoading(true);
    //         const payload = {
    //             userId: parseInt(storedUserId, 10),
    //             email: email.trim(),
    //             phone: phone.trim(),
    //             countryCode: countryCode?.trim() || '',
    //             password: '***HIDDEN***'
    //         };

    //         const fullPhone = `${countryCode?.trim() || ''}${phone.trim()}`;

    //         await PublicAPI.post('/user/register', {
    //             userId: parseInt(storedUserId, 10),
    //             email: email.trim(),
    //             phoneNumber: fullPhone,
    //             mobileNumber: fullPhone,
    //             countryCode: countryCode?.trim() || '',
    //             password: password.trim()
    //         });

    //         await AsyncStorage.removeItem('userId');

    //         navigation.navigate('SignUpFour', {
    //             userType: 'Industry',
    //             userId: parseInt(storedUserId, 10),
    //             email: email,
    //             password: password
    //         });

    //     } catch (error) {
    //         console.error('❌ REGISTRATION ERROR FULL:', {
    //             status: error.response?.status,
    //             statusText: error.response?.statusText,
    //             data: error.response?.data,
    //             message: error.message,
    //             url: error.config?.url,
    //             method: error.config?.method
    //         });
    //         console.error('❌ RAW ERROR:', error);

    //         Alert.alert('Error', error.response?.data?.message || 'Registration failed');
    //     } finally {
    //         setIsLoading(false);
    //         // console.log('🏁 handlePressNav FINISHED');
    //     }
    // }

    const handlePressVerifyIndustry = async () => {
        const storedUserId = await AsyncStorage.getItem('userId');
        navigation.navigate('SignUpFour', {
            userId: parseInt(storedUserId, 10),
            email: email,
            password: password,
            phone: `${countryCode}${phone}`,
            userType: 'public',
        });
    };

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
            <ScrollView>
                <View style={styles.container}>
                    <View style={styles.formContainer}>
                        <View style={styles.header}>
                            <View style={styles.headerImgContainer}>
                                <Image style={{ height: responsiveHeight(12), width: responsiveWidth(87) }} source={Images.filmhook} resizeMode="stretch" />
                            </View>
                            <View style={styles.userTypeContainer}>
                                <Text style={styles.userTypeText}>Public User</Text>
                            </View>
                        </View>
                        <View style={styles.credentialContainer}>
                            <Text style={styles.detailsText}>Credentials Details</Text>


                            <View style={styles.group}>
                                <View style={
                                    styles.boxContent

                                }>
                                    <TextInput
                                        mode="outlined"
                                        label="Enter Your Email ID"
                                        activeOutlineColor="gray"
                                        placeholderTextColor="gray"
                                        value={email}
                                        onChangeText={handleEmailChange}
                                        style={styles.input}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        theme={{ colors: { outline: 'transparent' } }}
                                    />
                                </View>

                                <TouchableOpacity
                                    style={styles.otpButton}
                                    onPress={handleGetOtpPress}
                                    disabled={isOtpSending}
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
                                        activeOutlineColor="gray"
                                        theme={{
                                            colors: {
                                                outline: 'transparent',
                                                primary: 'gray',
                                            },
                                        }}
                                        style={styles.input}
                                    />
                                </View>


                                <TouchableOpacity
                                    style={styles.otpButton}
                                    onPress={() => verifyOtp(userId)}
                                    disabled={isVerifying}
                                >
                                    <Text style={styles.otpButtonText}>
                                        {isVerifying ? 'Verifying...' : 'Verify'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                            {errors.otp ? <Text style={styles.errorMessage}>{errors.otp}</Text> : null}

                            <View style={styles.group}>

                                <View style={styles.boxContent1}>
                                    <TextInput
                                        mode="outlined"
                                        label="Create Password"
                                        activeOutlineColor="gray"
                                        placeholderTextColor="gray"
                                        outlineColor={validationErrors.propertyName ? 'red' : 'transparent'}
                                        value={password}
                                        onChangeText={setPassword}
                                        maxLength={15}
                                        style={styles.input1}
                                        secureTextEntry={!showCreatePassword}
                                    // right={
                                    //     <TextInput.Icon
                                    //         icon={() => (
                                    //             <TouchableOpacity
                                    //                 onPress={toggleCreatePassword}
                                    //                 style={styles.createPasswordStyle}
                                    //             >
                                    //                 <Image
                                    //                     source={showCreatePassword ? Images.password_eye : Images.eye}
                                    //                     style={styles.passwordEyeIcon}
                                    //                 />
                                    //             </TouchableOpacity>
                                    //         )}
                                    //         forceTextInputFocus={false}
                                    //     />
                                    // }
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
                                        activeOutlineColor="gray"
                                        placeholderTextColor="gray"
                                        outlineColor={!passwordsMatch ? 'red' : 'transparent'}
                                        value={confirmPassword}
                                        onChangeText={(text) => {
                                            setConfirmPassword(text);
                                            setPasswordsMatch(text === password);
                                        }}
                                        style={styles.input1}
                                        secureTextEntry={!showConfirmPassword}
                                    // right={
                                    //     <TextInput.Icon
                                    //         icon={() => (
                                    //             <TouchableOpacity
                                    //                 onPress={toggleConfirmPassword}
                                    //                 style={styles.confirmPasswordEye}
                                    //             >
                                    //                 <Image
                                    //                     source={showConfirmPassword ? Images.password_eye : Images.eye}
                                    //                     style={styles.eyeImg}
                                    //                     resizeMode="contain"
                                    //                 />
                                    //             </TouchableOpacity>
                                    //         )}
                                    //         forceTextInputFocus={false}
                                    //     />
                                    // }
                                    />
                                    <TouchableOpacity
                                        onPress={toggleShowConfirmPassword}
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

                            {!passwordsMatch && (
                                <Text style={styles.passwordText2}>
                                    Password missmatch
                                </Text>
                            )}

                            {errors.confirmPassword ? <Text style={styles.errorMessage}>{errors.confirmPassword}</Text> : null}


                            <View style={styles.countryContainer}>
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
                                <View style={styles.boxContent}>
                                    <TextInput
                                        mode="outlined"
                                        label="Phone Number"
                                        activeOutlineColor="gray"
                                        placeholderTextColor="gray"
                                        outlineColor={validationErrors.propertyName ? 'red' : 'transparent'}
                                        value={phone}
                                        onChangeText={setPhone}
                                        style={styles.input}
                                        keyboardType="phone-pad"
                                        theme={{
                                            colors: {
                                                outline: 'transparent',
                                                primary: 'gray',
                                            },
                                        }}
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
                                {/* Back Button */}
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

                                {/* Verify Button (Right Side) */}
                                <TouchableOpacity
                                    onPress={handlePressVerifyIndustry}
                                    disabled={industryLoading}
                                    style={styles.verifyButton}
                                >
                                    <Text
                                        style={styles.verifyText}
                                    >
                                        Verify as Industry User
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
        height: '100%'
    },
    header: {
        marginTop: 15,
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
    headerImgContainer: {
        height: responsiveHeight(7.5),
        width: responsiveWidth(85),
        marginBottom: responsiveHeight(5),
        justifyContent: 'center',
        alignItems: 'center',
    },
    userTypeContainer: {
        position: 'absolute',
        top: '77%',
        width: '82%',
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
    },
    userTypeText: {
        fontSize: responsiveFontSize(1.8),
        fontWeight: '600',
        color: '#00a2e8',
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
        flex: 1
    },
    agreeText: {
        fontSize: 14,
        color: 'black'
    },
    finishBtn: {
        flexDirection: 'row', justifyContent: 'center', marginTop: responsiveHeight(1)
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
        paddingHorizontal: 20,
        height: 37,
        width: 90,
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
    group: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        marginTop: 10
    },
    input: {
        height: responsiveHeight(4.1),
        borderColor: 'none',
        width: 250,
        fontSize: responsiveFontSize(1.7),
        fontWeight: '500',
        fontFamily: 'Quicksand-Medium',
        color: 'black',
        paddingHorizontal: 12,
        borderRadius: 20,
        justifyContent: 'center',
        backgroundColor: '#fff',
        outlineStyle: { borderRadius: 8 },
    },
    input1: {
        height: responsiveHeight(4.5),
        width: '100%',
        fontSize: responsiveFontSize(1.7),
        fontWeight: '500',
        fontFamily: 'Quicksand-Medium',
        color: 'black',
        paddingHorizontal: 12,
        borderRadius: 20,
        backgroundColor: 'transparent',
        outlineStyle: { borderRadius: 8 },
    },
    passwordText: {
        fontWeight: '600',
        color: '#000',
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
    flagContainer: {
        width: responsiveWidth(20),
        height: responsiveHeight(4.5),
        borderWidth: 0,
        borderColor: 'transparent',
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: responsiveWidth(1),
        marginRight: responsiveWidth(2),
        marginLeft: 1,
        flexDirection: 'row',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    countryContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10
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
        backgroundColor: '#fff',
        marginVertical: 7,
        width: 250,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
        borderRadius: 10,
        alignItems: 'center'
    },
    boxContent1: {
        backgroundColor: '#fff',
        marginVertical: 7,
        width: 345,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
        borderRadius: 10,
        alignItems: 'center'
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
    color: '#FFFFFF',
};

const pickerTextDark = {
    color: '#000000',
};
