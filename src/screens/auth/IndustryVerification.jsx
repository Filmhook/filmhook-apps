import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@react-native-vector-icons/feather';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, FlatList, Image, KeyboardAvoidingView, Modal, Platform, StyleSheet } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import PublicAPI from '../../api/publicAPI';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';

const IndustryVerification = ({ navigation }) => {
    const route = useRoute();
    // const navigation = useNavigation();
    const [docType, setDocType] = useState(null);
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState(null);
    const [industry, setIndustry] = useState(null);
    const [selectedDocument, setSelectedDocument] = useState(null);
    const [selectedMedia, setSelectedMedia] = useState([]);
    const [verificationCode, setVerificationCode] = useState(null);
    const [name, setName] = useState('');
    const [experience, setExperience] = useState('');
    const [formComplete, setFormComplete] = useState(false);
    const [pickerItems, setPickerItems] = useState([]);
    const [platform, setPlatform] = useState(null);
    const [openDoc, setOpenDoc] = useState(false)
    const [platformItems, setPlatformItems] = useState([]);
    const [, setPlatformData] = useState([]);
    const [, setOriginalPlatformData] = useState([]);
    const [profession, setProfession] = useState(null);
    const [professionData, setProfessionData] = useState([]);
    const [, setOriginalProfessionData] = useState([]);
    const [subProfession, setSubProfession] = useState(null);
    const { userId: paramUserId, email, password, fromInsideApp } = route?.params || {};
    const [subProfessionData, setSubProfessionData] = useState([]);
    const [, setOriginalSubProfessionData] = useState([]);
    const [country, setCountry] = useState(null);
    const [countryItems, setCountryItems] = useState([]);
    const [countryData, setCountryData] = useState([]);
    const [countryModalVisible, setCountryModalVisible] = useState(false);
    const [industryModalVisible, setIndustryModalVisible] = useState(false);
    const [platformModalVisible, setPlatformModalVisible] = useState(false);
    const [professionModalVisible, setProfessionModalVisible] = useState(false);
    const [subProfessionModalVisible, setSubProfessionModalVisible] = useState(false);
    const isMediaUploading = false;
    const [isMediaSaving, setIsMediaSaving] = useState(false);
    const maxLimit = value === 'skills' ? 5 : 1;
    const [isDocumentSaving, setIsDocumentSaving] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isMediaSaved, setIsMediaSaved] = useState(false);
    const [isDocumentSaved, setIsDocumentSaved] = useState(false);
    const [isAlertVisible, setIsAlertVisible] = useState(false)
    const isStep1Valid = useMemo(() => {
        if (!value) return false;
        if (value === 'unionCard') return selectedMedia?.length === 1;
        return value === 'skills' && selectedMedia.length === 5;
    }, [value, selectedMedia]);

    const [items, setItems] = useState([
        { label: 'Working Image/Video', value: 'skills' },
        { label: 'Valid Union Card', value: 'unionCard' },
    ]);

    const [docTypeItems, setDocTypeItems] = useState([
        { label: 'PAN Card', value: 'pan' },
        { label: 'Aadhar Card', value: 'aadhar' },
        { label: 'Passport', value: 'passport' },
        { label: 'Driving License', value: 'dl' },
        { label: 'Voter ID', value: 'voter' },
    ]);

    useEffect(() => {
        const backAction = () => {
            if (isAlertVisible) {
                setIsAlertVisible(false);
                return true;
            }
            return false;
        };

        const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
        return () => backHandler.remove();
    }, [isAlertVisible]);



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



    const isStep2Valid = useMemo(() => {
        return !!docType && !!selectedDocument;
    }, [docType, selectedDocument]);

    useEffect(() => {
        const fetchIndustries = async () => {
            try {
                const response = await PublicAPI.post('/industryUser/getDetails', {
                    industries: 1,
                });

                const industries = response.data.industries.map(industry => ({
                    id: industry.industryId,
                    name: industry.industryName,
                    logo: industry.logo_file_path,
                    countryLogo: industry.country_logo_file_path,
                    code: industry.code,
                }));

                const mappedForPicker = industries.map(item => ({
                    label: item.name,
                    value: item.id,
                }));

                setPickerItems(mappedForPicker);
            } catch (error) {
                console.error('Error fetching industries:', error);
            }
        };

        fetchIndustries();
    }, []);

    const fetchPlatformData = async () => {
        try {
            const response = await PublicAPI.post('/industryUser/getDetails', {
                platforms: 1,
            });

            const platformData = response.data.platform
                .filter(platform => (
                    platform.platformName !== 'SHOOTING LOCATIONS' &&
                    platform.platformName !== 'MARKET'
                ))
                .map(platform => ({
                    id: platform.platformId,
                    name: platform.platformName,
                    logo: platform.logo_file_path,
                }));

            setPlatformData(platformData);
            setOriginalPlatformData(platformData);

            const itemsForPicker = platformData.map(item => ({
                label: item.name,
                value: item.id,
            }));
            setPlatformItems(itemsForPicker);
        } catch (error) {
            console.error('Error fetching platform data:', error);
        }
    };

    useEffect(() => {
        fetchPlatformData();
    }, []);

    const fetchProfessionData = async platformId => {
        try {
            const response = await PublicAPI.post('/Film/getProfessionMapList', {
                platformId: platformId,
            });

            if (response.status === 200) {
                const professions = response.data.professionMapList.map(item => ({
                    label: item.professionName,
                    value: item.filmProfessionId,
                }));
                setProfessionData(professions);
                setOriginalProfessionData(professions);
            } else {
                console.log(
                    'Error fetching dropdown data: Invalid status code',
                    response.status,
                );
            }
        } catch (error) {
            console.log('Error fetching dropdown data:', error);
        }
    };

    useEffect(() => {
        if (platform) {
            fetchProfessionData(platform);
            setProfession(null);
        }
    }, [platform]);

    const fetchSubProfessionData = async professionIds => {
        try {
            const promises = professionIds.map(async professionId => {
                const response = await PublicAPI.post('/Film/getProfessionList', {
                    filmProfesssionId: professionId,
                });

                if (response.status === 200) {
                    const list = response.data.subProfessions || [];

                    return list.map(item => ({
                        label: item.subProfessionName,
                        value: item.subProfessionId,
                        name: item.subProfessionName,
                        professionId,
                    }));
                }
                console.log('Error fetching sub-profession data:', response.status);
                return [];
            });

            const result = await Promise.all(promises);
            const flatList = result.flat();

            setSubProfessionData(flatList);
            setOriginalSubProfessionData(flatList);
        } catch (error) {
            console.log('Error fetching sub-profession data:', error);
        }
    };


    useEffect(() => {
        if (profession) {
            fetchSubProfessionData([profession]);
            setSubProfession(null);
        }
    }, [profession]);



    const fetchCountries = async () => {
        try {
            const response = await PublicAPI.get('/masterData/getCountries');

            const countries = response.data.data.map(item => ({
                id: item.id,
                code: item.code,
                name: item.name,
                description: item.description,
                logo: item.logo,
                filePath: item.filePath,
            }));

            setCountryData(countries);

            const itemsForPicker = countries.map(item => ({
                label: item.name,
                value: Number(item.id)
            }));
            setCountryItems(itemsForPicker);
        } catch (error) {
            console.error('Error fetching countries:', error);
        }
    };

    useEffect(() => {
        fetchCountries();
    }, []);

    // const openCamera = async () => {
    //     try {
    //         const remaining = maxLimit - selectedMedia.length;

    //         if (remaining <= 0) {
    //             Alert.alert('Limit Reached', `You can only upload ${maxLimit} file(s).`);
    //             return;
    //         }

    //         const res = await launchCamera({
    //             mediaType: value === 'unionCard' ? 'photo' : 'mixed',
    //             videoQuality: 'medium',
    //             durationLimit: 60,
    //             saveToPhotos: true,
    //         });

    //         if (res?.assets?.length > 0) {
    //             setSelectedMedia(prev => [...prev, ...res.assets]);
    //         }

    //     } catch (error) {
    //         console.log('CAMERA ERROR:', error);
    //         Alert.alert('Error', 'Camera failed to open');
    //     }
    // };

    const openPhotoCamera = async () => {
        try {
            const res = await launchCamera({
                mediaType: 'photo',
                quality: 0.8,
                saveToPhotos: true,
            });

            if (res?.assets?.length > 0) {
                setSelectedMedia(prev => [...prev, ...res.assets]);
            }
        } catch (error) {
            console.log('PHOTO CAMERA ERROR:', error);
        }
    };


    const openVideoCamera = async () => {
        try {
            const res = await launchCamera({
                mediaType: 'video',
                videoQuality: 'medium',
                durationLimit: 60,
                saveToPhotos: true,
            });

            if (res?.assets?.length > 0) {
                setSelectedMedia(prev => [...prev, ...res.assets]);
            }
        } catch (error) {
            console.log('VIDEO CAMERA ERROR:', error);
        }
    };


    const pickDocument = async () => {
        if (!docType) {
            Alert.alert('Document Type Required', 'Please select a document type first.');
            return;
        }

        const options = {
            mediaType: 'photo',
            selectionLimit: 1,
            includeBase64: false,
        };

        launchImageLibrary(options, (response) => {
            if (response.didCancel) {
                console.log('Image picker cancelled');
                return;
            }

            if (response.errorCode) {
                console.log('ImagePicker Error:', response.errorMessage);
                return;
            }

            if (response.assets && response.assets[0]) {
                const file = response.assets[0];

                setSelectedDocument({
                    uri: file.uri,
                    name: file.fileName || 'image.jpg',
                    type: file.type || 'image/jpeg',
                    size: file.fileSize || 0,
                });

                const code = Math.floor(1000 + Math.random() * 9000);
                setVerificationCode(code);

                console.log(
                    'Selected image:',
                    file.fileName,
                    file.type,
                    'Type:',
                    docType,
                    'Code:',
                    code,
                );
            }
        });
    };


    const pickMedia = async () => {
        try {
            const remaining = maxLimit - selectedMedia.length;

            if (remaining <= 0) {
                Alert.alert('Limit Reached', `You can only upload ${maxLimit} file(s).`);
                return;
            }

            const res = await launchImageLibrary({
                mediaType: value === 'unionCard' ? 'photo' : 'mixed',
                selectionLimit: remaining,
                videoQuality: 'medium',
                durationLimit: 60,
            });

            if (res?.assets?.length > 0) {
                setSelectedMedia(prev => [...prev, ...res.assets]);
            }

        } catch (e) {
            console.log('PICKER ERROR:', e);
            Alert.alert('Error', 'Media selection failed');
        }
    };

    const uploadMedia = async () => {
        if (!selectedMedia.length) {
            Alert.alert('Error', 'No files selected');
            return;
        }

        const formData = new FormData();
        formData.append('userId', paramUserId);

        selectedMedia.forEach((file, index) => {
            const isVideo = file.type?.startsWith('video');

            formData.append(isVideo ? 'videos' : 'images', {
                uri: file.uri,
                name:
                    file.fileName ||
                    (isVideo ? `video_${index}.mp4` : `image_${index}.jpg`),
                type: file.type || (isVideo ? 'video/mp4' : 'image/jpeg'),
            });
        });

        try {
            setIsMediaSaving(true);
            const res = await PublicAPI.post(
                '/industryUser/saveIndustryUserFiles',
                formData,
                {
                    headers: { 'Content-Type': 'multipart/form-data' },
                }
            );

            if (res.data.status === 1) {
                Alert.alert('Success', 'Document uploaded');
                setIsMediaSaved(true);
            } else {
                Alert.alert('Error', res.data.message || 'Upload failed');
            }
        } catch (e) {
            console.log('UPLOAD ERROR:', e);
            Alert.alert('Error', 'Upload failed');
        } finally {
            setIsMediaSaving(false);
        }
    };

    useEffect(() => {
        setIsMediaSaved(false);
    }, [selectedMedia]);

    useEffect(() => {
        setIsDocumentSaved(false);
    }, [selectedDocument]);

    const uploadGovernmentDocument = async () => {

        if (!paramUserId || !selectedDocument) {
            Alert.alert('Error', 'User ID or document missing');
            return;
        }

        const uri = selectedDocument.fileCopyUri || selectedDocument.uri;
        if (!uri) {
            Alert.alert('Error', 'Invalid document URI');
            return;
        }

        setIsDocumentSaving(true);

        const formData = new FormData();
        formData.append('userId', String(paramUserId));

        const mimeType = selectedDocument.type || 'image/jpeg';
        const ext = mimeType.split('/')[1] || 'jpg';
        const fileName =
            selectedDocument.name || `government_id.${ext}`;

        formData.append('govermentId', {
            uri,
            name: fileName,
            type: mimeType,
        });
        try {
            const res = await PublicAPI.post('/industryUser/saveGovermentIdProof', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            if (res.data.status === 1) {
                Alert.alert('Success', 'Document uploaded');
                setIsDocumentSaved(true);
            } else {
                Alert.alert('Error', res.data.message || 'Upload failed');
            }
        } catch (e) {
            console.log('UPLOAD ERROR:', e);
            Alert.alert('Error', 'Upload failed');
        } finally {
            setIsDocumentSaving(false);
        }
    };

    const handleUploadPress = () => {
        if (!value) {
            Alert.alert('Error', 'Please select an option first');
            return;
        }

        const remaining = maxLimit - selectedMedia.length;
        if (remaining <= 0) {
            Alert.alert('Limit Reached', `You can only upload ${maxLimit} file(s).`);
            return;
        }

        if (value === 'unionCard') {
            setIsAlertVisible(true);
            Alert.alert(
                'Select Option',
                'Choose media source',
                [
                    { text: 'Take Photo', onPress: () => { setIsAlertVisible(false); openPhotoCamera(); } },
                    { text: 'Choose from Gallery', onPress: () => { setIsAlertVisible(false); pickMedia(); } },
                    {
                        text: 'Cancel',
                        style: 'cancel',
                        onPress: () => setIsAlertVisible(false),
                    },
                ]
            );
        } else {
            setIsAlertVisible(true);
            Alert.alert(
                'Select Option',
                'Choose media source',
                [
                    { text: 'Take Photo', onPress: () => { setIsAlertVisible(false); openPhotoCamera(); } },
                    { text: 'Record Video', onPress: () => { setIsAlertVisible(false); openVideoCamera(); } },
                    { text: 'Choose from Gallery', onPress: () => { setIsAlertVisible(false); pickMedia(); } },
                    {
                        text: 'Cancel',
                        style: 'cancel',
                        onPress: () => setIsAlertVisible(false),
                    },
                ]
            );
        }
    };

    const handleSubmit = async () => {
        try {
            if (!paramUserId) {
                Alert.alert('Error', 'User ID missing. Please verify OTP first.');
                return;
            }

            setIsSubmitting(true);

            const body = {
                userId: Number(paramUserId),
                fullName: name,
                platformId: Number(platform),
                countryId: Number(country),
                industryId: Number(industry),
                professionId: Number(profession),
                subProfessionId: Number(subProfession),
                yearsOfExperience: Number(experience),
                verificationCode: Number(verificationCode),
            };

            const selectedCountry =
                countryData.find(item => item.id === country)?.name || '';

            const selectedIndustry =
                pickerItems.find(item => item.value === industry)?.label || '';

            const selectedProfession =
                professionData.find(item => item.value === profession)?.label || '';

            const selectedSubProfession =
                subProfessionData.find(item => item.value === subProfession)?.label || '';

            await AsyncStorage.setItem(
                '@fh_audition_form',
                JSON.stringify({
                    name,
                    country: selectedCountry,
                    industry: selectedIndustry,
                    profession: selectedProfession,
                    subProfession: selectedSubProfession,
                    experience,
                    verificationCode,
                })
            );

            const response = await PublicAPI.post(
                '/industryUser/saveIndustrySignupDetails',
                body
            );

            console.log('✅ Response:', response.data);
            Alert.alert('Success', 'Profile saved!');

        } catch (error) {
            if (error.response) {
                console.log('❌ API Error:', error.response.data);
                Alert.alert('Error', error.response.data?.message || 'Invalid userId');
            } else {
                console.log('❌ Network error:', error.message);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        const isComplete =
            String(name).trim().length > 0 &&
            !!country &&
            !!industry &&
            !!profession &&
            !!subProfession &&
            String(experience).trim().length > 0 &&
            !!verificationCode;

        setFormComplete(isComplete);
    }, [name, country, industry, profession, subProfession, experience, verificationCode]);

    useEffect(() => {
        setSelectedMedia([]);
    }, [value]);


    return (
        <KeyboardAvoidingView
            style={styles.keyboardContainer}
            // behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
            <ScrollView>
                <View style={styles.container}>
                    <View>
                        <View style={styles.headerContainer}>
                            <View style={styles.headerImageContainer}>
                                <Image style={{ height: responsiveHeight(15), width: responsiveWidth(87) }} source={Images.loginfilmhook} resizeMode="stretch" />
                            </View>
                            <View style={styles.industryUserTextContainer}>
                                <Text style={styles.industryUserText}>Industry User</Text>
                            </View>
                        </View>

                        <View style={styles.verifiedContainer}>
                            <MaterialIcons
                                name="verified"
                                size={28}
                                color="#00a2e8"
                                style={styles.verified}
                            />
                            <Text style={styles.verificationText}>Verification Checklist</Text>
                        </View>

                        <View style={styles.textContainer}>
                            <View style={styles.rowGroup} ><MaterialIcons name="info" size={20} color='#00a2e8' />
                                <View>
                                    <Text style={styles.text1}>To become a verified industry user, you must have</Text>
                                </View>
                            </View>
                            <View>
                                <Text style={styles.text2} >complete and released at least one real project on any online platform. This proves you have practical experience and understand how to deploy film-related projects in the real world. This information is used only by Film-hook and will remain secure. Your details will not be shared with anyone</Text>
                            </View>
                        </View>

                        <Text style={styles.stepText}>Step 1: Confirming your industry status</Text>
                        <Text style={styles.stepSubTitle}>We use this information to confirm your activity and role as an industry professional</Text>

                        <View
                            style={[
                                styles.pickerContainer,
                                open ? styles.pickerOpen : styles.pickerClosed,
                            ]}
                        >
                            <DropDownPicker
                                open={open}
                                value={value}
                                items={items}
                                setOpen={setOpen}
                                setValue={setValue}
                                setItems={setItems}
                                placeholder="Select an option..."
                                placeholderStyle={styles.pickerPlaceholder}
                                style={styles.pickerStyle}
                                dropDownContainerStyle={styles.pickerDropdown}
                                textStyle={styles.pickerText}
                            />
                        </View>

                        {value && (
                            <View style={styles.card}>
                                <View style={styles.leftRow}>
                                    <View style={styles.iconCircle}>
                                        <Image source={Images.livelight} style={styles.liveLightImage} />
                                    </View>
                                    <View style={styles.textBlock}>
                                        <Text style={styles.title}>
                                            {value === 'skills'
                                                ? 'Working Images & Videos'
                                                : 'Union Card'}
                                        </Text>

                                        <Text style={styles.subtitle}>
                                            {value === 'skills'
                                                ? 'Please provide any three images and any two short video clips (each up to 1 minute and no more than 20 MB) showcasing your professional work [Captured while shooting held]'
                                                : 'Clear photo of your Union Card required. Ensure the image is sharp, without blur or shake.'}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.uploadContainer}>
                                    <TouchableOpacity
                                        style={styles.uploadButton}
                                        disabled={isMediaUploading || isMediaSaving || isMediaSaved}
                                        onPress={
                                            selectedMedia.length < maxLimit
                                                ? handleUploadPress
                                                : uploadMedia
                                        }
                                    >
                                        {(isMediaUploading || isMediaSaving) ? (
                                            <ActivityIndicator size="small" color="#fff" />
                                        ) : (
                                            <Text style={styles.uploadText}>
                                                {isMediaSaved
                                                    ? 'Saved'
                                                    : selectedMedia.length < maxLimit
                                                        ? `Upload File (${selectedMedia.length}/${maxLimit})`
                                                        : 'Save'}
                                            </Text>
                                        )}
                                    </TouchableOpacity>
                                </View>

                                {Array.isArray(selectedMedia) && selectedMedia.length > 0 && (
                                    <View style={styles.mediaContainer}>
                                        <ScrollView
                                            horizontal
                                            showsHorizontalScrollIndicator={false}
                                            contentContainerStyle={styles.imagesScroll}
                                        >
                                            {selectedMedia.map((item, index) => {
                                                const isVideo =
                                                    item.type?.includes('video') ||
                                                    item.fileName?.match(/\.(mp4|mov|avi|mkv)$/i);

                                                return (
                                                    <View key={index} style={styles.imageWrapper}>
                                                        <Image
                                                            source={{ uri: item.uri }}
                                                            style={styles.cardImage}
                                                        />

                                                        {isVideo && (
                                                            <View style={styles.videoIcon}>
                                                                <Ionicons name="play-circle" size={28} color="#fff" />
                                                            </View>
                                                        )}

                                                        <TouchableOpacity
                                                            style={styles.removeIcon}
                                                            onPress={() =>
                                                                setSelectedMedia(prev =>
                                                                    prev.filter((_, i) => i !== index)
                                                                )
                                                            }
                                                        >
                                                            <Ionicons name="close" size={16} color="#fff" />
                                                        </TouchableOpacity>
                                                    </View>
                                                );
                                            })}
                                        </ScrollView>
                                    </View>
                                )}
                            </View>
                        )}

                        <View
                            style={[styles.stepTwoValid, isStep2Valid && styles.stepTwoNotValid]}
                            pointerEvents={isStep1Valid ? 'auto' : 'none'}
                        >
                            <Text style={styles.stepText}>Step 2: Confirming your Secure Identity</Text>
                            <Text style={styles.stepSubTitle} >We require official government identification to confirm your identity and ensure the security of your account</Text>

                            <View
                                style={[
                                    styles.pickerContainer,
                                    open ? styles.highZIndex : styles.lowZIndex,
                                ]}

                            >
                                <DropDownPicker
                                    open={openDoc}
                                    setOpen={setOpenDoc}
                                    value={docType}
                                    setValue={setDocType}
                                    items={docTypeItems}
                                    setItems={setDocTypeItems}
                                    placeholder="Select your Document Type..."
                                    placeholderStyle={styles.pickerPlaceholder}
                                    style={styles.pickerStyle}
                                    dropDownContainerStyle={styles.pickerDropdown}
                                    zIndex={1000}
                                    zIndexInverse={false}
                                    textStyle={styles.pickerText}
                                />
                            </View>

                            <View style={styles.cardContainer}>
                                <Text style={styles.cardTitle}>Upload Document Photo</Text>

                                <View style={styles.contentRow}>
                                    <View style={styles.uploadWrapper}>
                                        <Image source={Images.pixelcut_export} style={styles.uploadIcon} />
                                    </View>

                                    <TouchableOpacity style={[
                                        styles.primaryButton,
                                        !docType ? styles.disabledButton : styles.enabledButton,
                                    ]}
                                        onPress={pickDocument}
                                        disabled={!docType}
                                    >
                                        <Text style={styles.primaryButtonText}>
                                            {selectedDocument
                                                ? `${selectedDocument.name?.slice(0, 20)}${selectedDocument.name?.length > 20 ? '...' : ''}`
                                                : docType ? 'Upload Document' : 'Select Document Type First'
                                            }
                                        </Text>
                                    </TouchableOpacity>
                                </View>


                                {selectedDocument && (
                                    <View style={styles.selectedDocumentContainer}>
                                        <Text style={styles.selectedDocumentText}>
                                            ✅ {selectedDocument.type} selected ({Math.round(selectedDocument.size / 1024)} KB)
                                        </Text>
                                        <Text style={styles.selectedDocumentText2}>
                                            Type: {docType || 'Not selected'}
                                        </Text>
                                    </View>
                                )}

                                <View style={styles.footerContainer}>
                                    <Text style={styles.footerText}>
                                        Your document is encrypted and handled securely according to our privacy policy
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.saveContainer}>
                                <TouchableOpacity
                                    style={styles.uploadButton}
                                    onPress={uploadGovernmentDocument}
                                    disabled={isDocumentSaving || isDocumentSaved}
                                >
                                    {isDocumentSaving ? (
                                        <ActivityIndicator size="small" color="#fff" />
                                    ) : (
                                        <Text style={styles.uploadText}>
                                            {isDocumentSaved ? 'Saved' : 'Save'}
                                        </Text>
                                    )}
                                </TouchableOpacity>
                            </View>

                            <Text style={styles.orText}>Or</Text>

                            <View style={styles.refferalSection}>
                                <View style={styles.refferalSectionBox1}>
                                    <Image style={styles.likeIcon} source={Images.likelight} />
                                    <Text style={styles.frinedText}>Friend Referral Information</Text>
                                </View>
                                <Text style={styles.referralText}>If your account name differs from your government ID, please obtain your friend's Filmhook ID and Referral Code, and enter them below for verification.</Text>

                                <Text style={styles.noteText}> <Text style={styles.noteBold}>"Note: </Text> Providing this information helps us a verify your account details. Please ensure the IDs and referral codes entered accurately  to avoid processing delays.</Text>

                                <View style={styles.filmhookIdInput}>
                                    <TextInput
                                        placeholder="Enter Friend's Filmhook ID"
                                        placeholderTextColor="#777"
                                        style={styles.idInput}
                                    />
                                    <TouchableOpacity style={styles.getCodeBtn}>
                                        <Text style={styles.getCodeText}>Get Code</Text>
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.filmhookIdInput}>
                                    <TextInput
                                        placeholder="Enter Referral Code"
                                        placeholderTextColor="#777"
                                        style={styles.idInput}
                                    />
                                    <TouchableOpacity style={styles.getCodeBtn}>
                                        <Text style={styles.submitBtn} >Submit</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>

                        <View
                            style={[styles.stepTwoValid, isStep2Valid && styles.stepTwoNotValid]}
                            pointerEvents={isStep2Valid ? 'auto' : 'none'}
                        >

                            <Text style={styles.step3Text}>Step 3: Final Video Confirmation</Text>
                            <Text style={styles.step3Text2}>To Finalize your verification, We require a short, Personalized video submission</Text>

                            <Text style={styles.verifyText}>Verify</Text>

                            <Text style={styles.gettingStartedText}>Tips for getting started</Text>

                            <View style={styles.smallBox}>
                                <View
                                    style={styles.smallBoxInner}
                                >
                                    <MaterialIcons
                                        name="sunny"
                                        size={20}
                                        color="black"
                                        style={styles.sunIcon}
                                    />
                                    <Text style={styles.tipText}>
                                        Plan ahead and make sure you capture all the required lines in one
                                        complete recording without creating another video.
                                    </Text>
                                </View>

                                <View
                                    style={styles.smallBoxInner}
                                >
                                    <Feather
                                        name="clock"
                                        size={20}
                                        color="black"
                                        style={styles.sunIcon}
                                    />
                                    <Text style={styles.tipText}>
                                        Take your time — the most successful videos are usually between
                                        30 Sec to 1 Min.
                                    </Text>
                                </View>

                                <View
                                    style={styles.smallBoxInner}
                                >
                                    <MaterialIcons name="location-on" size={22} color="black" />
                                    <Text style={styles.tipText}>
                                        Begin your video from any location, but ensure you speak only
                                        the provided script.
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.enablePermission}>
                                <Text style={styles.enableText}>Enable Permissions</Text>
                                <View style={styles.imagesContainer}>
                                    <View style={styles.locationCircle}><MaterialIcons name="location-on" size={22} color="black" /></View>
                                    <View style={styles.cameraCircle}>
                                        <Image style={styles.cameraLightImg} source={Images.cameralight} /></View>
                                    <View style={styles.micCircle}><MaterialIcons name="mic" size={22} color="black" /></View>
                                </View>
                                <Text style={styles.almostText}>Almost there! We just need quick access to:</Text>
                                <View style={styles.permissionBottomDiv}>
                                    <View style={styles.locationDiv}>
                                        <MaterialIcons name="location-on" size={25} color="black" />
                                        <Text style={styles.locationText}>Location</Text>
                                    </View>
                                    <View style={styles.locationDiv}>
                                        <Image style={styles.cameraLightImg} source={Images.cameralight} />
                                        <Text style={styles.locationText}>Camera</Text>
                                    </View>
                                    <View style={styles.locationDiv}>
                                        <MaterialIcons name="mic" size={25} color="black" />
                                        <Text style={styles.locationText}>Microphone</Text>
                                    </View>
                                </View>
                            </View>

                            <View style={styles.startVideoSection}>
                                <Text style={styles.startVideoText}>Please start your video by saying:</Text>
                                <Text style={styles.formText}>Fill the Form:</Text>
                                <View style={styles.formContainer2}>
                                    <Text style={styles.helloText}>Hello, I'm </Text>
                                    <TextInput
                                        style={styles.nameInput}
                                        value={name}
                                        onChangeText={setName}
                                    />
                                    <Text style={styles.dot}>.</Text>
                                </View>

                                <View style={styles.countryContainer}>
                                    <Text style={styles.helloText}>I am from </Text>
                                    <View
                                        style={styles.countryBox}
                                    >
                                        <TouchableOpacity
                                            style={styles.countryField}
                                            activeOpacity={0.7}
                                            onPress={() => {
                                                setCountryModalVisible(true);
                                            }}
                                        >
                                            <Text
                                                style={[
                                                    styles.countryText,
                                                    !country && styles.countryTextNoCountry,
                                                ]}
                                                numberOfLines={1}
                                            >
                                                {country
                                                    ? countryItems.find(i => i.value === country)?.label
                                                    : 'Select Your Country'}
                                            </Text>
                                            <MaterialIcons name="keyboard-arrow-down" size={20} color="black" />
                                        </TouchableOpacity>
                                    </View>
                                    <Text style={styles.commaText}>,</Text>
                                </View>

                                <Modal
                                    visible={countryModalVisible}
                                    transparent
                                    animationType="fade"
                                    statusBarTranslucent
                                    onRequestClose={() => setCountryModalVisible(false)}
                                >
                                    <View style={styles.backdrop}>
                                        <View style={styles.countryModalBox}>
                                            <Text style={styles.countryModalTitle}>Select Country</Text>

                                            <FlatList
                                                data={countryItems}
                                                keyExtractor={item => item.value.toString()}
                                                style={styles.countryList}
                                                keyboardShouldPersistTaps="handled"
                                                renderItem={({ item }) => (
                                                    <TouchableOpacity
                                                        style={styles.countryOptionRow}
                                                        activeOpacity={0.7}
                                                        onPress={() => {
                                                            console.log('Pressed country:', item.value);
                                                            setCountry(item.value);
                                                            setCountryModalVisible(false);
                                                        }}
                                                    >
                                                        <Text style={styles.countryOptionText}>{item.label}</Text>
                                                    </TouchableOpacity>
                                                )}
                                            />
                                        </View>
                                    </View>
                                </Modal>

                                <View style={styles.formContainer2}>
                                    <Text style={styles.helloText}>I work in </Text>

                                    <View
                                        style={styles.industryPickerindustry}
                                    >
                                        <TouchableOpacity
                                            style={styles.industryField}
                                            activeOpacity={0.7}
                                            onPress={() => {
                                                console.log('Opening industry modal');
                                                setIndustryModalVisible(true);
                                            }}
                                        >
                                            <Text
                                                style={styles.countryText}
                                                numberOfLines={1}
                                            >
                                                {industry
                                                    ? pickerItems.find(i => i.value === industry)?.label
                                                    : 'Select your Industries'}
                                            </Text>

                                            <MaterialIcons name="keyboard-arrow-down" size={20} color="black" />
                                        </TouchableOpacity>
                                    </View>
                                    <Text style={styles.commaText}>,</Text>
                                </View>

                                <Modal
                                    visible={industryModalVisible}
                                    transparent
                                    animationType="fade"
                                    statusBarTranslucent
                                    onRequestClose={() => setIndustryModalVisible(false)}
                                >
                                    <View style={styles.backdrop}>
                                        <View style={styles.countryModalBox}>
                                            <Text style={styles.countryModalTitle}>Select Industry</Text>

                                            <FlatList
                                                data={pickerItems}
                                                keyExtractor={item => item.value.toString()}
                                                keyboardShouldPersistTaps="handled"
                                                renderItem={({ item }) => (
                                                    <TouchableOpacity
                                                        style={styles.countryOptionRow}
                                                        activeOpacity={0.7}
                                                        onPress={() => {
                                                            console.log('Selected industry:', item.value);
                                                            setIndustry(item.value);
                                                            setIndustryModalVisible(false);
                                                        }}
                                                    >
                                                        <Text style={styles.countryOptionText}>
                                                            {item.label}
                                                        </Text>
                                                    </TouchableOpacity>
                                                )}
                                            />
                                        </View>
                                    </View>
                                </Modal>


                                <View style={styles.formContainer2}>
                                    <View
                                        style={styles.industryPicker}
                                    >
                                        <TouchableOpacity
                                            style={styles.industryField}
                                            activeOpacity={0.7}
                                            onPress={() => {
                                                console.log('Opening platform modal');
                                                setPlatformModalVisible(true);
                                            }}
                                        >
                                            <Text
                                                style={styles.countryText}
                                                numberOfLines={1}
                                            >
                                                {platform
                                                    ? platformItems.find(i => i.value === platform)?.label
                                                    : 'Select Your Platform'}
                                            </Text>

                                            <MaterialIcons name="keyboard-arrow-down" size={20} color="black" />
                                        </TouchableOpacity>
                                    </View>

                                    <Text style={styles.industryFormText}> as a</Text>
                                </View>

                                <Modal
                                    visible={platformModalVisible}
                                    transparent
                                    animationType="fade"
                                    statusBarTranslucent
                                    onRequestClose={() => setPlatformModalVisible(false)}
                                >
                                    <View style={styles.backdrop}>
                                        <View style={styles.countryModalBox}>
                                            <Text style={styles.countryModalTitle}>Select Platform</Text>
                                            <FlatList
                                                data={platformItems}
                                                keyExtractor={item => item.value.toString()}
                                                keyboardShouldPersistTaps="handled"
                                                renderItem={({ item }) => (
                                                    <TouchableOpacity
                                                        style={styles.countryOptionRow}
                                                        activeOpacity={0.7}
                                                        onPress={() => {
                                                            console.log('Selected platform:', item.value);
                                                            setPlatform(item.value);
                                                            setPlatformModalVisible(false);
                                                        }}
                                                    >
                                                        <Text style={styles.countryOptionText}>
                                                            {item.label}
                                                        </Text>
                                                    </TouchableOpacity>
                                                )}
                                            />
                                        </View>
                                    </View>
                                </Modal>


                                <View style={styles.formContainer2}>
                                    <View
                                        style={styles.industryPicker}
                                    >
                                        <TouchableOpacity
                                            style={styles.industryField}
                                            activeOpacity={0.7}
                                            onPress={() => {
                                                console.log('Opening profession modal');
                                                setProfessionModalVisible(true);
                                            }}
                                        >
                                            <Text
                                                style={styles.countryText}
                                                numberOfLines={1}
                                            >
                                                {profession
                                                    ? professionData.find(i => i.value === profession)?.label
                                                    : 'Select Your Profession'}
                                            </Text>

                                            <MaterialIcons name="keyboard-arrow-down" size={20} color="black" />
                                        </TouchableOpacity>
                                    </View>

                                    <Text style={styles.industryFormText}> specialized in </Text>
                                </View>


                                <Modal
                                    visible={professionModalVisible}
                                    transparent
                                    animationType="fade"
                                    statusBarTranslucent
                                    onRequestClose={() => setProfessionModalVisible(false)}
                                >
                                    <View style={styles.backdrop}>
                                        <View style={styles.countryModalBox}>
                                            <Text style={styles.countryModalTitle}>Select Profession</Text>

                                            <FlatList
                                                data={professionData}
                                                keyExtractor={item => item.value.toString()}
                                                keyboardShouldPersistTaps="handled"
                                                renderItem={({ item }) => (
                                                    <TouchableOpacity
                                                        style={styles.countryOptionRow}
                                                        activeOpacity={0.7}
                                                        onPress={() => {
                                                            console.log('Selected profession:', item.value);
                                                            setProfession(item.value);
                                                            setProfessionModalVisible(false);
                                                        }}
                                                    >
                                                        <Text style={styles.countryOptionText}>
                                                            {item.label}
                                                        </Text>
                                                    </TouchableOpacity>
                                                )}
                                            />
                                        </View>
                                    </View>
                                </Modal>

                                <View style={styles.formContainer2}>
                                    <View
                                        style={styles.industryPicker}
                                    >
                                        <TouchableOpacity
                                            style={styles.industryField}
                                            activeOpacity={0.7}
                                            onPress={() => {
                                                console.log('Opening sub profession modal');
                                                setSubProfessionModalVisible(true);
                                            }}
                                        >
                                            <Text
                                                style={styles.countryText}
                                                numberOfLines={1}
                                            >
                                                {subProfession
                                                    ? subProfessionData.find(i => i.value === subProfession)?.label
                                                    : 'Select Your Sub Profession'}
                                            </Text>

                                            <MaterialIcons name="keyboard-arrow-down" size={20} color="black" />
                                        </TouchableOpacity>
                                    </View>
                                    <Text style={styles.commaText}>,</Text>
                                </View>
                                <Modal
                                    visible={subProfessionModalVisible}
                                    transparent
                                    animationType="fade"
                                    statusBarTranslucent
                                    onRequestClose={() => setSubProfessionModalVisible(false)}
                                >
                                    <View style={styles.backdrop}>
                                        <View style={styles.countryModalBox}>
                                            <Text style={styles.countryModalTitle}>Select Sub Profession</Text>

                                            <FlatList
                                                data={subProfessionData}
                                                keyExtractor={item => item.value.toString()}
                                                keyboardShouldPersistTaps="handled"
                                                renderItem={({ item }) => (
                                                    <TouchableOpacity
                                                        style={styles.countryOptionRow}
                                                        activeOpacity={0.7}
                                                        onPress={() => {
                                                            console.log('Selected subProfessionId:', item.value);
                                                            setSubProfession(item.value);
                                                            setSubProfessionModalVisible(false);
                                                        }}
                                                    >
                                                        <Text style={styles.countryOptionText}>
                                                            {item.label}
                                                        </Text>
                                                    </TouchableOpacity>
                                                )}
                                            />
                                        </View>
                                    </View>
                                </Modal>


                                <View style={styles.formContainer2}>
                                    <Text style={styles.industryFormText}>and I have </Text>

                                    <View
                                        style={styles.experienceField}
                                    >
                                        <TextInput
                                            keyboardType="numeric"
                                            value={experience}
                                            onChangeText={setExperience}
                                            style={styles.experienceInput}
                                        />


                                    </View>

                                    <Text style={styles.experienceText}> years of experience.</Text>
                                </View>


                                <Text style={styles.experienceText}>
                                    {verificationCode
                                        ? `My verification code is [${verificationCode}].`
                                        : 'My verification code is [Say the 4-Digit Code].'
                                    }
                                </Text>


                                <View style={styles.codeContainer}>
                                    {(verificationCode
                                        ? verificationCode.toString().padEnd(4, ' ').split('')
                                        : [' ', ' ', ' ', ' ']
                                    ).map((d, i) => (
                                        <Text key={i} style={styles.codeText}>
                                            {d}
                                        </Text>
                                    ))}
                                </View>



                                <View style={styles.submitBtnBox}>
                                    <TouchableOpacity
                                        style={[
                                            styles.submitBnt,
                                            formComplete ? styles.submitEnabled : styles.submitDisabled,
                                        ]}
                                        disabled={!formComplete || isSubmitting}
                                        onPress={handleSubmit}
                                    >
                                        {isSubmitting ? (
                                            <ActivityIndicator size="small" color="#fff" />
                                        ) : (
                                            <Text style={styles.sub}>
                                                {isSubmitting ? 'Submitting...' : 'Submit'}
                                            </Text>
                                        )}
                                    </TouchableOpacity>
                                </View>

                            </View>

                            <View
                                style={styles.videoBtn}>
                                <TouchableOpacity
                                    disabled={!formComplete}
                                    style={[
                                        styles.videoVerificationBtn,
                                        formComplete ? styles.videoVerificationEnabled : styles.videoVerificationDisabled,
                                    ]}

                                    onPress={() =>
                                        navigation.navigate('VideoVerificationPage', {
                                            userId: paramUserId,
                                            email,
                                            password,
                                            fromInsideApp
                                        })
                                    }
                                >
                                    <Text style={styles.videoBtnText}>
                                        Start Video Verification
                                    </Text>
                                </TouchableOpacity>

                            </View>
                            {/* <View
                                style={styles.importantMsgBox}
                            >
                                <Text
                                    style={styles.importantHeading}
                                >
                                    Important & Note Status
                                </Text>

                                <Text
                                    style={styles.reviewText}
                                >
                                    <Text style={styles.noteBold}>"Note: </Text>
                                    We will review your submitted documentation and verify your profile
                                    within 1–5 working days. If the criteria are not fully met, your
                                    profile will still remain live as a standard{' '}
                                    <Text style={styles.noteBold}>PUBLIC USER</Text>.
                                </Text>
                            </View> */}
                        </View>

                        {/* <View style={styles.finishBtn}>
                            <TouchableOpacity
                                activeOpacity={0.7}
                                style={styles.finishBtnSection}
                                onPress={() =>
                                    navigation.navigate('SignUpThree', {
                                        userType: 'industry',
                                    })
                                }
                            >
                                <Text
                                    style={styles.submitBtnText}
                                >
                                    Finish
                                </Text>
                            </TouchableOpacity>
                        </View> */}
                        <View style={styles.backBtn}>
                            <TouchableOpacity
                                activeOpacity={0.7}
                                style={styles.backBtnTouch}
                                onPress={() => navigation.goBack()} // ✅ ADD THIS
                            >
                                <Feather
                                    name="arrow-left"
                                    size={25}
                                    color="#00a2e8"
                                    style={styles.arrowBack}
                                />
                                <Text style={styles.skipText}>
                                    Skip for now
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView >
    )
}

