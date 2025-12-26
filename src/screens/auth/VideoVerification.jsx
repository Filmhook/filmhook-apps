import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Camera } from 'expo-camera';
import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";
import { useNavigation } from '@react-navigation/native';
import Feather from '@react-native-vector-icons/feather';
import AsyncStorage from '@react-native-async-storage/async-storage';


const VideoVerificationScreen = ({ route }) => {
    // const route = useRoute();
    const navigation = useNavigation();
    const [formData, setFormData] = useState(null);
    const cameraRef = useRef(null);
    const [recording, setRecording] = useState(false);
    const [paused, setPaused] = useState(false);
    const [recordSeconds, setRecordSeconds] = useState(0);
    const [showGuide, setShowGuide] = useState(false);
    const [recordState, setRecordState] = useState('idle');
    const { email, password } = route?.params || {};
    const [cameraType, setCameraType] = useState(Camera.Constants.Type.back);
    const [hasPermission, setHasPermission] = useState(false);

    const openGuide = () => setShowGuide(prev => !prev);

    useEffect(() => {
        (async () => {
            const cam = await Camera.requestCameraPermissionsAsync();
            const mic = await Camera.requestMicrophonePermissionsAsync();
            setHasPermission(
                cam.status === 'granted' && mic.status === 'granted'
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
            prev === Camera.Constants.Type.back
                ? Camera.Constants.Type.front
                : Camera.Constants.Type.back
        );
    };


    const startVideoRecording = async () => {
        if (!cameraRef.current) return;

        setRecordSeconds(0);
        setRecording(true);
        setPaused(false);
        setRecordState('recording');

        try {
            const video = await cameraRef.current.recordAsync({
                maxDuration: 60,
                quality: Camera.Constants.VideoQuality['1080p'],
            });

            const data = {
                uri: video.uri,   // ✅ Expo uses uri, NOT path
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
        } catch (e) {
            console.error('Recording error:', e);
            setRecording(false);
            setRecordState('idle');
        }
    };


    const stopVideoRecording = () => {
        if (cameraRef.current) {
            cameraRef.current.stopRecording();
        }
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
                style={StyleSheet.absoluteFill}
                type={cameraType}
                ratio="16:9"
            />

            <View style={styles.timerContainer}>
                {recording && (
                    <Text style={styles.timerText}>{mm}:{ss}</Text>
                )}
            </View>

            {recording && formData && (
                <View style={styles.recordingDiv} pointerEvents="none">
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

            <View style={styles.bottomBar}>
                <TouchableOpacity
                    onPress={toggleCamera}
                    style={styles.smallBtn}
                    disabled={recordState === 'recording'}
                >
                    <FontAwesome6 name="arrows-rotate" size={30} color="#000" />
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={onRecordPress}
                    style={styles.recordOuter}
                >
                    {recordState === 'idle' && <View style={styles.recordInner1} />}
                    {recordState === 'recording' && <View style={styles.recordInner} />}
                </TouchableOpacity>

                <TouchableOpacity onPress={openGuide} style={styles.smallBtn}>
                    <Feather name="book" size={28} color="#000" />
                </TouchableOpacity>

                {showGuide && (
                    <View style={styles.cardContainer}>
                        {/* guide content unchanged */}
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
