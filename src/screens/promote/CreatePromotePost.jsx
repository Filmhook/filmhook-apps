import AsyncStorage from '@react-native-async-storage/async-storage';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Image, KeyboardAvoidingView, Modal, Platform, StyleSheet, useWindowDimensions } from 'react-native';
import RNFS from 'react-native-fs';
import ImageCropPicker from 'react-native-image-crop-picker';
import { launchImageLibrary } from 'react-native-image-picker';
import RNPickerSelect from 'react-native-picker-select';
import { responsiveFontSize, responsiveHeight } from 'react-native-responsive-dimensions';
import Video from 'react-native-video';
import { Pressable, ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { PromoteServices } from '../../hooks/services';
import { ThemeContext } from '../../theme/ThemeProvider';
import { advTypeItems } from '../../utils/data';

// ✅ NEW: Import storage hook
import AntDesign from '@react-native-vector-icons/ant-design';
import { usePromoteStorage } from './utils/usePromoteStorage';

const PickerIcon = () => (
    <Ionicons name="chevron-down" size={18} color="white" />
);

const CreatePromotePost = ({ navigation }) => {
    const [description, setDescription] = useState('');
    const MAX_WORDS = 500;
    const [adType, setAdvType] = useState(null);

    // ✅ CHANGED: Now stores array of URIs
    const [selectedMediaFiles, setSelectedMediaFiles] = useState([]);
    const [currentMediaIndex, setCurrentMediaIndex] = useState(0);

    const [editModalVisible, setEditModalVisible] = useState(false);
    const [imageToEdit, setImageToEdit] = useState(null);
    const [advHeadline, setAdvHeadline] = useState('');
    const [selectedPromoteId, setSelectedPromoteId] = useState(null);
    const [promotePosts, setPromotePosts] = useState([]);
    const selectedPromoteRef = useRef(null);
    const [gridPosts, setGridPosts] = useState([]);
    const [gridSelectedIds, setGridSelectedIds] = useState([]);
    const [previewFile, setPreviewFile] = useState(null);
    const [showPostModal, setShowPostModal] = useState(false);
    const theme = useContext(ThemeContext);
    const { width: SCREEN_WIDTH } = useWindowDimensions();
    const [activeSlideIndex, setActiveSlideIndex] = useState(0);
    const sliderRef = useRef(null);
    // ✅ NEW: Use storage hook
    const { saveFormData, clearFormData } = usePromoteStorage();

    // ✅ NEW: Clear old data when component mounts
    useEffect(() => {
        const initNewPromotion = async () => {
            await clearFormData();
            await AsyncStorage.removeItem('selectedpromoteId');
            console.log('🧹 CreatePromotePost - Starting NEW promotion');
        };
        initNewPromotion();
    }, []);

    // ✅ UPDATED: Auto-save with multiple media files
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (adType || advHeadline || description || selectedMediaFiles.length > 0) {
                saveFormData({
                    adType,
                    advHeadline,
                    description,
                    selectedMediaFiles,
                });
                console.log('💾 CreatePromotePost - Auto-saved:', {
                    adType,
                    advHeadline: advHeadline?.substring(0, 20),
                    descriptionLength: description?.length,
                    mediaCount: selectedMediaFiles.length,
                });
            }
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [adType, advHeadline, description, selectedMediaFiles]);

    const openEditModal = async (index) => {
        if (!selectedMediaFiles[index]) return;

        let uri = selectedMediaFiles[index].uri;

        // ✅ Convert content:// URI to real file path on Android
        if (Platform.OS === 'android' && uri.startsWith('content://')) {
            const destPath = `${RNFS.CachesDirectoryPath}/crop_temp_${Date.now()}.jpg`;
            await RNFS.copyFile(uri, destPath);
            uri = `file://${destPath}`;
        }

        setImageToEdit(uri);
        setCurrentMediaIndex(index);
        setEditModalVisible(true);
    };

    const openCropper = () => {
        ImageCropPicker.openCropper({
            path: imageToEdit,
            width: 400,
            height: 400,
            cropperCircleOverlay: false,
            forceJpg: true, // ✅ ADD THIS — avoids HEIC/format issues
        })
            .then((image) => {
                const updatedFiles = [...selectedMediaFiles];
                updatedFiles[currentMediaIndex] = {
                    ...updatedFiles[currentMediaIndex],
                    uri: `file://${image.path}`,   // ✅ Ensure file:// prefix
                    image: `file://${image.path}`, // ✅ Also update image field
                    isNew: true,                   // ✅ Mark as modified
                };
                setSelectedMediaFiles(updatedFiles);
                closeEditModal();
            })
            .catch((error) => {
                console.log('Crop error:', error);
                closeEditModal();
            });
    };

    const closeEditModal = () => {
        setEditModalVisible(false);
        setImageToEdit(null);
    };

    const toggleSelect = (promoteId) => {
        if (selectedPromoteId === promoteId) {
            selectedPromoteRef.current = null;
            setSelectedPromoteId(null);
            setGridPosts([]);
            setGridSelectedIds([]);
            setPreviewFile(null);
            setShowPostModal(false);
            setSelectedMediaFiles([]);
            return;
        }

        const selectedPromote = promotePosts.find(p => p.promoteId === promoteId);
        if (!selectedPromote) return;

        selectedPromoteRef.current = selectedPromote;
        setSelectedPromoteId(promoteId);

        const thisPromoteFiles = (selectedPromote.postFiles || []).map(file => ({
            id: file.id,
            promoteId: selectedPromote.promoteId,
            postId: selectedPromote.postId,
            uri: file.filePath,
            image: file.filePath,
            isVideo: file.fileType?.includes('webm'),
            type: file.fileType,
            name: `existing_${file.id}`,
        }));

        setGridPosts(thisPromoteFiles);
        setGridSelectedIds(thisPromoteFiles.map(f => f.id));
        setPreviewFile(thisPromoteFiles[0] || null);
        setShowPostModal(true);
        setSelectedMediaFiles(thisPromoteFiles);
    };

    const fetchPromoteData = useCallback(async () => {
        try {
            const response = await PromoteServices.getRecentPromote();
            setPromotePosts(response);
        } catch (error) {
            console.log('Fetching failed in promote post', error);
        }
    }, []);

    useEffect(() => {
        fetchPromoteData();
    }, [fetchPromoteData]);

    // ✅ UPDATED: Validate multiple media files
    const handleNext = async () => {
        // Validation
        if (!adType) {
            Alert.alert('Required', 'Please select Advertisement Type');
            return;
        }
        if (!advHeadline) {
            Alert.alert('Required', 'Please enter Headline');
            return;
        }
        if (!description) {
            Alert.alert('Required', 'Please enter Description!');
            return;
        }
        if (selectedMediaFiles.length === 0) {
            Alert.alert('Required', 'Please select at least one media file');
            return;
        }

        // ✅ Save all media files
        await saveFormData({
            adType,
            advHeadline,
            description,
            selectedMediaFiles,
            savedAt: new Date().toISOString(),
        });

        console.log('✅ CreatePromotePost - Navigating with:', {
            adType,
            advHeadline,
            descriptionLength: description.length,
            mediaCount: selectedMediaFiles.length,
        });

        navigation.navigate('PromoteObjective');
    };

    // ✅ UPDATED: Pick multiple media files
    const pickAdvMedia = () => {
        const options = {
            mediaType: 'mixed',
            selectionLimit: 0, // 0 = unlimited, or set a specific number like 10
            quality: 0.8,
        };

        launchImageLibrary(options, (response) => {
            if (response.didCancel || response.errorCode) return;

            const newFiles = (response.assets || []).map((asset, index) => ({
                id: `temp_${Date.now()}_${index}`,
                uri: asset.uri,
                image: asset.uri,
                isNew: true,
                isVideo: asset.type?.includes('video'),
                type: asset.type || 'image/jpeg',
                name: asset.fileName || `media_${Date.now()}_${index}.jpg`,
            }));

            setSelectedMediaFiles(prev => [...prev, ...newFiles]);
            console.log('Selected media files:', newFiles.length);
        });
    };

    // ✅ NEW: Remove media file
    const removeMediaFile = (index) => {
        Alert.alert(
            'Remove Media',
            'Are you sure you want to remove this file?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Remove',
                    style: 'destructive',
                    onPress: () => {
                        const updatedFiles = selectedMediaFiles.filter((_, i) => i !== index);
                        setSelectedMediaFiles(updatedFiles);
                    }
                }
            ]
        );
    };


    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                style={styles.container}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={styles.header}>Let's Create Your Adv Post</Text>
                <FlatList
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    data={[{ isUploadButton: true }, ...promotePosts]}
                    keyExtractor={(item, index) =>
                        item.isUploadButton ? 'upload-button' : item.promoteId.toString()
                    }
                    renderItem={({ item }) => {
                        // Render upload button as first item
                        if (item.isUploadButton) {
                            return (
                                <TouchableOpacity
                                    style={[styles.uploadContainer, { width: 120, marginRight: 10 }]}
                                    onPress={pickAdvMedia}
                                    activeOpacity={0.7}
                                >
                                    <View style={styles.uploadIcon}>
                                        <Image
                                            source={Images.addPhotoIcon}
                                            style={{ width: 50, height: 50 }}
                                        />
                                    </View>
                                    <View style={styles.upload}>
                                        <Text>Upload</Text>
                                        <AntDesign name="upload" size={25} color={theme.color} />
                                    </View>
                                </TouchableOpacity>
                            );
                        }

                        // Render post items
                        const post = item;
                        const firstFile = post.postFiles?.[0];
                        const isVideo = firstFile?.fileType?.includes('webm');
                        const isSelected = selectedPromoteId === post.promoteId;

                        return (
                            <TouchableOpacity
                                style={[styles.uploadContainer, { width: 120, marginRight: 10 }]}
                                activeOpacity={0.8}
                                onPress={() => toggleSelect(post.promoteId)}
                            >
                                {isSelected && (
                                    <View style={styles.radio}>
                                        <View style={styles.radioInner} />
                                    </View>
                                )}

                                {firstFile ? (
                                    isVideo ? (
                                        <Video
                                            source={{ uri: firstFile.filePath }}
                                            style={styles.image}
                                            paused
                                            resizeMode="cover"
                                        />
                                    ) : (
                                        <Image
                                            source={{ uri: firstFile.filePath }}
                                            style={styles.image}
                                            resizeMode="cover"
                                        />
                                    )
                                ) : (
                                    <Image
                                        source={{ uri: 'https://via.placeholder.com/150' }}
                                        style={styles.image}
                                        resizeMode="cover"
                                    />
                                )}
                            </TouchableOpacity>
                        );
                    }}
                    contentContainerStyle={{ paddingHorizontal: 10 }}
                />

                {selectedMediaFiles.length > 0 && (
                    <View style={styles.selectedMediaContainer}>
                        <Text style={styles.heading}>
                            Selected Media ({selectedMediaFiles.length})
                        </Text>

                        <View style={[styles.sliderWrapper, { width: SCREEN_WIDTH - 40 }]}>

                            {/* Slide counter */}
                            <View style={styles.slideCounter}>
                                <Text style={styles.slideCounterText}>
                                    {activeSlideIndex + 1} / {selectedMediaFiles.length}
                                </Text>
                            </View>

                            <FlatList
                                ref={sliderRef}
                                data={selectedMediaFiles}
                                horizontal
                                pagingEnabled
                                showsHorizontalScrollIndicator={false}
                                keyExtractor={(item, index) => `${item.id}_${index}`}
                                onMomentumScrollEnd={(e) => {
                                    const index = Math.round(
                                        e.nativeEvent.contentOffset.x / (SCREEN_WIDTH - 40)
                                    );
                                    setActiveSlideIndex(index);
                                }}
                                renderItem={({ item, index }) => (
                                    <View style={[styles.slide, { width: SCREEN_WIDTH - 40 }]}>
                                        {item.isVideo ? (
                                            <Video
                                                source={{ uri: item.uri }}
                                                style={styles.slideMedia}
                                                paused
                                                resizeMode="cover"
                                            />
                                        ) : (
                                            <Image
                                                source={{ uri: item.uri }}
                                                style={styles.slideMedia}
                                                resizeMode="cover"
                                            />
                                        )}

                                        {item.isVideo && (
                                            <View style={styles.videoIndicator}>
                                                <Ionicons name="videocam" color="white" size={16} />
                                            </View>
                                        )}

                                        <TouchableOpacity
                                            style={styles.mediaEditBtn}
                                            onPress={() => openEditModal(index)}
                                        >
                                            <FontAwesome5 name="edit" color="white" size={12} />
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={styles.mediaRemoveBtn}
                                            onPress={() => removeMediaFile(index)}
                                        >
                                            <Ionicons name="close" color="white" size={16} />
                                        </TouchableOpacity>
                                    </View>
                                )}
                            />

                            {/* Static dot indicators */}
                            {selectedMediaFiles.length > 1 && (
                                <View style={styles.dotsContainer}>
                                    {selectedMediaFiles.map((_, i) => (
                                        <View
                                            key={i}
                                            style={[
                                                styles.dot,
                                                {
                                                    width: i === activeSlideIndex ? 20 : 8,
                                                    backgroundColor: i === activeSlideIndex ? '#00A2E8' : '#ccc',
                                                }
                                            ]}
                                        />
                                    ))}
                                </View>
                            )}
                        </View>
                    </View>
                )}


                <Modal
                    visible={editModalVisible}
                    animationType="slide"
                    onRequestClose={closeEditModal}
                >
                    <View style={[styles.modalContainer, { backgroundColor: '#000' }]}>
                        <View style={styles.modalHeader}>
                            <TouchableOpacity onPress={closeEditModal} style={styles.modalButton}>
                                <Ionicons name="close" size={24} color="#fff" />
                            </TouchableOpacity>
                            <Text style={[styles.modalTitle, { color: '#fff' }]}>Crop Image</Text>
                            <TouchableOpacity
                                onPress={openCropper}
                                style={[styles.modalButton, imageToEdit && styles.modalBtn]}
                                disabled={!imageToEdit}
                            >
                                <Text style={styles.doneText}>Crop</Text>
                            </TouchableOpacity>
                        </View>

                        {imageToEdit && (
                            <Image
                                source={{ uri: imageToEdit }}
                                style={styles.previewImage}
                                resizeMode="contain"
                            />
                        )}
                    </View>
                </Modal>

                <View>
                    <Text style={styles.heading}>Choose Adv Type</Text>
                    <RNPickerSelect
                        onValueChange={(value) => setAdvType(value)}
                        items={advTypeItems}
                        value={adType}
                        placeholder={{
                            label: 'Please Select',
                            value: null,
                            color: '#9E9E9E',
                        }}
                        style={{
                            inputIOS: {
                                ...styles.input,
                                color: theme.color,
                                paddingRight: 30,
                            },
                            inputAndroid: {
                                ...styles.input,
                                color: theme.color,
                                paddingRight: 30,
                            },
                            placeholder: {
                                color: '#9E9E9E',
                            },
                            iconContainer: {
                                top: 18,
                                right: 12,
                            },
                            modalViewMiddle: {
                                height: responsiveHeight(20),
                            },
                        }}
                        useNativeAndroidPickerStyle={false}
                        Icon={PickerIcon}
                    />
                </View>

                <View>
                    <Text style={styles.heading}>Set your Adv Headline Post</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Please Enter"
                        value={advHeadline}
                        onChangeText={setAdvHeadline}
                        placeholderTextColor="#999"
                    />
                </View>

                <View>
                    <Text style={styles.heading}>Description</Text>
                    <Text style={styles.subText}>More many help improve adv performance</Text>
                    <View style={styles.inputWrapper}>
                        <TextInput
                            style={styles.input1}
                            placeholder="Description.."
                            placeholderTextColor="#999"
                            multiline
                            textAlignVertical="top"
                            value={description}
                            onChangeText={setDescription}
                        />
                        <Text style={styles.wordCountInside}>
                            ({description.trim().split(/\s+/).filter(Boolean).length}/{MAX_WORDS} words)
                        </Text>
                    </View>
                </View>


                <Pressable style={styles.button} onPress={handleNext}>
                    <Text style={styles.buttonText}>Continue</Text>
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default CreatePromotePost;

