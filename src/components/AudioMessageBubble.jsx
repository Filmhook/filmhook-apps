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
import privateAPI from '../api/privateAPI';

/**
 * WhatsApp-style audio message bubble.
 *
 * Props:
 *   filePath        — remote URL or local file:// URI
 *   duration        — optional pre-known duration in seconds
 *   isSender        — bool, controls bubble colour
 *   timestamp       — formatted string e.g. "3:45 PM"
 *   ticks           — ReactNode (checkmark icons)
 *   iconColor       — optional override for the play/pause icon color
 *                     (pass '#00a2e8' once receiver has played the message)
 *   onPlayed        — optional callback fired once when receiver starts playing
 *                     (used to call /chat/voiceChatPlayed/:chatId)
 *   chatId          — ✅ NEW: required to call /chat/voiceChatPlayed/:chatId
 */
const AudioMessageBubble = ({
    filePath,
    duration: initialDuration,
    isSender,
    timestamp,
    ticks,
    iconColor,
    onPlayed,
    chatId,       // ✅ NEW
}) => {
    const [playState, setPlayState] = useState('idle'); // idle | loading | playing | paused
    const [currentSec, setCurrentSec] = useState(0);
    const [totalSec, setTotalSec] = useState(initialDuration ?? 0);
    const [loadError, setLoadError] = useState(false);
    const [playedIconColor, setPlayedIconColor] = useState(null); // ✅ NEW: turns 'red' on API success

    const waveAnim = useRef([...Array(20)].map(() => new Animated.Value(0.3))).current;
    const waveLoop = useRef(null);
    const activeRef = useRef(false);
    const onPlayedFiredRef = useRef(false); // ensures the API fires only once

    // ── Cleanup on unmount ───────────────────────────────────────────────
    useEffect(() => {
        return () => {
            if (activeRef.current) {
                Sound.stopPlayer().catch(() => {});
                Sound.removePlayBackListener();
                Sound.removePlaybackEndListener?.();
            }
            waveLoop.current?.stop();
        };
    }, []);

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

    // ── Seconds → m:ss ──────────────────────────────────────────────────
    const fmt = (secs) => {
        const s = Math.floor(secs ?? 0);
        const m = Math.floor(s / 60);
        return `${m}:${(s % 60).toString().padStart(2, '0')}`;
    };

    // ── ✅ NEW: Call /chat/voiceChatPlayed/:chatId, set icon red on success ──
    const callVoicePlayedApi = async () => {
        if (!chatId) return;
        try {
            const res = await privateAPI.post(`/chat/voiceChatPlayed/${chatId}`, {
            });
            if (res.ok) {
                setPlayedIconColor('red'); // ✅ switch icon to red on success
            } else {
                console.warn('[AudioBubble] voiceChatPlayed API returned:', res.status);
            }
        } catch (e) {
            console.warn('[AudioBubble] voiceChatPlayed API error:', e?.message ?? e);
        }
    };

    // ── Play ─────────────────────────────────────────────────────────────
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

            // ✅ Fire once — only for receivers (parent passes onPlayed only for !isSender)
            if (!onPlayedFiredRef.current) {
                onPlayedFiredRef.current = true;
                onPlayed?.();              // notify parent
                await callVoicePlayedApi(); // hit the API → sets icon red on success
            }
        } catch (e) {
            console.warn('[AudioBubble] play error:', e?.message ?? e);
            setLoadError(true);
            setPlayState('idle');
            cleanup();
        }
    };

    // ── Pause ────────────────────────────────────────────────────────────
    const pause = async () => {
        try {
            await Sound.pausePlayer();
            setPlayState('paused');
            stopWave();
        } catch (e) {
            console.warn('[AudioBubble] pause error:', e?.message ?? e);
        }
    };

    // ── Stop / cleanup ───────────────────────────────────────────────────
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

    // ── Display time ─────────────────────────────────────────────────────
    const displayTime =
        playState === 'idle' || playState === 'loading'
            ? fmt(totalSec)
            : fmt(totalSec - currentSec);

    // ── Icon ─────────────────────────────────────────────────────────────
    const iconName =
        playState === 'loading'
            ? 'hourglass-outline'
            : playState === 'playing'
            ? 'pause'
            : 'play';

    // ✅ Priority: API-success red → iconColor prop → original defaults
    const resolvedIconColor =
        playedIconColor              // 'red' once API call succeeds
        ?? iconColor                 // prop override (e.g. '#00a2e8')
        ?? (isSender ? '#333' : '#0a5d82'); // original default

    const bubbleColor = isSender ? '#e0e0e0' : '#91d8f8';

    return (
        <View style={[styles.bubble, { backgroundColor: bubbleColor }]}>
            {/* Play/Pause button */}
            <Pressable onPress={handleToggle} style={styles.playBtn} hitSlop={8}>
                <Ionicons name={iconName} size={22} color={resolvedIconColor} />
            </Pressable>

            {/* Waveform + progress bar */}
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
                                        transform: [
                                            {
                                                scaleY:
                                                    playState === 'playing'
                                                        ? anim
                                                        : new Animated.Value(
                                                              [0.4, 0.7, 1, 0.6, 0.9, 0.5, 0.8, 0.4,
                                                               0.7, 0.6, 0.9, 0.5, 0.8, 0.4, 0.7, 0.6,
                                                               0.9, 0.5, 0.8, 0.4][i]
                                                          ),
                                            },
                                        ],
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

            {/* Right column: time + ticks */}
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
