import AsyncStorage from '@react-native-async-storage/async-storage'; // 👈 Add this
import { pick, types } from '@react-native-documents/picker';
import Feather from '@react-native-vector-icons/feather';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Image, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { responsiveFontSize, responsiveHeight } from 'react-native-responsive-dimensions';
import { Pressable, ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { PromoteServices } from '../../hooks/services';

const FORM_DATA_KEY = '@promote_form_data'; // 👈 Same key as other screens
const PickerIcon = () => (
    <Ionicons
        name="chevron-down"
        size={18}
        color="#777"
    />
);

const PromoteBusinessAddress = ({ navigation, route }) => {
    const [isOn, setIsOn] = useState(false);
    const translateAnim = useRef(new Animated.Value(0)).current;
    const [isLogoOn, setIsLogoOn] = useState(false);
    const logoAnim = useRef(new Animated.Value(0)).current;
    const [selectedImage, setSelectedImage] = useState(null);
    const [secondMediaUri, setSecondMediaUri] = useState(null);
    const [businessName, setBusinessName] = useState('');
    const [pageOptions, setPageOptions] = useState({});
    const [selectedCTA, setSelectedCTA] = useState(null);
    const [pageDataList, setPageDataList] = useState([]);
    const [openPageIds, setOpenPageIds] = useState({});

    // 👇 Store all form data from previous screens
    const [formData, setFormData] = useState({});

    // 👇 Load all data on mount
    useEffect(() => {
        loadAllData();
    }, []);

    // ✅ Load everything from AsyncStorage
    const loadAllData = async () => {
        try {
            const savedData = await AsyncStorage.getItem(FORM_DATA_KEY);

            if (savedData) {
                const data = JSON.parse(savedData);
                console.log('📦 Loaded all data from storage:', data);

                setFormData(data); // Store all previous screen data

                // Restore current screen fields
                if (data.businessName) setBusinessName(data.businessName);
                if (data.isOn !== undefined) setIsOn(data.isOn);
                if (data.isLogoOn !== undefined) setIsLogoOn(data.isLogoOn);
                if (data.selectedImage) setSelectedImage(data.selectedImage);
                if (data.secondMediaUri) setSecondMediaUri(data.secondMediaUri);
                if (data.selectedCTA) setSelectedCTA(data.selectedCTA);

                console.log('✅ Business address data restored');

                // Load page data if categoryId exists
                if (data.categoryId) {
                    loadPageData(data.categoryId);
                }
            } else {
                console.log('⚠️ No saved data found');
            }
        } catch (error) {
            console.error('❌ Error loading data:', error);
        }
    };

    // Load page data from API
    const loadPageData = async (categoryId) => {
        try {
            const apiData = await PromoteServices.getValueByObject(categoryId);

            const dynamicMock = apiData.map((item, index) => ({
                pageId: item.pageId ?? `page-${index}`,
                pageData: item.pageData,
            }));
            setPageDataList(dynamicMock);
        } catch (error) {
            console.error('❌ Error loading pageData:', error.message);
        }
    };

    const saveFormData = async () => {
        try {
            // 👇 CRITICAL: Get existing data first
            const existingData = await AsyncStorage.getItem(FORM_DATA_KEY);
            const existingFormData = existingData ? JSON.parse(existingData) : {};

            console.log('📦 PromoteBusinessAddress - Existing data:', {
                adType: existingFormData.adType,
                advHeadline: existingFormData.advHeadline,
                selectedPromoteId: existingFormData.selectedPromoteId,
            });

            // Merge current screen data with existing data
            const updatedFormData = {
                ...existingFormData, // 👈 Keep ALL previous data
                ...formData, // 👈 Then merge stored formData
                // Current screen specific fields
                businessName,
                isOn,
                isLogoOn,
                selectedImage,
                secondMediaUri,
                selectedCTA,
                visitTypeId: selectedCTA?.detailId,
                visitTypeLabel: selectedCTA?.detailTitle,
                visitPageData: selectedCTA?.pageData,
                visitPageId: selectedCTA?.pageId,
                businessAddressDoc: selectedImage,
                officialLogo: secondMediaUri,
                savedAt: new Date().toISOString(),
            };

            console.log('💾 PromoteBusinessAddress - Saving merged data:', {
                adType: updatedFormData.adType,
                advHeadline: updatedFormData.advHeadline,
                selectedPromoteId: updatedFormData.selectedPromoteId,
                visitTypeId: updatedFormData.visitTypeId,
            });

            await AsyncStorage.setItem(FORM_DATA_KEY, JSON.stringify(updatedFormData));
            console.log('✅ PromoteBusinessAddress - Data saved successfully');

            // Update local state
            setFormData(updatedFormData);
        } catch (error) {
            console.error('❌ Error saving form data:', error);
        }
    };


    // Auto-save with debounce
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (businessName || selectedImage || secondMediaUri || selectedCTA) {
                saveFormData();
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [businessName, isOn, isLogoOn, selectedImage, secondMediaUri, selectedCTA]);

    const hideBusinessSection = formData.selectedObjective === "Individual";

    const pickSecondMedia = () => {
        const options = {
            mediaType: 'photo',
            quality: 1,
            includeBase64: false,
        };

        launchImageLibrary(options, (response) => {
            if (response.didCancel) return;
            if (response.errorCode) {
                Alert.alert('Error', response.errorMessage);
                return;
            }
            const uri = Platform.OS === 'ios' ? response.assets[0].uri : response.assets[0].uri;
            setSecondMediaUri(uri);
        });
    };

    const pickDocument = async () => {
        try {
            const result = await pick({
                type: [types.pdf],
                allowMultiSelection: false,
            });

            if (result && result.length > 0) {
                const doc = result[0];

                if (!doc.hasRequestedType) {
                    Alert.alert('Invalid', 'PDF only please');
                    return;
                }

                setSelectedImage(doc.uri);
            }
        } catch (error) {
            console.log('Picker error:', error);
        }
    };

    const handleNext = async () => {
        // ✅ Check if coming from PromoteRecentPosts
        const isFromRecentPosts = route?.params?.flag === 'recent';

        // Validation - Skip if from recent posts
        if (!isFromRecentPosts) {
            if (!selectedCTA || !selectedCTA.detailId) {
                Alert.alert('Selection Required', 'Please select one action button');
                return;
            }

            if (!selectedImage) {
                Alert.alert('Document Required', 'Please upload Business Address Document');
                return;
            }

            if (isOn && !businessName.trim()) {
                Alert.alert('Business Name Required', 'Please enter Business Name');
                return;
            }

            if (isLogoOn && !secondMediaUri) {
                Alert.alert('Logo Required', 'Please upload Official Logo');
                return;
            }

            // ✅ Validate based on promotion type (only if NOT from recent posts)
            const isNewPromotion = !formData.selectedPromoteId;

            if (isNewPromotion) {
                // NEW promotion - check categoryId exists
                if (!formData.categoryId) {
                    Alert.alert('Error', 'Missing category data. Please go back and select promotion objective.');
                    return;
                }
            } else {
                // Re-promotion - check selectedPromoteId and categoryId
                if (!formData.selectedPromoteId || !formData.categoryId) {
                    Alert.alert('Error', 'Missing data from previous screens. Please go back and complete the form.');
                    return;
                }
            }
        }

        // ✅ Save complete data (conditionally based on whether from recent posts)
        const completeData = {
            ...formData,
            savedAt: new Date().toISOString(),
        };

        // ✅ Only add business address data if NOT from recent posts
        if (!isFromRecentPosts) {
            completeData.businessName = businessName;
            completeData.isOn = isOn;
            completeData.isLogoOn = isLogoOn;
            completeData.selectedImage = selectedImage;
            completeData.secondMediaUri = secondMediaUri;
            completeData.selectedCTA = selectedCTA;
            completeData.visitTypeId = selectedCTA.detailId;
            completeData.visitTypeLabel = selectedCTA.detailTitle;
            completeData.visitPageData = selectedCTA.pageData;
            completeData.visitPageId = selectedCTA.pageId;
            completeData.businessAddressDoc = selectedImage;
            completeData.officialLogo = secondMediaUri;
        } else {
            // Keep existing values if they exist (optional fields that user might fill)
            if (businessName) completeData.businessName = businessName;
            if (selectedImage) completeData.selectedImage = selectedImage;
            if (secondMediaUri) completeData.secondMediaUri = secondMediaUri;
            if (selectedCTA) {
                completeData.selectedCTA = selectedCTA;
                completeData.visitTypeId = selectedCTA.detailId;
                completeData.visitTypeLabel = selectedCTA.detailTitle;
                completeData.visitPageData = selectedCTA.pageData;
                completeData.visitPageId = selectedCTA.pageId;
            }
            completeData.isOn = isOn;
            completeData.isLogoOn = isLogoOn;
        }

        await AsyncStorage.setItem(FORM_DATA_KEY, JSON.stringify(completeData));

        const isNewPromotion = !formData.selectedPromoteId;

        console.log('✅ BusinessAddress - Navigating with:', {
            promoteType: isNewPromotion ? 'NEW' : 'RE-PROMOTE',
            selectedPromoteId: completeData.selectedPromoteId || 'NEW',
            categoryId: completeData.categoryId,
            visitTypeId: completeData.visitTypeId,
            isFromRecentPosts: isFromRecentPosts,
        });

        // Navigate without params
        navigation.navigate('PromoteDetails');
    };

    const toggleSwitch = () => {
        const toValue = isOn ? 0 : 14;
        Animated.timing(translateAnim, {
            toValue,
            duration: 200,
            useNativeDriver: true,
        }).start();
        setIsOn(!isOn);
    };

    const togglePage = async (pageId) => {
        if (!pageId) {
            console.warn('❌ togglePage called with invalid pageId');
            return;
        }

        setOpenPageIds(prev => ({
            [pageId]: !prev[pageId],
        }));

        if (!pageOptions[pageId]) {
            try {
                const details = await PromoteServices.getFinalObjectValue(pageId);
                setPageOptions(prev => ({
                    ...prev,
                    [pageId]: details.map(item => ({
                        detailId: item.detailId,
                        detailTitle: item.detailTitle,
                    })),
                }));
            } catch (error) {
                console.error('❌ Failed loading details:', error.message);
            }
        }
    };

    const handleActionSelect = (pageId, pageData, detail) => {
        setSelectedCTA({
            pageId,
            pageData,
            detailId: detail.detailId,
            detailTitle: detail.detailTitle,
        });
    };

    const toggleLogo = () => {
        const toValue = isLogoOn ? 0 : 14;
        Animated.timing(logoAnim, {
            toValue,
            duration: 200,
            useNativeDriver: true,
        }).start();
        setIsLogoOn(!isLogoOn);
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
            <ScrollView
                style={styles.mainContainer}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.promoteHeading}>Choose Your Promote Action Button</Text>
                <Text style={styles.label2}>
                    {formData.selectedObjectiveOne
                        ? `${formData.selectedObjectiveOne} - Select Contact/Visit Type`
                        : 'Select Contact/Visit Type'
                    }
                </Text>

                {pageDataList.map(item => {
                    return (
                        <View key={item.pageId} style={styles.container}>
                            <TouchableOpacity
                                style={styles.input}
                                activeOpacity={0.7}
                                onPress={() => togglePage(item.pageId)}
                            >
                                <Text style={styles.pageData}>
                                    {item.pageData}
                                </Text>

                                <View style={styles.pickerBox}>
                                    <PickerIcon />
                                </View>
                            </TouchableOpacity>

                            {openPageIds[item.pageId] && (
                                pageOptions[item.pageId] ? (
                                    pageOptions[item.pageId].map(detail => {
                                        const isSelected =
                                            selectedCTA?.pageId === item.pageId &&
                                            selectedCTA?.detailId === detail.detailId;

                                        return (
                                            <View key={detail.detailId} style={styles.actionItem}>
                                                <Pressable
                                                    style={[
                                                        styles.actionBtn,
                                                        isSelected && styles.actionBtnActive
                                                    ]}
                                                    onPress={() =>
                                                        handleActionSelect(item.pageId, item.pageData, detail)
                                                    }
                                                >
                                                    <Text
                                                        style={[
                                                            styles.actionLabel,
                                                            isSelected && styles.actionLabelActive
                                                        ]}
                                                    >
                                                        {detail.detailTitle}
                                                    </Text>

                                                    <View style={styles.radioOuter}>
                                                        {isSelected && <View style={styles.radioInner} />}
                                                    </View>
                                                </Pressable>
                                            </View>
                                        );
                                    })
                                ) : (
                                    <Text style={styles.loadingText}>
                                        Loading options…
                                    </Text>
                                )
                            )}
                        </View>
                    );
                })}

                <Text style={styles.label1}>Business Address Document</Text>
                <TouchableOpacity
                    style={styles.uploadContainer}
                    activeOpacity={0.7}
                    onPress={pickDocument}
                >
                    <Image source={Images.addPhotoIcon} style={styles.addPhotoIcon} />
                    <View style={styles.uploadSmallBox}>
                        <Text>Upload</Text>
                        <Feather name="upload" size={15} color="gray" />
                    </View>
                </TouchableOpacity>

                <Text style={styles.exampleText}>(Example: License, Tax Certificate, Rental Agreement, Electricity bill etc)</Text>

                {selectedImage && (
                    <View style={styles.pdfPreviewContainer}>
                        <View style={styles.pdfPreview}>
                            <Feather name="file-text" size={40} color="#28a745" />
                            <Text style={styles.pdfStatus}>✅ PDF Selected</Text>
                            <Text style={styles.pdfInfo}>Ready for upload</Text>
                        </View>
                    </View>
                )}

                {!hideBusinessSection && (
                    <>
                        <View style={styles.boxGroup}>
                            <Text style={styles.label1}>Enter Your Business Name</Text>
                            <Pressable
                                onPress={toggleSwitch}
                                style={[
                                    styles.track,
                                    isOn && styles.trackEnable
                                ]}
                            >
                                <Animated.View style={[styles.thumb, { transform: [{ translateX: translateAnim }] }]} />
                            </Pressable>
                        </View>

                        {isOn && (
                            <TextInput
                                style={styles.input}
                                placeholder='Please Enter...'
                                value={businessName}
                                onChangeText={setBusinessName}
                            />
                        )}

                        <View style={styles.boxGroup}>
                            <Text style={styles.label1}>Upload Official Logo</Text>
                            <Pressable
                                onPress={toggleLogo}
                                style={[
                                    styles.track,
                                    isLogoOn && styles.trackEnable2
                                ]}
                            >
                                <Animated.View style={[styles.thumb, { transform: [{ translateX: logoAnim }] }]} />
                            </Pressable>
                        </View>
                        {isLogoOn &&
                            <TouchableOpacity style={styles.uploadContainer} onPress={pickSecondMedia} activeOpacity={0.7}>
                                {secondMediaUri ? (
                                    <Image source={{ uri: secondMediaUri }} style={styles.addPhotoIcon} />
                                ) : (
                                    <Image source={Images.addPhotoIcon} style={styles.addPhotoIcon} />
                                )}
                                <View style={styles.uploadSmallBox}>
                                    <Text>Upload</Text>
                                    <Feather name="upload" size={15} color="gray" />
                                </View>
                            </TouchableOpacity>
                        }
                    </>
                )}

                <Pressable
                    style={styles.button}
                    onPress={handleNext}
                >
                    <Text style={styles.buttonText}>NEXT</Text>
                </Pressable>

            </ScrollView>
        </KeyboardAvoidingView>
    )
}

