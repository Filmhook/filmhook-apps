import { Entypo } from '@react-native-vector-icons/entypo';
import Feather from '@react-native-vector-icons/feather';
import FontAwesome from '@react-native-vector-icons/fontawesome';
import Ionicons from '@react-native-vector-icons/ionicons';
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';
import { useFocusEffect, useRoute } from '@react-navigation/native';
import React, { useCallback, useContext, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, Image, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import Video from 'react-native-video';
import PublicAPI from '../../api/publicAPI';
import { Pressable, ScrollView, Text, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';


const RetakePage = ({ navigation }) => {
    const [expanded, setExpanded] = useState(true);
    const route = useRoute();

    const videoUri = route.params?.videoUri;
    const [posterImages, setPosterImages] = useState([]);

    const userId = route.params?.userId;
    const email = route.params?.email;
    const password = route.params?.password;
    const fromInsideApp = route.params?.fromInsideApp;
    const videoSource = videoUri ? { uri: videoUri } : null;
    const [isFinishing, setIsFinishing] = useState(false);
    const { color } = useContext(ThemeContext)
    const [isUploading, setIsUploading] = useState(false);
    const toggleExpanded = () => {
        setExpanded(prev => !prev);
    };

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
            setIsUploading(true);

            await PublicAPI.post(
                '/industryUser/saveOneMinuteVideo',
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
        } finally {
            setIsUploading(false);
        }
    };

    const pickImage = () => {
        const options = {
            mediaType: 'photo',
            selectionLimit: 0,
            quality: 1,
        };

        launchImageLibrary(options, (response) => {
            if (response.didCancel) {
                console.log('User cancelled');
            } else if (response.errorCode) {
                console.log('Error:', response.errorMessage);
            } else if (response.assets) {
                setPosterImages(response.assets);
                console.log('Selected Images:', response.assets);
            }
        });
    };

    const saveMoviePosters = async (userId) => {
        try {
            if (!posterImages?.length) {
                Alert.alert('Please select posters');
                return false;
            }

            const formData = new FormData();
            formData.append('userId', String(userId));

            posterImages.forEach((image, index) => {
                formData.append('moviePoster', {
                    uri: image.uri.startsWith('file://')
                        ? image.uri
                        : `file://${image.uri}`,
                    type: image.type ?? 'image/jpeg',
                    name: image.fileName ?? `poster_${index}.jpg`,
                });
            });

            const response = await PublicAPI.post(
                '/industryUser/saveMoviePosts',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            console.log('Upload Success:', response.data);
            return true;
        } catch (error) {
            console.log('Upload Error:', error.response?.data || error.message);
            return false;
        }
    };

    const handleFinish = async () => {
        setIsFinishing(true);

        await uploadOneMinuteVideo();
        await saveMoviePosters(userId);

        if (fromInsideApp) {
            navigation.replace('Tabbar');
        } else {
            navigation.navigate('SignUpThree', {
                userType: 'Industry',
                userId,
                email,
                password,
            });
        }

        setIsFinishing(false);
    };

    return (
        <KeyboardAvoidingView
            style={styles.keyboardContainerStyle}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
            <ScrollView>
                <View style={styles.retakeContainer}>
                    <Text style={styles.verifyText}>Verify</Text>
                    <Text style={styles.verifyText2}>You've almost finished</Text>
                    <Text style={styles.uploadVideotext}>Confirm that you've captured all requirements in your recording, then upload your video.</Text>
                    <View style={styles.header}>
                        <Pressable style={styles.header} onPress={toggleExpanded}>
                            <Text style={styles.headerText}>Capture all three requirements</Text>
                            <Feather
                                name="chevron-up"
                                size={20}
                                color={color}
                                style={{ transform: [{ rotate: expanded ? '0deg' : '180deg' }] }}
                            />
                        </Pressable>
                    </View>

                    {expanded && (
                        <>
                            <View style={styles.item}>
                                <FontAwesome name="map-marker" size={20} color={color} style={styles.icon} />
                                <View style={styles.textWrap}>
                                    <Text style={styles.title}>Show your studio environment</Text>
                                    <Text style={styles.desc}>
                                        Equipment, lights, backdrops or your permanent studio sign
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.item}>
                                <Feather name="calendar" size={20} color={color} style={styles.icon} />
                                <View style={styles.textWrap}>
                                    <Text style={styles.title}>Mention the 4-digit code (OTP)</Text>
                                    <Text style={styles.desc}>
                                        Say the code that appears on your screen while you are recording
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.item}>
                                <MaterialDesignIcons name="key-variant" size={20} color={color} style={styles.icon} />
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
                            <Feather name="info" size={14} color="#1a90ff" />
                        </View>
                        <Text style={styles.infoText}>
                            Your video will only be used for verification and abuse prevention purposes.
                        </Text>
                    </View>

                    <View style={styles.buttonContainer}>
                        <TouchableOpacity style={styles.retakeBtn} onPress={() => navigation.navigate("VideoVerificationPage")}>
                            <Ionicons name='reload' color='#fff' size={20} />
                            <Text style={styles.retakeText}>Retake</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.retakeBtn}
                            onPress={uploadOneMinuteVideo}
                            disabled={isUploading}
                        >
                            {isUploading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <>
                                    <Entypo name="circular-graph" color="#fff" size={20} />
                                    <Text style={styles.retakeText}>Upload</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.moviePosterText}>Upload Your Released Movie Poster</Text>
                    <TouchableOpacity
                        style={styles.uploadPhotoContainer}
                        onPress={pickImage}
                        activeOpacity={0.7}
                    >
                        <Image source={Images.pixelcut_export} style={styles.uploadImg} />
                        <Text style={styles.uploadPhotoText}>Upload Posters</Text>
                    </TouchableOpacity>

                    {/* Show Selected Images Below */}
                    <View style={styles.picsBox}>
                        {posterImages.map((item, index) => (
                            <Image
                                key={index}
                                source={{ uri: item.uri }}
                                style={styles.imagesBox}
                                resizeMode="cover"
                            />
                        ))}
                    </View>

                    <TouchableOpacity
                        style={styles.submitButton}
                        onPress={() => saveMoviePosters(userId)}
                    >
                        <Text style={styles.saveMoviePoster}>
                            Save Movie Posters
                        </Text>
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
                            onPress={handleFinish}
                            style={styles.finishBtn2}
                        >
                            {isFinishing ?
                                (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <Text
                                        style={styles.finishText}
                                    >
                                        Finish
                                    </Text>
                                )
                            }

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
        marginTop: 5,
        marginBottom: 10,
    },
    uploadVideotext: {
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
    },
    desc: {
        fontSize: 14,
        marginTop: 2,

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
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 5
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
    picsBox: {
        flexDirection: 'row', flexWrap: 'wrap', marginTop: 15
    },
    imagesBox: {
        width: 100,
        height: 100,
        borderRadius: 10,
        marginRight: 10,
        marginBottom: 10,
    },
    saveMoviePoster: {
        color: '#fff', fontWeight: 'bold'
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

})