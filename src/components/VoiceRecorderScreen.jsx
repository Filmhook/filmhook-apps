import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    PermissionsAndroid,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import RNFS from 'react-native-fs';
import Sound from 'react-native-nitro-sound';


const MIN_RECORD_MS = 500;


/**
 * Tap-to-start / tap-to-stop voice recorder mic button.
 *
 * Props:
 *   onSend(filePath: string) — called after stopping (clean send)
 *   onCancel()               — called if recording is discarded (too short OR cancelled)
 */
const VoiceRecorderButton = ({ onSend, onCancel }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [recordTime, setRecordTime]   = useState('0:00');

    const recordedPath    = useRef(null);
    const pulseAnim       = useRef(new Animated.Value(1)).current;
    const cancelSlideAnim = useRef(new Animated.Value(0)).current;  // ✅ NEW: slide-in for cancel btn
    const recordingRef    = useRef(false);
    const pulseLoopRef    = useRef(null);
    const recordStartedAt = useRef(null);


    useEffect(() => {
        return () => {
            if (recordingRef.current) {
                safeStop().catch(() => {});
            }
            pulseLoopRef.current?.stop();
        };
    }, []);


    // ── Permission ───────────────────────────────────────────────────────
    const requestMicPermission = async () => {
        if (Platform.OS !== 'android') return true;
        const result = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
            {
                title: 'Microphone Permission',
                message: 'App needs microphone access to record voice messages.',
                buttonPositive: 'Allow',
            }
        );
        return result === PermissionsAndroid.RESULTS.GRANTED;
    };


    // ── Pulse animation ──────────────────────────────────────────────────
    const startPulse = () => {
        pulseLoopRef.current = Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 1.3, duration: 500, useNativeDriver: true }),
                Animated.timing(pulseAnim, { toValue: 1,   duration: 500, useNativeDriver: true }),
            ])
        );
        pulseLoopRef.current.start();
    };

    const stopPulse = () => {
        pulseLoopRef.current?.stop();
        Animated.spring(pulseAnim, { toValue: 1, useNativeDriver: true }).start();
    };

    // ── Cancel button slide-in / slide-out ───────────────────────────────
    const showCancelBtn = () => {
        Animated.spring(cancelSlideAnim, {
            toValue: 1,
            useNativeDriver: true,
            tension: 80,
            friction: 10,
        }).start();
    };

    const hideCancelBtn = () => {
        Animated.timing(cancelSlideAnim, {
            toValue: 0,
            duration: 150,
            useNativeDriver: true,
        }).start();
    };


    // ── Timer ────────────────────────────────────────────────────────────
    const mmss = (secs) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };


    // ── Safe stop ────────────────────────────────────────────────────────
    const safeStop = async () => {
        const elapsed = Date.now() - (recordStartedAt.current ?? Date.now());
        const remaining = MIN_RECORD_MS - elapsed;
        if (remaining > 0) {
            await new Promise(resolve => setTimeout(resolve, remaining));
        }
        try {
            await Sound.stopRecorder();
        } catch (e) {
            console.warn('[VoiceRecorder] stopRecorder failed:', e?.message ?? e);
        } finally {
            Sound.removeRecordBackListener();
        }
    };


    // ── Toggle handler ───────────────────────────────────────────────────
    const handleToggle = async () => {
        if (!recordingRef.current) {
            await startRecording();
        } else {
            await stopRecording();
        }
    };


    const startRecording = async () => {
        const hasPermission = await requestMicPermission();
        if (!hasPermission) {
            Alert.alert('Permission Denied', 'Microphone access is required.');
            return;
        }

        const path = `${RNFS.CachesDirectoryPath}/voice_${Date.now()}.mp4`;
        recordedPath.current = path;

        Sound.addRecordBackListener((e) => {
            setRecordTime(mmss(Math.floor(e.currentPosition / 1000)));
        });

        try {
            await Sound.startRecorder(path);
            recordStartedAt.current = Date.now();
            recordingRef.current = true;
            setIsRecording(true);
            setRecordTime('0:00');
            startPulse();
            showCancelBtn();    // ✅ slide in cancel button
        } catch (e) {
            console.warn('[VoiceRecorder] startRecorder failed:', e?.message ?? e);
            Sound.removeRecordBackListener();
            recordedPath.current = null;
        }
    };


    const stopRecording = async () => {
        if (!recordingRef.current) return;

        recordingRef.current = false;
        setIsRecording(false);
        stopPulse();
        hideCancelBtn();    // ✅ slide out cancel button

        const pathToSend = recordedPath.current;
        const elapsed = Date.now() - (recordStartedAt.current ?? 0);

        await safeStop();

        if (pathToSend && elapsed >= MIN_RECORD_MS) {
            recordedPath.current = null;
            onSend?.(pathToSend);
        } else {
            console.log('[VoiceRecorder] Recording too short, discarding.');
            recordedPath.current = null;
            setRecordTime('0:00');
            onCancel?.();
        }
    };


    // ── ✅ Cancel handler ─────────────────────────────────────────────────
    // Stops the recorder, physically deletes the temp file, notifies parent.
    const handleCancel = async () => {
        if (!recordingRef.current) return;

        recordingRef.current = false;
        setIsRecording(false);
        stopPulse();
        hideCancelBtn();

        const pathToDelete = recordedPath.current;
        recordedPath.current = null;
        setRecordTime('0:00');

        // Must stop recorder BEFORE touching the file (OS write-lock)
        try {
            Sound.removeRecordBackListener();
            await safeStop();
        } catch (e) {
            console.warn('[VoiceRecorder] cancel safeStop error:', e?.message ?? e);
        }

        // Delete the temp file so it doesn't accumulate in cache
        if (pathToDelete) {
            try {
                const normalised = pathToDelete.replace(/^file:\/\//, '');
                const exists = await RNFS.exists(normalised);
                if (exists) await RNFS.unlink(normalised);
            } catch (e) {
                console.warn('[VoiceRecorder] file delete error:', e?.message ?? e);
            }
        }

        onCancel?.();   // ✅ tell ChatScreen — it shows toast / resets UI
    };


    // ── Render ───────────────────────────────────────────────────────────

    // Cancel button slides in from the left
    const cancelTranslateX = cancelSlideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-40, 0],
    });
    const cancelOpacity = cancelSlideAnim;

    return (
        <View style={styles.wrapper}>

            {/* ✅ Cancel button — appears while recording, slides in from left */}
            <Animated.View
                style={[
                    styles.cancelBtnWrapper,
                    {
                        opacity: cancelOpacity,
                        transform: [{ translateX: cancelTranslateX }],
                    },
                ]}
                pointerEvents={isRecording ? 'auto' : 'none'}
            >
                <Pressable onPress={handleCancel} hitSlop={8} style={styles.cancelBtn}>
                    <Ionicons name="close-circle" size={24} color="#ff3b30" />
                </Pressable>
            </Animated.View>

            {/* Timer — only visible while recording */}
            {isRecording && (
                <View style={styles.timerRow}>
                    <Animated.View
                        style={[styles.redDot, { transform: [{ scale: pulseAnim }] }]}
                    />
                    <Text style={styles.timerText}>{recordTime}</Text>
                </View>
            )}

            {/* Mic button — tap to start, tap again to send */}
            <Pressable onPress={handleToggle} style={styles.micButtonWrapper}>
                <Animated.View
                    style={[
                        styles.micButton,
                        isRecording && styles.micButtonRecording,
                        isRecording && { transform: [{ scale: pulseAnim }] },
                    ]}
                >
                    <Ionicons
                        name={isRecording ? 'stop' : 'mic-outline'}
                        size={isRecording ? 18 : 22}
                        color={isRecording ? '#fff' : '#00a2e8'}
                    />
                </Animated.View>
            </Pressable>
        </View>
    );
};


export default VoiceRecorderButton;


const styles = StyleSheet.create({
    wrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        justifyContent: 'flex-end',
    },
    // ── ✅ Cancel button ─────────────────────────────────────────────────
    cancelBtnWrapper: {
        marginRight: 4,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelBtn: {
        padding: 4,
    },
    // ── Timer ────────────────────────────────────────────────────────────
    timerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginRight: 8,
        flex: 1,
    },
    redDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#ff3b30',
    },
    timerText: {
        fontSize: 14,
        color: '#222',
        fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
        minWidth: 36,
    },
    // ── Mic button ───────────────────────────────────────────────────────
    micButtonWrapper: {
        padding: 2,
    },
    micButton: {
        width: 38,
        height: 38,
        borderRadius: 19,
        justifyContent: 'center',
        alignItems: 'center',
    },
    micButtonRecording: {
        backgroundColor: '#ff3b30',
        shadowColor: '#ff3b30',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 8,
        elevation: 6,
    },
});
