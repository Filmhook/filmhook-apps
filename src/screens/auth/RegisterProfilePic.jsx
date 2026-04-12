import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';
import { Feather } from '@react-native-vector-icons/feather';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useContext, useState } from 'react';
import { Alert, BackHandler, Image, Platform, StyleSheet, ToastAndroid } from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import PublicAPI from '../../api/publicAPI';
import { ScrollView, Text, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';

const RegisterProfilePic = ({ route }) => {
    const {
        userType = 'public',
        email = '',
        password = '',
        userId: paramUserId
    } = route?.params || {};
    const label = userType === 'industry' ? 'Industry User' : 'Public User';
    const navigation = useNavigation();
    const [coverUri, setCoverUri] = useState(null);
    const [profileUri, setProfileUri] = useState(null);
    const [profilePic, setProfilePic] = useState(null);
    const [coverPics, setCoverPics] = useState([]);
    const [showCover, setShowCover] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const { color } = useContext(ThemeContext)

    const pickCoverImage = () => {
        ImagePicker.openPicker({
            multiple: true,
            cropping: true,
            compressImageQuality: 0.6,
            compressImageMaxWidth: 1200,
            compressImageMaxHeight: 630,
            mediaType: 'photo',
        })
            .then(images => {
                setCoverPics(images);
                setCoverUri(images[0]?.path || null);
            })
            .catch(error => {
                console.log('Cover picker error:', error);
            });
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


    const pickProfileImage = () => {
        ImagePicker.openPicker({
            cropping: true,
            cropperCircleOverlay: true,
            compressImageQuality: 0.6,
            compressImageMaxWidth: 800,
            compressImageMaxHeight: 800,
            mediaType: 'photo',
        })
            .then(image => {
                setProfilePic(image);
                setProfileUri(image.path);
            })
            .catch(error => {
                console.log('Profile picker error:', error);
            });
    };

    const onSkipCover = () => {
        setShowCover(false);
    };

    const onSkipProfile = () => {
        navigation.replace('Tabbar');
    };
    const uploadPhotos = async () => {
        if (!paramUserId) {
            Alert.alert('Error', 'User ID missing');
            return;
        }

        setIsLoading(true);
        try {
            // PROFILE
            if (profilePic) {
                const profileData = new FormData();
                profileData.append('userId', String(paramUserId));
                profileData.append('profilePhoto.files', {
                    uri: Platform.OS === 'android' ? profilePic.path : profilePic.path,
                    type: profilePic.mime || 'image/jpeg',
                    name: profilePic.path.split('/').pop() || 'profile.jpg',
                });
                profileData.append('profilePhoto.description', 'Profile Pic');

                await PublicAPI.post('/user/saveProfilePhotos', profileData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
            }

            // COVER
            if (coverPics.length > 0) {
                const coverData = new FormData();
                coverData.append('userId', String(paramUserId));

                coverPics.forEach((pic, index) => {
                    coverData.append('coverPhoto.files', {
                        uri: Platform.OS === 'android' ? pic.path : pic.path,
                        type: pic.mime || 'image/jpeg',
                        name: pic.path.split('/').pop() || `cover_${index}.jpg`,
                    });
                });

                coverData.append('coverPhoto.description', 'Cover Photos');

                await PublicAPI.post('/user/saveCoverPhotos', coverData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
            }

            Alert.alert('Success', 'Your Account Created Successfully');
            await loginUser();
        } catch (err) {
            console.log('UPLOAD ERROR object:', JSON.stringify(err, null, 2));
            Alert.alert('Upload Failed', 'Network issue or large image size');
        } finally {
            setIsLoading(false);
        }
    };


    const loginUser = async () => {
        try {
            const token = await messaging().getToken();
            const processedEmail = email.trim().endsWith('@gmail.com') ? email.trim() : `${email.trim()}@gmail.com`;

            const response = await PublicAPI.post('/user/login', {
                email: processedEmail,
                password: password,
                firebaseDeviceToken: token,
            });

            const { id, username, profilePic: resProfilePic, filmHookCode, mobileNo, livingPlace, userType: resUserType, review } = response.data;

            const storageItems = [
                ['token', response.data.token],
                ['jwt', response.data.jwt],
                ['mail', response.data.email],
                ['id', id.toString()],
                ['userId', id.toString()],
                ['profilePic', resProfilePic || ''],
                ['fcmToken', token],
                ['username', username],
                ['FhCode', filmHookCode],
                ['mobileNumber', mobileNo || ''],
                ['livingPlace', livingPlace || ''],
                ['userType', resUserType],
                ['review', review.toString()]
            ];

            await AsyncStorage.multiSet(storageItems);

            // await loginCallInvitation(id.toString(), username, navigation, resProfilePic);
            ToastAndroid.show('Login Successful', ToastAndroid.SHORT);
            navigation.navigate('Tabbar')

        } catch (error) {
            console.log('Login failed:', error);
            throw error;
        }
    };


    return (
        <ScrollView>
            <View style={styles.container}>
                <View style={styles.formContainer}>
                    <View
                        style={styles.header}>
                        <View style={styles.headerImgContainer}>
                            <Image style={styles.headerImg} source={Images.Film_hook_old} resizeMode="cover" />
                        </View>
                        <View style={styles.userTypeContainer}>
                            <Text style={styles.labelText}>{label}</Text>
                        </View>
                    </View>

                    <View style={styles.mainContainer}>
                        <Text style={styles.textOne}>Set Your Profile Photos</Text>
                        <Text style={styles.textTwo}>Add a personal touch to your profile. You can change it anytime.</Text>

                        <View style={styles.group}>
                            <View style={styles.group1}>
                                <MaterialIcons
                                    name="account-circle"
                                    size={23}
                                    color={color}
                                />
                                <Text style={styles.coverPicText}>Cover Pic</Text>
                            </View>
                            <TouchableOpacity onPress={onSkipCover} activeOpacity={0.7}>
                                <Text style={styles.skipText}>Skip</Text>
                            </TouchableOpacity>
                        </View>

                        {showCover && (
                            <TouchableOpacity style={styles.coverContainer} onPress={pickCoverImage}>
                                {coverUri ? (
                                    <Image
                                        style={styles.coverSelectedPic}
                                        source={{ uri: coverUri }}
                                    />
                                ) : (
                                    <Image
                                        style={styles.coverPic}
                                        source={Images.Film_hook_old}
                                    />
                                )}
                                <TouchableOpacity
                                    style={styles.cameraTouchable}
                                    onPress={pickCoverImage}
                                >
                                    <Image style={styles.camera} source={Images.cameralight} />
                                </TouchableOpacity>
                            </TouchableOpacity>
                        )}

                        <View style={styles.group}>
                            <View style={styles.group1}>
                                <MaterialIcons
                                    name="account-circle"
                                    size={23}
                                    color={color}
                                />
                                <Text style={styles.profilePicText}>
                                    Profile Pic
                                </Text>
                            </View>
                            <TouchableOpacity onPress={onSkipProfile}>
                                <Text
                                    style={styles.skipText2}
                                >
                                    Skip
                                </Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.profileContainer}>
                            <TouchableOpacity onPress={pickProfileImage} activeOpacity={0.8}>
                                <Image
                                    style={
                                        profileUri ? styles.profileSelectedPic : styles.profilePic
                                    }
                                    source={
                                        profileUri
                                            ? { uri: profileUri }
                                            : Images.profile3d
                                    }
                                />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={pickProfileImage} style={styles.profileCamera}>
                                <Image style={styles.profileCamera} source={Images.cameralight} />
                            </TouchableOpacity>
                        </View>


                        <View style={styles.uploadContainer}>
                            <TouchableOpacity
                                onPress={uploadPhotos}
                                style={styles.nextButton}
                                disabled={isLoading}
                            >
                                <Text style={styles.loadingText}>
                                    {isLoading ? 'Uploading...' : 'Save & Continue'}
                                </Text>
                            </TouchableOpacity>

                        </View>
                        <TouchableOpacity
                            onPress={() => navigation.goBack()}
                            activeOpacity={0.7}
                            style={styles.backBtn}
                        >
                            <Feather name="arrow-left" size={28} color="#00a2e8" style={styles.arrowIcon} />
                            <Text style={styles.backText}>
                                Back
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </ScrollView>
    )
}

export default RegisterProfilePic

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.22,
        shadowRadius: 3.80,
        elevation: 4,
        width: '100%',
        justifyContent: 'center',
        paddingTop: 16
    },
    arrowIcon: {
        marginRight: 5
    },
    backBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10
    },
    backText: {
        color: '#00a2e8',
        fontWeight: 'bold',
        fontSize: 15
    },
    headerImgContainer: {
        height: responsiveHeight(15),
        width: '100%',
        marginBottom: responsiveHeight(5),
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerImg: {
        height: responsiveHeight(14),
        width: responsiveWidth(85)
    },
    userTypeContainer: {
        position: 'absolute',
        top: '80%',
        right: '10%',
        width: '100%',
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
    },
    labelText: {
        fontSize: responsiveFontSize(1.8),
        fontWeight: '600',
        color: '#00A2E8',
    },
    mainContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 0
    },
    textOne: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#00a2e8',
        marginTop: 5
    },
    uploadContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: responsiveHeight(3.5)
    },
    textTwo: {
        fontSize: 12
    },
    formContainer: {
        width: '100%',
        borderRadius: responsiveWidth(5),
        justifyContent: 'center',
        alignItems: 'center',
    },
    group: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        paddingHorizontal: 25,
        marginTop: 20,
    },
    coverSelectedPic: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    profileSelectedPic: {
        width: 200,
        height: '100%',
        resizeMode: 'cover',
    },
    group1: {
        flexDirection: 'row',
        alignItems: 'center',
        columnGap: 5,
    },
    profilePicText: {
        fontSize: 18,
        fontWeight: 'bold'
    },
    skipText2: {
        fontSize: 18,
        color: '#00a2e8',
        fontWeight: 'bold',
        textDecorationLine: 'underline',
    },
    coverPicText: {
        fontSize: 18,
        fontWeight: 'bold'
    },
    skipText: {
        fontSize: 18,
        color: '#00a2e8',
        fontWeight: 'bold',
        textDecorationLine: 'underline'
    },
    nextButton: {
        backgroundColor: '#00A2E8',
        borderRadius: responsiveWidth(2),
        justifyContent: 'center',
        alignItems: 'center',
        height: responsiveHeight(4.5),
        width: responsiveWidth(45),
        borderWidth: responsiveWidth(0.1),
        borderColor: '#00A2E8',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
        zIndex: 10
    },
    loadingText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: responsiveFontSize(2)
    },
    coverContainer: {
        width: 410,
        height: 180,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: 'gray',
        backgroundColor: 'white',
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    coverPic: {
        width: 350,
        height: 130,
        resizeMode: 'cover',
        opacity: 0.3,
    },
    camera: {
        position: 'absolute',
        width: 35,
        height: 35,
        right: 0,
        bottom: -10
    },
    cameraTouchable: {
        position: 'absolute',
        bottom: 10,
        right: 10,
        padding: 8,
    },
    profileContainer: {
        width: 211,
        height: 211,
        borderRadius: 20,
        borderWidth: 5,
        borderColor: '#e0e0e0',
        backgroundColor: 'white',
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
        marginTop: 10
    },
    profilePic: {
        width: 186,
        height: 186,
        resizeMode: 'cover',
        opacity: 0.3,
    },
    profileCamera: {
        position: 'absolute',
        width: 35,
        height: 35,
        right: 10,
        bottom: 0,
        left:43
    }
})