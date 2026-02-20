import React, { useContext, useEffect } from 'react';
import { Image, StyleSheet } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withTiming,
} from 'react-native-reanimated';
import { Images } from '../constants/assetsImports';
import { ThemeContext } from '../theme/ThemeProvider';
import { View } from './themed';

const WORD = 'ilmhook'; // ✅ 'F' removed — logo takes its place
const SUBWORD = 'Connects Anyone to Anywhere';
const STAGGER_DELAY = 1200;
const ANIMATION_DURATION = 1000;

const SUBWORD_START_DELAY = (WORD.length + 1) * STAGGER_DELAY + ANIMATION_DURATION; // +1 accounts for logo

const AnimatedLetter = ({ letter, index, isSubtitle }) => {
    const opacity = useSharedValue(0);
    const translateY = useSharedValue(30);

    useEffect(() => {
        const baseDelay = isSubtitle ? SUBWORD_START_DELAY : 0;
        const delay = baseDelay + index * STAGGER_DELAY;

        opacity.value = withDelay(
            delay,
            withTiming(1, {
                duration: ANIMATION_DURATION,
                easing: Easing.out(Easing.cubic),
            })
        );

        translateY.value = withDelay(
            delay,
            withTiming(0, {
                duration: ANIMATION_DURATION,
                easing: Easing.out(Easing.cubic),
            })
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }],
    }));

    const theme = useContext(ThemeContext);

    return (
        <Animated.Text
            style={[
                isSubtitle ? styles.subletter : styles.letter,
                animatedStyle,
                { color: isSubtitle ? '#00a2e8' : theme.color },
            ]}>
            {letter}
        </Animated.Text>
    );
};

// Animated image wrapper for the logo
const AnimatedLogoF = () => {
    const opacity = useSharedValue(0);
    const translateY = useSharedValue(30);

    useEffect(() => {
        opacity.value = withTiming(1, {
            duration: ANIMATION_DURATION,
            easing: Easing.out(Easing.cubic),
        });
        translateY.value = withTiming(0, {
            duration: ANIMATION_DURATION,
            easing: Easing.out(Easing.cubic),
        });
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }],
    }));

    return (
        <Animated.View style={animatedStyle}>
            <Image
                source={Images.FH_logos_cropped}
                style={styles.logoImage}
                resizeMode="contain"
            />
        </Animated.View>
    );
};

const FilmhookAnimation = () => {
    return (
        <View style={styles.container}>
            <View style={styles.row}>
                {/* Logo animates first in place of 'F' */}
                <AnimatedLogoF />

                {/* Rest of letters: 'ilmhook', each offset by 1 to account for logo */}
                {WORD.split('').map((letter, index) => (
                    <AnimatedLetter
                        key={index}
                        letter={letter}
                        index={index + 1} // ✅ +1 so 'i' starts after logo delay
                    />
                ))}
            </View>
            <View style={styles.row}>
                {SUBWORD.split('').map((letter, index) => (
                    <AnimatedLetter
                        key={index}
                        letter={letter}
                        index={index}
                        isSubtitle
                    />
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'center',
    },
    logoImage: {
        width: 80,
        height: 80,
        marginBottom: 20,
        marginRight: -10 
    },
    letter: {
        fontSize: 80,
        letterSpacing: 2,
        fontFamily: 'Eastman-Grotesque-Alt-Demi-Bold-trial',
    },
    subletter: {
        fontSize: 12,
        letterSpacing: 1.5,
        fontFamily: 'Eastman-Grotesque-Alt-Demi-Bold-trial',
        color: '#00A2E8',
        textAlign: 'right',
    },
});

export default FilmhookAnimation;
