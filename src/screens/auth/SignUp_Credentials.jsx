import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useContext, useEffect, useRef, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, StyleSheet, Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import { CountryPicker } from "react-native-country-codes-picker";
import { ScrollView } from 'react-native-gesture-handler';
import { TextInput } from 'react-native-paper';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import Feather from 'react-native-vector-icons/Feather';
import { Images } from '../../../../src/constants/assetsImports';
import PublicAPI from '../../../api/publicAPI';
import { ThemeContext } from '../../../theme/ThemeProvider';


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
    const [showOtp, setShowOtp] = useState(false);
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
    const toggleShowOtp = () => setShowOtp(prev => !prev);
    const toggleCreatePassword = () => setShowCreatePassword(prev => !prev);
    const toggleConfirmPassword = () => setShowConfirmPassword(prev => !prev);
    const [userId, setuserid] = useState("")

    const darkTheme = {
        backgroundColor: '#1a1a1a',
        onBackgroundTextColor: '#ffffff',
        primaryColor: '#000000',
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
    }, [route.params]);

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

            const response = await PublicAPI.post('/user/verifyEmailOtp', {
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
        const errors = {};

        if (!email?.trim()) errors.email = 'Email is required';
        if (!password?.trim()) errors.password = 'Password is required';
        if (!confirmPassword?.trim()) errors.confirmPassword = 'Confirm password is required';
        if (!phone?.trim()) errors.phone = 'Phone number is required';
        if (!gender?.trim()) errors.gender = 'Gender is required';
        if (!agree) errors.agree = 'Please accept terms & conditions';

        if (Object.keys(errors).length > 0) {
            setErrors(errors);
            return;
        }


        if (!passwordsMatch) {
            setErrors({ ...errors, password: 'Passwords do not match' });
            return;
        }

        const passwordValid = Object.values(passwordRules).every(rule => rule(password));

        if (!passwordValid) {
            setErrors({ ...errors, password: 'Password must meet all requirements' });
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

            const response = await PublicAPI.post('/user/register', {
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

    const handlePressVerifyIndustry = async () => {
        const errors = {};

        if (!email?.trim()) errors.email = 'Email is required';
        if (!password?.trim()) errors.password = 'Password is required';
        if (!confirmPassword?.trim()) errors.confirmPassword = 'Confirm password is required';
        if (!phone?.trim()) errors.phone = 'Phone number is required';
        if (!gender?.trim()) errors.gender = 'Gender is required';
        if (!agree) errors.agree = 'Please accept terms & conditions';

        if (Object.keys(errors).length > 0) {
            setErrors(errors);
            return;
        }


        if (!passwordsMatch) {
            setErrors({ ...errors, password: 'Passwords do not match' });
            return;
        }

        const passwordValid = Object.values(passwordRules).every(rule => rule(password));

        if (!passwordValid) {
            setErrors({ ...errors, password: 'Password must meet all requirements' });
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

            const response = await PublicAPI.post('/user/register', {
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
            // console.log('🏁 handlePressNav FINISHED');
        }
    }

    // const handlePressNav = () => {
    //     navigation.navigate('SignUpThree', {
    //     email,
    //     phone: `${countryCode}${phone}`,
    //     userType: 'public',
    // });
    // };

    const passwordRules = {
        length: pwd => pwd.length >= 8 && pwd.length <= 15,
        lower: pwd => /[a-z]/.test(pwd),
        upper: pwd => /[A-Z]/.test(pwd),
        number: pwd => /[0-9]/.test(pwd),
        special: pwd => /[^A-Za-z0-9]/.test(pwd),
    };

    useEffect(() => {
        // console.log('Password changed:', password.length, 'chars');

        Object.entries(passwordRules).forEach(([key, rule]) => {
            if (password.length >= 3) {
                console.log(`${key}:`, rule(password));
            }
        });

        if (password.length >= 8 && confirmPasswordInputRef.current) {
            confirmPasswordInputRef.current.focus();
        }
    }, [password]);

    const confirmPasswordInputRef = useRef(null);

    const { backgroundColor, color } = useContext(ThemeContext)
    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
            <ScrollView style={{ backgroundColor }}>
                <View style={styles.container}>
                    <View style={styles.formContainer}>
                        <View style={{ marginTop: 15, }}>
                            <View style={{ height: responsiveHeight(7.5), width: responsiveWidth(85), marginBottom: responsiveHeight(5), justifyContent: 'center', alignItems: 'center', }}>
                                <Image style={{ height: responsiveHeight(12), width: responsiveWidth(87) }} source={Images.filmhook} resizeMode="stretch" />
                            </View>
                            <View style={{ position: 'absolute', top: '77%', width: '82%', justifyContent: 'flex-end', alignItems: 'flex-end', }}>
                                <Text style={{ fontSize: responsiveFontSize(1.8), fontWeight: '600', color: '#00a2e8', }}>Public User</Text>
                            </View>
                        </View>
                        <View style={{ justifyContent: 'center', marginTop: 15, flexDirection: 'column' }}>
                            <Text style={{ fontSize: 20, fontWeight: 'bold', textAlign: 'center', color: '#00a2e8' }}>Credentials Details</Text>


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
                                        outlineStyle={{ borderRadius: 8 }}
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
                                        outlineStyle={{ borderRadius: 8 }}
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
                                        outlineStyle={{ borderRadius: 8 }}
                                        onChangeText={setPassword}
                                        maxLength={15}
                                        style={styles.input1}
                                        secureTextEntry={!showCreatePassword}
                                        right={
                                            <TextInput.Icon
                                                icon={() => (
                                                    <TouchableOpacity
                                                        onPress={toggleCreatePassword}
                                                        style={{
                                                            height: 24,
                                                            width: 24,
                                                            justifyContent: 'center',
                                                            alignItems: 'center',
                                                        }}
                                                    >
                                                        <Image
                                                            source={showCreatePassword ? Images.password_eye : Images.eye}
                                                            style={{ width: '100%', height: '100%', tintColor: '#00a2e8' }}
                                                            resizeMode="contain"
                                                        />
                                                    </TouchableOpacity>
                                                )}
                                                forceTextInputFocus={false}
                                            />
                                        }
                                    />
                                </View>
                            </View>

                            {errors.password ? <Text style={styles.errorMessage}>{errors.password}</Text> : null}


                            {password.length >= 3 && (
                                <View style={{ marginTop: 8, marginLeft: 15, marginRight: 15 }}>
                                    <Text style={{
                                        fontWeight: '600',
                                        color: '#000',
                                        fontSize: 15,
                                        marginBottom: 0
                                    }}>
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
                                                style={{
                                                    flexDirection: 'row',
                                                    alignItems: 'center',
                                                    marginTop: 0,
                                                    paddingVertical: 0,
                                                    backgroundColor: !valid ? '#FFE6E6' : 'transparent',
                                                    borderRadius: 4,
                                                    paddingHorizontal: 8,
                                                    marginVertical: 2
                                                }}
                                            >
                                                <Text style={{
                                                    color: valid ? '#00A651' : '#D32F2F',
                                                    fontSize: 16,
                                                    fontWeight: valid ? 'bold' : 'bold', // Bold both for consistency
                                                    minWidth: 20
                                                }}>
                                                    {valid ? '✓' : '✗'}
                                                </Text>
                                                <Text
                                                    style={{
                                                        marginLeft: 8,
                                                        color: valid ? '#00A651' : '#D32F2F',
                                                        fontSize: 14,
                                                        fontWeight: valid ? '600' : '600'
                                                    }}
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
                                        outlineStyle={{ borderRadius: 8 }}
                                        style={styles.input1}
                                        secureTextEntry={!showConfirmPassword}
                                        right={
                                            <TextInput.Icon
                                                icon={() => (
                                                    <TouchableOpacity
                                                        onPress={toggleConfirmPassword}
                                                        style={{
                                                            height: 24,
                                                            width: 24,
                                                            justifyContent: 'center',
                                                            alignItems: 'center',
                                                        }}
                                                    >
                                                        <Image
                                                            source={showConfirmPassword ? Images.password_eye : Images.eye}
                                                            style={{ width: '100%', height: '100%', tintColor: '#00a2e8' }}
                                                            resizeMode="contain"
                                                        />
                                                    </TouchableOpacity>
                                                )}
                                                forceTextInputFocus={false}
                                            />
                                        }
                                    />
                                </View>
                            </View>

                            {!passwordsMatch && (
                                <Text style={{ color: 'red', fontSize: 12, marginLeft: 15, marginTop: 4 }}>
                                    Password missmatch
                                </Text>
                            )}

                            {errors.confirmPassword ? <Text style={styles.errorMessage}>{errors.confirmPassword}</Text> : null}


                            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 10 }}>
                                <TouchableOpacity
                                    onPress={() => setShow(true)}
                                    style={{
                                        width: responsiveWidth(20),
                                        height: responsiveHeight(4.5),
                                        // remove border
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
                                    }}
                                >
                                    <Text style={{ fontSize: responsiveFontSize(2.3), marginRight: 4 }}>
                                        {flag}
                                    </Text>
                                    <Text
                                        style={{
                                            color: 'gray',
                                            fontSize: responsiveFontSize(1.6),
                                        }}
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
                                        outlineStyle={{ borderRadius: 8 }}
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
                                        height: 20,
                                        paddingLeft: 5,
                                        modal: {
                                            height: responsiveHeight(55),
                                        },
                                        countryName: {
                                            color: colorScheme === 'dark' ? '#000000' : '#FFFFFF',
                                        },
                                        dialCode: {
                                            color: colorScheme === 'dark' ? '#000000' : '#FFFFFF',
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


                            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 25, marginLeft: 19 }}>
                                <TouchableOpacity
                                    onPress={() => setAgree(!agree)}
                                    style={{
                                        width: 18,
                                        height: 18,
                                        borderRadius: 4,
                                        borderWidth: 1.5,
                                        borderColor: '#00a2e8',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        marginRight: 6,
                                    }}
                                >
                                    {agree && (
                                        <View
                                            style={{
                                                width: 12,
                                                height: 12,
                                                backgroundColor: '#00a2e8',
                                                borderRadius: 3,
                                            }}
                                        />
                                    )}
                                </TouchableOpacity>

                                {/* Text with clickable links */}
                                <Text style={{ fontSize: 14, color: 'black' }}>
                                    I Agree to the{' '}
                                    <Text
                                        style={{ color: '#00a2e8' }}
                                        onPress={() => Linking.openURL('https://example.com/terms')}
                                    >
                                        Terms & Conditions
                                    </Text>{' '}
                                    and{' '}
                                    <Text
                                        style={{ color: '#00a2e8' }}
                                        onPress={() => Linking.openURL('https://example.com/privacy')}
                                    >
                                        Privacy Policy
                                    </Text>
                                </Text>
                            </View>

                            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: responsiveHeight(1) }}>
                                <TouchableOpacity
                                    onPress={handlePressNav}
                                    style={[styles.nextButton, { zIndex: 10 }]}
                                    disabled={publicLoading}
                                >
                                    <Text style={{
                                        color: 'white',
                                        fontWeight: 'bold',
                                        fontSize: responsiveFontSize(2)
                                    }}>
                                        {publicLoading ? 'Finishing...' : 'Finish'}
                                    </Text>
                                </TouchableOpacity>

                            </View>

                            <View
                                style={{
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginTop: 20,
                                }}
                            >
                                {/* Back Button */}
                                <TouchableOpacity
                                    onPress={() => navigation.navigate('SignUpOne')}
                                    activeOpacity={0.7}
                                    style={{ flexDirection: 'row', alignItems: 'center' }}
                                >
                                    <Feather name="arrow-left" size={28} color="#00a2e8" style={{ marginRight: 5 }} />
                                    <Text style={{ color: '#00a2e8', fontWeight: 'bold', fontSize: 15 }}>
                                        Back
                                    </Text>
                                </TouchableOpacity>

                                {/* Verify Button (Right Side) */}
                                <TouchableOpacity
                                    onPress={handlePressVerifyIndustry}
                                    disabled={industryLoading}
                                    style={[styles.verifyButton, { zIndex: 10 }]}
                                >
                                    <Text
                                        style={{
                                            color: '#00a2e8',
                                            fontWeight: 'bold',
                                            fontSize: 15,
                                            paddingHorizontal: 10,
                                        }}
                                    >
                                        Verify as Industry User
                                    </Text>
                                </TouchableOpacity>
                            </View>

                            {/* {nameError ? <Text style={styles.errorMessage}>{nameError}</Text> : null} */}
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
    formContainer: {
        width: '100%',
        borderRadius: responsiveWidth(5),
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: responsiveHeight(1),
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
        backgroundColor: 'transparent'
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
    ruleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 2,
    },
    ruleIcon: {
        fontSize: 14,
        color: 'gray',
    },
    ruleIconValid: {
        color: '#00A651',
    },
    ruleText: {
        marginLeft: 4,
        fontSize: 12,
        color: 'gray',
    },
    ruleTextValid: {
        color: '#00A651',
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
    },
    verifyButton: {
        backgroundColor: '#fff',
        borderRadius: responsiveWidth(2),
        justifyContent: 'center',
        alignItems: 'center',
        height: responsiveHeight(4),
        width: responsiveWidth(45),
        borderWidth: responsiveWidth(0.6),
        borderColor: '#fff',
        color: '#00a2e8'
    },
    errorMessage: {
        color: 'red',
        left: 50,
        bottom: responsiveHeight(0.5),
        textAlign: 'left'
    },

})