export default PromoteBusinessAddress

const styles = StyleSheet.create({
    mainContainer: {
        paddingHorizontal: 15,
        paddingTop: 10,
    },
    button: {
        backgroundColor: '#00A2E8',
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 30,
        marginTop: 10
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    label1: {
        fontSize: 17,
        fontWeight: 'bold'
    },
    label2: {
        fontSize: 15,
        fontWeight: 'bold',
        marginBottom: 15
    },
    pickerBox: {
        position: 'absolute', right: 12, top: 18
    },
    loadingText: {
        marginTop: 8, color: '#888'
    },
    container: {
        marginBottom: 16
    },
    input: {
        height: responsiveHeight(5.5),
        borderWidth: 1,
        borderColor: '#585858',
        borderRadius: 5,
        width: '100%',
        flexDirection: 'column',
        alignItems: 'center',
        fontSize: responsiveFontSize(2.0),
        fontWeight: '500',
        fontFamily: 'Quicksand-Medium',
        paddingLeft: 15,
        justifyContent: 'center',
    },
    pageData: {
        fontSize: 16
    },
    uploadContainer: {
        width: '50%',
        marginHorizontal: 'auto',
        borderColor: '#ccc',
        borderWidth: 2,
        borderRadius: 10,
        height: responsiveHeight(12),
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 5
    },
    addPhotoIcon: {
        width: 70,
        height: 70,
    },
    uploadSmallBox: {
        flexDirection: 'row',
        alignItems: 'center',
        columnGap: 5
    },
    exampleText: {
        color: '#00A2E8',
        marginTop: 10
    },
    boxGroup: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
        marginTop: 10
    },
    track: {
        width: 36,
        height: 18,
        backgroundColor: '#ccc',
        borderRadius: 17,
        justifyContent: 'center',
        paddingHorizontal: 4,
    },
    trackEnable: {
        width: 36,
        height: 18,
        backgroundColor: '#00a2e8',
        borderRadius: 17,
        justifyContent: 'center',
        paddingHorizontal: 4,
    },
    trackEnable2: {
        width: 36,
        height: 18,
        backgroundColor: '#00a2e8',
        borderRadius: 17,
        justifyContent: 'center',
        paddingHorizontal: 4,
    },
    thumb: {
        width: 16,
        height: 16,
        borderRadius: 13,
        backgroundColor: 'white',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 3,
    },
    promoteHeading: {
        textAlign: 'center',
        fontSize: 18,
        fontWeight: 'bold',
        marginVertical: 15
    },
    actionItem: {
        marginVertical: 4
    },
    actionBtn: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 3,
        borderRadius: 8,
        backgroundColor: 'transparent',
    },
    radioOuter: {
        width: 20, height: 20, borderRadius: 10, borderWidth: 2,
        borderColor: '#999', justifyContent: 'center', alignItems: 'center',
    },
    radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#2196F3' },
    actionLabel: { fontSize: 16 },
    pdfPreviewContainer: {
        marginTop: 12,
        padding: 15,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#d4edda',
    },
    pdfPreview: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    pdfStatus: {
        fontSize: 16,
        fontWeight: '600',
        color: '#28a745',
    },
    pdfInfo: {
        fontSize: 12,
    },
    scrollContent: {
        paddingBottom: 60,   // ensures the NEXT button is visible above the keyboard
    },

})
