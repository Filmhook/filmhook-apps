import MaterialIcons from '@react-native-vector-icons/material-icons';
import React, { useEffect, useState } from 'react';
import { Alert, Modal, StyleSheet } from 'react-native';
import { responsiveFontSize, responsiveHeight } from 'react-native-responsive-dimensions';
import { Pressable, ScrollView, Text, TouchableOpacity, View } from '../../components/themed';
import globals from '../../styles/globalStyles';
import { countries, promoteObjectives } from '../../utils/data';
import { usePromoteStorage } from './utils/usePromoteStorage';

const PromoteObjective = ({ navigation }) => {
    const [selectedObjective, setSelectedObjective] = useState(null);
    const [selectedCountry, setSelectedCountry] = useState(null);
    const [countryModalVisible, setCountryModalVisible] = useState(false);
    const [previousFormData, setPreviousFormData] = useState({});

    const { saveFormData, loadFormData } = usePromoteStorage();

    useEffect(() => {
        loadExistingData();
    }, []);

    const loadExistingData = async () => {
        try {
            const data = await loadFormData();
            console.log('📦 PromoteObjective - Loaded data:', {
                adType: data.adType,
                advHeadline: data.advHeadline?.substring(0, 20),
                description: data.description?.substring(0, 20),
                mediaCount: data.selectedMediaFiles?.length || 0,
            });
            setPreviousFormData(data);

            if (data.country) setSelectedCountry(data.country);
            if (data.selectedObjective) setSelectedObjective(data.selectedObjective);
        } catch (error) {
            console.error('❌ Error loading data:', error);
        }
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (selectedCountry || selectedObjective) {
                saveFormData({
                    country: selectedCountry,
                    selectedObjective,
                });
            }
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [selectedCountry, selectedObjective]);

    const handleNext = async () => {
        // Validation
        if (!selectedCountry) {
            Alert.alert('Please select your business country.');
            return;
        }
        if (!selectedObjective) {
            Alert.alert('Please select a promotion objective.');
            return;
        }

        await saveFormData({
            country: selectedCountry,
            selectedObjective,
        });

        console.log('✅ PromoteObjective - Navigating with:', {
            adType: previousFormData.adType,
            advHeadline: previousFormData.advHeadline?.substring(0, 20),
            country: selectedCountry,
            selectedObjective,
        });

        navigation.navigate('PromoteChatLinkPage');
    };

    return (
        <ScrollView style={styles.mainContainer}>
            <Text style={styles.label}>Business Information Form</Text>
            <Text style={styles.subLabel}>Welcome! Let us know about your business.</Text>

            <Text style={styles.label1}>Business Location</Text>
            <TouchableOpacity
                style={styles.input}
                onPress={() => setCountryModalVisible(true)}
            >
                <Text style={styles.countryText}>
                    {selectedCountry
                        ? countries.find(c => c.value === selectedCountry)?.label || 'Select Country'
                        : 'Select Country'}
                </Text>
                <MaterialIcons name="keyboard-arrow-down" size={20} color="#777" />
            </TouchableOpacity>

            <Modal
                visible={countryModalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setCountryModalVisible(false)}
                style={{ margin: 0 }}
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
                                        setSelectedCountry(country.value);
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

            <Text style={styles.label1}>Promotion Content by Business Type</Text>
            <Text style={styles.labelPara}>
                Creating different marketing/promotion materials depending on the of business for example solo proprietorship, partnership, corporate, indivitual. Instead of using one general promotion, you customize the message so it matches the business model, audience, and goals
            </Text>

            {promoteObjectives.map(objective => (
                <View key={objective.key} style={globals.mb8}>
                    <TouchableOpacity
                        style={[
                            styles.optionContainer,
                            selectedObjective === objective.key && styles.selectedOption,
                        ]}
                        onPress={() => setSelectedObjective(objective.key)}
                    >
                        <View style={styles.radioCircle}>
                            {selectedObjective === objective.key && <View style={styles.selectedRb} />}
                        </View>
                        <Text style={styles.optionTitle}>{objective.label}</Text>
                    </TouchableOpacity>
                    <Text style={styles.optionDescription}>{objective.description}</Text>
                </View>
            ))}

            <Pressable
                style={styles.button}
                disabled={!selectedObjective}
                onPress={handleNext}
            >
                <Text style={styles.buttonText}>Continue</Text>
            </Pressable>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        padding: 10
    },
    label: {
        fontWeight: 'bold',
        fontSize: 19,
    },
    input: {
        height: responsiveHeight(5.5),
        borderWidth: 1,
        borderColor: '#585858',
        borderRadius: 5,
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: responsiveFontSize(1.7),
        fontWeight: '500',
        fontFamily: 'Quicksand-Medium',
        paddingHorizontal: 10,
    },
    backdrop: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    countryText: {
        fontSize: 16,
        fontWeight: '500',
    },
    label1: {
        fontWeight: 'bold',
        fontSize: 16,
        marginVertical: 5
    },
    labelPara: {
        fontSize: 14,
        marginBottom: 10
    },
    subLabel: {
        marginTop: 4,
        marginBottom: 10,
        fontSize: 12,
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
    countryModalBox: {
        width: '100%',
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
});

export default PromoteObjective;
