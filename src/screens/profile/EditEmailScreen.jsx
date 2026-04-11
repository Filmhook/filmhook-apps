import FastImage from '@d11/react-native-fast-image';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useContext, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';

const OPTIONS = [
    { label: 'Everyone', desc: 'All can view on Filmhook', icon: Images.worldlight },
    { label: 'Only Followings', desc: 'Only I follow on Filmhook', icon: Images.followerslight },
    { label: 'Only Followers', desc: 'Only Followed by others on Filmhook', icon: Images.lock },
    { label: 'Only me', desc: 'Only me', icon: Images.profile3d },
];

const EditEmailScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const theme = useContext(ThemeContext);

    const { type, value, countryCode } = route.params || {};

    const [inputValue, setInputValue] = useState(value || '');
    const [selectedOption, setSelectedOption] = useState('Only me');

    const finalValue =
        type === 'phone'
            ? `${countryCode || ''}${inputValue}`
            : inputValue;

    return (
        <View style={styles.container}>
            <View style={{ flex: 1 }}>
                {/* HEADER */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Feather name="arrow-left" size={22} color={theme.color} />
                    </TouchableOpacity>

                    <Text style={styles.headerTitle}>
                        {type === 'phone' ? 'Mobile Number' : 'Email'}
                    </Text>

                    <View style={{ width: 22 }} />
                </View>

                {/* INPUT BOX */}
                <View style={styles.inputContainer}>
                    <Text style={styles.label}>
                        {type === 'phone' ? 'Mobile Number' : 'Email'}
                    </Text>

                    <View style={styles.phoneRow}>
                        {type === 'phone' && (
                            <Text style={styles.countryCode}>{countryCode}</Text>
                        )}

                        <TextInput
                            value={inputValue}
                            onChangeText={(text) => {
                                if (type === 'phone') {
                                    let cleaned = text.replace(/[^0-9]/g, '');

                                    // 🔥 If countryCode is +91 → limit to 10 digits
                                    if (countryCode === '+91') {
                                        cleaned = cleaned.slice(0, 10);
                                    }

                                    setInputValue(cleaned);
                                } else {
                                    setInputValue(text);
                                }
                            }}
                            maxLength={countryCode === '+91' ? 10 : 15} 
                            placeholder={
                                type === 'phone'
                                    ? 'Enter mobile number'
                                    : 'Enter your email'
                            }
                            keyboardType={type === 'phone' ? 'phone-pad' : 'email-address'}
                            style={styles.input}
                        />
                    </View>
                </View>

                {/* INFO */}
                <Text style={styles.infoText}>
                    Changes you make will apply to your account.
                </Text>

                {/* REMOVE */}
                <TouchableOpacity style={styles.removeButton}>
                    <Feather name="trash-2" size={16} />
                    <Text style={styles.removeText}>Remove</Text>
                </TouchableOpacity>



                <View style={styles.privacyContainer}>

                    <Text style={styles.sectionTitle}>Who can see this?</Text>

                    {OPTIONS.map((item) => (
                        <TouchableOpacity
                            key={item.label}
                            style={[
                                styles.optionRow,
                                selectedOption === item.label
                            ]}
                            onPress={() => setSelectedOption(item.label)}
                        >

                            <View style={styles.leftSection}>
                                <FastImage
                                    source={item.icon}
                                    style={styles.optionIcon}
                                    resizeMode="contain"
                                />

                                <View>
                                    <Text style={styles.title}>{item.label}</Text>
                                    <Text style={styles.desc}>{item.desc}</Text>
                                </View>
                            </View>

                            <View style={styles.radioOuter}>
                                {selectedOption === item.label && (
                                    <View style={styles.radioInner} />
                                )}
                            </View>

                        </TouchableOpacity>
                    ))}

                </View>




                {/* ALL YOUR CONTENT EXCEPT SAVE BUTTON */}
            </View>

            {/* SAVE BUTTON */}
            <TouchableOpacity
                style={[
                    styles.saveButton,
                    inputValue && { backgroundColor: '#1877F2' }
                ]}
                disabled={!inputValue}
                onPress={() => {
                    console.log('Saved:', finalValue, selectedOption);
                    navigation.goBack();
                }}
            >
                <Text
                    style={[
                        styles.saveText,
                        inputValue && { color: '#fff' }
                    ]}
                >
                    Save
                </Text>
            </TouchableOpacity>

        </View>

    );
};

export default EditEmailScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
    },

    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
    },

    inputContainer: {
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: '#ddd',
    },

    label: {
        fontSize: 12,
    },

    phoneRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 5,
    },

    countryCode: {
        fontSize: 16,
        marginRight: 8,
        fontWeight: '500',
    },

    input: {
        flex: 1,
        fontSize: 16,
    },

    infoText: {
        marginTop: 10,
        fontSize: 12,
    },

    removeButton: {
        marginTop: 15,
        backgroundColor: '#ddd',
        borderRadius: 10,
        padding: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
    },

    removeText: {
        fontSize: 14,
        color: 'black',
    },

    /* 🔥 PRIVACY */
    privacyContainer: {
        marginTop: 20,
        borderRadius: 12,
        padding: 10,
        elevation: 2
    },

    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 10,
        color: '#fff',
    },

    optionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        borderRadius: 8,
        paddingHorizontal: 6,
    },

    leftSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },

    optionIcon: {
        width: 22,
        height: 22,
        tintColor: '#fff',
    },

    title: {
        fontSize: 16,
        fontWeight: '500',
        color: '#fff',
    },

    desc: {
        fontSize: 13,
        color: '#aaa',
    },

    radioOuter: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: '#777',
        alignItems: 'center',
        justifyContent: 'center',
    },

    radioInner: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#1877F2',
    },

    saveButton: {
        backgroundColor: '#dcdfe3',
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 10, // spacing from bottom
    },

    saveText: {
        fontSize: 16,
        color: '#9aa0a6',
        fontWeight: '500',
    },
});