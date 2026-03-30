import React from 'react';
import { ActivityIndicator, Image, StyleSheet } from 'react-native';
import TruncateText from '../../components/TruncateText';
import { Images } from '../../constants/assetsImports';
import { Text, TouchableOpacity, View } from '../themed';

const UserInfo = ({
    name,
    professions,
    address,
    isAddressLoading = false,  // ✅ new prop
    onPress,
    rating,
    showRating,
}) => {
    const professionText = Array.isArray(professions)
        ? professions.join(', ')
        : professions || '';

    return (
        <View style={{ marginLeft: 8 }}>
            <TouchableOpacity onPress={onPress}>
                <Text style={styles.username}>
                    {name}
                </Text>
            </TouchableOpacity>

            {/* Profession + Rating */}
            <View style={styles.ratingContainer}>
                <Text style={{ fontSize: 9, color: '#07a4f5' }}>
                    {professionText}
                </Text>

                {showRating && (
                    <>
                        <Text style={styles.ratingText}>
                            {' '}
                            {parseFloat(rating || 0).toFixed(1)}
                        </Text>
                        <Image
                            source={Images.star}
                            style={styles.star}
                            resizeMode="cover"
                        />
                    </>
                )}
            </View>

            {/* ✅ Address or Loader */}
            {isAddressLoading ? (
                <View style={styles.addressLoaderRow}>
                    <ActivityIndicator size="small" color="#00A2E8" />
                    <Text style={styles.fetchingText}>Fetching location...</Text>
                </View>
            ) : address ? (
                <TruncateText text={address} maxLength={35} />
            ) : null}
        </View>
    );
};

export default UserInfo;

const styles = StyleSheet.create({
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    ratingText: {
        fontSize: 8,
        fontWeight: 'bold',
        marginLeft: 4,
    },
    star: {
        width: 10,
        height: 10,
        marginLeft: 2,
    },
    username: {
        fontSize: 12,
        fontWeight: '600',
    },
    addressLoaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 2,
        backgroundColor: 'transparent',
    },
    fetchingText: {
        fontSize: 9,
        color: '#00A2E8',
    },
});
