import FastImage from '@d11/react-native-fast-image';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useContext, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';

const OPTIONS = [
    { label: 'Everyone', desc: 'All can view on Filmhook', icon: Images.worldlight },
    { label: 'Only Followings', desc: 'Only I follow on Filmhook', icon: Images.lock },
    { label: 'Only Followers', desc: 'Only Followed by others on Filmhook', icon: Images.lock },
    { label: 'Only me', desc: 'Only me', icon: Images.profile3d },
];


export default function PrivacyScreen() {
    const navigation = useNavigation();
    const route = useRoute();
    const theme = useContext(ThemeContext)
    const { selected, onSelect } = route.params;
    const [value, setValue] = useState(selected || 'Public');

    return (
        <View style={styles.container}>

            {/* 🔥 HEADER */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Feather name="arrow-left" size={22} color={theme.color} />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>Who can see this?</Text>

                <View style={{ width: 22 }} />
            </View>

            {OPTIONS.map((item) => (
                <TouchableOpacity
                    key={item.label}
                    style={styles.optionRow}
                    onPress={() => setValue(item.label)}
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

                    {/* RIGHT RADIO */}
                    <View style={styles.radioOuter}>
                        {value === item.label && <View style={styles.radioInner} />}
                    </View>

                </TouchableOpacity>
            ))}

            {/* SAVE BUTTON */}
            <TouchableOpacity
                style={styles.saveButton}
                onPress={() => {
                    onSelect(value);
                    navigation.goBack();
                }}
            >
                <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>

        </View>
    );
}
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
        fontSize: 16,
        fontWeight: '600',
    },

    optionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
    },

    leftSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },


    title: {
        fontSize: 16,
        fontWeight: '500',
    },

    desc: {
        fontSize: 13,
    },

    /* 🔥 RADIO STYLE (like your screenshot) */
    radioOuter: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: '#999',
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
        position: 'absolute',
        bottom: 20,
        left: 16,
        right: 16,
        backgroundColor: '#1877F2',
        padding: 14,
        borderRadius: 10,
        alignItems: 'center',
    },
    saveText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    optionIcon: {
        width: 22,
        height: 22,
    },
});