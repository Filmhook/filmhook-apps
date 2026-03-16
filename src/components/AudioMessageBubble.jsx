import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import Sound from 'react-native-nitro-sound';
import RNFS from 'react-native-fs';  // ✅ NEW: needed to delete cancelled recording
import privateAPI from '../api/privateAPI';


/**
 * WhatsApp-style audio message bubble — with recording + cancel support.
 *
 * Props:
 *   filePath        — remote URL or local file:// URI  (playback mode)
 *   duration        — optional pre-known duration in seconds
 *   isSender        — bool, controls bubble colour
 *   timestamp       — formatted string e.g. "3:45 PM"
 *   ticks           — ReactNode (checkmark icons)
 *   iconColor       — optional override for the play/pause icon color
 *   onPlayed        — optional callback fired once when receiver starts playing
 *   chatId          — required to call /chat/voiceChatPlayed/:chatId
 *
 *   -- Recording props (pass these to enable record mode) --
 *   recordMode      — bool: if true, renders a recorder instead of a player
 *   onSend          — (filePath: string, durationSec: number) => void
 *   onCancelRecord  — () => void  — called after cancel is confirmed & file deleted
 */
const AudioMessageBubble = ({
    // ── playback props ───────────────────────────────────────────────────
    filePath,
    duration: initialDuration,
    isSender,
    timestamp,
    ticks,
    iconColor,
    onPlayed,
    chatId,
    // ── recording props ──────────────────────────────────────────────────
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
    const cancelledRef = useRef(false); // ✅ tracks whether stop was a cancel


    // ── Cleanup on unmount ───────────────────────────────────────────────
    useEffect(() => {
        return () => {
            if (activeRef.current) {
                Sound.stopPlayer().catch(() => { });
                Sound.removePlayBackListener();
                Sound.removePlaybackEndListener?.();
            }
            waveLoop.current?.stop();
            // Safety: if unmounted mid-recording, stop & clean up
            if (recState === 'recording' || recState === 'paused') {
                Sound.stopRecorder()
                    .then((path) => RNFS.unlink(path).catch(() => { }))
                    .catch(() => { });
                Sound.removeRecordBackListener();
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
    //  RECORDING LOGIC
    // ════════════════════════════════════════════════════════════════════

    const startRecording = async () => {
        try {
            cancelledRef.current = false;
            setRecSecs(0);

            Sound.addRecordBackListener((e) => {
                setRecSecs(e.currentPosition / 1000);
            });

            const path = await Sound.startRecorder(); // returns file URI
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

    /**
     * ✅ CANCEL RECORDING
     * Stops the recorder, deletes the temp file, then notifies the parent.
     * No file is sent — the recording is fully discarded.
     */
    const cancelRecording = async () => {
        try {
            cancelledRef.current = true;            // mark as cancelled before stopRecorder
            stopWave();
            Sound.removeRecordBackListener();

            const path = await Sound.stopRecorder(); // must stop before deleting
            const fileToDel = path ?? recFilePath;

            if (fileToDel) {
                const normalised = fileToDel.replace(/^file:\/\//, '');
                const exists = await RNFS.exists(normalised);
                if (exists) await RNFS.unlink(normalised);
            }

            setRecState('idle');
            setRecSecs(0);
            setRecFilePath(null);
            onCancelRecord?.();                     // ✅ tell parent bubble was cancelled
        } catch (e) {
            console.warn('[AudioBubble] cancelRecording error:', e?.message ?? e);
            // Still reset UI even if file deletion fails
            setRecState('idle');
            setRecSecs(0);
            setRecFilePath(null);
            onCancelRecord?.();
        }
    };

    /**
     * Stop recording and hand the file off to the parent via onSend.
     */
    const stopAndSend = async () => {
        try {
            stopWave();
            Sound.removeRecordBackListener();

            const path = await Sound.stopRecorder();
            const finalPath = path ?? recFilePath;
            const finalDuration = recSecs;

            setRecState('stopped');
            onSend?.(finalPath, Math.round(finalDuration)); // ✅ parent handles upload + bubble creation
        } catch (e) {
            console.warn('[AudioBubble] stopAndSend error:', e?.message ?? e);
        }
    };


    // ════════════════════════════════════════════════════════════════════
    //  PLAYBACK LOGIC  (unchanged)
    // ════════════════════════════════════════════════════════════════════

    const callVoicePlayedApi = async () => {
        if (!chatId) return;
        try {
            const res = await privateAPI.post(`/chat/voiceChatPlayed/${chatId}`);
            if (res.status === 200) {
                setPlayedIconColor('#00a2e8');
                onPlayed?.();
            }
        } catch (e) {
            console.warn('[AudioBubble] voiceChatPlayed API error:', e?.message ?? e);
        }
    };

    const play = async () => {
        if (loadError) return;
        setPlayState('loading');

        try {
            if (playState === 'paused') {
                await Sound.resumePlayer();
                setPlayState('playing');
                startWave();
                return;
            }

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
            });

            const uri =
                filePath.startsWith('file://') || filePath.startsWith('http')
                    ? filePath
                    : `file://${filePath}`;

            await Sound.startPlayer(uri);
            await Sound.setVolume(1.0);
            activeRef.current = true;
            setPlayState('playing');
            startWave();

            if (!onPlayedFiredRef.current) {
                onPlayedFiredRef.current = true;
                onPlayed?.();
                await callVoicePlayedApi();
            }
        } catch (e) {
            console.warn('[AudioBubble] play error:', e?.message ?? e);
            setLoadError(true);
            setPlayState('idle');
            cleanup();
        }
    };

    const pause = async () => {
        try {
            await Sound.pausePlayer();
            setPlayState('paused');
            stopWave();
        } catch (e) {
            console.warn('[AudioBubble] pause error:', e?.message ?? e);
        }
    };

    const cleanup = () => {
        Sound.removePlayBackListener?.();
        Sound.removePlaybackEndListener?.();
        activeRef.current = false;
        stopWave();
    };

    const handleToggle = () => {
        if (playState === 'playing') pause();
        else play();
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
        playedIconColor
        ?? iconColor
        ?? (isSender ? '#333' : '#0a5d82');

    const bubbleColor = isSender ? '#e0e0e0' : '#91d8f8';


    // ════════════════════════════════════════════════════════════════════
    //  RENDER — RECORD MODE
    // ════════════════════════════════════════════════════════════════════

    if (recordMode) {
        const isRecording = recState === 'recording';
        const isPaused = recState === 'paused';
        const isIdle = recState === 'idle';

        return (
            <View style={[styles.bubble, styles.recorderBubble]}>

                {/* ── Cancel button ──────────────────────────────────────── */}
                <Pressable
                    onPress={isIdle ? onCancelRecord : cancelRecording}
                    style={styles.cancelBtn}
                    hitSlop={8}
                >
                    <Ionicons name="close-circle" size={26} color="#e53935" />
                </Pressable>

                {/* ── Waveform (animates while recording) ───────────────── */}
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

                    {/* Recording timer */}
                    <Text style={styles.recTimer}>
                        {isRecording || isPaused ? fmt(recSecs) : '0:00'}
                        {isPaused && (
                            <Text style={styles.pausedLabel}> · Paused</Text>
                        )}
                    </Text>
                </View>

                {/* ── Pause / Resume while recording ────────────────────── */}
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

                {/* ── Start recording (idle state) ──────────────────────── */}
                {isIdle && (
                    <Pressable
                        onPress={startRecording}
                        style={styles.recCtrlBtn}
                        hitSlop={8}
                    >
                        <Ionicons name="mic" size={28} color="#e53935" />
                    </Pressable>
                )}

                {/* ── Send button (only once recording has started) ─────── */}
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
    //  RENDER — PLAYBACK MODE  (original, unchanged)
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
                                backgroundColor: isSender ? '#555' : '#0a5d82',
                            },
                        ]}
                    />
                </View>
            </View>

            <View style={styles.right}>
                <Text style={[styles.duration, { color: isSender ? '#555' : '#0a5d82' }]}>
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
    // ── recorder-specific overrides ──────────────────────────────────────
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
    // ── shared ───────────────────────────────────────────────────────────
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
