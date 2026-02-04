import { useEffect, useState } from 'react';
import { Animated, Image, Modal, StyleSheet, TouchableOpacity, View } from 'react-native';

const SingleStory = ({ story, isVisible, onClose, onComplete }) => {
    const [progress] = useState(new Animated.Value(0));
    const { duration = 5 } = story;

    useEffect(() => {
        if (!isVisible) return;

        progress.setValue(0);
        const timer = Animated.timing(progress, {
            toValue: 1,
            duration: duration * 1000,
            useNativeDriver: false,
        });
        timer.start(() => {
            onComplete();
        });

        return () => timer.stop();
    }, [isVisible, duration, progress, onComplete]);

    if (!isVisible) return null;

    return (
        <Modal visible={isVisible} transparent animationType="fade">
            <View style={styles.modalContainer}>
                <Image source={{ uri: story.url }} style={styles.image} />
                {/* Simple progress bar at top */}
                <View style={styles.progressBarContainer}>
                    <Animated.View style={[styles.progressBar, { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
                </View>
                <TouchableOpacity style={styles.closeButton} onPress={onClose} />
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
        backgroundColor: 'black',
    },
    image: {
        flex: 1,
        width: '100%',
        resizeMode: 'contain',
    },
    progressBarContainer: {
        position: 'absolute',
        top: 40,
        left: 20,
        right: 20,
        height: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 2,
    },
    progressBar: {
        height: 4,
        backgroundColor: '#25D366',
        borderRadius: 2,
    },
    closeButton: {
        position: 'absolute',
        top: 40,
        left: 20,
        padding: 10,
    },
});
