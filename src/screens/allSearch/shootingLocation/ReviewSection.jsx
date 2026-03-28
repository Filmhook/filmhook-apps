import FastImage from "@d11/react-native-fast-image";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Octicons } from '@react-native-vector-icons/octicons';
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useCallback, useContext, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Image,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    TouchableWithoutFeedback
} from "react-native";
import { launchImageLibrary } from "react-native-image-picker";
import Toast from "react-native-toast-message";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "../../../components/themed";
import { shootingLocationServices } from "../../../hooks/services";
import { ThemeContext } from "../../../theme/ThemeProvider";
import { getUserId } from "../../../utils/utils";
import styles from "./ShootingLocationStyles";
const getTimeAgo = (dateString) => {
    if (!dateString) return "";
    const now = new Date();
    const past = new Date(dateString);
    const diffMs = now - past;
    const minutes = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMs / 3600000);
    const days = Math.floor(diffMs / 86400000);
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} h ago`;
    if (days < 7) return `${days} d ago`;

    return past.toLocaleDateString();
};
export default function ReviewSection({ property }) {
    const [loggedInUserId, setLoggedInUserId] = useState(null);
    const [activeMenu, setActiveMenu] = useState(null);
    const [activeReplyMenu, setActiveReplyMenu] = useState(null);
    const [replyBoxFor, setReplyBoxFor] = useState(null);
    const [replyText, setReplyText] = useState("");
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [rating, setRating] = useState(0);
    const [reviewInput, setReviewInput] = useState("");
    const [selectedImages, setSelectedImages] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [reviewList, setReviewList] = useState([]);
    const [, setReviewSummary] = useState(null);
    const [editingReview, setEditingReview] = useState(null);
    const [existingImages, setExistingImages] = useState([]);
    const [deletedFileIds, setDeletedFileIds] = useState([]);
    const theme = useContext(ThemeContext);
    const { color } = useContext(ThemeContext);
    const navigation = useNavigation();
    const [editingReplyReviewId, setEditingReplyReviewId] = useState(null);
    useEffect(() => {
        const loadUser = async () => {
            const id = await getUserId();
            setLoggedInUserId(id ? Number(id) : null);
        };
        loadUser();
    }, []);

    // const fetchReviews = useCallback(async () => {
    //     if (!property?.id || !loggedInUserId) return;
    //     try {
    //         const data = await shootingLocationServices.getReviews(
    //             property.id,
    //             loggedInUserId
    //         );
    //         setReviewSummary({
    //             averageRating: data.averageRating,
    //             totalReviews: data.totalReviews,
    //             fiveStarPercentage: data.fiveStarPercentage,
    //             fourStarPercentage: data.fourStarPercentage,
    //             threeStarPercentage: data.threeStarPercentage,
    //             twoStarPercentage: data.twoStarPercentage,
    //             oneStarPercentage: data.oneStarPercentage,
    //         });
    //         setReviewList(data.reviews || []);
    //     } catch (error) {
    //         Toast.show({
    //             type: "error",
    //             text1: "Failed to load reviews",
    //         });
    //     }
    // }, [property?.id, loggedInUserId]);

    const [loading, setLoading] = useState(false);

    const fetchReviews = useCallback(async () => {
        if (!property?.id || !loggedInUserId) return;

        try {
            setLoading(true);

            const data = await shootingLocationServices.getReviews(
                property.id,
                loggedInUserId
            );

            setReviewList(data.reviews || []);

        } catch (error) {
            Toast.show({
                type: "error",
                text1: "Failed to load reviews",
            });
        } finally {
            setLoading(false);
        }
    }, [property?.id, loggedInUserId]);

    useFocusEffect(
        useCallback(() => {
            fetchReviews();
        }, [fetchReviews])
    );

    const handleReviewMenu = (id) => {
        setActiveMenu(activeMenu === id ? null : id);
    };

    // const handleReplyMenu = (id) => {
    //     setActiveReplyMenu(activeReplyMenu === id ? null : id);
    // };
    const pickImages = () => {
        if (totalImagesCount >= 5) return;

        launchImageLibrary(
            {
                mediaType: "photo",
                selectionLimit: 5 - totalImagesCount,
                quality: 0.8,
            },
            (response) => {
                if (response.didCancel || response.errorCode) return;
                setSelectedImages(prev => [...prev, ...(response.assets || [])]);
            }
        );
    };
    const removeExistingImage = (img) => {
        setExistingImages(prev => prev.filter(i => i.id !== img.id));
        setDeletedFileIds(prev => [...prev, img.id]);
    };
    const removeNewImage = (index) => {
        setSelectedImages(prev => prev.filter((_, i) => i !== index));
    };
    const submitReviewHandler = async () => {
        try {
            setSubmitting(true);

            if (editingReview) {
                await shootingLocationServices.updateReview({
                    reviewId: editingReview.id,
                    propertyId: editingReview.propertyId,
                    userId: loggedInUserId,
                    rating,
                    reviewText: reviewInput,
                    files: selectedImages,
                    deletedFileIds,
                });
            } else {
                await shootingLocationServices.postReview({
                    propertyId: property.id,
                    userId: loggedInUserId,
                    rating,
                    reviewText: reviewInput,
                    files: selectedImages,
                });
            }

            await fetchReviews();

            Toast.show({
                type: "success",
                text1: editingReview ? "Review updated" : "Review added",
            });

            setShowReviewModal(false);
            setEditingReview(null);
            setRating(0);
            setReviewInput("");
            setSelectedImages([]);
            setDeletedFileIds([]);
            setExistingImages([]);

        } catch (err) {
            Toast.show({
                type: "error",
                text1: "Something went wrong",
            });
        } finally {
            setSubmitting(false);
        }
    };
    const submitOwnerReply = async (reviewId) => {
        try {
            if (!replyText.trim()) {
                Toast.show({
                    type: "error",
                    text1: "Reply cannot be empty",
                });
                return;
            }

            await shootingLocationServices.replyToReview({
                reviewId,
                ownerUserId: loggedInUserId,
                replyText,
            });

            Toast.show({
                type: "success",
                text1: editingReplyReviewId ? "Reply updated" : "Reply added",
            });

            setReplyText("");
            setReplyBoxFor(null);
            setEditingReplyReviewId(null);
            await fetchReviews();

        } catch (err) {
            Toast.show({
                type: "error",
                text1: "Failed to submit reply",
            });
        }
    };
    const handleDeleteOwnerReply = async (reviewId) => {
        try {

            await shootingLocationServices.deleteReviewReply({
                reviewId,
                ownerUserId: loggedInUserId,
            });

            Toast.show({
                type: "success",
                text1: "Reply deleted",
            });

            setActiveReplyMenu(null);

            // 🔥 Refresh reviews
            await fetchReviews();

        } catch (err) {
            Toast.show({
                type: "error",
                text1: "Failed to delete reply",
            });
        }
    };

    const handleDeleteReview = async (reviewId) => {
        try {
            await shootingLocationServices.deleteReview({
                reviewId,
                userId: loggedInUserId,
            });
            await fetchReviews();
            setActiveMenu(null);

            Toast.show({
                type: "success",
                text1: "Review deleted",
                text2: "Your review has been removed successfully",
            });

        } catch (err) {
            Toast.show({
                type: "error",
                text1: "Delete failed",
                text2: "Something went wrong. Try again.",
            });
        }
    };
    const handleToggleLike = async (item) => {
        try {
            await shootingLocationServices.addReviewLike({
                reviewId: item.id,
                userId: loggedInUserId,
                reactionType: item.likeStatus ? "UNLIKE" : "LIKE",
                likeId: item.latestLikeId,
            });

            await fetchReviews();

        } catch (err) {
            Toast.show({
                type: "error",
                text1: "Failed to update like",
            });
        }
    };

    const openAddReview = () => {
        setEditingReview(null);
        setRating(0);
        setReviewInput("");
        setSelectedImages([]);
        setShowReviewModal(true);
    };
    const openEditReview = (item) => {
        setEditingReview(item);
        setRating(item.rating);
        setReviewInput(item.reviewText || "");

        // IMPORTANT
        setExistingImages(item.files || []);
        setSelectedImages([]);
        setDeletedFileIds([]);

        // OPEN MODAL HERE
        setShowReviewModal(true);
    };


    const closeModal = () => {
        setShowReviewModal(false);
        setEditingReview(null);
    };
    const totalImagesCount =
        existingImages.length + selectedImages.length;
  return (
  <KeyboardAvoidingView
    style={{ flex: 1 }}
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
  >
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.reviewCard, { backgroundColor: theme.backgroundColorSecondary }]}>
            <View style={styles.reviewHeader}>
                {loading && (
                    <View style={{ padding: 20, alignItems: "center" }}>
                        <ActivityIndicator size="large" color="#00A8FF" />
                    </View>
                )}
                <Text style={styles.reviewHeaderTitle}>Review</Text>
                <TouchableOpacity style={styles.addReviewBtn} onPress={() =>
                    navigation.navigate("AddReviewScreen", {
                        property,
                        loggedInUserId,
                    })
                }>
                    <Text style={styles.addReviewText}>Add Review</Text>
                    <Ionicons name="create-outline" size={16} color="#fff" />
                </TouchableOpacity>
            </View>
            {!loading && reviewList.length === 0 && (
                <Text style={styles.noReviewText}>No reviews yet</Text>
            )}
            {reviewList.slice(0, 3).map((item, index) => {
                const images = item?.files?.map((f) => f.filePath) || [];
                const isOwner =
                    loggedInUserId !== null &&
                    loggedInUserId === property.createdBy;
                const hasOwnerReplied = !!item.ownerReplyText;
                const canReply = isOwner;
                const isMyReview = loggedInUserId === item.userId;

                return (

                    <View key={item.id} style={{ backgroundColor: theme.backgroundColor }}>
                        <View style={[styles.reviewRow, { backgroundColor: theme.backgroundColor }]}>
                            <View style={[styles.profileContainer, { backgroundColor: theme.backgroundColor }]}>
                                <View style={styles.profileLeft}>
                                    <FastImage
                                        source={{ uri: item.profilePicUrl }}
                                        style={styles.reviewAvatar}
                                    />
                                    <Text style={styles.reviewName}>{item.userName}</Text>
                                </View>

                                <View style={styles.profileRight}>
                                    {images.length > 0 && (
                                        <View style={styles.reviewImagesRow}>
                                            {images.slice(0, 3).map((img, i) => (
                                                <FastImage
                                                    key={i}
                                                    source={{ uri: img }}
                                                    style={styles.reviewImage}
                                                />
                                            ))}

                                            {images.length > 3 && (
                                                <View style={styles.extraImagesBox}>
                                                    <Text style={styles.extraImagesText}>
                                                        +{images.length - 3}
                                                    </Text>
                                                </View>
                                            )}
                                        </View>
                                    )}

                                    {isMyReview && (
                                        <>
                                            <TouchableOpacity
                                                style={[styles.moreBtn]}
                                                onPress={() => handleReviewMenu(item.id)}
                                            >
                                                <Ionicons name="ellipsis-vertical" size={18} color={theme.color} />
                                            </TouchableOpacity>
                                            {activeMenu === item.id && (
                                                <>
                                                    <TouchableWithoutFeedback onPress={() => setActiveMenu(null)}>
                                                        <View style={styles.menuOverlay} />
                                                    </TouchableWithoutFeedback>

                                                    <View style={styles.popupMenu}>
                                                        <TouchableOpacity
                                                            onPress={() => {
                                                                setActiveMenu(null);
                                                                navigation.navigate("AddReviewScreen", {
                                                                    property,
                                                                    editingReview: item
                                                                });
                                                            }}
                                                        >
                                                            <Text style={styles.popupItem}>Edit</Text>
                                                        </TouchableOpacity>

                                                        <TouchableOpacity
                                                            onPress={async () => {
                                                                setActiveMenu(null);
                                                                await handleDeleteReview(item.id);
                                                            }}
                                                        >
                                                            <Text style={styles.popupItem}>Delete</Text>
                                                        </TouchableOpacity>
                                                    </View>
                                                </>
                                            )}
                                        </>
                                    )}
                                </View>
                            </View>

                            {/* RIGHT SIDE */}
                            <View style={styles.reviewRight}>

                                <View style={styles.reviewTitleRow}>
                                    <Text style={styles.reviewTime}>
                                        {getTimeAgo(item.createdOn)}
                                    </Text>
                                </View>

                                {/* RATING + TEXT */}
                                <View style={styles.starRow}>
                                    <Ionicons name="star" size={14} color="#f4a100" />
                                    <Text style={styles.reviewText}>{item.reviewText}</Text>
                                </View>
                                <View style={styles.likeReplyRow}>
                                    {/* LIKE */}
                                    <TouchableOpacity
                                        style={styles.likeBtn}
                                        onPress={() => handleToggleLike(item)}
                                    >
                                        <Ionicons
                                            name={item.likeStatus ? "heart" : "heart-outline"}
                                            size={16}
                                            color={item.likeStatus ? "#e0245e" : "#555"}
                                        />
                                        <Text style={styles.likeCount}>
                                            {item.totalLikes || 0}
                                        </Text>
                                    </TouchableOpacity>

                                    {/* REPLIED INDICATOR */}
                                    {!hasOwnerReplied && canReply && (
                                        <TouchableOpacity
                                            onPress={() =>
                                                setReplyBoxFor(prev =>
                                                    prev === item.id ? null : item.id
                                                )
                                            }
                                        >
                                            <Text style={styles.replyText}>Reply</Text>
                                        </TouchableOpacity>
                                    )}
                                </View>

                                {hasOwnerReplied && (
                                    <View style={styles.ownerReplyWrapper}>
                                        <View style={styles.ownerReplyCard}>
                                            <View style={styles.ownerReplyHeader}>
                                                <View style={styles.ownerSection}>
                                                    <Octicons name="reply" size={14} color={color} />
                                                    <Text style={styles.ownerReplyName}>{item.ownerReplyByName}</Text>
                                                </View>

                                                <View style={styles.ownerSection}>
                                                    <Text style={styles.ownerReplyTime}>
                                                        {getTimeAgo(item.ownerReplyOn)}
                                                    </Text>

                                                    {isOwner && (
                                                        <TouchableOpacity
                                                            onPress={() =>
                                                                setActiveReplyMenu(prev =>
                                                                    prev === item.id ? null : item.id
                                                                )
                                                            }
                                                        >
                                                            <Ionicons name="ellipsis-vertical" size={14} color={color} />
                                                        </TouchableOpacity>
                                                    )}
                                                </View>
                                            </View>
                                            {/* TEXT */}
                                            <Text style={styles.ownerReplyText}>
                                                {item.ownerReplyText}
                                            </Text>
                                            {isOwner && activeReplyMenu === item.id && (
                                                <View style={styles.ownerReplyMenu}>
                                                    <TouchableOpacity
                                                        onPress={() => {
                                                            setActiveReplyMenu(null);
                                                            setReplyBoxFor(item.id);
                                                            setReplyText(item.ownerReplyText || "");
                                                            setEditingReplyReviewId(item.id);
                                                        }}
                                                    >
                                                        <Text style={styles.popupItem}>Edit Reply</Text>
                                                    </TouchableOpacity>
                                                    <TouchableOpacity onPress={() => handleDeleteOwnerReply(item.id)}>
                                                        <Text style={styles.popupItem1}>
                                                            Delete Reply
                                                        </Text>
                                                    </TouchableOpacity>
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                )}
                                {canReply && replyBoxFor === item.id && (
                                    <View
                                        style={[
                                            styles.replyInputContainer,
                                            { backgroundColor: theme.backgroundColorSecondary },
                                        ]}
                                    >
                                        <TextInput
                                            value={replyText}
                                            onChangeText={setReplyText}
                                            placeholder={
                                                editingReplyReviewId === item.id
                                                    ? "Edit your reply..."
                                                    : "Write your reply..."
                                            }
                                            style={[styles.replyInput]}
                                            placeholderTextColor={theme.color}
                                        />
                                        <TouchableOpacity
                                            style={styles.sendReplyBtn}
                                            onPress={() => submitOwnerReply(item.id)}
                                        >
                                            <Text style={styles.sendReplyText}>
                                                {editingReplyReviewId === item.id ? "Update" : "Send"}
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                )}

                                {/* TIME */}
                                <Text style={styles.reviewLocation}>
                                    {item.elapsedTime}
                                </Text>
                            </View>
                        </View>

                        {index !== reviewList.length - 1 && (
                            <View style={styles.reviewDivider} />
                        )}
                    </View>
                );
            })}
            {showReviewModal && (
                <View style={[styles.modalOverlay, { backgroundColor: theme.backgroundColor }]}>
                    <View style={styles.reviewModal}>

                        {/* CLOSE */}
                        <TouchableOpacity
                            style={styles.modalClose}
                            onPress={closeModal}
                        >
                            <Ionicons name="close" size={22} color="#fff" />
                        </TouchableOpacity>

                        {/* TITLE */}
                        <Text style={styles.modalTitle}>{editingReview ? "Edit Review" : "Write a Review"}</Text>

                        {/* STAR RATING */}
                        <View style={styles.ratingRow}>
                            {[1, 2, 3, 4, 5].map(num => (
                                <TouchableOpacity key={num} onPress={() => setRating(num)}>
                                    <Ionicons
                                        name={num <= rating ? "star" : "star-outline"}
                                        size={30}
                                        color="#f4a100"
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>

                        <TextInput
                            multiline
                            placeholder="Write your review..."
                            value={reviewInput}
                            onChangeText={setReviewInput}
                            style={styles.modalInput}
                        />

                        {/* ADD PHOTOS */}
                        <TouchableOpacity
                            style={styles.addPhotosBtn}
                            onPress={pickImages}
                            disabled={totalImagesCount >= 5}
                        >
                            <Ionicons name="image-outline" size={18} color="#00A8FF" />
                            <Text style={styles.addPhotosText}>
                                Add Photos ({totalImagesCount}/5)
                            </Text>
                        </TouchableOpacity>
                        {existingImages.length > 0 && (
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                {existingImages.map((img) => (
                                    <View key={img.id} style={styles.previewWrapper}>
                                        <FastImage
                                            source={{ uri: img.filePath }}
                                            style={styles.previewImage}
                                        />
                                        <TouchableOpacity
                                            style={styles.removeImageBtn}
                                            onPress={() => removeExistingImage(img)}
                                        >
                                            <Ionicons name="close-circle" size={20} color="red" />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </ScrollView>
                        )}
                        {/* NEWLY ADDED IMAGES */}
                        {selectedImages.length > 0 && (
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                {selectedImages.map((img, index) => (
                                    <View key={index} style={styles.previewWrapper}>
                                        <Image
                                            source={{ uri: img.uri }}
                                            style={styles.previewImage}
                                        />
                                        <TouchableOpacity
                                            style={styles.removeImageBtn}
                                            onPress={() => removeNewImage(index)}
                                        >
                                            <Ionicons name="close-circle" size={20} color="red" />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </ScrollView>
                        )}

                        <TouchableOpacity
                            style={[
                                styles.submitReviewBtn,
                                submitting && styles.submitBtnVisible
                            ]}
                            onPress={submitReviewHandler}
                            disabled={submitting}
                        >
                            {submitting ? (
                                <Ionicons name="hourglass-outline" size={20} color="#fff" />
                            ) : (
                                <Text style={styles.submitReviewText}>{editingReview ? "Update Review" : "Submit Review"}</Text>
                            )}
                        </TouchableOpacity>

                    </View>
                </View>
            )}
            {reviewList.length > 3 && (
                <TouchableOpacity
                    onPress={() =>
                        navigation.navigate("AllReviewsScreen", { property })
                    }
                    style={{ alignItems: "center", marginVertical: 10 }}
                >
                    <Text style={{ color: "#00A8FF" }}>Show All Reviews</Text>
                </TouchableOpacity>
            )}
        </View>
     </ScrollView>

    </TouchableWithoutFeedback>
  </KeyboardAvoidingView>
);
}