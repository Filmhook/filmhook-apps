// src/screens/promote/PromoteRecentPosts.jsx
import AsyncStorage from '@react-native-async-storage/async-storage'
import AntDesign from '@react-native-vector-icons/ant-design'
import Feather from '@react-native-vector-icons/feather'
import FontAwesome5 from '@react-native-vector-icons/fontawesome5'
import Ionicons from '@react-native-vector-icons/ionicons'
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Alert, Dimensions, FlatList, Image, KeyboardAvoidingView, Modal, Platform, StyleSheet, ToastAndroid } from 'react-native'
import ImageCropPicker from 'react-native-image-crop-picker'
import { launchImageLibrary } from 'react-native-image-picker'
import RNPickerSelect from 'react-native-picker-select'
import { responsiveFontSize, responsiveHeight } from 'react-native-responsive-dimensions'
import Video from 'react-native-video'
import { Pressable, ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed'
import { Images } from '../../constants/assetsImports'
import { PromoteServices } from '../../hooks/services'
import { ThemeContext } from '../../theme/ThemeProvider'
import { advTypeItems } from '../../utils/data'

// ✅ NEW: Import our hooks
import { PROMOTE_TYPES } from './utils/promoteConstants'
import { usePromoteStorage } from './utils/usePromoteStorage'

const FORM_DATA_KEY = '@promote_form_data';
// At the top of the file, after imports
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SLIDE_WIDTH = SCREEN_WIDTH - 24; // Account for paddingHorizontal: 12 * 2

const ChevronDownIcon = () => (
    <Ionicons
        name="chevron-down"
        size={18}
        color="white"
    />
);

const MediaSlide = React.memo(({ file }) => {
    return (
        <View style={styles.imageSlide}>
            {file.isVideo ? (
                <Video
                    source={{ uri: file.image }}
                    style={styles.editImg}
                    paused
                    resizeMode="cover"
                />
            ) : (
                <Image
                    source={{ uri: file.image }}
                    style={styles.editImg}
                    resizeMode='contain'
                />
            )}
        </View>
    );
});
const PromoteRecentPosts = ({ navigation }) => {
    const [description, setDescription] = useState('');
    const [gridSelectedIds, setGridSelectedIds] = useState([]);
    const { backgroundColor, color } = useContext(ThemeContext);
    const [adType, setAdvType] = useState(null);
    const [showAdModal, setShowAdModal] = useState(false);
    const [gridPosts, setGridPosts] = useState([]);
    const MAX_WORDS = 500;
    const [showPostModal, setShowPostModal] = useState(false);
    const [promotePosts, setPromotePosts] = useState([]);
    const [previewFile, setPreviewFile] = useState(null);
    const [selectedPromoteId, setSelectedPromoteId] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const selectedPromoteRef = useRef(null);
    const gridSelectedIdsRef = useRef([]);
    const [selectedUri, setSelectedUri] = useState(null);
    const [imageToEdit, setImageToEdit] = useState(null);
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [previewFiles, setPreviewFiles] = useState([]);
    const [finalListMedia, setFinalListMedia] = useState([])
    const [advHeadline, setAdvHeadline] = useState('');
    const [selectedPostInfo, setSelectedPostInfo] = useState(null); // ✅ Add this
    // ✅ NEW: Use storage hook
    const { saveFormData: saveFormDataHook, loadFormData: loadFormDataHook } = usePromoteStorage();

    useEffect(() => {
        loadPersistedData();
    }, []);

    // ✅ Add this function to set the selected post info
    const handleShowInfo = () => {
        const selectedPromote = selectedPromoteRef.current;
        if (selectedPromote) {
            setSelectedPostInfo(selectedPromote);
            setShowAdModal(true);
        }
    };

    // ✅ Add this helper function before the return statement
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
    };

    const formatTime = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };
    // ✅ UPDATED: Use hook
    const loadPersistedData = async () => {
        try {
            const formData = await loadFormDataHook();

            if (Object.keys(formData).length > 0) {
                console.log('📦 Loaded persisted form data:', formData);

                // Restore all form values
                if (formData.description) setDescription(formData.description);
                if (formData.adType) setAdvType(formData.adType);
                if (formData.advHeadline) setAdvHeadline(formData.advHeadline);
                if (formData.selectedPromoteId) {
                    setSelectedPromoteId(formData.selectedPromoteId);
                }
                console.log('✅ Form data restored successfully');
            }
        } catch (error) {
            console.error('❌ Error loading persisted data:', error);
        }
    };


    const { clearFormData } = usePromoteStorage();

    // ✅ Add this function
    const handleCreateNewPost = async () => {
        // Clear all old promotion data
        await clearFormData();
        await AsyncStorage.removeItem('selectedpromoteId');

        console.log('🧹 Starting NEW promotion - cleared old data');

        // Navigate to agreement screen
        navigation.navigate('PromoteAgreement');
    };

    // ✅ Use useCallback to prevent recreating function
    const saveFormData = useCallback(async () => {
        try {
            await saveFormDataHook({
                description,
                adType,
                advHeadline,
                selectedPromoteId,
            });
            console.log('💾 Form data saved');
        } catch (error) {
            console.error('❌ Error saving form data:', error);
        }
    }, [description, adType, advHeadline, selectedPromoteId, saveFormDataHook]);

    // Auto-save with debounce
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            saveFormData();
        }, 1000); // ✅ Increased to 1 second to reduce saves

        return () => clearTimeout(timeoutId);
    }, [saveFormData]);

    // Auto-save whenever form values change
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            saveFormData();
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [description, adType, advHeadline, selectedPromoteId]);

    useEffect(() => {
        gridSelectedIdsRef.current = gridSelectedIds;
    }, [gridSelectedIds]);

    const toggleSelect = async (promoteId) => {
        if (selectedPromoteId === promoteId) {
            selectedPromoteRef.current = null;
            setSelectedPromoteId(null);
            setGridPosts([]);
            setGridSelectedIds([]);
            setPreviewFile(null);
            setPreviewFiles([]);
            setShowPostModal(false);
            setSelectedUri(null);
            return;
        }

        const selectedPromote = promotePosts.find(p => p.promoteId === promoteId);
        if (!selectedPromote) return;

        selectedPromoteRef.current = selectedPromote;
        setSelectedPromoteId(promoteId);

        // Get backend files
        const backendFiles = (selectedPromote.postFiles || []).map(file => ({
            id: file.id,
            promoteId: selectedPromote.promoteId,
            postId: selectedPromote.postId,
            image: file.filePath,
            isVideo: file.fileType?.includes('webm'),
        }));

        const originalMediaCount = backendFiles.length;
        console.log('📊 Original media count:', originalMediaCount);

        try {
            // ✅ Use the hook instead of direct AsyncStorage
            const formData = await loadFormDataHook();

            let mergedFiles = [...backendFiles];

            // ✅ Check if saved media belongs to this promoteId
            if (formData.selectedMediaFiles &&
                formData.selectedPromoteId === promoteId) {

                const savedFiles = formData.selectedMediaFiles;
                console.log('📦 Loaded saved media from storage:', savedFiles.length);

                const newFiles = savedFiles.filter(saved => {
                    const isDuplicate = backendFiles.some(backend =>
                        backend.id === saved.id || backend.image === saved.image
                    );
                    return saved.isNew && !isDuplicate;
                });

                console.log('🆕 New files to add:', newFiles.length);
                mergedFiles = [...backendFiles, ...newFiles];
            }

            // Remove duplicates
            const uniqueFiles = Array.from(
                new Map(
                    mergedFiles.map(file => [file.id || file.image, file])
                ).values()
            );

            console.log('✅ Final unique files:', uniqueFiles.length);
            console.log('📋 File IDs:', uniqueFiles.map(f => f.id));

            setGridPosts(uniqueFiles);
            setGridSelectedIds(uniqueFiles.map(f => f.id));
            setPreviewFiles(uniqueFiles);
            setPreviewFile(uniqueFiles[0] || null);
            setSelectedUri(uniqueFiles[0]?.image || null);

            // ✅ Save to unified storage
            await saveFormDataHook({
                originalMediaCount: originalMediaCount,
                postId: selectedPromote.postId,
                selectedPromoteId: promoteId,
            });

        } catch (error) {
            console.error('❌ Error loading from storage:', error);
            setGridPosts(backendFiles);
            setGridSelectedIds(backendFiles.map(f => f.id));
            setPreviewFiles(backendFiles);
            setPreviewFile(backendFiles[0] || null);
            setSelectedUri(backendFiles[0]?.image || null);
        }

        setShowPostModal(true);
    };

    useEffect(() => {
        if (selectedPromoteId) {
            const selectedPosts = gridPosts.filter(post =>
                gridSelectedIds.includes(post.id)
            );

            console.log('🔄 Updating previewFiles:', selectedPosts.length); // ✅ ADD THIS
            console.log('📋 Preview IDs:', selectedPosts.map(p => p.id)); // ✅ ADD THIS
            setPreviewFiles(selectedPosts);
        }
    }, [gridSelectedIds]);

    const closeAndSave = async () => {
        try {
            if (selectedPromoteId) {
                const selectedPosts = gridPosts.filter(post =>
                    gridSelectedIds.includes(post.id)
                );

                // Remove duplicates
                const uniquePosts = selectedPosts.reduce((acc, current) => {
                    const exists = acc.find(item => item.id === current.id);
                    if (!exists) {
                        acc.push(current);
                    }
                    return acc;
                }, []);

                // ✅ Save ONLY to unified storage
                await saveFormDataHook({
                    selectedMediaFiles: uniquePosts,
                    mediaCount: uniquePosts.length,
                    selectedPromoteId: selectedPromoteId, // ✅ Add this
                });

                console.log('✅ Form data with media saved');
                console.log('📸 Media count:', uniquePosts.length);
            }

            setShowPostModal(false);
        } catch (error) {
            console.error('❌ Error saving:', error);
            setShowPostModal(false);
        }
    };

    const openEditModal = () => {
        if (selectedUri) {
            setImageToEdit(selectedUri);
            setEditModalVisible(true);
        }
    };
    const handleMediaFiles = async () => {
        try {
            setIsSaving(true);
            const selectedPromote = selectedPromoteRef.current;

            if (!selectedPromote?.postId) {
                ToastAndroid.show('No post selected', ToastAndroid.LONG);
                return;
            }

            const finalMediaList = gridPosts.filter(item =>
                gridSelectedIds.includes(item.id)
            );

            console.log('========================================');
            console.log('📋 FINAL MEDIA LIST:', finalMediaList.length, 'items');
            console.log('========================================');

            const initialFiles = (selectedPromote.postFiles || []).map(f => f.id);
            const currentSelectedIds = gridSelectedIdsRef.current
                .filter(id => id != null && id !== '' && String(id).trim() !== '')
                .map(id => String(id).trim());

            const newFiles = finalMediaList.filter(item =>
                item.isNew && (item.uri || item.image) &&
                (item.uri?.startsWith('file://') ||
                    item.uri?.startsWith('content://') ||
                    item.image?.startsWith('file://') ||
                    item.image?.startsWith('content://'))
            );

            const unselectedFiles = initialFiles.filter(id =>
                !currentSelectedIds.includes(String(id))
            );

            const hasNewFiles = newFiles.length > 0;
            const hasUnselected = unselectedFiles.length > 0;

            let promoteType = PROMOTE_TYPES.REPROMOTE_NO_CHANGES;
            if (hasNewFiles || hasUnselected) {
                promoteType = PROMOTE_TYPES.REPROMOTE_WITH_CHANGES;
            }

            console.log('🎯 Promotion Type:', promoteType);

            // ✅ Save everything in one call
            await saveFormDataHook({
                selectedMediaFiles: finalMediaList,
                selectedMediaIds: currentSelectedIds.filter(id => !String(id).startsWith('temp_')),
                newFiles: newFiles,
                promoteType: promoteType,
                postId: selectedPromote.postId,
                selectedPromoteId: selectedPromote.promoteId,
            });

            await AsyncStorage.setItem("selectedpromoteId", String(selectedPromote.promoteId));

            // ✅ After successful backend sync, fetch fresh data
            const updatedResponse = await PromoteServices.getRecentPromote();
            setPromotePosts(updatedResponse);
            console.log(updatedResponse, "======================================")
            const updatedPromote = updatedResponse.find(
                p => p.promoteId === selectedPromote.promoteId
            );

            if (updatedPromote) {
                selectedPromoteRef.current = updatedPromote;

                const updatedFiles = (updatedPromote.postFiles || []).map(file => ({
                    id: file.id,
                    promoteId: updatedPromote.promoteId,
                    postId: updatedPromote.postId,
                    image: file.filePath,
                    isVideo: file.fileType?.includes('webm'),
                }));

                setGridPosts(updatedFiles);
                setGridSelectedIds(updatedFiles.map(f => f.id));
                setPreviewFiles(updatedFiles);

                if (updatedFiles.length > 0) {
                    setPreviewFile(updatedFiles[0]);
                    setSelectedUri(updatedFiles[0].image);
                }

                // ✅ Clear temp storage after backend sync
                await saveFormDataHook({
                    selectedMediaFiles: updatedFiles, // ✅ Update with fresh backend data
                    mediaCount: updatedFiles.length,
                });

                console.log('========================================');
                console.log('✅ SYNCED FINAL MEDIA LIST:', updatedFiles.length, 'items');
                console.log('========================================');
            }
        } catch (e) {
            console.error('❌ Save failed:', e.message);
        } finally {
            setIsSaving(false);
        }
    };

    const fetchPromoteData = useCallback(async () => {
        try {
            const response = await PromoteServices.getRecentPromote();
            setPromotePosts(response);
        } catch (error) {
            console.log('Fetching failed in promote post', error);
        }
    }, []);

    const openCropper = () => {
        ImageCropPicker.openCropper({
            path: imageToEdit,
            width: 400,
            height: 400,
            cropperCircleOverlay: false,
        })
            .then((image) => {
                setSelectedUri(image.path);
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

    useEffect(() => {
        fetchPromoteData();
    }, [fetchPromoteData]);

    const handleNext = async () => {
        // Validate only if no images are selected
        if (!selectedPromoteId || gridSelectedIds.length === 0) {
            ToastAndroid.show('Please select a post!', ToastAndroid.LONG);
            return;
        }

        await handleMediaFiles();
        await saveFormData();
        navigation.navigate('PromoteObjective', { flag: "recent" });
    };

    const openGallery = async () => {
        launchImageLibrary({ mediaType: 'mixed', quality: 0.8 }, async (response) => {
            if (!response.assets?.length) return;

            const newFiles = response.assets.map((asset, index) => ({
                id: `temp_${Date.now()}_${index}`,
                isNew: true,
                uri: asset.uri,
                type: asset.type,
                name: asset.fileName || `media_${Date.now()}_${index}.jpg`,
                image: asset.uri,
                isVideo: asset.type?.includes('video'),
                promoteId: selectedPromoteId,
                postId: promotePosts.find(p => p.promoteId === selectedPromoteId)?.postId
            }));

            setGridPosts(oldPosts => {
                const updated = [...oldPosts, ...newFiles];
                setPreviewFiles(updated);
                return updated;
            });
            setGridSelectedIds(oldIds => [...oldIds, ...newFiles.map(f => f.id)]);

            if (!selectedUri && newFiles.length > 0) {
                setSelectedUri(newFiles[0].image);
                setPreviewFile(newFiles[0]);
            }
        });
    };

    // ✅ KEEP ALL YOUR ORIGINAL JSX - EXACT SAME UI
    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
            <ScrollView
                style={styles.container}
                keyboardShouldPersistTaps="handled"
                nestedScrollEnabled={false}
                showsVerticalScrollIndicator={false}
                overScrollMode="never"
            >
                <View style={styles.headerContainer}>
                    <View style={styles.leftHeader}>
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <Feather name="arrow-left" size={24} color="#000" />
                        </TouchableOpacity>
                        <View style={styles.promoteImg}>
                            {/* <Image source={Images.promotelight} style={styles.promoteIcon} /> */}
                            <Text style={styles.promoteTitle}>Promote</Text>
                        </View>
                    </View>

                    <TouchableOpacity onPress={handleCreateNewPost}>
                        <View style={styles.promoteImg}>
                            <View style={styles.createBox}>
                                <Text style={styles.createPostTitle}>Create </Text>
                                <Text style={styles.createPostTitle}>Adv Post </Text>
                            </View>
                            {/* <Feather name="edit" size={20} color="#07a4f5" /> */}
                        </View>
                    </TouchableOpacity>
                </View>
                <Text style={styles.promoteHeading}>Recently Promoted Post</Text>
                {promotePosts && promotePosts?.length > 0 ?
                    <>
                        <View style={styles.infoBox}>
                            <FlatList
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                data={promotePosts}
                                keyExtractor={(post) => post.promoteId.toString()}
                                contentContainerStyle={styles.boxGap}
                                renderItem={({ item: post }) => {
                                    const firstFile = post.postFiles?.[0];  // Get first file from postFiles
                                    const isVideo = firstFile?.fileType?.includes('webm');
                                    const isSelected = selectedPromoteId === post.promoteId;
                                    return (
                                        post.status !== "Running" ? (
                                            <TouchableOpacity
                                                style={styles.card}
                                                onPress={() => toggleSelect(post.promoteId)}
                                                activeOpacity={0.8}
                                            >
                                                <Text style={{ color: "#fff", position: "absolute", top: 0, left: 0, zIndex: 999, backgroundColor: "#07860e9c", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
                                                    {post.status}
                                                </Text>

                                                {firstFile ? (
                                                    isVideo ? (
                                                        <Video
                                                            source={{ uri: firstFile.filePath }}
                                                            style={styles.image}
                                                            paused
                                                            resizeMode="cover"
                                                            android_hardwareDecoderEnabled={false}
                                                        />
                                                    ) : (
                                                        <Image
                                                            source={firstFile.filePath ? { uri: firstFile.filePath } : Images.Caves}
                                                            style={styles.image}
                                                            resizeMode="cover"
                                                        />
                                                    )
                                                ) : (
                                                    <Image
                                                        source={{ uri: 'https://via.placeholder.com/150x100/ccc/fff?text=No+Image' }}
                                                        style={styles.image}
                                                        resizeMode="cover"
                                                    />
                                                )}

                                                <View style={styles.radioBox}>
                                                    <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                                                        {isSelected && <View style={styles.radioInner} />}
                                                    </View>
                                                </View>
                                            </TouchableOpacity>
                                        ) : (
                                            // ✅ Running post — tappable but shows alert, visually disabled
                                            <TouchableOpacity
                                                style={[styles.card, { opacity: 0.5 }]}
                                                onPress={() =>
                                                    Alert.alert(
                                                        "Already Running",
                                                        "This post is currently running and cannot be selected.",
                                                        [{ text: "OK" }]
                                                    )
                                                }
                                                activeOpacity={0.7}
                                            >
                                                <Text style={{ color: "#fff", position: "absolute", top: 0, left: 0, zIndex: 999, backgroundColor: "#d9000099", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
                                                    Running
                                                </Text>
                                                {firstFile ? (
                                                    isVideo ? (
                                                        <Video source={{ uri: firstFile.filePath }} style={styles.image} paused resizeMode="cover" />
                                                    ) : (
                                                        <Image source={firstFile.filePath ? { uri: firstFile.filePath } : Images.Caves} style={styles.image} resizeMode="cover" />
                                                    )
                                                ) : (
                                                    <Image source={{ uri: 'https://via.placeholder.com/150x100/ccc/fff?text=No+Image' }} style={styles.image} resizeMode="cover" />
                                                )}
                                            </TouchableOpacity>
                                        )
                                    );
                                }}
                            />
                        </View>


                        {previewFiles.length > 0 && (
                            <View style={styles.editImgBox}>
                                <FlatList
                                    data={previewFiles}
                                    horizontal
                                    pagingEnabled
                                    showsHorizontalScrollIndicator={false}
                                    keyExtractor={(item) => String(item.id)}
                                    snapToInterval={SLIDE_WIDTH}
                                    decelerationRate="fast"
                                    onMomentumScrollEnd={(event) => {
                                        const index = Math.round(
                                            event.nativeEvent.contentOffset.x / SLIDE_WIDTH
                                        );
                                        if (previewFiles[index]) {
                                            setSelectedUri(previewFiles[index].image);
                                            setPreviewFile(previewFiles[index]);
                                        }
                                    }}
                                    renderItem={({ item }) => <MediaSlide file={item} />}
                                />

                                <TouchableOpacity
                                    style={styles.editIconContainer}
                                    onPress={openEditModal}
                                    activeOpacity={0.7}
                                    disabled={!selectedUri}
                                >
                                    <FontAwesome5 name='edit' color="white" />
                                </TouchableOpacity>
                            </View>
                        )}

                        <Modal
                            visible={editModalVisible}
                            animationType="slide"
                            onRequestClose={closeEditModal}
                        >
                            <View style={styles.modalContainer}>
                                {/* Header */}
                                <View style={styles.modalHeader}>
                                    <TouchableOpacity onPress={closeEditModal} style={styles.modalButton}>
                                        <Ionicons name="close" size={24} color="#fff" />
                                    </TouchableOpacity>
                                    <Text style={styles.modalTitle}>Crop Image</Text>
                                    <TouchableOpacity
                                        onPress={openCropper}
                                        style={[styles.modalButton, imageToEdit && styles.modalBtn]}
                                        disabled={!imageToEdit}
                                    >
                                        <Text style={styles.doneText}>Crop</Text>
                                    </TouchableOpacity>
                                </View>

                                {/* Preview */}
                                {imageToEdit && (
                                    <Image
                                        source={{ uri: imageToEdit }}
                                        style={styles.previewImage}
                                        resizeMode="contain"
                                    />
                                )}
                            </View>
                        </Modal>


                        <Modal
                            visible={showPostModal}
                            transparent={true}
                            animationType="slide"
                            onRequestClose={closeAndSave}
                            style={styles.modalBox}
                        >
                            {/* 👇 Backdrop - TouchableOpacity + flex:1 */}
                            <TouchableOpacity
                                style={styles.backdropBox}
                                activeOpacity={1}
                                onPress={closeAndSave}
                            >
                                <View
                                    style={[styles.headerBox, { backgroundColor }]}
                                >
                                    {/* Header */}
                                    <View style={styles.headerBox2}>
                                        <Text style={styles.manageText}>Manage Post</Text>
                                        <TouchableOpacity onPress={handleShowInfo}>
                                            <Feather name="more-vertical" size={24} color={color} />
                                        </TouchableOpacity>
                                    </View>

                                    <FlatList
                                        data={gridPosts}
                                        keyExtractor={(item) => item.id}
                                        numColumns={3}
                                        columnWrapperStyle={{ justifyContent: 'flex-start' }}  // Add this
                                        showsVerticalScrollIndicator={true}
                                        keyboardShouldPersistTaps="always"
                                        contentContainerStyle={styles.scrollBox}
                                        overScrollMode="never"
                                        renderItem={({ item }) => {
                                            const isSelected = gridSelectedIds.includes(item.id);
                                            return (
                                                <TouchableOpacity
                                                    style={[styles.card1, isSelected && styles.cardVisible]}
                                                    activeOpacity={0.8}
                                                    onPress={() => {
                                                        const index = gridSelectedIds.indexOf(item.id);
                                                        const newSelected = [...gridSelectedIds];
                                                        if (index > -1) {
                                                            newSelected.splice(index, 1);
                                                        } else {
                                                            newSelected.push(item.id);
                                                        }
                                                        setGridSelectedIds(newSelected);
                                                    }}
                                                >
                                                    {/* Checkbox */}
                                                    <View
                                                        style={[styles.checkBox, isSelected && styles.checkBoxEnable]}
                                                        pointerEvents="none"
                                                    >
                                                        {isSelected && <Ionicons name="checkmark" size={12} color="white" />}
                                                    </View>

                                                    {/* ID */}
                                                    <View style={styles.idBox} pointerEvents="none">
                                                        <Text
                                                            style={[styles.promoteIdText, isSelected && styles.promoteIdTextEnable]}
                                                        >
                                                            {isSelected ? item.promoteId : item.postId}
                                                        </Text>
                                                    </View>

                                                    {/* Media */}
                                                    {item.isVideo ? (
                                                        <View style={styles.container}>
                                                            <Video
                                                                source={{ uri: item.image }}
                                                                style={styles.image1}
                                                                paused={true}
                                                                resizeMode="cover"
                                                                disableFocus={true}
                                                                ignoreSilentSwitch="ignore"
                                                            />
                                                        </View>
                                                    ) : (
                                                        <Image source={{ uri: item.image }} style={styles.image1} />
                                                    )}
                                                </TouchableOpacity>
                                            );
                                        }}
                                    />


                                    {/* Buttons - TouchableOpacity */}
                                    <TouchableOpacity style={styles.addPostBtn} onPress={openGallery}>
                                        <View style={styles.plusIcon}>
                                            <AntDesign name="plus" size={28} color="#001adb" />
                                        </View>
                                        <Text style={styles.saveText}>Add Post</Text>
                                    </TouchableOpacity>
                                </View>
                            </TouchableOpacity>
                        </Modal>

                        <Modal visible={showAdModal} transparent animationType="slide">
                            <TouchableOpacity
                                style={styles.infoTouch}
                                activeOpacity={1}
                                onPress={() => {
                                    setShowAdModal(false);
                                    setSelectedPostInfo(null);
                                }}
                            >
                                <View style={styles.contentBox}>
                                    <View style={styles.infoBox}>
                                        <Ionicons name="information-circle-outline" size={26} color="#00a2e8" />
                                        <Text style={styles.infoText}>info</Text>
                                    </View>

                                    {/* Content */}
                                    {selectedPostInfo && (
                                        <View style={styles.contentBox2}>
                                            {/* Logo & Title */}
                                            <View style={styles.titleBox}>
                                                <View style={styles.logoBox}>
                                                    {selectedPostInfo.companyLogo ? (
                                                        <Image
                                                            source={{ uri: selectedPostInfo.companyLogo }}
                                                            style={{ width: 30, height: 30, borderRadius: 15 }}
                                                        />
                                                    ) : (
                                                        <Text style={styles.appleIcon}>
                                                            {selectedPostInfo.businessName?.charAt(0) || '🏢'}
                                                        </Text>
                                                    )}
                                                </View>
                                                <View>
                                                    <Text style={styles.subText1}>
                                                        {selectedPostInfo.businessName}
                                                    </Text>
                                                    <Text style={styles.subText2}>
                                                        {selectedPostInfo.businessType}
                                                    </Text>
                                                    <View style={styles.rowBox}>
                                                        <Text style={styles.sponserText}>Sponsored</Text>
                                                        <Text style={styles.subText2}>
                                                            {' '}({selectedPostInfo.companyName || selectedPostInfo.businessName || 'N/A'})
                                                        </Text>
                                                    </View>
                                                </View>
                                            </View>

                                            {/* Description */}
                                            <Text style={styles.descriptionBox}>
                                                {selectedPostInfo.promoteDescription || 'No description available'}
                                            </Text>
                                            <View style={styles.profileHeader}>
                                                <Text style={styles.heading2}>
                                                    {selectedPostInfo.headline || ''}
                                                </Text>
                                                {selectedPostInfo.promoteDescription &&
                                                    selectedPostInfo.promoteDescription.length > 50 && (
                                                        <Text style={styles.seeMoreText}>See more</Text>
                                                    )}
                                            </View>

                                            {/* Date/Time Row */}
                                            <View style={styles.dateTimeBox}>
                                                <View style={styles.createDateBox}>
                                                    <Text style={styles.createDate}>Created Post Date</Text>
                                                    <Text style={styles.createDate}>
                                                        {formatDate(selectedPostInfo.createdOn)}
                                                    </Text>
                                                </View>
                                                <View style={styles.createDateBox}>
                                                    <Text style={styles.timeText}>Time</Text>
                                                    <Text style={styles.timeText}>
                                                        {formatTime(selectedPostInfo.createdOn)}
                                                    </Text>
                                                </View>
                                            </View>

                                            <TouchableOpacity
                                                style={styles.cancelBtn}
                                                onPress={() => {
                                                    setShowAdModal(false);
                                                    setSelectedPostInfo(null);
                                                }}
                                            >
                                                <Text style={styles.cancelText}>Cancel</Text>
                                            </TouchableOpacity>
                                        </View>
                                    )}
                                </View>
                            </TouchableOpacity>
                        </Modal>

                        <View style={styles.marginTopBox}>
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
                                    inputIOS: { ...styles.input, color: color },
                                    inputAndroid: { ...styles.input, color: color },
                                    placeholder: {
                                        color: '#9E9E9E',
                                    },
                                    iconContainer: {
                                        top: 18,
                                        right: 12,
                                    },
                                }}
                                useNativeAndroidPickerStyle={false}
                                Icon={ChevronDownIcon}
                            />
                        </View>

                        <View style={styles.marginTopBox}>
                            <Text style={styles.heading}>Set your Adv Headline Post</Text>
                            <TextInput
                                style={styles.input}
                                placeholder='Please Enter'
                                value={advHeadline}           // 👈 Make sure this is here
                                onChangeText={setAdvHeadline}  // 👈 Make sure this is here
                                placeholderTextColor="#999"
                            />
                        </View>
                        <View style={styles.marginTopBox}>
                            <Text style={styles.heading1}>Description</Text>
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

                        <Pressable
                            style={styles.button}
                            // disabled={!selectedObjective}
                            onPress={handleNext}
                        >
                            <Text style={styles.buttonText}>Continue</Text>
                        </Pressable>
                    </>
                    :
                    <View style={styles.emptyView}>
                        <Text>No recent promote posts found! Create a new post to promote by clicking on the Creaate Adv Post button above.</Text>
                    </View>
                }
            </ScrollView>
        </KeyboardAvoidingView >
    )
}

export default PromoteRecentPosts

const styles = StyleSheet.create({
    emptyView: { flex: 1, justifyContent: "center", alignItems: "center", marginTop: 50, paddingHorizontal: 12 },
    container: {
        flex: 1
    },
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingTop: 10
    },
    editIcon: {
        width: 30,
        height: 30
    },

    logoBox: {
        width: 40,
        height: 40,
        backgroundColor: '#ffebee',
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12
    },
    appleIcon: {
        fontSize: 20, fontWeight: 'bold'
    },
    subText1: {
        fontSize: 18, fontWeight: '700',
    },
    subText2: {
        fontSize: 14, marginTop: 2
    },
    sponserText: {
        fontSize: 16, color: '#00a2e8', marginTop: 2
    },
    rowBox: {
        flexDirection: 'row', alignItems: 'center'
    },
    createDate: {
        fontSize: 15, marginRight: 8
    },
    dateTimeBox: {
        flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24
    },
    createDateBox: {
        flexDirection: 'column'
    },
    cancelBtn: {
        justifyContent: 'center', alignItems: 'center'
    },
    cancelText: {
        fontSize: 18, fontWeight: '600', color: '#00a2e8'
    },
    timeText: {
        fontSize: 15,
    },
    createBox: {
        alignItems: 'center'
    },
    promoteImg: {
        flexDirection: 'row',
        alignItems: 'center',
        columnGap: 5
    },
    leftHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10, 
    },
    descriptionBox: {
        fontSize: 16,
        lineHeight: 24,
    },
    seeMoreText: {
        color: '#2196f3', fontWeight: '600'
    },

    profileHeader: {
        flexDirection: 'row', alignItems: 'center', columnGap: 2, marginBottom: 20
    },
    headerBox: {
        backgroundColor: 'white',
        borderRadius: 10,
        maxHeight: '70%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
    },
    backdropBox: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end'
    },
    modalBox: {
        borderRadius: 10
    },
    headerBox2: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderRadius: 10
    },
    manageText: {
        fontSize: 20, fontWeight: '600'
    },

    scrollBox: {
        justifyContent: 'space-between',
        padding: 12
    },
    heading2: {
        fontSize: 16
    },
    promoteIcon: {
        width: 40,
        height: 40
    },
    promoteTitle: {
        fontSize: 20,
        fontWeight: 'bold'
    },
    subText: {
        marginBottom: 10
    },
    checkBox: {
        position: 'absolute', top: 8, left: 8,
        width: 20, height: 20,
        backgroundColor: 'rgba(255,255,255,0.9)',
        borderWidth: 2, borderColor: '#00a2e8',
        justifyContent: 'center', alignItems: 'center',
        zIndex: 1, borderRadius: 3
    },
    idBox: {
        position: 'absolute', top: 8, right: 8
    },
    promoteIdText: {
        fontSize: 9, fontWeight: '600',
    },
    promoteIdTextEnable: {
        fontSize: 9, fontWeight: '600',
    },
    checkBoxEnable: {
        position: 'absolute', top: 8, left: 8,
        width: 20, height: 20,
        backgroundColor: "#00a2e8",
        borderWidth: 2, borderColor: '#00a2e8',
        justifyContent: 'center', alignItems: 'center',
        zIndex: 1, borderRadius: 3
    },
    card1: {
        width: "30%",
        height: 130,
        position: 'relative',
        margin: 5
    },
    cardVisible: {
        width: "30%",
        height: 130,
        position: 'relative',
        borderWidth: 3,
        borderColor: '#00a2e8'
    },
    infoBox: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        marginHorizontal: 11
    },
    infoText: {
        fontSize: 22, fontWeight: '600'
    },
    contentBox2: {
        padding: 12
    },
    titleBox: {
        flexDirection: 'row', alignItems: 'center', marginBottom: 12,
        width: "70%"
    },
    boxGap: {
        rowGap: 12
    },
    contentBox: {
        marginTop: 250,
        marginHorizontal: 20,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 10,
        maxHeight: 420,
    },
    infoTouch: {
        flex: 1, backgroundColor: 'rgba(0,0,0,0.5)'
    },
    image1: {
        width: '100%',
        height: '100%',
    },
    input1: {
        height: responsiveHeight(10),
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 6,
        width: '100%',
        fontSize: responsiveFontSize(1.9),
        fontFamily: 'Quicksand-Medium',
        padding: 12,
        paddingBottom: 28,
    },
    wordCountInside: {
        position: 'absolute',
        bottom: 6,
        right: 10,
        fontSize: responsiveFontSize(1.2),
    },
    inputWrapper: {
        position: 'relative',
        width: '100%',
    },
    createPostTitle: {
        color: '#00a2e8',
        fontSize: 17,
        fontWeight: 'bold'
    },
    promoteHeading: {
        paddingLeft: 15,
        textAlign: 'left',
        fontWeight: 'bold',
        fontSize: 18,
        marginTop: 5
    },
    button: {
        backgroundColor: '#00A2E8',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 15,
        marginHorizontal: 15,
        marginBottom: 20
    },
    buttonText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: 'bold',
    },
    input: {
        height: responsiveHeight(4.5),
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        width: '100%',
        flexDirection: 'column',
        alignItems: 'center',
        fontSize: responsiveFontSize(1.9),
        fontWeight: '500',
        fontFamily: 'Quicksand-Medium',
        marginTop: 5,
        paddingLeft: 10,
        justifyContent: 'space-between',
    },
    card: {
        width: 90,
        height: 160,
        borderRadius: 5,
        marginRight: 10,
        overflow: 'hidden',
        borderWidth: 1,
        flexDirection: 'column',
        alignItems: 'center',
        backgroundColor: '#ededed'
    },
    image: {
        width: '100%',
        height: '81%',
        borderRadius: 5,
        resizeMode: 'contain'
    },
    // promoteId: {
    //     fontSize: 15, fontWeight: '600', color: '#333'
    // },
    radioBox: {
        backgroundColor: '#ccc',
        width: '100%',
        height: 30,
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomLeftRadius: 5,
        borderBottomRightRadius: 5,
    },
    radioOuter: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 2,
        borderColor: '#777',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    radioOuterSelected: {
        borderColor: '#007BFF',
    },
    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#00a2e8',
    },
    modalContainer: {
        flex: 1,
        backgroundColor: '#000',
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
        color: '#fff',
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
    heading: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 5,
        marginTop: 10,
        textDecorationLine: 'underline'
    },
    marginTopBox: {
        marginHorizontal: 15
    },
    heading1: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 5,
        marginTop: 5,
        textDecorationLine: 'underline'
    },
    addPostBtn: {
        marginHorizontal: 'auto',
        marginBottom: 20,
        paddingHorizontal: 12,
        paddingVertical: 10,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        borderColor: '#ddd',
        borderWidth: 1,
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 8,
        backgroundColor: '#f2f2f2',
        borderRadius: 12,
        alignItems: 'center',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 10,
    },
    saveText: {
        fontSize: 16,
        fontWeight: '600',
        color: "#000"
    },
    plusIcon: {
        width: 40,
        height: 40,
        borderRadius: 28,
        backgroundColor: 'white',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    editImgBox: {
        width: '100%',  // 👈 Changed from 300 to 100%
        height: 400,
        marginHorizontal: 'auto',
        position: 'relative',
        marginTop: 20,
        overflow: 'hidden',  // 👈 Add this
        paddingHorizontal: 12
    },

    imageScroll: {
        flex: 1,  // 👈 Add this
    },

    imageSlide: {
        width: Dimensions.get('window').width,  // 👈 Use full screen width for paging
        height: 400,  // 👈 Match parent height
        justifyContent: 'center',  // 👈 Add this
        alignItems: 'center',  // 👈 Add this
    },

    editImg: {
        width: '100%',
        height: '100%',
        resizeMode: 'contain',  // 👈 Add default resizeMode here
    },

    editIconContainer: {
        position: 'absolute',
        top: 10,  // 👈 Changed from 40 to 10
        right: 10,
        backgroundColor: 'rgba(0,0,0,0.6)',  // 👈 Darker background
        borderRadius: 20,
        padding: 10,  // 👈 Increased padding
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        zIndex: 999,  // 👈 Add this to ensure it's on top
    },

    noImageContainer: {
        width: '100%',  // 👈 Add this
        height: '100%',  // 👈 Add this
        borderWidth: 2,  // 👈 Increased border
        borderColor: '#444',  // 👈 Visible border color
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
    },

    noImageText: {
        fontSize: 18,  // 👈 Increased size
        color: '#999',
        fontWeight: '600',  // 👈 Increased weight
    },

})