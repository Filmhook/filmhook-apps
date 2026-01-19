import DateTimePicker from '@react-native-community/datetimepicker';
import Feather from '@react-native-vector-icons/feather';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { BackHandler, Image, KeyboardAvoidingView, Modal, Platform, StyleSheet } from 'react-native';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
import { countries } from '../../utils/data';

const CreatAccount = () => {
    const navigation = useNavigation();
    const [name, setName] = useState('');
    const [nameError, setNameError] = useState('');
    const [,] = useState('')
    const [dobError, setDobError] = useState('');
    const [date, setDate] = useState(new Date());
    const [showPicker, setShowPicker] = useState(false);
    const { color } = useContext(ThemeContext)
    const [selectedGender, setSelectedGender] = useState(null);
    const [genderError, setGenderError] = useState('');
    const [searchQuery1, setSearchQuery1] = useState('');
    const [searchQuery2, setSearchQuery2] = useState('');
    const [birthPlaceError, setBirthPlaceError] = useState('')
    const [livingPlaceError, setLivingPlaceError] = useState('');
    const [countryError, setCountryError] = useState('');
    const [countryModalVisible, setCountryModalVisible] = useState(false);
    const [isDateSelected, setIsDateSelected] = useState(false);
    const [genderModalVisible, setGenderModalVisible] = useState(false);
    const genderOptions = ['Male', 'Female', 'Others'];
    const { control, watch } = useForm();
    const watchedCountry = watch('country');

    const handleBackToLogin = useCallback(() => {

        navigation.dispatch(
            CommonActions.reset({
                index: 0,
                routes: [{ name: 'Login' }],
            })
        );

        return true;
    }, [navigation]);

    useEffect(() => {
        if (Platform.OS === 'android') {
            const backHandler = BackHandler.addEventListener(
                'hardwareBackPress',
                handleBackToLogin
            );

            return () => backHandler.remove();
        }
    }, [handleBackToLogin]);


    const capitalizeFirstLetter = (str) => {
        return str.charAt(0).toUpperCase() + str.slice(1);
    };
    const handleTextChange = (text) => {
        setName(capitalizeFirstLetter(text));
    };

    const showPickers = () => {
        setShowPicker(true);
    };

    const calculateMaxBirthDate = () => {
        const today = new Date();
        const year = today.getFullYear() - 18;
        const month = today.getMonth();
        const day = today.getDate();

        return new Date(year, month, day);
    };

    const maxBirthDate = calculateMaxBirthDate();

    const onDateChange = (event, selectedDate) => {
        setShowPicker(Platform.OS === 'ios');
        if (selectedDate) {
            setDate(selectedDate);
            setIsDateSelected(true);
            setDobError('');
        }
    };

    // const handlePressNav = () => {
    //     let isError = false;

    //     if (name.trim() === '') {
    //         setNameError('Full Name cannot be empty.');
    //         isError = true;
    //     } else {
    //         setNameError('');
    //     }

    //     if (!date) {
    //         setDobError('Date of birth cannot be empty.');
    //         isError = true;
    //     } else {
    //         setDobError('');
    //     }

    //     if (!selectedGender) {
    //         setGenderError('Gender must be selected.');
    //         isError = true;
    //     } else {
    //         setGenderError('');
    //     }

    //     if (searchQuery1.trim() === '') {
    //         setBirthPlaceError('Birth place cannot be empty.');
    //         isError = true;
    //     } else {
    //         setBirthPlaceError('');
    //     }

    //     if (searchQuery2.trim() === '') {
    //         setLivingPlaceError('Living place cannot be empty.');
    //         isError = true;
    //     } else {
    //         setLivingPlaceError('');
    //     }

    //     if (!watchedCountry) {
    //         setCountryError('Country must be selected.');
    //     } else {
    //         setCountryError('');
    //     }


    //     if (!isError) {
    //         navigation.navigate('SignUpTwo', {
    //             name,
    //             date,
    //             selectedGender,
    //             birthPlace: searchQuery1,
    //             livingPlace: searchQuery2,
    //             country: watchedCountry,
    //         });
    //     }
    // };

    // const handlePressNav = () => {
    //     let isError = false;

    //     if (name.trim() === '') {
    //         setNameError('Full Name cannot be empty.');
    //         isError = true;
    //     } else {
    //         setNameError('');
    //     }

    //     if (!date) {
    //         setDobError('Date of birth cannot be empty.');
    //         isError = true;
    //     } else {
    //         setDobError('');
    //     }

    //     if (!selectedGender) {
    //         setGenderError('Gender must be selected.');
    //         isError = true;
    //     } else {
    //         setGenderError('');
    //     }

    //     if (searchQuery1.trim() === '') {
    //         setBirthPlaceError('Birth place cannot be empty.');
    //         isError = true;
    //     } else {
    //         setBirthPlaceError('');
    //     }

    //     if (searchQuery2.trim() === '') {
    //         setLivingPlaceError('Living place cannot be empty.');
    //         isError = true;
    //     } else {
    //         setLivingPlaceError('');
    //     }

    //     if (!watchedCountry) {
    //         setCountryError('Country must be selected.');
    //     } else {
    //         setCountryError('');
    //     }
    //     if (!isError) {
    //         navigation.navigate('SignUpTwo', {
    //             name,
    //             date,
    //             selectedGender,
    //             birthPlace: searchQuery1,
    //             livingPlace: searchQuery2,
    //             country: watchedCountry,
    //         });
    //     }
    // };

    const handlePressNav = () => {
        navigation.navigate('SignUpTwo', {
            name,
            date,
            selectedGender,
            birthPlace: searchQuery1,
            livingPlace: searchQuery2,
            country: watchedCountry,
            userType: 'Public',
        });
    };


    const formatDate = (dateObj) => {
        const d = new Date(dateObj);
        return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    };

    return (
        <KeyboardAvoidingView
            style={styles.mainContainer}
            // behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
            <ScrollView>
                <View style={styles.container}>
                    <View style={styles.formContainer}>
                        <View
                            style={styles.form}>
                            <Text style={styles.header}>Welcome to </Text>
                            <View style={styles.header2} >
                                <Image style={styles.headerImg} source={Images.filmhook} resizeMode="stretch" />
                            </View>
                            <View style={styles.headerBottom}>
                                <Text style={styles.headerBottomText}>Connect to Anyone to Anywhere</Text>
                            </View>
                        </View>
                        <View style={styles.registerContainer}>
                            <Text style={styles.registerName}>Register</Text>

                            <View style={styles.fullNameContainer}>
                                <Text style={[styles.fullName, { color: color }]}>Full Name</Text>
                            </View>
                            <View style={styles.boxContent}>
                                <TextInput
                                    placeholder="Enter your Full Name..."
                                    placeholderTextColor="gray"
                                    value={name}
                                    onChangeText={handleTextChange}
                                    style={styles.input}
                                />
                            </View>
                            {nameError ? <Text style={styles.errorMessage}>{nameError}</Text> : null}

                            <View style={styles.dateOfBirthContainer}>
                                <Text style={styles.dateOfBirthtext}>Date of Birth</Text>
                            </View>

                            <TouchableOpacity onPress={showPickers} style={styles.dateContainer}>
                                <Text style={isDateSelected ? styles.dateText : styles.datePlaceholder}>
                                    {isDateSelected ? formatDate(date) : 'DD/MM/YYYY'}
                                </Text>
                                <Image source={Images.calander_new} style={styles.calendarIcon} />
                            </TouchableOpacity>
                            {showPicker && (
                                <DateTimePicker
                                    value={date}
                                    mode="date"
                                    display="spinner"
                                    style={styles.dateContainer}
                                    onChange={onDateChange}
                                    minimumDate={new Date(1900, 0, 1)}
                                    maximumDate={maxBirthDate}
                                />
                            )}

                            {dobError ? <Text style={styles.errorMessage}>{dobError}</Text> : null}

                            <View style={styles.countryContainer}>
                                <Text style={[styles.countryText, { color: color }]}>Gender</Text>
                            </View>
                            <View style={styles.boxContent}>

                                <TouchableOpacity
                                    style={styles.genderField}
                                    onPress={() => setGenderModalVisible(true)}
                                >
                                    <Text
                                        style={[
                                            styles.genderText,
                                            !selectedGender && styles.genderText1,
                                        ]}
                                    >
                                        {selectedGender || 'Select Your Gender'}
                                    </Text>
                                    <MaterialIcons name="keyboard-arrow-down" size={20} color="#777" />
                                </TouchableOpacity>

                            </View>
                            <Modal
                                visible={genderModalVisible}
                                transparent
                                animationType="fade"
                                onRequestClose={() => setGenderModalVisible(false)}
                            >
                                <TouchableOpacity
                                    style={styles.backdrop}
                                    activeOpacity={1}
                                    onPress={() => setGenderModalVisible(false)}
                                >
                                    <View style={styles.modalBox}>
                                        <Text style={styles.modalTitle}>Select Your Gender</Text>
                                        {genderOptions.map(option => (
                                            <TouchableOpacity
                                                key={option}
                                                style={styles.optionRow}
                                                onPress={() => {
                                                    setSelectedGender(option);
                                                    setGenderModalVisible(false);
                                                }}
                                            >
                                                <Text style={styles.optionText}>{option}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </TouchableOpacity>
                            </Modal>


                            {genderError ? <Text style={styles.errorMessage}>{genderError}</Text> : null}

                            <View style={styles.countryContainer}>
                                <Text style={[styles.countryText, { color: color }]}>Country</Text>
                            </View>
                            <View style={styles.boxContent}>
                                <Controller
                                    control={control}
                                    name="country"
                                    rules={{ required: 'Country must be selected.' }}
                                    render={({ field: { onChange, value } }) => (
                                        <>
                                            <TouchableOpacity
                                                style={styles.genderField}
                                                onPress={() => setCountryModalVisible(true)}
                                            >
                                                <Text
                                                    style={[
                                                        styles.genderText,
                                                        !value && styles.genderText1,
                                                    ]}
                                                >
                                                    {value || 'Select Country...'}
                                                </Text>
                                                <MaterialIcons name="keyboard-arrow-down" size={20} color="#777" />
                                            </TouchableOpacity>

                                            <Modal
                                                visible={countryModalVisible}
                                                transparent
                                                animationType="fade"
                                                onRequestClose={() => setCountryModalVisible(false)}
                                            >
                                                <TouchableOpacity
                                                    style={styles.backdrop}
                                                    activeOpacity={1}
                                                    onPress={() => setCountryModalVisible(false)}
                                                >
                                                    <View style={styles.countryModalBox}>
                                                        <Text style={styles.countryModalTitle}>Select Country</Text>

                                                        <ScrollView style={styles.countryList} nestedScrollEnabled>
                                                            {countries.map(country => (
                                                                <TouchableOpacity
                                                                    key={country.value}
                                                                    style={styles.countryOptionRow}
                                                                    onPress={() => {
                                                                        onChange(country.value);
                                                                        setCountryModalVisible(false);
                                                                    }}
                                                                >
                                                                    <Text style={styles.countryOptionText}>{country.label}</Text>
                                                                </TouchableOpacity>
                                                            ))}
                                                        </ScrollView>
                                                    </View>
                                                </TouchableOpacity>
                                            </Modal>
                                        </>
                                    )}
                                />
                            </View>



                            {countryError ? <Text style={styles.errorMessage}>{countryError}</Text> : null}

                            <View style={styles.countryContainer}>
                                <Text style={[styles.countryText, { color: color }]}>Birth place</Text>
                            </View>

                            <View style={styles.boxContent}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter Your Birth place..."
                                    placeholderTextColor={'gray'}
                                    value={searchQuery1}
                                    onChangeText={setSearchQuery1}
                                />
                            </View>
                            {birthPlaceError ? <Text style={styles.errorMessage}>{birthPlaceError}</Text> : null}

                            <View style={styles.countryContainer}>
                                <Text style={[styles.countryText, { color: color }]} >Currently Residing</Text>
                            </View>

                            <View style={styles.boxContent}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter Your living place..."
                                    placeholderTextColor={'gray'}
                                    value={searchQuery2}
                                    onChangeText={setSearchQuery2}
                                />

                            </View>

                            {livingPlaceError ? <Text style={styles.errorMessage}>{livingPlaceError}</Text> : null}


                            <View style={styles.continueBtnContainer}>
                                <TouchableOpacity onPress={handlePressNav} style={styles.nextButton}>
                                    <Text style={styles.continueText}>Continue</Text>
                                </TouchableOpacity>
                            </View>


                            <TouchableOpacity
                                onPress={() => { console.log('login page'); navigation.navigate('Login') }}
                                activeOpacity={0.7}
                                style={styles.haveAccountContainer}
                            >
                                <View style={styles.loginBox}>
                                    <Feather name="arrow-left" size={28} color="#00a2e8" style={styles.backBtnIcon} />
                                    <Text style={styles.loginText}>
                                        Already have an account? Log in
                                    </Text>
                                </View>
                            </TouchableOpacity>


                        </View>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    )
}

export default CreatAccount

const styles = StyleSheet.create({
    mainContainer: {
        height: '100%'
    },
    registerContainer: { justifyContent: 'center', alignItems: 'center', marginTop: 0 },
    fullName: {
        fontSize: responsiveFontSize(2.0),
        fontWeight: '600',
    },
    registerName: {
        fontSize: 20, fontWeight: 'bold', color: '#00a2e8', marginTop: 5
    },
    fullNameContainer: {
        width: responsiveWidth(83),
        marginTop: 10
    },
    container: {
        flex: 1,
        alignItems: 'center',
        width: '100%',
    },
    form: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.22,
        shadowRadius: 3.80,
        elevation: 4,
        width: '100%',
        justifyContent: 'center',
        paddingTop: 16
    },
    errorMessage: {
        color: 'red',
        right: responsiveWidth(20),
        bottom: responsiveHeight(0.5),
    },
    continueBtnContainer: {
        flexDirection: 'row',
        columnGap: responsiveWidth(23),
        marginTop: responsiveHeight(1)
    },
    countryContainer: {
        width: responsiveWidth(83),
        marginTop: 10
    },
    countryText: {
        fontSize: responsiveFontSize(2.0),
        fontWeight: '600',
    },
    dateOfBirthContainer: {
        width: responsiveWidth(83),
        marginTop: 10
    },
    dateOfBirthtext: {
        fontSize: responsiveFontSize(2.0),
        fontWeight: '600',
    },
    formContainer: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#00A2E8',
        fontFamily: 'ArianaVioleta-dz2K',
        // marginTop: 10,
        marginBottom: 13,
        marginLeft: 38,
        alignSelf: 'left'
    },
    header2: {
        height: responsiveHeight(7.5),
        width: '100%',
        marginBottom: responsiveHeight(5),
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerImg: {
        height: responsiveHeight(12),
        width: responsiveWidth(87)
    },
    headerBottom: {
        position: 'absolute',
        top: '91%',
        right: '10%',
        width: '100%',
        justifyContent: 'flex-end',
        alignItems: 'flex-end'
    },
    headerBottomText: {
        fontSize: responsiveFontSize(1.8),
        fontWeight: '600',
        color: '#00A2E8',
    },
    boxContent: {
        backgroundColor: '#fff',
        borderRadius: 10,
        marginVertical: 7,
        width: 350,
        height: 43,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
        alignSelf: 'center',
        justifyContent: 'center'
    },
    nextButton: {
        backgroundColor: '#00A2E8',
        borderRadius: responsiveWidth(2),
        justifyContent: 'center',
        alignItems: 'center',
        height: responsiveHeight(5),
        width: responsiveWidth(45),
        borderWidth: responsiveWidth(0.6),
        borderColor: 'transparent',
        zIndex: 10
    },
    continueText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: responsiveFontSize(2)
    },
    haveAccountContainer: {
        marginBottom: 10,
        marginTop: 5,
        paddingBottom: 20
    },
    loginBox: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    loginText: {
        color: '#00a2e8',
        fontWeight: 'bold',
        fontSize: 15
    },
    backBtnIcon: {
        marginRight: 5
    },
    input: {
        height: responsiveHeight(5.0),
        borderColor: 'white',
        width: '100%',
        fontSize: responsiveFontSize(2),
        fontWeight: '500',
        fontFamily: 'Quicksand-Medium',
        color: 'black',
        paddingHorizontal: 12,
        borderRadius: 10,
    },
    calendarIcon: {
        width: 30,
        height: 30,
        marginRight: 0,
        resizeMode: 'contain'
    },
    dateText: {
        fontSize: 16,
        paddingVertical: 10,
        paddingHorizontal: 20,
        color: 'black',
    },
    datePlaceholder: {
        fontSize: 16,
        paddingVertical: 10,
        paddingHorizontal: 20,
        color: 'gray'
    },
    dateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        width: 350,
        height: responsiveHeight(5),
        borderRadius: 10,
        columnGap: responsiveWidth(37),
        placeholderTextColor: 'gray',
        backgroundColor: 'white',
        borderColor: 'white',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
        marginTop: 10
    },
    genderField: {
        borderWidth: 1,
        borderColor: '#fff',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    genderText: {
        fontSize: responsiveFontSize(2),
        color: '#000',
    },
    genderText1: {
        color: 'gray',
        fontSize: responsiveFontSize(2)
    },
    backdrop: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalBox: {
        width: '80%',
        borderRadius: 8,
        paddingVertical: 16,
    },
    modalTitle: {
        fontSize: responsiveFontSize(2),
        fontWeight: 'bold',
        paddingHorizontal: 16,
        marginBottom: 8,
    },
    optionRow: {
        paddingVertical: 10,
        paddingHorizontal: 16,
    },
    optionText: {
        fontSize: responsiveFontSize(2),
    },
    countryModalBox: {
        width: '85%',
        maxHeight: '70%',
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
        elevation: 6,
    },
    countryModalTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    countryList: {
        maxHeight: 320,
    },
    countryOptionRow: {
        paddingVertical: 10,
        borderBottomWidth: 0.5,
        borderBottomColor: '#eee',
    },
    countryOptionText: {
        fontSize: 14,
    },
})


