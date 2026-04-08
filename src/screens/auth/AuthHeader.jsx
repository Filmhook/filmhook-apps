import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

const AuthHeader = ({
    title = 'Welcome to',
    subtitle = '',
    image,
    imageWidth = '90%',
    imageHeight = 120,
    showTitle = true,
}) => {
    return (
        <View style={styles.container}>

            {showTitle && (
                <Text style={styles.title}>{title}</Text>
            )}


            <View style={styles.imageContainer}>
                <Image
                    source={image}
                    style={styles.image} resizeMode='cover'
                />
            </View>

            <View style={styles.subtitleContainer}>
                <Text style={styles.subtitle}>{subtitle}</Text>
            </View>

        </View>
    );
};

export default AuthHeader;

const styles = StyleSheet.create({
    container: {
        width: '100%',
        alignItems: 'center',
        marginBottom: 15,
    },

    title: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#00A2E8',
        alignSelf: 'flex-start',
        marginLeft: '7%',
        top: 15
    },

        imageContainer: {
        width: '100%',
        alignItems: 'center',
        marginVertical: 10,
    },

        image: {
        width: '90%',
        height: 140,
        resizeMode: 'contain',
    },

    subtitleContainer: {
        width: '88%',
        alignItems: 'flex-end',
        marginTop: -8,
    },

    subtitle: {
        fontSize: 13,
        fontWeight: '600',
        color: '#00A2E8',
    },
});