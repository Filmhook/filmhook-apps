import AsyncStorage from '@react-native-async-storage/async-storage';
import Feather from '@react-native-vector-icons/feather';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { BackHandler, Dimensions, Image, PermissionsAndroid, Platform, StyleSheet } from 'react-native';
import { launchCamera } from 'react-native-image-picker';
import { Text, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
const { width, height } = Dimensions.get('window');

const VideoVerificationScreen = ({ route, navigation }) => {
    // const navigation = useNavigation();
    const [formData, setFormData] = useState(null);
    const [position, setPosition] = useState('front');
    const [showGuide, setShowGuide] = useState(false);

    const { email, password, userId, fromInsideApp } = route?.params || {};

    useFocusEffect(
        useCallback(() => {
            const onBackPress = () => {
                navigation.goBack();
                return true;
            };

            const subscription = BackHandler.addEventListener(
                'hardwareBackPress',
                onBackPress
            );

            return () => subscription.remove();
        }, [navigation])
    );

    useEffect(() => {
        const loadForm = async () => {
            try {
                const stored = await AsyncStorage.getItem('@fh_audition_form');
                if (stored) {
                    setFormData(JSON.parse(stored));
                }
            } catch (e) {
                console.log('Error loading form data:', e);
            }
        };
        loadForm();
    }, []);

    const toggleCamera = () => {
        setPosition(prev => (prev === 'back' ? 'front' : 'back'));
    };
    const requestCameraPermission = async () => {
        if (Platform.OS === 'android') {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.CAMERA,
                    {
                        title: 'Camera Permission',
                        message: 'FilmHook needs access to your camera for video verification',
                        buttonPositive: 'OK',
                    }
                );

                return granted === PermissionsAndroid.RESULTS.GRANTED;
            } catch (err) {
                console.warn(err);
                return false;
            }
        }
        return true;
    };
    const startRecording = async () => {

        const hasPermission = await requestCameraPermission();
        if (!hasPermission) {
            console.log("Camera permission denied");
            return;
        }

        const result = await launchCamera({
            mediaType: 'video',
            cameraType: position,
            videoQuality: 'high',
            durationLimit: 60,
            saveToPhotos: false,
        });

        if (result.didCancel) {
            console.log('User cancelled recording');
            return;
        }

        if (result.errorCode) {
            console.log('Camera error:', result.errorMessage);
            return;
        }

        const video = result.assets?.[0];
        if (!video?.uri) return;

        const videoData = {
            path: video.uri,
            durationSec: video.duration,
        };

        await AsyncStorage.setItem(
            'lastRecordedVideo',
            JSON.stringify(videoData),
        );

        navigation.navigate('RetakePage', {
            videoUri: video.uri,
            userId,
            email,
            password,
            fromInsideApp
        });
    };

    return (
        <View style={styles.mainContainer}>
            <View style={styles.instructionContainer}>
                <Text style={styles.instructionTitle}>
                    Video Verification – Instructions to Industry User
                </Text>
                <Text style={styles.instructionSub}>
                    Please record a clear video and read the text exactly as shown below.
                </Text>
                <Text style={styles.instructionSub}>
                    Make sure your face is clearly visible and your voice is audible.
                </Text>
            </View>
            <View style={styles.imageContainer}>
                <Image
                    source={Images.self}
                    style={styles.selfImage}
                    resizeMode="contain"
                />
            </View>

            <View style={styles.bg}>
                <Text style={styles.heading}>
                    Required Introduction for the 1-Minute Video Submission please say in below content in video
                </Text>
                {/* <View style={styles.iconContainer}>
                    <Image
                        source={Images.introduce_yourself}
                        style={styles.selfImage}
                        resizeMode="contain"
                    />
                </View> */}
            </View>

            {formData && (
                <View style={styles.formContainer}>
                    <Text style={styles.textOne}>
                        Hello, I'm {formData.name} from {formData.country}.
                    </Text>
                    <Text style={styles.textTwo}>
                        I work in {formData.industry} as a {formData.profession}
                        {formData.subProfessio
                            ? ` specialized in ${formData.subProfession}`
                            : ''}
                        , with {formData.experience} years of experience.
                    </Text>
                    <Text style={styles.textTwo}>
                        My verification code is [{formData.verificationCode}].
                    </Text>
                </View>
            )}

            <View style={styles.bottomBar}>
                {/* Toggle Camera */}
                <TouchableOpacity onPress={toggleCamera} style={styles.smallBtn}>
                    <Feather name="refresh-ccw" size={28} color="#000" />
                </TouchableOpacity>

                {/* Record Button */}
                <TouchableOpacity onPress={startRecording} style={styles.recordOuter}>
                    <View style={styles.recordInner} >
                        <Text style={styles.start}>Start</Text>
                    </View>
                </TouchableOpacity>

                {/* Guide */}
                <TouchableOpacity
                    onPress={() => setShowGuide(prev => !prev)}
                    style={styles.smallBtn}
                >
                    <Ionicons name="book" size={28} color="#000" />
                </TouchableOpacity>
            </View>

            {/* GUIDE CARD */}
            {showGuide && (
                <View style={styles.cardContainer}>
                    <Text style={styles.cardTitle}>Capture all three requirements</Text>

                    <View style={styles.row}>
                        <MaterialIcons name="location-on" size={22} color="#000" />
                        <Text style={styles.itemSub}>Show a nearby street/location sign</Text>
                    </View>

                    <View style={styles.row}>
                        <MaterialIcons name="keyboard" size={22} color="#000" />
                        <Text style={styles.itemSub}>Say your 4-digit verification code</Text>
                    </View>

                    <View style={styles.row}>
                        <MaterialIcons name="keyboard-voice" size={22} color="#000" />
                        <Text style={styles.itemSub}>
                            Introduce yourself, role & experience clearly
                        </Text>
                    </View>
                </View>
            )}
        </View>
    );
};

