import React from 'react';
import { Image, StyleSheet, } from 'react-native';
import TruncateText from '../../components/TruncateText';
import { Images } from '../../constants/assetsImports';
import { Text, TouchableOpacity, View } from '../themed';

const UserInfo = ({
    name,
    professions,
    address,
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
                <Text
                    style={{
                        fontSize: 12,
                        fontWeight: '600',
                        // color: '#545454',
                    }}
                >
                    {name}
                </Text>
            </TouchableOpacity>

            {/* 🔥 Profession + Rating Logic */}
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

            {address && (
                <TruncateText text={address} maxLength={35} />
            )}
        </View>
    );
};

export default UserInfo;

const styles = StyleSheet.create({
    ratingContainer: {
        flexDirection: "row",
        alignItems: "center",
    },
    ratingText: {
        fontSize: 8,
        fontWeight: 'bold',
        marginLeft: 4,
        // color: '#545454',
    },
    star: {
        width: 10,
        height: 10,
        marginLeft: 2,
    },
})