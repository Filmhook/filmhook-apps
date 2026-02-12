import AsyncStorage from '@react-native-async-storage/async-storage';
import FontAwesome from '@react-native-vector-icons/fontawesome';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
// import { Camera, useCameraDevice, useCameraPermission, useMicrophonePermission } from 'react-native-vision-camera';
// import { Camera, useCameraDevice, useCameraPermission, useMicrophonePermission } from 'react-native-vision-camera';
import { Text, TouchableOpacity, View } from '../../components/themed';
// import { Camera, useCameraDevice } from 'react-native-vision-camera';


const VideoVerificationScreen = ({ route }) => {
    const navigation = useNavigation();
    const [formData, setFormData] = useState(null);
    const [position, setPosition] = useState('back');
    // const device = useCameraDevice(position);
    const cameraRef = useRef(null);
    const [recording, setRecording] = useState(false);
    const [paused, setPaused] = useState(false);
    const [recordSeconds, setRecordSeconds] = useState(0);
    const [showGuide, setShowGuide] = useState(false);
    const [recordState, setRecordState] = useState('idle');
    const { email, password } = route?.params || {};

    const openGuide = () => setShowGuide(prev => !prev);

    // useEffect(() => {
    //     (async () => {
    //         const cameraPermission = await Camera.requestCameraPermission();
    //         const micPermission = await Camera.requestMicrophonePermission();
    //         console.log('Permissions:', cameraPermission, micPermission);
    //     })();
    // }, []);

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
    }, []);

    // const { hasPermission: hasCameraPermission, requestPermission: requestCameraPermission } = useCameraPermission();
    // const { hasPermission: hasMicPermission, requestPermission: requestMicPermission } = useMicrophonePermission();
    // const device = useCameraDevice(position);

    // useEffect(() => {
    //     (async () => {
    //         if (!hasCameraPermission) await requestCameraPermission();
    //         if (!hasMicPermission) await requestMicPermission();
    //     })();
    // });

    // if (!hasCameraPermission || !hasMicPermission || !device) {
    //     return (
    //         <View style={styles.mainContainer}>
    //             <Text style={styles.noCamera}>Loading camera…</Text>
    //         </View>
    //     );
    // }

    // if (device == null) {
    //     return (
    //         <View style={styles.noCameraBox}>
    //             <Text>No camera device</Text>
    //         </View>
    //     );
    // }


    const startVideoRecording = () => {
        if (!cameraRef.current) return;

        try {

        try {

        try {

        try {

            setRecordSeconds(0);
            setRecording(true);
            setPaused(false);
            setRecordState('recording');
            // setSavedVideoData(null);
            setRecordSeconds(0);
            setRecording(true);
            setPaused(false);
            setRecordState('recording');
            // setSavedVideoData(null);

            cameraRef.current.startRecording({
                onRecordingFinished: async video => {
                    setRecording(false);
                    setPaused(false);
            cameraRef.current.startRecording({
                onRecordingFinished: async video => {
                    setRecording(false);
                    setPaused(false);

                    const data = {
                        path: video.path,
                        durationSec: recordSeconds,
                    };
                    const data = {
                        path: video.path,
                        durationSec: recordSeconds,
                    };


                    await AsyncStorage.setItem(
                        'lastRecordedVideo',
                        JSON.stringify(data),
                    );
                    await AsyncStorage.setItem(
                        'lastRecordedVideo',
                        JSON.stringify(data),
                    );

                    console.log('Video recorded:', data.path);
                    console.log('Video recorded:', data.path);

                    setRecordState('idle');
                    navigation.navigate('RetakePage', {
                        videoUri: data.path,
                        userId: route.params.userId,
                        email,
                        password
                    });
                },
                onRecordingError: error => {
                    setRecording(false);
                    setPaused(false);
                    setRecordState('idle');
                    // setSavedVideoData(null);
                    console.error('record error', error);
                },
            });
        } catch (e) {
            console.error('Start recording failed:', e);
            setRecordState('idle');
        }

                    setRecordState('idle');
                    navigation.navigate('RetakePage', {
                        videoUri: data.path,
                        userId: route.params.userId,
                        email,
                        password
                    });
                },
                onRecordingError: error => {
                    setRecording(false);
                    setPaused(false);
                    setRecordState('idle');
                    // setSavedVideoData(null);
                    console.error('record error', error);
                },
            });
        } catch (e) {
            console.error('Start recording failed:', e);
            setRecordState('idle');
        }

                    setRecordState('idle');
                    navigation.navigate('RetakePage', {
                        videoUri: data.path,
                        userId: route.params.userId,
                        email,
                        password
                    });
                },
                onRecordingError: error => {
                    setRecording(false);
                    setPaused(false);
                    setRecordState('idle');
                    // setSavedVideoData(null);
                    console.error('record error', error);
                },
            });
        } catch (e) {
            console.error('Start recording failed:', e);
            setRecordState('idle');
        }

                    setRecordState('idle');
                    navigation.navigate('RetakePage', {
                        videoUri: data.path,
                        userId: route.params.userId,
                        email,
                        password
                    });
                },
                onRecordingError: error => {
                    setRecording(false);
                    setPaused(false);
                    setRecordState('idle');
                    // setSavedVideoData(null);
                    console.error('record error', error);
                },
            });
        } catch (e) {
            console.error('Start recording failed:', e);
            setRecordState('idle');
        }

    };


    const stopVideoRecording = async () => {
        if (!cameraRef.current) return;
        await cameraRef.current.stopRecording();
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
        <View style={styles.mainContainer}>
           {/* <Camera
                ref={cameraRef}
                style={[StyleSheet.absoluteFill]}
                device={device}
                isActive={true}
                video={true}
                audio={true}
            />  */}

            {/* Top timer placeholder */}
            <View style={styles.timerContainer}>
                {recording && (
                    <Text style={styles.timerText}>{mm}:{ss}</Text>
                )}
            </View>

            {recording && formData && (
                <View
                    style={styles.formContainer}
                >
                    <Text style={styles.textOne}>
                        Hello, I'm {formData.name} from {formData.country}.
                    </Text>
                    <Text style={styles.textTwo}>
                        I work in {formData.industry} as a {formData.profession} specialized in {formData.subProfession},
                        and I have {formData.experience} years of experience.
                    </Text>
                    <Text style={styles.textTwo}>
                        My verification code is [{formData.verificationCode}].
                    </Text>
                </View>
            )}



            {/* Bottom buttons */}
            <View style={styles.bottomBar}>
                <TouchableOpacity
                    // onPress={toggleCamera}
                    style={styles.smallBtn}>
                    <FontAwesome name="arrows-rotate" size={30} color="#000" />
                </TouchableOpacity>

                <TouchableOpacity onPress={onRecordPress} style={styles.recordOuter}>
                    {recordState === 'idle' && (
                        <View style={styles.recordInner1} />
                    )}

                    {recordState === 'recording' && (
                        <View style={styles.recordInner2} />
                    )}

                    {recordState === 'finished' && (
                        <View style={styles.tickContainer}>
                            <Text style={styles.tickText}>✓</Text>
                        </View>
                    )}
                </TouchableOpacity>



                <TouchableOpacity onPress={openGuide} style={styles.smallBtn}>
                    <Ionicons name="book" size={28} color="#000" />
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
    mainContainer: {
        flex: 1,
        backgroundColor: 'black'
    },
    formContainer: {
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
    textOne: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center'
    },
    textTwo: {
        color: '#fff',
        fontSize: 14,
        textAlign: 'center',
        marginTop: 4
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
    cardTitle: { fontWeight: 'bold', fontSize: 16, marginBottom: 8, color: 'black' },
    row: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 10,
        columnGap: 5,
    },
    itemTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: 'black'
    },
    itemSub: {
        fontSize: 12,
        color: '#555',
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
    recordInner1: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#fff'
    },
    recordInner2: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#660000'
    },
    tickContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#00C851',
        justifyContent: 'center',
        alignItems: 'center',
    },
    tickText: {
        color: '#fff',
        fontSize: 32,
        fontWeight: 'bold',
    },
    noCamera: {
        color: '#fff'
    }
    noCamera: {
        color: '#fff'
    }

});

export default VideoVerificationScreen;