import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useContext, useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Image, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import DocumentPicker from 'react-native-document-picker';
import DropDownPicker from 'react-native-dropdown-picker';
import { launchImageLibrary } from 'react-native-image-picker';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { default as Feather, default as Icon } from 'react-native-vector-icons/Feather';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { default as MaterialIcons, default as MIIcons } from 'react-native-vector-icons/MaterialIcons';
import { Images } from '../../../../src/constants/assetsImports';
import PublicAPI from '../../../api/publicAPI';
import { ThemeContext } from '../../../theme/ThemeProvider';

// import Icon from 'react-native-vector-icons/MaterialIcons';

const IndustryVerification = ({ route }) => {
    const navigation = useNavigation();
    const { backgroundColor } = useContext(ThemeContext)
    const [docType, setDocType] = useState(null);
    const [open, setOpen] = useState(false);
    const [openDoc, setOpenDoc] = useState(false)
    const [value, setValue] = useState(null);
    const [industry, setIndustry] = useState(null);
    const [selectedDocument, setSelectedDocument] = useState(null);
    const [selectedMedia, setSelectedMedia] = useState(null);
    const [verificationCode, setVerificationCode] = useState(null);
    const [name, setName] = useState('');
    const [experience, setExperience] = useState('');
    const [formComplete, setFormComplete] = useState(false);
    const [pickerItems, setPickerItems] = useState([]);
    const [platform, setPlatform] = useState(null);
    const [platformItems, setPlatformItems] = useState([]);
    const [platformData, setPlatformData] = useState([]);
    const [originalPlatformData, setOriginalPlatformData] = useState([]);
    const [profession, setProfession] = useState(null);
    const [professionData, setProfessionData] = useState([]);
    const [originalProfessionData, setOriginalProfessionData] = useState([]);
    const [subProfession, setSubProfession] = useState(null);
    const { userId: paramUserId, email, password } = route?.params || {};
    const [subProfessionData, setSubProfessionData] = useState([]);
    const [originalSubProfessionData, setOriginalSubProfessionData] = useState([]);
    const [country, setCountry] = useState(null);
    const [countryItems, setCountryItems] = useState([]);
    const [countryData, setCountryData] = useState([]);
    const [isLoading, setIsLoading] = useState(false)
    const [countryModalVisible, setCountryModalVisible] = useState(false);
    const [industryModalVisible, setIndustryModalVisible] = useState(false);
    const [platformModalVisible, setPlatformModalVisible] = useState(false);
    const [professionModalVisible, setProfessionModalVisible] = useState(false);
    const [subProfessionModalVisible, setSubProfessionModalVisible] = useState(false);


    const isStep1Valid = useMemo(() => {
        if (!value) return false;
        if (value === 'unionCard') return selectedMedia.length === 1;
        return value === 'skills' && selectedMedia.length === 5;
    }, [value, selectedMedia]);


    const isStep2Valid = useMemo(() => {
        return !!docType && !!selectedDocument;
    }, [docType, selectedDocument]);

    const canGoStep2 = isStep1Valid;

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
        const fetchIndustries = async () => {
            try {
                const response = await PublicAPI.post('/industryUser/getDetails', {
                    industries: 1,
                });

                console.log('API response:', response.data);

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


    const pickDocument = async () => {
        if (!docType) {
            Alert.alert('Document Type Required', 'Please select a document type first.');
            return;
        }

        try {
            const result = await DocumentPicker.pick({
                type: [DocumentPicker.types.images],
                copyTo: 'documentDirectory',
            });

            if (result && result[0]) {
                setSelectedDocument(result[0]);

                const code = Math.floor(1000 + Math.random() * 9000);
                setVerificationCode(code);

                console.log(
                    'Selected file:',
                    result[0].name,
                    result[0].type,
                    'Type:',
                    docType,
                    'Code:',
                    code,
                );
            }
        } catch (err) {
            if (DocumentPicker.isCancel(err)) {
                console.log('Document picker cancelled');
            } else {
                console.log('Document picker error:', err);
            }
        }
    };

    const pickVideosOneByOne = async () => {
        const videos = [];

        for (let i = 0; i < 2; i++) {
            const res = await launchImageLibrary({
                mediaType: 'video',
                selectionLimit: 1,
                videoQuality: 'medium',
                durationLimit: 60,
            });

            if (!res || !res.assets || res.assets.length === 0) {
                return null;
            }

            videos.push(res.assets[0]);
        }

        return videos;
    };

    const pickMedia = async () => {
        try {
            if (value !== 'skills') {
                const res = await launchImageLibrary({
                    mediaType: 'photo',
                    selectionLimit: 1,
                });

                if (res && res.assets && res.assets.length > 0) {
                    setSelectedMedia(res.assets);
                }
                return;
            }

            const imgRes = await launchImageLibrary({
                mediaType: 'photo',
                selectionLimit: 3,
            });

            if (!imgRes || !imgRes.assets || imgRes.assets.length !== 3) {
                Alert.alert('Error', 'Please select exactly 3 images');
                return;
            }

            const videos = await pickVideosOneByOne();

            if (!videos) {
                console.log('Video selection cancelled');
                return;
            }

            setSelectedMedia([...imgRes.assets, ...videos]);

        } catch (e) {
            console.log('PICKER ERROR:', e);
            Alert.alert('Error', 'Media selection failed');
        }
    };

    const uploadMedia = async () => {
        if (!paramUserId) {
            Alert.alert('Error', 'User ID missing');
            return;
        }

        if (!selectedMedia.length) {
            Alert.alert('Error', 'No files selected');
            return;
        }

        console.log('🚀 Starting upload...');
        console.log('📁 Files count:', selectedMedia.length);
        console.log('👤 User ID:', paramUserId);

        const formData = new FormData();
        formData.append('userId', paramUserId);

        selectedMedia.forEach((file, index) => {
            const isVideo = file.type && file.type.startsWith('video');

            formData.append(isVideo ? 'videos' : 'images', {
                uri: file.uri,
                name:
                    file.fileName ||
                    (isVideo ? `video_${index}.mp4` : `image_${index}.jpg`),
                type: file.type || (isVideo ? 'video/mp4' : 'image/jpeg'),
            });
        });

        try {
            console.log('📡 Sending request...');
            const res = await fetch(
                'https://filmhookapps.com/industryUser/saveIndustryUserFiles',
                {
                    method: 'POST',
                    body: formData,
                }
            );

            console.log('📥 Response status:', res.status);
            const json = await res.json();
            console.log('✅ FULL BACKEND RESPONSE:', json);

            if (res.ok && json.status === 1) {
                Alert.alert('Success', 'Images & videos uploaded successfully');
            } else {
                Alert.alert('Error', json.message || 'Upload failed');
            }
        } catch (e) {
            console.error('💥 Upload error:', e);
            Alert.alert('Error', 'Upload failed');
        }
    };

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
            const res = await fetch(
                'https://filmhookapps.com/industryUser/saveGovermentIdProof',
                {
                    method: 'POST',
                    body: formData,
                    headers: {
                        Accept: 'application/json',
                        // do NOT set Content-Type manually
                    },
                },
            );

            const data = await res.json();
            console.log('UPLOAD RESPONSE:', data);

            if (res.ok && data.status === 1) {
                Alert.alert('Success', 'Document uploaded');
            } else {
                Alert.alert('Error', data.message || 'Upload failed');
            }
        } catch (e) {
            console.log('UPLOAD ERROR:', e);
            Alert.alert('Error', 'Upload failed');
        }
    };

    const handleUploadPress = async () => {
        if (!value) {
            Alert.alert('Error', 'Please select an option first');
            return;
        }

        await pickMedia();
    };



    const handleSubmit = async () => {
        try {
            if (!paramUserId) {
                Alert.alert('Error', 'User ID missing. Please verify OTP first.');
                return;
            }

            const body = {
                userId: Number(paramUserId),
                fullName: name,
                countryId: Number(country),
                industryId: Number(industry),
                professionId: Number(profession),
                subProfessionId: Number(subProfession),
                yearsOfExperience: Number(experience),
                verificationCode: Number(verificationCode),
            };

            console.log('📦 submit payload:', body);
            console.log('📦 userId type:', typeof body.userId, body.userId);

            const selectedCountry =
                countryData.find(item => item.id === country)?.name || '';

            const selectedIndustry =
                pickerItems.find(item => item.value === industry)?.label || '';

            const selectedPlatform =
                platformData.find(item => item.id === platform)?.name || '';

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
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
            <ScrollView style={{ backgroundColor }}>
                <View style={styles.container}>
                    <View>
                        <View style={styles.headerContainer}>
                            <View style={styles.headerImageContainer}>
                                <Image style={{ height: responsiveHeight(12), width: responsiveWidth(87) }} source={Images.filmhook} resizeMode="stretch" />
                            </View>
                            <View style={styles.industryUserTextContainer}>
                                <Text style={styles.industryUserText}>Industry User</Text>
                            </View>
                        </View>

                        <View style={styles.verifiedContainer}>
                            <MIIcons
                                name="verified"
                                size={28}
                                color="#00a2e8"
                                style={styles.verified}
                            />
                            <Text style={styles.verificationText}>Verification Checklist</Text>
                        </View>

                        <View style={styles.textContainer}>
                            <View style={styles.rowGroup} ><MaterialIcons name="info" size={20} color='#00a2e8' /><Text style={styles.text1}>To become a verified industry user, you must have</Text></View>
                            <Text style={styles.text2} >complete and released at least one real project on any online platform. This proves you have practical experience and understand how to deploy film-related projects in the real world. This information is used only by Film-hook and will remain secure. Your details will not be shared with anyone</Text>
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
                            />
                        </View>

                        {value && (
                            <View style={styles.card}>
                                <View style={styles.leftRow}>
                                    <View style={styles.iconCircle}>
                                        <Icon
                                            name={value === 'skills' ? 'image' : 'id-card'}
                                            size={22}
                                            color="#000"
                                        />
                                    </View>

                                    <View style={styles.textBlock}>
                                        <Text style={styles.title}>
                                            {value === 'skills'
                                                ? 'Working Images & Videos'
                                                : 'Union Card'}
                                        </Text>

                                        <Text style={styles.subtitle}>
                                            {value === 'skills'
                                                ? 'Select 3 images + 2 videos'
                                                : 'Select 1 image'}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.uploadContainer}>
                                    <TouchableOpacity
                                        style={styles.uploadButton}
                                        disabled={isLoading}
                                        onPress={
                                            selectedMedia.length === 0
                                                ? handleUploadPress
                                                : uploadMedia
                                        }
                                    >
                                        <Text style={styles.uploadText}>
                                            {isLoading
                                                ? 'Uploading...'
                                                : selectedMedia.length === 0
                                                    ? 'Upload'
                                                    : `Save (${selectedMedia.length}/${value === 'skills' ? 5 : 1})`}
                                        </Text>
                                    </TouchableOpacity>
                                </View>


                                {Array.isArray(selectedMedia) && selectedMedia.length > 0 && (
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
                                )}

                            </View>
                        )}

                        <View
                            style={{ opacity: canGoStep2 ? 1 : 0.3 }}
                            pointerEvents={isStep1Valid ? 'auto' : 'none'}
                        >
                            <Text style={styles.stepText}>Step 2: Confirming your Secure Identity</Text>
                            <Text style={styles.stepSubTitle} >We require official government identification to confirm your identity and ensure the security of your account</Text>

                            <View
                                style={[
                                    styles.pickerContainer,
                                    {
                                        zIndex: open ? 3000 : 1,
                                        elevation: open ? 10 : 1,
                                    },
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
                                />
                            </View>

                            <View style={styles.cardContainer}>
                                <Text style={styles.cardTitle}>Upload Document Photo</Text>

                                <View style={styles.contentRow}>
                                    <View style={styles.uploadWrapper}>
                                        <Image source={Images.pixelcut_export} style={{ width: 23, height: 23 }} />
                                    </View>

                                    <TouchableOpacity style={[
                                        styles.primaryButton,
                                        {
                                            opacity: !docType ? 0.5 : 1,
                                            backgroundColor: !docType ? '#d6d6d6' : undefined
                                        }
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
                                <TouchableOpacity style={styles.uploadButton} onPress={uploadGovernmentDocument}>
                                    <Text style={styles.uploadText}>Save </Text>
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
                            style={{ opacity: isStep2Valid ? 1 : 0.3 }}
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
                                    <Icon
                                        name="sun"
                                        size={20}
                                        color="#333"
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
                                    <Icon
                                        name="clock"
                                        size={20}
                                        color="#333"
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
                                    <Icon
                                        name="map-pin"
                                        size={20}
                                        color="#333"
                                        style={styles.sunIcon}
                                    />
                                    <Text style={styles.tipText}>
                                        Begin your video from any location, but ensure you speak only
                                        the provided script.
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.enablePermission}>
                                <Text style={styles.enableText}>Enable Permissions</Text>
                                <View style={styles.imagesContainer}>
                                    <View style={styles.locationCircle}><Icon name="map-pin" size={22} color="#0077cc" /></View>
                                    <View style={styles.cameraCircle}><Icon name="camera" size={26} color="#0077cc" /></View>
                                    <View style={styles.micCircle}><Icon name="mic" size={22} color="#0077cc" /></View>
                                </View>
                                <Text style={styles.almostText}>Almost there! We just need quick access to:</Text>
                                <View style={styles.permissionBottomDiv}>
                                    <View style={styles.locationDiv}>
                                        <Icon name="map-pin" size={20} color="#000" />
                                        <Text style={styles.locationText}>Location</Text>
                                    </View>
                                    <View style={styles.locationDiv}>
                                        <Image style={styles.cameraLightImg} source={Images.cameralight} />
                                        <Text style={styles.locationText}>Camera</Text>
                                    </View>
                                    <View style={styles.locationDiv}>
                                        <Icon name="mic" size={20} color="#000" />
                                        <Text style={styles.locationText}>Microphone</Text>
                                    </View>
                                </View>
                            </View>

                            <View style={styles.startVideoSection}>
                                <Text style={styles.startVideoText}>Please start your video by saying</Text>
                                <Text style={styles.formText}>Fill the Form:</Text>
                                <View style={styles.formContainer2}>
                                    <Text style={styles.helloText}>Hello, I'm </Text>
                                    <TextInput
                                        style={styles.nameInput}
                                        value={name}
                                        onChangeText={setName}
                                    />
                                    <Icon
                                        name="edit-2"
                                        size={16}
                                        color="#000"
                                        style={styles.editIcon}
                                    />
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
                                                console.log('Opening country modal');
                                                setCountryModalVisible(true);
                                            }}
                                        >
                                            <Text
                                                style={[
                                                    styles.countryText,
                                                    { fontWeight: 'bold' },
                                                    !country && { color: 'black' },
                                                ]}
                                                numberOfLines={1}
                                            >
                                                {country
                                                    ? countryItems.find(i => i.value === country)?.label
                                                    : 'Select Country'}
                                            </Text>
                                            <MaterialIcons name="keyboard-arrow-down" size={18} color="#777" />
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
                                        style={styles.industryPicker}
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
                                                style={styles.industryText}
                                                numberOfLines={1}
                                            >
                                                {industry
                                                    ? pickerItems.find(i => i.value === industry)?.label
                                                    : 'Select your Industries'}
                                            </Text>

                                            <MaterialIcons name="keyboard-arrow-down" size={18} color="#777" />
                                        </TouchableOpacity>
                                    </View>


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
                                                style={styles.platformText}
                                                numberOfLines={1}
                                            >
                                                {platform
                                                    ? platformItems.find(i => i.value === platform)?.label
                                                    : 'Select Platform'}
                                            </Text>

                                            <MaterialIcons name="keyboard-arrow-down" size={18} color="#777" />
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
                                                style={styles.professionText}
                                                numberOfLines={1}
                                            >
                                                {profession
                                                    ? professionData.find(i => i.value === profession)?.label
                                                    : 'Select Profession'}
                                            </Text>

                                            <MaterialIcons name="keyboard-arrow-down" size={18} color="#777" />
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
                                        style={styles.subProfessionPicker}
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
                                                style={styles.professionText}
                                                numberOfLines={1}
                                            >
                                                {subProfession
                                                    ? subProfessionData.find(i => i.value === subProfession)?.label
                                                    : 'Select Sub Profession'}
                                            </Text>

                                            <MaterialIcons name="keyboard-arrow-down" size={18} color="#777" />
                                        </TouchableOpacity>
                                    </View>

                                    <Text styles={styles.industryFormText}>,</Text>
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
                                                            setSubProfession(item.value); // id only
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

                                        <Feather
                                            name="edit-2"
                                            size={14}
                                            color="#000"
                                            style={styles.editExperienceIcon}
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


                                <View
                                    style={styles.formContainer2}
                                >
                                    {verificationCode
                                        ? verificationCode.toString().split('').map((d, i) => (
                                            <View
                                                key={i}
                                                style={styles.verificationContainer}
                                            >
                                                <Text style={styles.verificationText2}>{d}</Text>
                                            </View>
                                        ))
                                        : [' ', ' ', ' ', ' '].map((d, i) => (
                                            <View
                                                key={i}
                                                style={styles.verificationContainer2}
                                            >
                                                <Text style={styles.verificationText2}> </Text>
                                            </View>
                                        ))
                                    }
                                </View>


                                <View style={{ width: '100%', alignItems: 'flex-end' }}>
                                    <TouchableOpacity
                                        style={[
                                            styles.submitBnt,
                                            { backgroundColor: formComplete ? '#00a2e8' : '#9e9e9e' }
                                        ]}
                                        disabled={!formComplete}
                                        onPress={handleSubmit}
                                    >
                                        <Text style={{ fontSize: 16, color: '#fff', fontWeight: 'bold' }}>
                                            Submit
                                        </Text>
                                    </TouchableOpacity>
                                </View>

                            </View>

                            <View
                                style={styles.videoBtn}>
                                <TouchableOpacity
                                    style={[styles.videoVerificationBtn, { backgroundColor: formComplete ? '#00a2e8' : '#9e9e9e' }]}
                                    onPress={() =>
                                        navigation.navigate('VideoVerificationScreen', {
                                            userId: paramUserId,
                                            email,
                                            password
                                        })
                                    }
                                >
                                    <Text style={styles.videoBtnText}>
                                        Start Video Verification
                                    </Text>
                                </TouchableOpacity>

                            </View>




                            <View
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
                            </View>
                        </View>



                        <View style={styles.finishBtn}>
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

                        </View>
                        <View style={styles.backBtn}>
                            <TouchableOpacity activeOpacity={0.7} style={styles.backBtnTouch}>
                                <Feather name="arrow-left" size={25} color="#00a2e8" style={styles.arrowBack} />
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
        flex: 1,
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
    industryUserTextContainer: {
        position: 'absolute',
        top: '85%',
        right: '8%',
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
    noteText: {
        color: 'black',
        marginTop: 5,
        textAlign: 'justify'
    },
    noteBold: {
        fontWeight: 700
    },
    textContainer: {
        flexDirection: 'column',
        paddingHorizontal: 30,
        marginTop: 20
    },
    rowGroup: {
        flexDirection: 'row'
    },
    text1: { fontSize: 14, color: 'black' },
    text2: { fontSize: 14, color: 'black', textAlign: 'justify' },
    stepText: { fontSize: 17, fontWeight: 'bold', color: 'black', textAlign: 'left', paddingHorizontal: 30, marginTop: 10 },
    stepSubTitle: { fontSize: 14, color: 'black', paddingHorizontal: 30, marginTop: 5 },
    formContainer: {
        width: '100%',
        borderRadius: responsiveWidth(5),
        justifyContent: 'center',
        alignItems: 'center',
    },
    picker: {
        color: '#444',
        fontSize: 14,
    },
    pickerContainer: {
        marginHorizontal: 30,
        marginTop: 20,
        zIndex: 1000
    },
    pickerPlaceholder: {
        fontWeight: 'bold'
    },
    pickerStyle: {
        borderColor: 'gray',
        borderWidth: 1,
        borderRadius: 4,
    },
    pickerDropdown: {
        borderColor: 'gray',
        borderWidth: 1,
        zIndex: 3000,
        elevation: 10,
    },
    card: {
        backgroundColor: '#E9F7FF',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginHorizontal: 30,
        marginTop: 10,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    leftRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 10,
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
    textBlock: {
        flex: 1,
    },
    title: {
        fontWeight: '700',
        fontSize: 14,
        color: '#333',
    },
    uploadContainer: {
        width: '100%',
        alignItems: 'flex-end',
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
        width: 100,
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
    iconWrapper: {
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#00A0E3',
        backgroundColor: '#ffffff',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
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
    primaryButton: {
        flex: 1,
        // backgroundColor: '#00A0E3',
        borderRadius: 6,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },
    primaryButtonText: {
        color: '#ffffff',
        fontWeight: '700',
        fontSize: 13,
    },
    footerContainer: {
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    footerText: {
        fontSize: 11,
        color: '#555',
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
        color: 'black',
        textAlign: 'left',
        paddingHorizontal: 30,
        marginTop: 10,
        fontSize: 17,
        fontWeight: 'bold'
    },
    step3Text2: {
        color: 'black',
        textAlign: 'left',
        paddingHorizontal: 30,
        marginTop: 10,
        fontSize: 14,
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
        color: 'black',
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
        color: 'black',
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
        color: '#444',
        textAlign: 'center',
        marginBottom: 26,
    },
    permissionBottomDiv: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '90%',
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
        color: 'black'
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
        marginBottom: 8
    },
    verificationContainer: {
        width: 32,
        height: 32,
        borderWidth: 1,
        borderColor: '#000',
        marginHorizontal: 4,
        justifyContent: 'center',
        alignItems: 'center',
    },
    verificationContainer2: {
        width: 32,
        height: 32,
        borderWidth: 1,
        borderColor: '#000',
        marginHorizontal: 4,
        justifyContent: 'center',
        alignItems: 'center',
    },
    verificationText2: {
        fontSize: 16,
        color: 'black',
    },
    helloText: {
        color: 'black',
    },
    industryPicker: {
        width: 170,
        height: 32,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 4,
        paddingHorizontal: 8,
        justifyContent: 'center',
    },
    industryField: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '100%',
    },
    professionText: {
        fontSize: 12,
        color: '#000',
        fontWeight: 'bold',
        flex: 1,
    },
    industryText: {
        fontSize: 12,
        color: '#000',
        fontWeight: 'bold',
        flex: 1,
    },
    platformText: {
        fontSize: 12,
        color: '#000',
        fontWeight: 'bold',
        flex: 1,
    },
    industryFormText: {
        fontSize: 14,
        color: '#000'
    },
    experienceField: {
        width: 120,
        borderBottomWidth: 1,
        borderColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    experienceInput: {
        width: '100%',
        paddingVertical: 2,
        fontSize: 14,
        textAlign: 'center',
        color: 'black',
    },
    subProfessionPicker: {
        width: 210,
        height: 32,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 4,
        paddingHorizontal: 8,
        justifyContent: 'center',
        marginRight: 4,
    },
    nameInput: {
        borderBottomWidth: 1,
        borderColor: '#000',
        paddingVertical: 2,
        color: 'black',
        fontSize: 14,
        width: 150,
        textTransform: 'capitalize'
    },
    editExperienceIcon: {
        position: 'absolute',
        right: -4,
        bottom: 2,
    },
    experienceText: {
        fontSize: 14,
        color: '#000',
        marginLeft: 10
    },
    editIcon: {
        position: 'absolute',
        right: 130,
        bottom: 4,
    },
    countryContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8
    },
    countryBox: {
        width: 160,
        height: 36,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 4,
        paddingHorizontal: 8,
        justifyContent: 'center',
    },
    videoVerificationBtn: {
        // backgroundColor: '#9e9e9e',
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
    noteSection: {
        backgroundColor: "#f5f5f5",
        marginHorizontal: 10,
        paddingVertical: 5,
        paddingHorizontal: 10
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
        fontSize: 14,
        color: '#333',
        lineHeight: 17,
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
        // backgroundColor: '#9e9e9e',
        paddingHorizontal: 15,
        paddingVertical: 5,
        borderRadius: 5,

    },
    imagesRow: {
        marginTop: 6,
        paddingVertical: 10,
        marginBottom: 10
    },
    imagesScroll: {
        paddingHorizontal: 4,
        flexDirection: 'row',
    },
    imageWrapper: {
        position: 'relative',
        marginRight: 8,
        marginBottom: 20,
        marginTop: 10
    },
    cardImage: {
        width: 110,
        height: 110,
        borderRadius: 8,
        borderWidth: 2,
        // borderColor: selectedMedia.length === 3 ? '#10b981' : '#e5e7eb',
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
    badge: {
        position: 'absolute',
        bottom: -4,
        left: -4,
        backgroundColor: '#3b82f6',
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    badgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
    },
    remainingText: {
        fontSize: 12,
        color: '#6b7280',
        textAlign: 'center',
        marginTop: 8,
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
        paddingHorizontal: 12,
        paddingVertical: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    commaText: {
        fontSize: 14
    },
    countryText: {
        fontSize: 12,
        color: '#000',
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
        borderBottomColor: 'red',
    },
    countryOptionText: {
        fontSize: 14,
        color: '#333',
    },

})