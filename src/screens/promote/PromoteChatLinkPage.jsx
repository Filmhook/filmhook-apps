import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { responsiveHeight } from 'react-native-responsive-dimensions';
import { Pressable, ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { PromoteServices } from '../../hooks/services';
import globals from '../../styles/globalStyles';

const FORM_DATA_KEY = '@promote_form_data';

// ─── Field config per objective key ──────────────────────────────────────────
const OBJECTIVE_FIELD_CONFIG = {
    'WhatsApp Business Number': {
        fields: [
            { key: 'whatsappNumber', label: 'Business WhatsApp Number', placeholder: 'Please enter ', keyboardType: 'phone-pad', maxLength: 15 },
        ],
    },
    'WhatsApp Business Chat Link': {
        fields: [
            { key: 'whatsappNumber', label: 'Business Chat Link', placeholder: 'Paste the link', keyboardType: 'default', maxLength: 300 },
        ],
    },
    'Official Business Website': {
        fields: [
            { key: 'whatsappNumber', label: 'Business Official Website', placeholder: 'Paste the URL', keyboardType: 'url', maxLength: 300 },
        ],
    },
    'Business Contact / E-mail Enquiry': {
        fields: [
            { key: 'whatsappNumber', label: 'Business Contact Number', placeholder: 'Please enter', keyboardType: 'phone-pad', maxLength: 15 },
            { key: 'businessEmail', label: 'Business E-mail Address', placeholder: 'Please enter', keyboardType: 'email-address', maxLength: 100 },
        ],
    },
    'Social Media Advertisement': {
        fields: [
            { key: 'whatsappNumber', label: 'Business Social Media Advertisement', placeholder: 'Paste the link', keyboardType: 'default', maxLength: 300 },
        ],
    },
    'App Download': {
        fields: [
            { key: 'whatsappNumber', label: 'App Download Link', placeholder: 'Paste the URL', keyboardType: 'url', maxLength: 300 },
        ],
    },
};
// ─────────────────────────────────────────────────────────────────────────────

const PromoteChatLinkPage = ({ navigation, route }) => {
    const [selectedObjectiveOne, setSelectedObjectiveOne] = useState(null);
    const [whatsappNumber, setWhatsappNumber] = useState('');
    const [businessEmail, setBusinessEmail] = useState(''); // 👈 For dual-field case
    const [promoteData, setPromoteData] = useState([]);
    const [previousFormData, setPreviousFormData] = useState({});

    useEffect(() => {
        loadAllData();
        loadObjectives();
    }, []);

    const loadAllData = async () => {
        try {
            const savedData = await AsyncStorage.getItem(FORM_DATA_KEY);
            if (savedData) {
                const data = JSON.parse(savedData);
                console.log('📦 ChatLink - Loaded all data from storage:', data);
                setPreviousFormData(data);
                if (data.selectedObjectiveOne) setSelectedObjectiveOne(data.selectedObjectiveOne);
                if (data.whatsappNumber) setWhatsappNumber(data.whatsappNumber);
                if (data.businessEmail) setBusinessEmail(data.businessEmail);
            } else {
                console.log('⚠️ No saved data found in ChatLink');
            }
        } catch (error) {
            console.error('❌ Error loading data:', error);
        }
    };

    const loadObjectives = async () => {
        try {
            const apiData = await PromoteServices.getObjectiveTypes();
            const mappedData = apiData.map(item => ({
                categoryId: item.categoryId,
                key: item.categoryName.trim(),
                label: item.categoryName.trim(),
                description: item.description || '',
            }));
            setPromoteData(mappedData);
        } catch (error) {
            console.error('❌ Error loading objectives:', error);
        }
    };

    const saveFormData = async () => {
        try {
            const updatedFormData = {
                ...previousFormData,
                selectedObjectiveOne,
                whatsappNumber,
                businessEmail,
                savedAt: new Date().toISOString(),
            };
            await AsyncStorage.setItem(FORM_DATA_KEY, JSON.stringify(updatedFormData));
            setPreviousFormData(updatedFormData);
        } catch (error) {
            console.error('❌ Error saving form data:', error);
        }
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (selectedObjectiveOne || whatsappNumber || businessEmail) {
                saveFormData();
            }
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [selectedObjectiveOne, whatsappNumber, businessEmail]);

    // ─── Get field config for currently selected objective ──────────────────────
    const currentFieldConfig = selectedObjectiveOne
        ? OBJECTIVE_FIELD_CONFIG[selectedObjectiveOne] ?? {
            // ✅ Fallback: if key doesn't match config, still show a generic input
            fields: [
                {
                    key: 'whatsappNumber',
                    label: selectedObjectiveOne,
                    placeholder: 'Please enter',
                    keyboardType: 'default',
                    maxLength: 300,
                },
            ],
        }
        : null;
    null;

    // ─── Field value getter/setter map ─────────────────────────────────────────
    const fieldValues = { whatsappNumber, businessEmail };
    const fieldSetters = {
        whatsappNumber: setWhatsappNumber,
        businessEmail: setBusinessEmail,
    };

    const handleNext = async () => {
        const selectedCategory = promoteData.find(item => item.key === selectedObjectiveOne);
        const isFromRecentPosts = route?.params?.flag === 'recent';

        if (!isFromRecentPosts) {
            if (!selectedObjectiveOne) {
                Alert.alert('Required', 'Please select a promotion objective.');
                return;
            }
            if (!selectedCategory?.categoryId) {
                Alert.alert('Error', 'Invalid selection');
                return;
            }

            // ── Validate all visible fields are filled ────────────────────────────
            if (currentFieldConfig) {
                for (const field of currentFieldConfig.fields) {
                    if (!fieldValues[field.key] || fieldValues[field.key].trim() === '') {
                        Alert.alert('Required', `Please enter your ${field.label}.`);
                        return;
                    }
                }
            }

            // ── Extra: validate email format if dual-field ────────────────────────
            if (selectedObjectiveOne === 'Business Contact / E-mail Enquiry') {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(businessEmail)) {
                    Alert.alert('Invalid Email', 'Please enter a valid e-mail address.');
                    return;
                }
            }
        }

        const isNewPromotion = !previousFormData.selectedPromoteId;

        if (isNewPromotion && !isFromRecentPosts) {
            if (!previousFormData.advHeadline || !previousFormData.description) {
                Alert.alert('Error', 'Missing headline or description. Please go back and complete the form.');
                return;
            }
        }

        const completeData = {
            ...previousFormData,
            savedAt: new Date().toISOString(),
        };

        if (!isFromRecentPosts) {
            completeData.selectedObjectiveOne = selectedObjectiveOne;
            completeData.whatsappNumber = whatsappNumber;
            completeData.businessEmail = businessEmail;
            completeData.categoryId = selectedCategory.categoryId;
            completeData.selectedCategory = selectedCategory.label;
        } else {
            if (selectedObjectiveOne) completeData.selectedObjectiveOne = selectedObjectiveOne;
            if (whatsappNumber) completeData.whatsappNumber = whatsappNumber;
            if (businessEmail) completeData.businessEmail = businessEmail;
        }

        await AsyncStorage.setItem(FORM_DATA_KEY, JSON.stringify(completeData));
        navigation.navigate('PromoteBusinessAddress', { flag: 'recent' });
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 120}
        >
            <ScrollView style={styles.mainContainer}>
                <Text style={styles.label1}>
                    People should go to a clear, goal-focused destination. Choose based on your Advertising objective.
                </Text>

                {promoteData.map(objective => (
                    <View key={objective.key} style={globals.mb_8}>
                        <TouchableOpacity
                            style={[
                                styles.optionContainer,
                                selectedObjectiveOne === objective.key && styles.selectedOption,
                            ]}
                            onPress={() => setSelectedObjectiveOne(objective.key)}
                        >
                            <View style={styles.radioCircle}>
                                {selectedObjectiveOne === objective.key && <View style={styles.selectedRb} />}
                            </View>
                            <Text style={styles.optionTitle}>{objective.label}</Text>
                        </TouchableOpacity>
                        <Text style={styles.optionDescription}>{objective.description}</Text>
                    </View>
                ))}

                {/* ── Dynamic Input Fields ─────────────────────────────────────────── */}
                {currentFieldConfig && (
                    <View style={styles.inputGroup}>
                        {currentFieldConfig.fields.map(field => (
                            <View key={field.key} style={styles.whatsappContainer}>
                                <Text style={styles.whatsappText}>{field.label}</Text>
                                <TextInput
                                    placeholder={field.placeholder}
                                    style={styles.input}
                                    value={fieldValues[field.key]}
                                    onChangeText={text => fieldSetters[field.key](text)}
                                    keyboardType={field.keyboardType}
                                    maxLength={field.maxLength}
                                    autoCapitalize="none"
                                />
                            </View>
                        ))}
                    </View>
                )}

                <Pressable style={styles.button} onPress={handleNext}>
                    <Text style={styles.buttonText}>Continue</Text>
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    mainContainer: { flex: 1, padding: 10 },
    label1: {
        fontWeight: 'bold',
        fontSize: 16,
        marginVertical: 5,
        marginBottom: 10,
    },
    optionContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 14,
        borderWidth: 1,
        borderColor: '#585858',
        borderRadius: 5,
    },
    selectedOption: {
        borderColor: '#4285f4',
    },
    radioCircle: {
        height: 20,
        width: 20,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#666',
        marginRight: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    selectedRb: {
        height: 14,
        width: 14,
        borderRadius: 7,
        backgroundColor: '#4285f4',
    },
    inputGroup: {
        marginTop: 10,
    },
    whatsappContainer: {
        marginBottom: 12,
    },
    optionTitle: {
        fontWeight: '500',
        fontSize: 16,
    },
    optionDescription: {
        fontSize: 14,
        marginTop: 4,
    },
    button: {
        backgroundColor: '#00A2E8',
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 15,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    input: {
        height: responsiveHeight(5.5),
        borderWidth: 1,
        borderColor: '#585858',
        borderRadius: 5,
        width: '100%',
        fontSize: 16,
        fontWeight: '500',
        fontFamily: 'Quicksand-Medium',
        paddingLeft: 10,
    },
    whatsappText: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 5,
    },
});

export default PromoteChatLinkPage;