const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        paddingBottom: 30
    },
    heading: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 5,
        marginTop: 10,
        textDecorationLine: 'underline'
    },
    modalContainer: {
        flex: 1,
    },
    subText: {
        marginBottom: 5
    },
    header: {
        fontSize: 22,
        fontWeight: 'bold',
        textAlign: 'left',
        marginBottom: 10,
    },
    input: {
        height: responsiveHeight(5.5),
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        width: '100%',
        flexDirection: 'column',
        alignItems: 'center',
        fontSize: responsiveFontSize(1.9),
        fontWeight: '500',
        fontFamily: 'Quicksand-Medium',
        justifyContent: 'center',
        marginTop: 5,
        paddingLeft: 10,
    },
    inputWrapper: {
        position: 'relative',
        width: '100%',
    },
    input1: {
        height: responsiveHeight(15),
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 6,
        width: '100%',
        fontSize: responsiveFontSize(1.9),
        fontFamily: 'Quicksand-Medium',
        padding: 12,
        paddingBottom: 28,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: Platform.OS === 'ios' ? 60 : 20,
    },
    modalButton: {
        padding: 10,
        opacity: 0.5
    },
    modalBtn: {
        padding: 10,
        opacity: 1
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '600',
    },
    doneText: {
        color: '#007AFF',
        fontSize: 18,
        fontWeight: '600',
    },
    previewImage: {
        flex: 1,
        width: '100%',
    },
    wordCountInside: {
        position: 'absolute',
        bottom: 6,
        right: 10,
        fontSize: responsiveFontSize(1.2),
    },
    photoWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
        columnGap: 10
    },
    upload: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%'
    },
    uploadIcon: {
        height: '75%',
        justifyContent: 'center',
        alignItems: 'center'
    },
    uploadContainer: {
        borderColor: '#ccc',
        borderWidth: 1,
        borderRadius: 5,
        flexDirection: 'column',
        alignItems: 'center',
        width: 115,
        justifyContent: 'space-between',
        height: responsiveHeight(16),
    },
    button: {
        backgroundColor: '#00A2E8',
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 15,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    advText: {
        width: '100%',
        borderRadius: 5,
        height: 35,
        alignItems: 'center',
        justifyContent: 'center',
        bottom: 0,
    },
    createAdvText: {
        fontSize: 13,
        fontWeight: 'bold',
    },
    radio: {
        position: 'absolute',
        top: 6,
        left: 6,
        height: 18,
        width: 18,
        borderRadius: 9,
        borderWidth: 2,
        borderColor: '#007AFF',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    radioInner: {
        height: 8,
        width: 8,
        borderRadius: 4,
        backgroundColor: '#007AFF',
    },
    image: {
        height: '100%',
        width: '100%',
        borderRadius: 5,
    },
    // ✅ NEW: Media preview styles
    selectedMediaContainer: {
        marginVertical: 15,
    },
    mediaPreviewContainer: {
        width: 100,
        height: 100,
        marginRight: 10,
        borderRadius: 8,
        overflow: 'hidden',
        position: 'relative',
        borderWidth: 1,
        borderColor: '#ddd',
    },
    mediaPreview: {
        width: '100%',
        height: '100%',
    },
    mediaEditBtn: {
        position: 'absolute',
        bottom: 5,
        right: 5,
        backgroundColor: 'rgba(0,0,0,0.6)',
        borderRadius: 15,
        padding: 6,
    },
    mediaRemoveBtn: {
        position: 'absolute',
        top: 5,
        right: 5,
        backgroundColor: 'rgba(255,0,0,0.8)',
        borderRadius: 12,
        padding: 4,
    },
    videoIndicator: {
        position: 'absolute',
        top: 5,
        left: 5,
        backgroundColor: 'rgba(0,0,0,0.6)',
        borderRadius: 12,
        padding: 4,
    },
    flatListContent: { backgroundColor: "red", justifyContent: "center", alignItems: "center", flexDirection: "row", flex: 1 },
    sliderWrapper: {
        borderRadius: 12,
        alignSelf: 'center',
        backgroundColor: '#111',
    },
    slide: {
        height: 220,
        position: 'relative',
        overflow: 'hidden',    // ✅ Move overflow here instead
    },
    slideMedia: {
        width: '100%',
        height: '100%',
    },
    slideCounter: {
        position: 'absolute',
        top: 10,
        left: 10,
        backgroundColor: 'rgba(0,0,0,0.55)',
        borderRadius: 10,
        paddingHorizontal: 8,
        paddingVertical: 3,
        zIndex: 10,
    },
    slideCounterText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    dotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 10,
        backgroundColor: '#111',
        gap: 6,
    },
    dot: {
        height: 8,
        borderRadius: 4,
    },

});
