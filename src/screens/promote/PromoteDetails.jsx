import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { Dimensions, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Carousel from 'react-native-reanimated-carousel';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { Pressable, ScrollView, Text, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { PromoteServices } from '../../hooks/services';

const { width } = Dimensions.get('window');
const FORM_DATA_KEY = '@promote_form_data';

const PromoteDetails = ({ navigation }) => {
    const [formData, setFormData] = useState({});
    const [promotePosts, setPromotePosts] = useState([]);
    const [postFiles, setPostFiles] = useState([]);
    const [activeIndex, setActiveIndex] = useState(0); // 👈 NEW: Track active slide

    useEffect(() => {
        loadAllData();
    }, []);

    const loadAllData = async () => {
        try {
            const savedData = await AsyncStorage.getItem(FORM_DATA_KEY);

            if (savedData) {
                const data = JSON.parse(savedData);
                console.log('📦 PromoteDetails loaded data:', data);
                setFormData(data);

                // 👇 Set postFiles from selectedMediaFiles
                if (data.selectedMediaFiles && data.selectedMediaFiles.length > 0) {
                    setPostFiles(data.selectedMediaFiles);
                    console.log('📸 Post files loaded:', data.selectedMediaFiles.length);
                    console.log('📸 First image:', data.selectedMediaFiles[0]);
                } else {
                    console.log('⚠️ No selectedMediaFiles found in data');
                }
            } else {
                console.log('⚠️ PromoteDetails: No saved data found');
            }
        } catch (error) {
            console.error('❌ PromoteDetails error loading data:', error);
        }
    };



    const getPromoteDetails = async () => {
        try {
            const result = await PromoteServices.getRecentPromote();
            setPromotePosts(result);
        } catch (error) {
            throw error;
        }
    }

    useEffect(() => {
        getPromoteDetails();
    }, []);

    // 👇 Re-load data after API response is available
    useEffect(() => {
        if (promotePosts.length > 0) {
            loadAllData();
        }
    }, [promotePosts]);

    const handleNext = async () => {
        navigation.navigate('PromoteBudgetPage');
    };

    return (
        <ScrollView style={styles.mainContainer}>
            {/* POST IMAGE CAROUSEL */}
            <GestureHandlerRootView style={styles.coverCarouselContainer}>
                <Pressable>
                    {postFiles.length > 0 ? (
                        <Carousel
                            loop={postFiles.length > 1}
                            width={width}
                            height={350}
                            autoPlay={postFiles.length > 1}
                            data={postFiles}
                            scrollAnimationDuration={1000}
                            onSnapToItem={(index) => setActiveIndex(index)}
                            renderItem={({ item }) => (
                                <View style={styles.coverSlide}>
                                    <FastImage
                                        source={{ uri: item.image }}  // 👈 Changed from item.filePath to item.image
                                        style={styles.coverImage}
                                        resizeMode={FastImage.resizeMode.cover}
                                    />
                                </View>
                            )}
                        />
                    ) : (
                        <View style={styles.placeholderCover}>
                            <FastImage
                                source={Images.Caves}
                                style={styles.coverPlaceholderImage}
                                resizeMode={FastImage.resizeMode.contain}
                            />
                            <Text style={styles.placeholderText}>No Post Images</Text>
                        </View>
                    )}
                </Pressable>

                {/* Pagination Dots */}
                {postFiles.length > 1 && (
                    <View style={styles.paginationContainer}>
                        {postFiles.map((_, index) => (
                            <View
                                key={index}
                                style={[
                                    styles.paginationDot,
                                    index === activeIndex && styles.paginationDotActive
                                ]}
                            />
                        ))}
                    </View>
                )}
            </GestureHandlerRootView>

            <View style={styles.businessBox}>
                {/* HEADER */}
                <View style={styles.productHeading}>
                    <View style={styles.profileImg}>
                        <FastImage
                            style={styles.profileImage}
                            resizeMode={FastImage.resizeMode.cover}
                            source={formData.officialLogo ? { uri: formData.officialLogo } : Images.Caves}
                        />
                    </View>
                    <Text style={styles.productName}>{formData.advHeadline || 'No headline'}</Text>
                </View>

                <Text style={styles.descriptionBox}>{formData.description || 'No description'}</Text>

                {/* BUSINESS INFO */}
                <View style={styles.rowBox}>
                    <Text style={styles.label}>Business Type:</Text>
                    <Text style={styles.value}>{formData.selectedObjective || '-'}</Text>
                </View>

                <View style={styles.rowBox}>
                    <Text style={styles.label}>Business Location:</Text>
                    <Text style={styles.value}>{formData.country || '-'}</Text>
                </View>

                <View style={styles.rowBox}>
                    <Text style={styles.label}>Business Name:</Text>
                    <Text style={styles.value}>{formData.businessName || '-'}</Text>
                </View>

                {formData.selectedCTA ? (
                    <View style={styles.rowBox}>
                        <Text style={styles.label}>
                            {formData.selectedCTA.pageData}
                        </Text>
                        <Text style={styles.value}>
                            {formData.selectedCTA.detailTitle}
                        </Text>
                    </View>
                ) : (
                    <Text style={styles.noPromoteText}>
                        No promote action selected
                    </Text>
                )}

                {/* ADVERTISING OBJECTIVE */}
                <View style={styles.rowBox}>
                    <Text style={styles.label}>Advertising Objective:</Text>
                    <Text style={styles.value}>
                        {formData.selectedObjectiveOne || '-'}
                    </Text>
                </View>

                {/* WHATSAPP NUMBER */}
                {formData.whatsappNumber && (
                    <View style={styles.rowBox}>
                        <Text style={styles.label}>WhatsApp Number:</Text>
                        <Text style={styles.value}>{formData.whatsappNumber}</Text>
                    </View>
                )}

                {/* BUSINESS ADDRESS DOC */}
                <View style={styles.rowBox}>
                    <Text style={styles.label}>Business Address Document:</Text>
                </View>

                <View style={styles.pdfBox}>
                    <Text style={styles.grayText}>
                        {formData.businessAddressDoc ? '✓ Document uploaded' : 'No document uploaded'}
                    </Text>
                </View>

                {/* NEXT BUTTON */}
                <Pressable style={styles.budgetBtn} onPress={handleNext}>
                    <Text style={styles.budgetText}>Set Your Budget</Text>
                </Pressable>
            </View>
        </ScrollView>
    )
}

export default PromoteDetails

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
    },
    budgetBtn: {
        width: '100%',
        backgroundColor: '#00a2e8',
        height: responsiveHeight(5),
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 5,
        marginTop: 15,
        marginBottom: 20
    },
    budgetText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 17
    },
    productHeading: {
        flexDirection: 'row',
        alignItems: 'center',
        columnGap: 10
    },
    profileImg: {
        width: responsiveWidth(10),
        height: responsiveHeight(4.5),
    },
    profileImage: {
        width: '100%',
        height: '100%',
        borderRadius: 50
    },
    productName: {
        fontSize: 18,
        fontWeight: 'bold'
    },
    descriptionBox: {
        marginTop: 5
    },
    rowBox: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 15
    },
    label: {
        fontWeight: '600'
    },
    value: {
        lineHeight: 20
    },
    noPromoteText: {
        color: 'gray',
        marginVertical: 4
    },
    businessBox: {
        paddingHorizontal: 10,
        marginTop: 15
    },
    pdfBox: {
        width: '90%',
        borderColor: 'black',
        borderWidth: 1,
        borderRadius: 5,
        paddingVertical: 10,
        marginHorizontal: 'auto',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10
    },
    grayText: {
        color: 'gray'
    },
    
    // 👇 NEW: Carousel styles
    coverCarouselContainer: {
        width: '100%',
        height: 350,
    },
    coverSlide: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    coverImage: {
        width: '100%',
        height: '100%',
    },
    placeholderCover: {
        width: '100%',
        height: 350,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f0f0f0',
    },
    coverPlaceholderImage: {
        width: 100,
        height: 100,
        marginBottom: 10,
    },
    placeholderText: {
        color: '#999',
        fontSize: 16,
    },
    // 👇 NEW: Pagination dots
    paginationContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
        bottom: 20,
        left: 0,
        right: 0,
        backgroundColor: "transparent"
    },
    paginationDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.5)',
        marginHorizontal: 4,
    },
    paginationDotActive: {
        backgroundColor: '#fff',
        width: 10,
        height: 10,
        borderRadius: 5,
    },
})