export default IndustryVerification

const styles = StyleSheet.create({
    keyboardContainer: {
        height: '100%'
    },
    container: {
        flex: 1,
    },
    headerContainer: {
        marginTop: 40
    },
    headerImageContainer: {
        height: responsiveHeight(7.5),
        width: '100%',
        marginBottom: responsiveHeight(3),
        justifyContent: 'center',
        alignItems: 'center',
    },
    sub: {
        fontSize: 16,
        color: '#fff',
        fontWeight: 'bold'
    },
    highZIndex: {
        zIndex: 3000,
        elevation: 10,
    },
    lowZIndex: {
        zIndex: 1,
        elevation: 1,
    },
    industryUserTextContainer: {
        position: 'absolute',
        top: '78%',
        right: '9%',
        width: '100%',
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
    },
    videoBtn: {
        width: "100%",
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    videoBtnText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
        textAlign: 'center'
    },
    industryUserText: {
        fontSize: responsiveFontSize(1.8),
        fontWeight: '600',
        color: '#00A2E8',
    },
    verifiedContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        columnGap: 3,
        marginTop: 15
    },
    selectedDocumentContainer: {
        marginTop: 10,
        padding: 8,
        backgroundColor: '#f0f8ff',
        borderRadius: 4
    },
    arrowBack: {
        marginRight: 5
    },
    selectedDocumentText: {
        fontSize: 12,
        color: '#007AFF',
    },
    selectedDocumentText2: {
        fontSize: 11,
        color: '#666',
        marginTop: 2
    },
    verificationText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#00a2e8',
        marginTop: 5
    },
    pickerContainer: {
        marginHorizontal: 30,
        marginTop: 20,
        zIndex: 1000,
        borderRadius: 10
    },
    noteText: {
        color: 'black',
        marginTop: 5,
        textAlign: 'justify'
    },
    noteBold: {
        fontWeight: '700',
        color: 'black'
    },
    textContainer: {
        flexDirection: 'column',
        paddingHorizontal: 30,
        marginTop: 20
    },
    rowGroup: {
        flexDirection: 'row'
    },
    text1: { fontSize: 14 },
    text2: { fontSize: 14, textAlign: 'justify' },
    stepText: { fontSize: 17, fontWeight: 'bold', textAlign: 'left', paddingHorizontal: 30, marginTop: 10 },
    stepSubTitle: { fontSize: 10, paddingHorizontal: 30, marginTop: 5, color: "gray" },
    card: {
        backgroundColor: '#E9F7FF',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginHorizontal: 30,
        marginTop: 10,
        alignSelf: 'stretch',
        borderWidth: 0.5
    },
    leftRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 10,
        backgroundColor: '#E9F7FF',
    },
    iconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#ffffff',
        borderColor: '#00a2e8',
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    liveLightImage: {
        width: '85%',
        height: '85%',
        resizeMode: 'cover',
    },
    textBlock: {
        flex: 1,
        backgroundColor: '#E9F7FF',
    },
    title: {
        fontWeight: '700',
        fontSize: 14,
        color: '#333',
    },
    uploadContainer: {
        alignItems: 'flex-end',
        marginTop: 8,
        backgroundColor: '#E9F7FF',
    },
    pickerOpen: {
        zIndex: 4000,
        elevation: 10,
    },
    pickerClosed: {
        zIndex: 1,
        elevation: 1,
    },
    subtitle: {
        fontSize: 12,
        color: '#555',
        marginTop: 2,
    },
    uploadButton: {
        backgroundColor: '#00A0E3',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 6,
        textAlign: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    uploadText: {
        color: '#ffffff',
        fontWeight: '700',
        fontSize: 14,
        textAlign: 'center'
    },
    orText: {
        textAlign: 'center',
        color: 'black',
        fontSize: 18,
        fontWeight: 'bold',
        marginVertical: 10,
        display: 'none'
    },
    cardContainer: {
        borderWidth: 1,
        borderColor: '#00A0E3',
        borderRadius: 10,
        overflow: 'hidden',
        backgroundColor: '#ffffff',
        marginTop: 10,
        marginHorizontal: 30
    },
    cardTitle: {
        textAlign: 'center',
        paddingVertical: 8,
        fontWeight: '700',
        fontSize: 14,
        color: '#333',
    },
    contentRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#d6d6d6',
        paddingHorizontal: 12,
        paddingVertical: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    uploadWrapper: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#ffffff',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    uploadIcon: {
        width: 23,
        height: 23
    },
    primaryButton: {
        flex: 1,
        borderRadius: 6,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },
    disabledButton: {
        opacity: 0.5,
        backgroundColor: '#d6d6d6',
    },
    enabledButton: {
        opacity: 1,
    },
    primaryButtonText: {
        color: '#ffffff',
        fontWeight: '900',
        fontSize: 15,
    },
    footerContainer: {
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    footerText: {
        fontSize: 11,
    },
    saveContainer: {
        width: '100%',
        alignItems: 'flex-end',
        marginTop: 10,
        paddingHorizontal: 30
    },
    refferalSection: {
        marginHorizontal: 30,
        display: 'none'
    },
    refferalSectionBox1: {
        flexDirection: 'row',
        columnGap: 5,
        alignItems: 'center'
    },
    step3Text: {
        textAlign: 'left',
        paddingHorizontal: 30,
        marginTop: 10,
        fontSize: 17,
        fontWeight: 'bold'
    },
    step3Text2: {
        textAlign: 'left',
        paddingHorizontal: 30,
        marginTop: 10,
        fontSize: 10,
        color: "gray"
    },
    verifyText: {
        textAlign: 'center',
        color: '#00a2e8',
        fontWeight: 'bold',
        fontSize: 18,
        marginVertical: 10,
        textDecorationLine: 'underline'
    },
    gettingStartedText: {
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 10,
        marginHorizontal: 30
    },
    smallBox: {
        marginHorizontal: 30,
        marginTop: 10,
        marginBottom: 30
    },
    smallBoxInner: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: 8,
        paddingHorizontal: 10,
        backgroundColor: '#e1f2fa',
        borderRadius: 6,
        marginBottom: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    sunIcon: {
        marginRight: 10,
        marginTop: 2
    },
    tipText: {
        flex: 1,
        fontSize: 13,
        color: '#333'
    },
    likeIcon: {
        width: 35,
        height: 35
    },
    frinedText: {
        color: 'black',
        fontWeight: 'bold',
        fontSize: 16
    },
    referralText: {
        textAlign: 'justify',
        color: 'black'
    },
    idInput: {
        flex: 1,
        height: 40,
        borderWidth: 1,
        borderColor: '#00a7ff',
        borderTopLeftRadius: 4,
        borderBottomLeftRadius: 4,
        paddingHorizontal: 10,
        fontSize: 13,
        backgroundColor: '#f9fdff',
    },
    getCodeText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 15
    },
    filmhookIdInput: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 10
    },
    getCodeBtn: {
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 16,
        backgroundColor: '#00a2e8',
        borderTopRightRadius: 4,
        borderBottomRightRadius: 4,
    },
    submitBtn: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 15
    },
    enablePermission: {
        marginHorizontal: 30,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20
    },
    enableText: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15
    },
    imagesContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 20,
    },
    locationCircle: {
        width: 54,
        height: 54,
        borderRadius: 27,
        borderWidth: 2,
        borderColor: '#57b4ff',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#e8f6ff',
    },
    cameraCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        borderWidth: 3,
        borderColor: '#57b4ff',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#e8f6ff',
        marginHorizontal: 14,
        marginTop: 15,
    },
    micCircle: {
        width: 54,
        height: 54,
        borderRadius: 27,
        borderWidth: 2,
        borderColor: '#57b4ff',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#e8f6ff',
    },
    almostText: {
        fontSize: 13,
        textAlign: 'center',
        marginBottom: 26,
    },
    permissionBottomDiv: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
    },
    cameraLightImg: {
        height: 30,
        width: 30
    },
    locationDiv: {
        flexDirection: 'row',
        alignItems: 'center',
        columnGap: 5
    },
    locationText: {
        fontSize: 12,
    },
    startVideoSection: {
        backgroundColor: '#f5f5f5',
        marginBottom: 10,
        borderColor: '#f5f5f5',
        borderRadius: 20,
        paddingHorizontal: 30,
        paddingVertical: 10,
        borderWidth: 2
    },
    startVideoText: {
        textAlign: 'center',
        color: "black",
        fontWeight: 'bold',
        fontSize: 16,
        marginBottom: 10
    },
    formText: {
        color: 'black',
        fontSize: 15,
        fontWeight: 'bold'
    },
    formContainer2: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        backgroundColor: 'transparent'
    },
    codeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        alignItems: 'center',
        width: 140,
        height: 40,
        backgroundColor: '#ffffff',
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#e5e7eb',
        alignSelf: 'center',
    },
    codeText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
    },

    helloText: {
        color: 'black',
        fontSize: 16
    },
    industryPickerindustry: {
        width: "75%",
        height: 32,
        borderRadius: 10,
        paddingHorizontal: 8,
        justifyContent: 'center',
        backgroundColor: 'white',
        marginLeft: 10
    },
    industryPicker: {
        width: "70%",
        height: 32,
        borderRadius: 10,
        paddingHorizontal: 8,
        justifyContent: 'center',
        backgroundColor: 'white',
    },
    industryField: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '100%',
    },
    industryFormText: {
        fontSize: 16,
        color: '#000',
        paddingHorizontal: 10
    },
    experienceField: {
        width: 120,
        borderBottomWidth: 1,
        borderColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        backgroundColor: 'transparent'
    },
    experienceInput: {
        width: '100%',
        paddingVertical: 2,
        fontSize: 14,
        textAlign: 'center',
        color: 'black',
    },
    nameInput: {
        borderBottomWidth: 1,
        borderColor: '#000',
        paddingVertical: 2,
        color: 'black',
        fontSize: 14,
        width: 180,
        textTransform: 'capitalize'
    },
    dot: {
        fontSize: 25
    },
    experienceText: {
        fontSize: 16,
        color: '#000',
        marginLeft: 10
    },
    countryContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        backgroundColor: 'transparent'
    },
    countryBox: {
        width: "75%",
        height: 36,
        borderRadius: 10,
        paddingHorizontal: 8,
        justifyContent: 'center',
        backgroundColor: 'white',

    },
    videoVerificationBtn: {
        width: 200,
        paddingVertical: 20,
        borderRadius: 15,
        textAlign: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    videoVerificationEnabled: {
        width: 200,
        paddingVertical: 20,
        borderRadius: 15,
        textAlign: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
        backgroundColor: '#00a2e8',
    },
    videoVerificationDisabled: {
        width: 200,
        paddingVertical: 20,
        borderRadius: 15,
        textAlign: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
        backgroundColor: '#9e9e9e',
    },
    finishBtn: {
        marginHorizontal: 16,
        marginTop: 12,
    },
    finishBtnSection: {
        backgroundColor: '#9e9e9e',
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
    importantMsgBox: {
        backgroundColor: '#f5f5f5',
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 4,
        marginHorizontal: 12,
        marginTop: 10,
    },
    reviewText: {
        fontSize: 12,
        color: '#333',
        lineHeight: 17,
        fontWeight: "600"
    },
    importantHeading: {
        color: 'black',
        fontWeight: '700',
        fontSize: 16,
        marginBottom: 4,
    },
    backBtn: {
        width: '100%',
        justifyContent: "center",
        alignItems: 'center',
        marginBottom: 20,
        marginTop: 5
    },
    backBtnTouch: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    skipText: {
        color: '#00a2e8',
        fontWeight: 'bold',
        fontSize: 16,
        textDecorationLine: 'underline'
    },
    submitBtnText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
    },
    submitBnt: {
        paddingHorizontal: 15,
        paddingVertical: 5,
        borderRadius: 5,
    },
    submitEnabled: {
        paddingHorizontal: 15,
        paddingVertical: 5,
        borderRadius: 5,
        backgroundColor: '#00a2e8',
    },
    submitDisabled: {
        paddingHorizontal: 15,
        paddingVertical: 5,
        borderRadius: 5,
        backgroundColor: '#9e9e9e',
    },
    submitBtnBox: {
        width: '100%',
        alignItems: 'flex-end',
        backgroundColor: 'transparent'
    },
    mediaContainer: {
        backgroundColor: '#E9F7FF',
        width: '100%',
    },

    imagesScroll: {
        flexGrow: 1,
        backgroundColor: '#E9F7FF',
        alignItems: 'center',
    },
    imageWrapper: {
        position: 'relative',
        marginRight: 8,
        marginBottom: 20,
        marginTop: 10,
        backgroundColor: '#E9F7FF',
    },
    cardImage: {
        width: 110,
        height: 110,
        borderRadius: 8,
        borderWidth: 2,
    },
    removeIcon: {
        position: 'absolute',
        top: -4,
        right: -4,
        backgroundColor: '#ef4444',
        borderRadius: 10,
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    videoIcon: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: [{ translateX: -14 }, { translateY: -14 }],
        backgroundColor: 'rgba(0,0,0,0.4)',
        borderRadius: 30,
    },
    countryField: {
        paddingHorizontal: 1,
        paddingVertical: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'transparent'
    },
    commaText: {
        fontSize: 22,
        color: "black",
        paddingLeft: 4
    },
    countryText: {
        fontSize: 14,
        color: '#000',
        fontWeight: 'bold',
    },
    countryTextNoCountry: {
        color: 'black',
    },
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    countryModalBox: {
        width: '85%',
        maxHeight: '70%',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        elevation: 6,
    },
    countryModalTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
        color: '#222',
    },
    countryList: {
        flexGrow: 1
    },
    countryOptionRow: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 0.5,
        borderBottomColor: 'gray',
    },
    countryOptionText: {
        fontSize: 14,
        color: '#333',
    },
    pickerText: {
        fontSize: 15,   // increase here
        color: 'black',
    },

})