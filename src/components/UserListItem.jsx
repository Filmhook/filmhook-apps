// components/UserListItem.js
import React from 'react';
import { Image, StyleSheet } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { Text, TouchableOpacity, View } from '../components/themed';
import { Images } from '../constants/assetsImports';
import {
    responsiveHeight,
    responsiveWidth,
} from 'react-native-responsive-dimensions';

export default function UserListItem({
    item,
    onPress,
    showReview = true,
    backgroundColor,
}) {
    const getProfileImage = url =>
        url && url.trim() !== '' ? { uri: url } : Images.profile3d;

    return (
        <TouchableOpacity
            onPress={onPress}
            style={[
                styles.container,
                backgroundColor && { backgroundColor },
            ]}
        >
            <View style={styles.profileContainer}>
                <Image
                    source={getProfileImage(item.userProfilePicUrl)}
                    style={styles.profileAvatar}
                />
            </View>

            {showReview && item.userType === 'Industry User' && (
                <View style={styles.reviewContainer}>
                    <Text style={styles.reviewText}>
                        {item.review ? item.review.toFixed(1) : '0.0'}
                    </Text>
                    <FastImage source={Images.star} style={styles.star} />
                </View>
            )}

            <View style={styles.nameContainer}>
                <Text style={styles.profileName} numberOfLines={1}>
                    {item.userName || 'Unknown'}
                </Text>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: responsiveWidth(2),
        borderRadius: responsiveWidth(4),
        marginBottom: responsiveHeight(1),
    },
    profileContainer: {
        width: responsiveWidth(15),
        height: responsiveWidth(15),
        borderRadius: 99,
        overflow: 'hidden',
    },
    profileAvatar: {
        width: '100%',
        height: '100%',
    },
    nameContainer: {
        marginLeft: responsiveWidth(2),
        flex: 1,
    },
    profileName: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    reviewContainer: {
        position: 'absolute',
        flexDirection: 'row',
        alignItems: 'center',
        left: responsiveWidth(4),
        bottom: responsiveHeight(1),
        paddingHorizontal: 8,
        borderRadius: 8,
        backgroundColor: '#000',
    },
    reviewText: {
        color: '#fff',
        marginRight: 4,
    },
    star: {
        width: 12,
        height: 12,
    },
});
