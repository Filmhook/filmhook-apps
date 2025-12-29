import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import {
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { Camera, CameraCapture } from 'react-native-camera-kit';
import { check, PERMISSIONS, RESULTS } from 'react-native-permissions';
import Feather from 'react-native-vector-icons/Feather';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';


const VideoVerificationScreen = ({ route }) => {
    const navigation = useNavigation();
    const [formData, setFormData] = useState(null);
    const cameraRef = useRef(null);
    const [recording, setRecording] = useState(false);
    const [paused, setPaused] = useState(false);
    const [recordSeconds, setRecordSeconds] = useState(0);
    const [showGuide, setShowGuide] = useState(false);
    const [recordState, setRecordState] = useState('idle');
    const { email, password } = route?.params || {};
    const [cameraType, setCameraType] = useState('back');
    const [hasPermission, setHasPermission] = useState(false);

    const openGuide = () => setShowGuide(prev => !prev);

    useEffect(() => {
        (async () => {
            const cam = await check(
                Platform.OS === 'ios'
                    ? PERMISSIONS.IOS.CAMERA
                    : PERMISSIONS.ANDROID.CAMERA
            );
            const mic = await check(
                Platform.OS === 'ios'
                    ? PERMISSIONS.IOS.MICROPHONE
                    : PERMISSIONS.ANDROID.RECORD_AUDIO
            );
            setHasPermission(
                cam === RESULTS.GRANTED && mic === RESULTS.GRANTED
            );
        })();
    }, []);

    useEffect(() => {
        const loadForm = async () => {
            try {
                const stored = await AsyncStorage.getItem('@fh_audition_form');
                if (stored) {
                    const parsed = JSON.parse(stored);
                    console.log('Loaded form data:', parsed);
                    setFormData(JSON.parse(stored));
                }
            } catch (e) {
                console.log('Error loading form data:', e);
            }
        };

        loadForm();
        let interval = null;
        if (recording && !paused) {
            interval = setInterval(() => {
                setRecordSeconds(prev => prev + 1);
            }, 1000);
        } else if ((!recording || paused) && interval) {
            clearInterval(interval);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [recording, paused]);

    if (!hasPermission) {
        return (
            <View style={styles.cameraBox}>
                <Text>Camera permission required</Text>
            </View>
        );
    }

    const toggleCamera = () => {
        setCameraType(prev =>
            prev === 'back'
                ? 'front'
                : 'back'
        );
    };

    const onVideoRecorded = async (videoPath) => {
        const data = {
            uri: videoPath,
            durationSec: recordSeconds,
        };

        await AsyncStorage.setItem(
            'lastRecordedVideo',
            JSON.stringify(data)
        );

        setRecording(false);
        setRecordState('idle');

        navigation.navigate('RetakePage', {
            videoUri: data.uri,
            userId: route.params.userId,
            email,
            password,
        });
    };

    const startVideoRecording = () => {
        setRecordSeconds(0);
        setRecording(true);
        setPaused(false);
        setRecordState('recording');
    };

    const stopVideoRecording = () => {
        setRecording(false);
        setRecordState('idle');
    };

    const onRecordPress = () => {
        if (recordState === 'idle') {
            startVideoRecording();
        } else if (recordState === 'recording') {
            stopVideoRecording();
        }
    };

    const mm = String(Math.floor(recordSeconds / 60)).padStart(2, '0');
    const ss = String(recordSeconds % 60).padStart(2, '0');

    return (
        <View style={styles.container}>
            <Camera
                ref={cameraRef}
                style={[StyleSheet.absoluteFill]}
                cameraType={cameraType}
                focusMode="on"
            />

            {recording && (
                <CameraCapture
                    style={StyleSheet.absoluteFill}
                    cameraType={cameraType}
                    video={true}
                    audio={true}
                    maxDuration={60}
                    onVideoRecorded={onVideoRecorded}
                />
            )}

            {/* Top timer placeholder */}
            <View style={styles.timerContainer}>
                {recording && (
                    <Text style={styles.timerText}>{mm}:{ss}</Text>
                )}
            </View>

            {recording && formData && (
                <View
                    style={styles.recordingDiv}
                >
                    <Text style={styles.formText}>
                        Hello, I'm {formData.name} from {formData.country}.
                    </Text>
                    <Text style={styles.formText1}>
                        I work in {formData.industry} as a {formData.profession} specialized in {formData.subProfession},
                        and I have {formData.experience} years of experience.
                    </Text>
                    <Text style={styles.verificationText}>
                        My verification code is [{formData.verificationCode}].
                    </Text>
                </View>
            )}

            {/* Bottom buttons */}
            <View style={styles.bottomBar}>
                <TouchableOpacity onPress={toggleCamera} style={styles.smallBtn}>
                    <FontAwesome6 name="arrows-rotate" size={30} color="#000" />
                </TouchableOpacity>

                <TouchableOpacity onPress={onRecordPress} style={styles.recordOuter}>
                    {recordState === 'idle' && (
                        <View style={styles.recordInner1} />
                    )}

                    {recordState === 'recording' && (
                        <View style={styles.recordInner} />
                    )}

                    {recordState === 'finished' && (
                        <View style={styles.tickContainer}>
                            <Text style={styles.tickText}>✓</Text>
                        </View>
                    )}
                </TouchableOpacity>

                <TouchableOpacity onPress={openGuide} style={styles.smallBtn}>
                    <Feather name="book" size={28} color="#000" />
                </TouchableOpacity>
                {showGuide && (
                    <View style={styles.cardContainer}>
                        <Text style={styles.cardTitle}>Capture all three requirements</Text>

                        {/* Location */}
                        <View style={styles.row}>
                            <MaterialIcons name="location-on" size={24} color="#000" style={styles.icon} />
                            <View>
                                <Text style={styles.itemTitle}>Location</Text>
                                <Text style={styles.itemSub}>Street sign</Text>
                            </View>
                        </View>

                        {/* Code */}
                        <View style={styles.row}>
                            <MaterialIcons name="keyboard" size={24} color="#000" style={styles.icon} />
                            <View>
                                <Text style={styles.itemTitle}>Code</Text>
                                <Text style={styles.itemSub}>4 digit verification OTP</Text>
                            </View>
                        </View>

                        {/* Proof of management */}
                        <View style={styles.row}>
                            <MaterialIcons name="keyboard-voice" size={24} color="#000" style={styles.icon} />
                            <View>
                                <Text style={styles.itemTitle}>Proof Of Management</Text>
                                <Text style={styles.itemSub}>
                                    Record a short video stating your identity, role, experience, verification code
                                </Text>
                            </View>
                        </View>
                    </View>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'black'
    },
    cameraBox: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    timerContainer: {
        position: 'absolute',
        top: 40,
        alignSelf: 'center',
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 20,
    },
    recordingDiv: {
        position: 'absolute',
        top: 80,
        left: 16,
        right: 16,
        padding: 12,
        borderRadius: 8,
        backgroundColor: 'rgba(0,0,0,0.6)',
        zIndex: 10,
        elevation: 10,
    },
    formText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center'
    },
    formText1: {
        color: '#fff',
        fontSize: 14,
        textAlign: 'center',
        marginTop: 4
    },
    timerText: { color: '#fff', fontWeight: 'bold' },
    cardContainer: {
        position: 'absolute',
        bottom: 130,
        left: 20,
        right: 20,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
    },
    verificationText: {
        color: '#fff',
        fontSize: 14,
        textAlign: 'center',
        marginTop: 4
    },
    bottomBar: {
        position: 'absolute',
        bottom: 30,
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    smallBtn: {
        width: 70,
        height: 70,
        backgroundColor: '#fff',
        borderRadius: 35,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 7,
    },
    recordOuter: {
        width: 85,
        height: 85,
        backgroundColor: '#FF3B30',
        borderRadius: 42.5,
        borderWidth: 5,
        borderColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 10,
    },
    recordInner: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#660000',
    },
    recordInner1: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#fff',
    },

});

export default VideoVerificationScreen;
