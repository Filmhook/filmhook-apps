import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Platform,
    Pressable,
    StyleSheet,
    View,
} from 'react-native';
import RNFS from 'react-native-fs';
import Sound from 'react-native-nitro-sound';
import privateAPI from '../api/privateAPI';
import { Text } from './themed';


// ─────────────────────────────────────────────────────────────────────────────
//  Module-level singleton — ensures only ONE bubble plays at a time.
// ─────────────────────────────────────────────────────────────────────────────
let _currentStopFn = null;

const AudioPlayerManager = {
    requestPlay(stopFn) {
        if (_currentStopFn && _currentStopFn !== stopFn) {
            _currentStopFn();
        }
        _currentStopFn = stopFn;
    },
    release(stopFn) {
        if (_currentStopFn === stopFn) {
            _currentStopFn = null;
        }
    },
};


// ─────────────────────────────────────────────────────────────────────────────
//  AudioMessageBubble
// ─────────────────────────────────────────────────────────────────────────────
const AudioMessageBubble = ({
    filePath,
    duration: initialDuration,
    isSender,
    timestamp,
    ticks,
    iconColor,
    onPlayed,
    chatId,
    recordMode = false,
    onSend,
    onCancelRecord,
}) => {

    // ── Playback state ───────────────────────────────────────────────────
    const [playState, setPlayState] = useState('idle'); // idle | loading | playing | paused
    const [currentSec, setCurrentSec] = useState(0);
    const [totalSec, setTotalSec] = useState(initialDuration ?? 0);
    const [loadError, setLoadError] = useState(false);
    const [playedIconColor, setPlayedIconColor] = useState(null);

    // ── Recording state ──────────────────────────────────────────────────
    const [recState, setRecState] = useState('idle'); // idle | recording | paused | stopped
    const [recSecs, setRecSecs] = useState(0);
    const [recFilePath, setRecFilePath] = useState(null);

    const waveAnim = useRef([...Array(20)].map(() => new Animated.Value(0.3))).current;
    const waveLoop = useRef(null);
    const activeRef = useRef(false);
    const onPlayedFiredRef = useRef(false);
    const cancelledRef = useRef(false);
    const stopSelfRef = useRef(null); // ✅ declared first


    // ── Cleanup on unmount ───────────────────────────────────────────────
    useEffect(() => {
        return () => {
            if (activeRef.current) {
                Sound.stopPlayer().catch(() => { });
                Sound.removePlayBackListener?.();
                Sound.removePlaybackEndListener?.();
            }
            AudioPlayerManager.release(stopSelfRef.current);
            waveLoop.current?.stop();
            if (recState === 'recording' || recState === 'paused') {
                Sound.stopRecorder()
                    .then((path) => RNFS.unlink(path).catch(() => { }))
                    .catch(() => { });
                Sound.removeRecordBackListener?.();
            }
        };
    }, [recState]);


    // ── Wave animation ───────────────────────────────────────────────────
    const startWave = () => {
        const animations = waveAnim.map((anim, i) =>
            Animated.loop(
                Animated.sequence([
                    Animated.delay(i * 40),
                    Animated.timing(anim, { toValue: 1, duration: 300, useNativeDriver: true }),
                    Animated.timing(anim, { toValue: 0.3, duration: 300, useNativeDriver: true }),
                ])
            )
        );
        waveLoop.current = Animated.parallel(animations);
        waveLoop.current.start();
    };

    const stopWave = () => {
        waveLoop.current?.stop();
        waveAnim.forEach(a => a.setValue(0.3));
    };

    const fmt = (secs) => {
        const s = Math.floor(secs ?? 0);
        const m = Math.floor(s / 60);
        return `${m}:${(s % 60).toString().padStart(2, '0')}`;
    };


    // ════════════════════════════════════════════════════════════════════
    //  PLAYBACK LOGIC  (order: cleanup → stopSelf → play → pause)
    // ════════════════════════════════════════════════════════════════════

    // ✅ 1. cleanup — no deps on stopSelf/play
    const cleanup = () => {
        Sound.removePlayBackListener?.();
        Sound.removePlaybackEndListener?.();
        activeRef.current = false;
        stopWave();
    };

    // ✅ 2. stopSelf — uses cleanup
    const stopSelf = () => {
        Sound.stopPlayer().catch(() => { });
        cleanup();
        setCurrentSec(0);
        setPlayState('idle');
    };

    // ✅ 3. keep ref in sync every render
    stopSelfRef.current = stopSelf;

    // ✅ 4. normaliseUri helper
    const normaliseUri = (path) => {
        if (!path) return null;
        if (path.startsWith('http://') || path.startsWith('https://')) return path;
        const stripped = path.replace(/^file:\/\//, '');
        return `file://${stripped}`;
    };

    const callVoicePlayedApi = async () => {
        if (!chatId) return;
        try {
            const res = await privateAPI.post(`/chat/voiceChatPlayed/${chatId}`);
            if (res.status === 200) {
                setPlayedIconColor('#00a2e8'); // ✅ only reaches here when !isSender
                onPlayed?.();
            }
        } catch (e) {
            console.warn('[AudioBubble] voiceChatPlayed API error:', e?.message ?? e);
        }
    };



    // ✅ 5. play — uses stopSelfRef, cleanup, normaliseUri
    const play = async () => {
        if (loadError) return;
        setPlayState('loading');

        try {
            if (playState === 'paused') {
                AudioPlayerManager.requestPlay(stopSelfRef.current);
                await new Promise(resolve => setTimeout(resolve, 100));
                await Sound.resumePlayer();
                setPlayState('playing');
                startWave();
                return;
            }

            // Stop any currently playing bubble, wait for native release
            AudioPlayerManager.requestPlay(stopSelfRef.current);
            await new Promise(resolve => setTimeout(resolve, 100));

            const uri = normaliseUri(filePath);
            if (!uri) throw new Error('Invalid file path');

            console.log('[AudioBubble] playing URI:', uri);

            Sound.addPlayBackListener((e) => {
                const pos = e.currentPosition / 1000;
                const dur = e.duration / 1000;
                setCurrentSec(pos);
                if (dur > 0 && totalSec === 0) setTotalSec(dur);
            });

            Sound.addPlaybackEndListener?.(() => {
                cleanup();
                setCurrentSec(0);
                setPlayState('idle');
                AudioPlayerManager.release(stopSelfRef.current);
            });

            await Sound.startPlayer(uri);
            await Sound.setVolume(1.0);
            activeRef.current = true;
            setPlayState('playing');
            startWave();

            if (!onPlayedFiredRef.current) {
                onPlayedFiredRef.current = true;
                // ✅ Only call API + change color if THIS user is the receiver
                if (!isSender) {
                    onPlayed?.();
                    await callVoicePlayedApi();
                }
            }

        } catch (e) {
            console.warn('[AudioBubble] play error:', e?.message ?? e);
            setLoadError(true);
            setPlayState('idle');
            cleanup();
            AudioPlayerManager.release(stopSelfRef.current);
        }
    };

    // ✅ 6. pause — uses stopSelfRef
    const pause = async () => {
        try {
            await Sound.pausePlayer();
            setPlayState('paused');
            stopWave();
            AudioPlayerManager.release(stopSelfRef.current);
        } catch (e) {
            console.warn('[AudioBubble] pause error:', e?.message ?? e);
        }
    };

    const handleToggle = () => {
        if (playState === 'playing') pause();
        else play();
    };


    // ════════════════════════════════════════════════════════════════════
    //  RECORDING LOGIC
    // ════════════════════════════════════════════════════════════════════

    const startRecording = async () => {
        try {
            cancelledRef.current = false;
            setRecSecs(0);

            Sound.addRecordBackListener((e) => {
                setRecSecs(e.currentPosition / 1000);
            });

            const path = await Sound.startRecorder();
            setRecFilePath(path);
            setRecState('recording');
            startWave();
        } catch (e) {
            console.warn('[AudioBubble] startRecording error:', e?.message ?? e);
        }
    };

    const pauseRecording = async () => {
        try {
            await Sound.pauseRecorder();
            setRecState('paused');
            stopWave();
        } catch (e) {
            console.warn('[AudioBubble] pauseRecording error:', e?.message ?? e);
        }
    };

    const resumeRecording = async () => {
        try {
            await Sound.resumeRecorder();
            setRecState('recording');
            startWave();
        } catch (e) {
            console.warn('[AudioBubble] resumeRecording error:', e?.message ?? e);
        }
    };

    const cancelRecording = async () => {
        try {
            cancelledRef.current = true;
            stopWave();
            Sound.removeRecordBackListener?.();

            const path = await Sound.stopRecorder();
            const fileToDel = path ?? recFilePath;

            if (fileToDel) {
                const normalised = fileToDel.replace(/^file:\/\//, '');
                const exists = await RNFS.exists(normalised);
                if (exists) await RNFS.unlink(normalised);
            }

            setRecState('idle');
            setRecSecs(0);
            setRecFilePath(null);
            onCancelRecord?.();
        } catch (e) {
            console.warn('[AudioBubble] cancelRecording error:', e?.message ?? e);
            setRecState('idle');
            setRecSecs(0);
            setRecFilePath(null);
            onCancelRecord?.();
        }
    };

    const stopAndSend = async () => {
        try {
            stopWave();
            Sound.removeRecordBackListener?.();

            const path = await Sound.stopRecorder();
            const finalPath = path ?? recFilePath;
            const finalDuration = recSecs;

            setRecState('stopped');
            onSend?.(finalPath, Math.round(finalDuration));
        } catch (e) {
            console.warn('[AudioBubble] stopAndSend error:', e?.message ?? e);
        }
    };


    // ── Progress (0–1) ───────────────────────────────────────────────────
    const progress = totalSec > 0 ? Math.min(currentSec / totalSec, 1) : 0;

    const displayTime =
        playState === 'idle' || playState === 'loading'
            ? fmt(totalSec)
            : fmt(totalSec - currentSec);

    const iconName =
        playState === 'loading'
            ? 'hourglass-outline'
            : playState === 'playing'
                ? 'pause'
                : 'play';

    const resolvedIconColor =
        (!isSender && playedIconColor)
            ? playedIconColor
            : iconColor ?? (isSender ? '#555' : '#0a5d82');

    const bubbleColor = isSender ? '#e0e0e0' : '#91d8f8'; // ✅ add this back

    // ════════════════════════════════════════════════════════════════════
    //  RENDER — RECORD MODE
    // ════════════════════════════════════════════════════════════════════

    if (recordMode) {
        const isRecording = recState === 'recording';
        const isPaused = recState === 'paused';
        const isIdle = recState === 'idle';

        return (
            <View style={[styles.bubble, styles.recorderBubble]}>

                {/* Cancel button */}
                <Pressable
                    onPress={isIdle ? onCancelRecord : cancelRecording}
                    style={styles.cancelBtn}
                    hitSlop={8}
                >
                    <Ionicons name="close-circle" size={26} color="#e53935" />
                </Pressable>

                {/* Waveform */}
                <View style={styles.middle}>
                    <View style={styles.waveform}>
                        {waveAnim.map((anim, i) => (
                            <Animated.View
                                key={i}
                                style={[
                                    styles.bar,
                                    {
                                        backgroundColor: isRecording ? '#e53935' : '#bbb',
                                        transform: [{
                                            scaleY: isRecording
                                                ? anim
                                                : new Animated.Value(
                                                    [0.4, 0.7, 1, 0.6, 0.9, 0.5, 0.8, 0.4,
                                                        0.7, 0.6, 0.9, 0.5, 0.8, 0.4, 0.7, 0.6,
                                                        0.9, 0.5, 0.8, 0.4][i]
                                                ),
                                        }],
                                    },
                                ]}
                            />
                        ))}
                    </View>

                    <Text style={styles.recTimer}>
                        {isRecording || isPaused ? fmt(recSecs) : '0:00'}
                        {isPaused && (
                            <Text style={styles.pausedLabel}> · Paused</Text>
                        )}
                    </Text>
                </View>

                {/* Pause / Resume */}
                {(isRecording || isPaused) && (
                    <Pressable
                        onPress={isRecording ? pauseRecording : resumeRecording}
                        style={styles.recCtrlBtn}
                        hitSlop={8}
                    >
                        <Ionicons
                            name={isRecording ? 'pause-circle' : 'mic'}
                            size={28}
                            color="#555"
                        />
                    </Pressable>
                )}

                {/* Start recording (idle) */}
                {isIdle && (
                    <Pressable
                        onPress={startRecording}
                        style={styles.recCtrlBtn}
                        hitSlop={8}
                    >
                        <Ionicons name="mic" size={28} color="#e53935" />
                    </Pressable>
                )}

                {/* Send button */}
                {(isRecording || isPaused) && (
                    <Pressable
                        onPress={stopAndSend}
                        style={styles.sendBtn}
                        hitSlop={8}
                    >
                        <Ionicons name="send" size={22} color="#fff" />
                    </Pressable>
                )}
            </View>
        );
    }


    // ════════════════════════════════════════════════════════════════════
    //  RENDER — PLAYBACK MODE
    // ════════════════════════════════════════════════════════════════════

    return (
        <View style={[styles.bubble, { backgroundColor: bubbleColor }]}>
            <Pressable onPress={handleToggle} style={styles.playBtn} hitSlop={8}>
                <Ionicons name={iconName} size={22} color={resolvedIconColor} />
            </Pressable>

            <View style={styles.middle}>
                <View style={styles.waveform}>
                    {waveAnim.map((anim, i) => {
                        const barFilled = progress > i / waveAnim.length;
                        return (
                            <Animated.View
                                key={i}
                                style={[
                                    styles.bar,
                                    {
                                        backgroundColor: barFilled
                                            ? (isSender ? '#555' : '#0a5d82')
                                            : (isSender ? '#bbb' : '#7ec8e3'),
                                        transform: [{
                                            scaleY: playState === 'playing'
                                                ? anim
                                                : new Animated.Value(
                                                    [0.4, 0.7, 1, 0.6, 0.9, 0.5, 0.8, 0.4,
                                                        0.7, 0.6, 0.9, 0.5, 0.8, 0.4, 0.7, 0.6,
                                                        0.9, 0.5, 0.8, 0.4][i]
                                                ),
                                        }],
                                    },
                                ]}
                            />
                        );
                    })}
                </View>

                <View style={styles.progressTrack}>
                    <View
                        style={[
                            styles.progressFill,
                            {
                                width: `${progress * 100}%`,
                                backgroundColor: '#0a5d82',
                            },
                        ]}
                    />
                </View>
            </View>

            <View style={styles.right}>
                <Text style={[styles.duration, { color: '#0a5d82' }]}>
                    {displayTime}
                </Text>
                <View style={styles.footer}>
                    <Text style={styles.timestamp}>{timestamp}</Text>
                    {ticks}
                </View>
            </View>
        </View>
    );
};

export default AudioMessageBubble;


const styles = StyleSheet.create({
    bubble: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 16,
        paddingVertical: 10,
        paddingHorizontal: 10,
        maxWidth: 280,
        minWidth: 200,
        marginVertical: 4,
        gap: 8,
    },
    recorderBubble: {
        backgroundColor: '#f5f5f5',
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    cancelBtn: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
        flexShrink: 0,
    },
    recCtrlBtn: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
        flexShrink: 0,
    },
    sendBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#00a2e8',
        justifyContent: 'center',
        alignItems: 'center',
        flexShrink: 0,
    },
    recTimer: {
        fontSize: 11,
        fontWeight: '600',
        color: '#e53935',
        fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    },
    pausedLabel: {
        fontSize: 10,
        color: '#888',
        fontWeight: '400',
    },
    playBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(0,0,0,0.08)',
        justifyContent: 'center',
        alignItems: 'center',
        flexShrink: 0,
    },
    middle: { flex: 1, gap: 4 },
    waveform: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 28,
        gap: 2,
    },
    bar: { flex: 1, height: 20, borderRadius: 2 },
    progressTrack: {
        height: 2,
        backgroundColor: 'rgba(0,0,0,0.15)',
        borderRadius: 1,
        overflow: 'hidden',
    },
    progressFill: { height: 2, borderRadius: 1 },
    right: {
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        alignSelf: 'stretch',
        flexShrink: 0,
    },
    duration: {
        fontSize: 11,
        fontWeight: '600',
        fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    },
    footer: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    timestamp: { fontSize: 9, color: 'gray' },
});
