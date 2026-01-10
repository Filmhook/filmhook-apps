import { StyleSheet, ScrollView, Text, View, Pressable, Image, Alert, Platform, TouchableOpacity } from 'react-native'
import React, { useContext, useState } from 'react'
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { ThemeContext } from '../../../theme/ThemeProvider';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Images } from '../../../../src/constants/assetsImports';
import Entypo from 'react-native-vector-icons/Entypo';
import Video from 'react-native-video';
import { useRoute } from '@react-navigation/native';
import axios from 'axios';
import { launchImageLibrary } from 'react-native-image-picker';


const RetakePage = ({ navigation }) => {
    const { backgroundColor } = useContext(ThemeContext)
    const [expanded, setExpanded] = useState(true);
    const route = useRoute();

    const videoUri = route.params?.videoUri;
    const [photoUri, setPhotoUri] = useState(null);
    const userId = route.params?.userId;
    const email = route.params?.email;
    console.log('Email is:', email);
    const password = route.params?.password;
    console.log('Password: ', password)
    console.log('User ID.......', userId)
    const videoSource = videoUri ? { uri: videoUri } : null;

    const toggleExpanded = () => {
        setExpanded(prev => !prev);
    };

    const uploadOneMinuteVideo = async () => {
        if (!videoUri || !userId) {
            Alert.alert('Error', 'Video or User ID missing');
            return;
        }

        const finalUri =
            videoUri.startsWith('file://') ? videoUri : `file://${videoUri}`;

        const formData = new FormData();
        formData.append('userId', String(userId));
        formData.append('oneMinuteVideos', {
            uri: finalUri,
            name: 'video.mp4',
            type: 'video/mp4',
        });

        try {
             await axios.post(
                'https://filmhookapps.com/industryUser/saveOneMinuteVideo',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            Alert.alert('Success', 'Video uploaded successfully');
        } catch (err) {
            console.log('UPLOAD ERROR FULL:', err);
            Alert.alert('Upload Error', err.message);
        }
    };

    const pickImage = () => {
        const options = {
            mediaType: 'photo',
            maxWidth: 300,
            maxHeight: 300,
            quality: 1,
        };

        launchImageLibrary(options, (response) => {
            if (response.assets && response.assets[0]) {
                const imageUri = response.assets[0].uri;
                setPhotoUri(imageUri);
                console.log('Image URI:', imageUri);
            }
        });


    };


    return (
        <KeyboardAvoidingView
            style={styles.keyboardContainerStyle}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
            <ScrollView style={{ backgroundColor }}>
                <View style={styles.retakeContainer}>
                    <Text style={styles.verifyText}>Verify</Text>
                    <Text style={styles.verifyText2}>You've almost finished</Text>
                    <Text style={styles.uploadVideotext}>Confirm that you've captured all requirements in your recording, then upload your video.</Text>
                    <View style={styles.header}>
                        <Pressable style={styles.header} onPress={toggleExpanded}>
                            <Text style={styles.headerText}>Capture all three requirements</Text>
                            <Icon
                                name="chevron-up"
                                size={20}
                                color="#000"
                                style={{ transform: [{ rotate: expanded ? '0deg' : '180deg' }] }}
                            />
                        </Pressable>
                    </View>

                    {/* OPTIONS UNDER HEADER */}
                    {expanded && (
                        <>
                            <View style={styles.item}>
                                <Icon name="map-marker" size={20} color="#000" style={styles.icon} />
                                <View style={styles.textWrap}>
                                    <Text style={styles.title}>Show your studio environment</Text>
                                    <Text style={styles.desc}>
                                        Equipment, lights, backdrops or your permanent studio sign
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.item}>
                                <Icon name="calendar-text" size={20} color="#000" style={styles.icon} />
                                <View style={styles.textWrap}>
                                    <Text style={styles.title}>Mention the 4-digit code (OTP)</Text>
                                    <Text style={styles.desc}>
                                        Say the code that appears on your screen while you are recording
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.item}>
                                <Icon name="key-variant" size={20} color="#000" style={styles.icon} />
                                <View style={styles.textWrap}>
                                    <Text style={styles.title}>Access staff-only areas</Text>
                                    <Text style={styles.desc}>
                                        Unlock entrance or operate cash register
                                    </Text>
                                </View>
                            </View>
                        </>
                    )}

                    <View style={styles.videoContainer}>
                        {videoSource ? (
                            <Video
                                source={videoSource} 
                                style={styles.videoPlayer} 
                                resizeMode="contain"
                                controls={true}
                                paused={false} 
                            />
                        ) : (
                            <View style={styles.videoPlaceholder}>
                                <Text style={styles.videoLoadingText}>Video Loading...</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.infoContainer}>
                        <View style={styles.infoIconWrap}>
                            <Entypo name="info" size={14} color="#1a90ff" />
                        </View>
                        <Text style={styles.infoText}>
                            Your video will only be used for verification and abuse prevention purposes.
                        </Text>
                    </View>

                    <View style={styles.buttonContainer}>
                        <TouchableOpacity style={styles.retakeBtn}>
                            <Ionicons name='reload' color='#fff' size={20} />
                            <Text style={styles.retakeText}>Retake</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.retakeBtn} onPress={uploadOneMinuteVideo}>
                            <Entypo name='circular-graph' color='#fff' size={20} />
                            <Text style={styles.retakeText}>Upload</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.moviePosterText}>Upload Your Released Movie Poster</Text>
                    <TouchableOpacity
                        style={[
                            styles.uploadPhotoContainer,
                            photoUri && styles.uploadPhotoContainerWithImage
                        ]}
                        onPress={pickImage}
                        activeOpacity={0.7}
                    >
                        {photoUri ? (
                            <Image
                                source={{ uri: photoUri }}
                                style={StyleSheet.absoluteFillObject}
                                resizeMode="cover"
                            />
                        ) : (
                            <>
                                <Image source={Images.pixelcut_export} style={styles.uploadImg} />
                                <Text style={styles.uploadPhotoText}>Upload Photo</Text>
                            </>
                        )}

                        {photoUri && (
                            <TouchableOpacity
                                style={[
                                    styles.changePhotoOverlay,
                                ]}
                                onPress={pickImage}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.changePhotoText}>Change Photo</Text>
                            </TouchableOpacity>
                        )}
                    </TouchableOpacity>

                    <View
                        style={styles.importantNote}
                    >
                        <Text
                            style={styles.importantNoteText}
                        >
                            Important & Note Status
                        </Text>

                        <Text
                            style={styles.noteText}
                        >
                            <Text style={styles.noteBoldText}>"Note: </Text>
                            We will review your submitted documentation and verify your profile
                            within 1–5 working days. If the criteria are not fully met, your
                            profile will still remain live as a standard{' '}
                            <Text style={styles.noteBoldText}>PUBLIC USER</Text>.
                        </Text>
                    </View>

                    <View style={styles.finishBtn}>
                        <TouchableOpacity
                            activeOpacity={0.7}
                            onPress={() =>
                                navigation.navigate('SignUpThree', {
                                    userType: 'Industry',
                                    userId,
                                    email,
                                    password,
                                })
                            }
                            style={styles.finishBtn2}
                        >
                            <Text
                                style={styles.finishText}
                            >
                                Finish
                            </Text>
                        </TouchableOpacity>

                    </View>

                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    )
}