export default VideoVerificationScreen;

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: 'black',
        paddingBottom: 120,
    },

    instructionContainer: {
        marginTop: 40,
        marginHorizontal: 16,
        padding: 14,
        borderRadius: 10,
        backgroundColor: 'rgba(255,255,255,0.08)',
    },

    instructionTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 6,
    },

    instructionSub: {
        color: '#ddd',
        fontSize: 15,
        textAlign: 'center',
        lineHeight: 20,
    },

    imageContainer: {
        width: width * 0.9,
        height: height * 0.22,
        alignSelf: 'center',
        marginTop: 16,
        backgroundColor: "transparent"
    },

    heading: {
        color: '#ddd',
        fontSize: 18,
        textAlign: 'center',
        marginVertical: 16,
        fontWeight: '900',
    },

    selfImage: {
        width: '100%',
        height: '100%',
    },
    formContainer: {
        marginHorizontal: 16,
        padding: 14,
        borderRadius: 8,
        backgroundColor: 'rgba(0,0,0,0.6)',
    },

    textOne: {
        color: '#ddd',
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
    },

    textTwo: {
        color: '#ddd',
        fontSize: 14,
        textAlign: 'center',
        marginTop: 6,
        fontWeight: "800"
    },

    bottomBar: {
        position: 'absolute',
        bottom: 20,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        alignItems: 'center',
    },

    smallBtn: {
        width: 64,
        height: 64,
        backgroundColor: '#fff',
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 7,
    },

    recordOuter: {
        width: 82,
        height: 82,
        backgroundColor: 'green',
        borderRadius: 41,
        borderWidth: 5,
        borderColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 10,
    },

    recordInner: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },

    start: {
        fontSize: 16,
        fontWeight: '600',
    },

    cardContainer: {
        position: 'absolute',
        bottom: 120,
        left: 16,
        right: 16,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
    },

    cardTitle: {
        fontWeight: 'bold',
        fontSize: 16,
        marginBottom: 10,
        color: 'black',
    },

    row: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
        columnGap: 8,
    },

    itemSub: {
        fontSize: 13,
        color: '#333',
        flex: 1,
    },
    bg: {
        backgroundColor: "transparent"
    }
});