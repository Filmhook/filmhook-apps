import DateTimePicker from '@react-native-community/datetimepicker';
import Feather from '@react-native-vector-icons/feather';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { BackHandler, Image, KeyboardAvoidingView, Modal, Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PublicAPI from '../../api/publicAPI';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
import AuthHeader from './AuthHeader';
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
    const [countryError, setCountryError] = useState('');
    const [countryModalVisible, setCountryModalVisible] = useState(false);
    const [isDateSelected, setIsDateSelected] = useState(false);
    const [genderModalVisible, setGenderModalVisible] = useState(false);
    const genderOptions = ['Male', 'Female', 'Others'];
    const { control, watch } = useForm();
    const watchedCountry = watch('country');
    const theme = useContext(ThemeContext);
    const [search, setSearch] = useState('');
    const [cityList, setCityList] = useState([]);
    const [loading, setLoading] = useState(false);

    // const fetchCities = async (text) => {
    //     try {
    //         setLoading(true);

    //         const response = await PublicAPI.get(
    //             `/api/cityCountry/getAll?search=${text}&page=0&size=20`
    //         );

    //         setCityList(response.data || []);
    //     } catch (error) {
    //         console.log('API error', error);
    //     } finally {
    //         setLoading(false);
    //     }
    // };

    const fetchCities = async (text) => {
        try {
            setLoading(true);
            const response = await PublicAPI.get(
                `/api/cityCountry/getAll?search=${text}&page=0&size=20`,
                {
                    headers: {
                        Authorization: `Bearer ${"eyJhbGciOiJIUzUxMiJ9.eyJ1c2VyTmFtZSI6ImhhcnNoaXRoYXljMTIzNEBnbWFpbC5jb20iLCJ1c2VyVHlwZSI6IkluZHVzdHJ5IFVzZXIiLCJpYXQiOjE3NzU3MzcwMTcsImV4cCI6MTc3NTczODIxN30.HVGom9eBgaxeXB8wOsbHpk2BLxORWqSPfk-Hc5VeruYU4V6BOC1vIPJUC9VB4G0qntJHcMZAF_9wHjwgzh5cug"}`,
                    },
                }
            );

            setCityList(response.data || []);
        } catch (error) {
            console.log('API error', error?.response || error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const delay = setTimeout(() => {
            if (search.length > 1) {
                fetchCities(search);
            }
        }, 500);

        return () => clearTimeout(delay);
    }, [search]);

    const handleSearch = (text) => {
        setSearch(text);
        fetchCities(text);
    };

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


    const handlePressNav = () => {
        let isError = false;

        if (name.trim() === '') {
            setNameError('Full Name cannot be empty.');
            isError = true;
        } else {
            setNameError('');
        }

        if (!date) {
            setDobError('Date of birth cannot be empty.');
            isError = true;
        } else {
            setDobError('');
        }

        if (!selectedGender) {
            setGenderError('Gender must be selected.');
            isError = true;
        } else {
            setGenderError('');
        }

        if (!watchedCountry) {
            setCountryError('Country must be selected.');
        } else {
            setCountryError('');
        }
        if (!isError) {
            navigation.navigate('SignUpTwo', {
                name,
                date,
                selectedGender,
                country: watchedCountry,
            });
        }
    };

    const formatDate = (dateObj) => {
        const d = new Date(dateObj);
        return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    };

    return (
        <SafeAreaView style={[styles.mainContainer, { backgroundColor: theme.backgroundColor }]} >
            <KeyboardAvoidingView
                style={styles.mainContainer}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            >
                <ScrollView
                    contentContainerStyle={styles.flex}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.container}>
                        <View style={styles.formContainer}>
                            <AuthHeader
                                title="Welcome to"
                                image={Images.loginfilmhook}
                            />

                            <View style={styles.registerContainer}>
                                <Text style={styles.registerName}>Register New Account</Text>

                                <View style={styles.fullNameContainer}>
                                    <Text style={[styles.fullName, { color: color }]}>Full Name</Text>
                                </View>
                                <View style={styles.boxContent}>
                                    <TextInput
                                        placeholder="Enter your display name..."
                                        value={name}
                                        onChangeText={handleTextChange}
                                        style={styles.input}
                                    />
                                </View>
                                {nameError ? <Text style={styles.errorMessage}>{nameError}</Text> : null}

                                <View style={styles.fullNameContainer}>
                                    <Text style={styles.fullName}>Date of Birth</Text>
                                </View>

                                <View style={styles.shadowBox}>
                                    <TouchableOpacity onPress={showPickers} style={styles.dateContainer}>
                                        <Text style={isDateSelected ? styles.dateText : styles.datePlaceholder}>
                                            {isDateSelected ? formatDate(date) : 'DD/MM/YYYY'}
                                        </Text>
                                        <Image source={Images.calander_new} style={styles.calendarIcon} />
                                    </TouchableOpacity>
                                </View>
                                {showPicker && (
                                    <DateTimePicker
                                        value={maxBirthDate}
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
                                        <MaterialIcons name="keyboard-arrow-down" size={20} color="#777" style={styles.icon} />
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
                                                    <MaterialIcons name="keyboard-arrow-down" size={20} color="#777" style={styles.icon} />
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
                                                            <Text style={styles.countryModalTitle}>Search City</Text>

                                                            <TextInput
                                                                placeholder="Search city..."
                                                                value={search}
                                                                onChangeText={handleSearch}
                                                                style={{
                                                                    height: 40,
                                                                    borderWidth: 1,
                                                                    borderColor: '#ccc',
                                                                    borderRadius: 8,
                                                                    paddingHorizontal: 10,
                                                                    marginBottom: 10,
                                                                }}
                                                            />
                                                            <ScrollView style={styles.countryList}>
                                                                {cityList.map((item) => (
                                                                    <TouchableOpacity
                                                                        key={item.id}
                                                                        style={styles.countryOptionRow}
                                                                        onPress={() => {
                                                                            onChange(item.displayName);   // ✅ IMPORTANT
                                                                            setCountryModalVisible(false);
                                                                        }}
                                                                    >
                                                                        <Text style={styles.countryOptionText}>
                                                                            {item.displayName}
                                                                        </Text>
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

                                {/* <View style={styles.countryContainer}>
                                    <Text style={[styles.countryText, { color: color }]}>Birth place</Text>
                                </View>

                                <View style={styles.boxContent}>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Enter Your Birth place..."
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
                                        value={searchQuery2}
                                        onChangeText={setSearchQuery2}
                                    />
                                </View>

                                {livingPlaceError ? <Text style={styles.errorMessage}>{livingPlaceError}</Text> : null} */}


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
        </SafeAreaView>
    )
}

export default CreatAccount

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
    },

    flex: {
        flexGrow: 1,
    },

    container: {
        flex: 1,
        paddingHorizontal: 16,
        marginTop: 50
    },

    formContainer: {
        flex: 1,
        width: '100%',
        alignItems: "center",
        paddingVertical: 2,
    },
    registerContainer: {
        width: '100%',
        alignItems: "center",
    },
    registerName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#00a2e8',
        marginTop: 5,
        marginBottom: 5,
    },

    fullNameContainer: {
        width: "90%",
        paddingHorizontal: 10,
        marginBottom: 8,
    },
    fullName: {
        fontSize: 14,
        fontWeight: '600',
    },
    boxContent: {
        width: '90%',
        height: 45,
        borderRadius: 10,
        marginVertical: 6,
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    input: {
        width: '100%',
        height: '100%',
        paddingHorizontal: 12,
        fontSize: 14,
    },
    dateContainer: {
        width: '90%',
        height: 40,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: "space-between",
        paddingHorizontal: 12,
        borderRadius: 10,
        marginVertical: 2,
    },
    shadowBox: {
        width: '90%',
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    dateText: {
        fontSize: 14,
    },

    datePlaceholder: {
        fontSize: 14,
    },

    calendarIcon: {
        width: 25,
        height: 25,
        paddingLeft: "10%",
    },

    countryContainer: {
        width: '90%',
        marginTop: 8,
        paddingHorizontal: 10
    },

    countryText: {
        fontSize: 14,
        fontWeight: '600',
    },

    genderField: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    genderText: {
        fontSize: 14,
        paddingHorizontal: 10,
    },
    continueBtnContainer: {
        width: '50%',
        marginTop: 15,
    },
    nextButton: {
        width: '100%',
        height: 45,
        backgroundColor: '#00A2E8',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: "center"
    },

    continueText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 15,
    },
    errorMessage: {
        width: '90%',
        color: 'red',
        fontSize: 12,
        marginBottom: 5,
    },
    haveAccountContainer: {
        marginTop: 15, width: "90%",
    },

    loginBox: {
        flexDirection: 'row',
        alignItems: 'center',
        width: "100%", justifyContent: "space-between"
    },

    loginText: {
        color: '#00a2e8',
        fontWeight: 'bold',
        fontSize: 14,
    },

    backdrop: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)'
    },

    modalBox: {
        width: '100%',
        borderRadius: 8,
        paddingVertical: 16,

    },

    modalTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        paddingHorizontal: 16,
        marginBottom: 8,
    },

    optionRow: {
        paddingVertical: 10,
        paddingHorizontal: 16,
    },

    optionText: {
        fontSize: 14,
    },

    countryModalBox: {
        width: '100%',
        maxHeight: '70%',
        borderRadius: 12,
        padding: 16,
    },

    countryModalTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        marginBottom: 8,
    },

    countryList: {
        maxHeight: 350,
    },

    countryOptionRow: {
        paddingVertical: 10,
        borderBottomWidth: 0.5,
        borderBottomColor: '#eee',
    },

    countryOptionText: {
        fontSize: 14,
    },
    icon: {
        paddingRight: 50
    },
});

