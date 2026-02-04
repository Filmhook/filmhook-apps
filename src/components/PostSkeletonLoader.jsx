import { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet } from 'react-native';
import { View } from './themed';

const { width } = Dimensions.get('window');

const PostSkeletonLoader = () => {
    const animatedValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(animatedValue, {
                    toValue: 1,
                    duration: 900,
                    useNativeDriver: true,
                }),
                Animated.timing(animatedValue, {
                    toValue: 0,
                    duration: 900,
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    const opacity = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 0.7],
    });

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Animated.View style={[styles.avatar, { opacity }]} />
                <View style={styles.headerText}>
                    <Animated.View style={[styles.name, { opacity }]} />
                    <Animated.View style={[styles.subText, { opacity }]} />
                </View>
            </View>

            {/* Media */}
            <Animated.View style={[styles.media, { opacity }]} />

            {/* Content */}
            <View style={styles.content}>
                <Animated.View style={[styles.line, { width: '90%', opacity }]} />
                <Animated.View style={[styles.line, { width: '75%', opacity }]} />
            </View>

            {/* Actions */}
            <View style={styles.actions}>
                {[1, 2, 3].map((_, i) => (
                    <Animated.View
                        key={i}
                        style={[styles.actionButton, { opacity }]}
                    />
                ))}
            </View>
        </View>
    );
};

const PostSkeletonList = ({ count = 3 }) => (
    <View>
        {Array.from({ length: count }).map((_, i) => (
            <PostSkeletonLoader key={i} />
        ))}
    </View>
);

const styles = StyleSheet.create({
    container: {
        borderRadius: 10,
        padding: 16,
        marginBottom: 12,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    avatar: {
        width: 46,
        height: 46,
        borderRadius: 23,
        backgroundColor: '#ccc',
        marginRight: 12,
    },
    headerText: {
        flex: 1,
    },
    name: {
        width: '50%',
        height: 16,
        backgroundColor: '#ccc',
        borderRadius: 4,
        marginBottom: 6,
    },
    subText: {
        width: '35%',
        height: 12,
        backgroundColor: '#ccc',
        borderRadius: 4,
    },

    media: {
        width: width - 64,
        height: 200,
        backgroundColor: '#ccc',
        borderRadius: 10,
        marginBottom: 12,
    },

    content: {
        marginBottom: 12,
    },
    line: {
        height: 14,
        backgroundColor: '#ccc',
        borderRadius: 4,
        marginBottom: 8,
    },

    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    actionButton: {
        width: 70,
        height: 26,
        backgroundColor: '#ccc',
        borderRadius: 6,
    },
});

export { PostSkeletonList, PostSkeletonLoader };

