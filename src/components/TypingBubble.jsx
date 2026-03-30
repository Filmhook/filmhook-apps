import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

const TypingBubble = () => {
    const dot1 = useRef(new Animated.Value(0)).current;
    const dot2 = useRef(new Animated.Value(0)).current;
    const dot3 = useRef(new Animated.Value(0)).current;

    const animateDot = (dot, delay) => {
        return Animated.loop(
            Animated.sequence([
                Animated.timing(dot, {
                    toValue: -4,
                    duration: 300,
                    delay,
                    useNativeDriver: true,
                }),
                Animated.timing(dot, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ])
        );
    };

    useEffect(() => {
        const a1 = animateDot(dot1, 0);
        const a2 = animateDot(dot2, 150);
        const a3 = animateDot(dot3, 300);

        a1.start();
        a2.start();
        a3.start();

        return () => {
            a1.stop();
            a2.stop();
            a3.stop();
        };
    }, []);

    return (
        <View style={styles.container}>
            <View style={styles.bubble}>
                <Animated.View style={[styles.dot, { transform: [{ translateY: dot1 }] }]} />
                <Animated.View style={[styles.dot, { transform: [{ translateY: dot2 }] }]} />
                <Animated.View style={[styles.dot, { transform: [{ translateY: dot3 }] }]} />
            </View>
        </View>
    );
};

export default TypingBubble;

const styles = StyleSheet.create({
    container: {
        marginVertical: 8,
        paddingHorizontal: 12,
    },
    bubble: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#00a2e8', // WhatsApp-like grey
        paddingVertical: 12,
        paddingHorizontal: 12,
        borderRadius: 18,
        alignSelf: 'flex-start',
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: 'white',
        marginHorizontal: 3,
    },
});