export default RetakePage

const styles = StyleSheet.create({
    keyboardContainerStyle: {
        flex: 1
    },
    retakeContainer: {
        marginHorizontal: 30
    },
    verifyText: {
        color: '#00a2e8',
        fontSize: 20,
        textAlign: 'center',
        marginTop: 10,
        textDecorationLine: 'underline',
        fontWeight: 'bold'
    },
    verifyText2: {
        fontSize: 20,
        color: 'black',
        marginTop: 5,
        marginBottom: 10,
    },
    uploadVideotext: {
        color: 'black',
        marginBottom: 10
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    headerText: {
        fontSize: 16,
        fontWeight: '600',
        color: 'black',
    },
    videoContainer: {
        width: '100%',
        height: 400,
        marginTop: 10,
        marginBottom: 5
    },
    item: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginTop: 6,
    },
    icon: {
        marginRight: 8,
        marginTop: 2,
    },
    textWrap: {
        flex: 1,
    },
    title: {
        fontSize: 15,
        fontWeight: '600',
        color: 'black'
    },
    desc: {
        fontSize: 14,
        marginTop: 2,
        color: 'black'
    },
    finishBtn: {
        // marginHorizontal: 8,
        marginTop: 12,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        marginBottom: 30
    },
    finishBtn2: {
        backgroundColor: '#00a2e8',
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 15,
        width: '100%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    finishText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10
    },
    retakeBtn: {
        backgroundColor: '#00a2e8',
        paddingHorizontal: 20,
        paddingVertical: 6,
        textAlign: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        columnGap: 2,
        borderRadius: 5,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    retakeText: {
        color: 'white',
        fontSize: 16
    },
    moviePosterText: {
        color: 'black',
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 5
    },
    infoBox: {
        flexDirection: 'row',
        borderRadius: 10,
        paddingVertical: 10,
        textAlign: 'left',

    },
    uploadPhotoContainer: {
        marginHorizontal: 40,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 50,
        borderColor: '#9e9e9e',
        borderWidth: 1,
        marginTop: 10,
        borderRadius: 5,
    },
    uploadImg: {
        width: 25,
        height: 25
    },
    uploadPhotoText: {
        fontSize: 15
    },
    infoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 5,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#d9e0e6',
        marginTop: 10
    },
    infoIconWrap: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 1,
        borderColor: '#1a90ff',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    infoText: {
        flex: 1,
        fontSize: 14,
        color: '#333',
    },
    videoPlayer: {
        width: '100%',
        height: '100%',
    },
    videoPlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#333',
    },
    videoLoadingText: {
        color: '#fff'
    },
    changePhotoOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1
    },
    importantNote: {
        backgroundColor: '#f5f5f5',
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 4,
        marginTop: 10,
    },
    importantNoteText: {
        color: 'black',
        fontWeight: '700',
        fontSize: 16,
        marginBottom: 4,
    },
    noteText: {
        fontSize: 14,
        color: '#333',
        lineHeight: 17,
    },
    noteBoldText: {
        fontWeight: 700
    },
    changePhotoText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center', // ✅ Ensures full visibility
    },
    uploadPhotoContainerWithImage: {
        justifyContent: 'center',
        alignItems: 'center',
    },

})