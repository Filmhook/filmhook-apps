import FastImage from "@d11/react-native-fast-image";
import Ionicons from "@react-native-vector-icons/ionicons";
import Octicons from "@react-native-vector-icons/octicons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useCallback, useContext, useEffect, useState } from "react";
import { ActivityIndicator, TouchableWithoutFeedback } from "react-native";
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
export default function AllReviewsScreen({ route }) {
  const { property } = route.params;
  const [loggedInUserId, setLoggedInUserId] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);
  const [activeReplyMenu, setActiveReplyMenu] = useState(null);
  const [replyBoxFor, setReplyBoxFor] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [reviewList, setReviewList] = useState([]);
  const [editingReplyReviewId, setEditingReplyReviewId] = useState(null);
  const navigation = useNavigation();
  const theme = useContext(ThemeContext);
  const { color } = useContext(ThemeContext);

  useEffect(() => {
    const loadUser = async () => {
      const id = await getUserId();
      setLoggedInUserId(id ? Number(id) : null);
    };
    loadUser();
  }, []);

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
      });
    } catch {
      Toast.show({ type: "error", text1: "Delete failed" });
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
    } catch {
      Toast.show({ type: "error", text1: "Like failed" });
    }
  };

  const submitOwnerReply = async (reviewId) => {
    try {
      if (!replyText.trim()) {
        Toast.show({ type: "error", text1: "Reply cannot be empty" });
        return;
      }

      await shootingLocationServices.replyToReview({
        reviewId,
        ownerUserId: loggedInUserId,
        replyText,
      });

      setReplyText("");
      setReplyBoxFor(null);
      await fetchReviews();

    } catch {
      Toast.show({ type: "error", text1: "Reply failed" });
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

      await fetchReviews();

    } catch (err) {
      Toast.show({
        type: "error",
        text1: "Failed to delete reply",
      });
    }
  };


  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.backgroundColor }}>
      <View style={[styles.reviewCard, { backgroundColor: theme.backgroundColorSecondary }]}>
        <View style={styles.reviewHeader}>
          <Text style={styles.reviewHeaderTitle}>Review</Text>
        </View>
        {loading && (
          <View style={{ padding: 20, alignItems: "center" }}>
            <ActivityIndicator size="large" color="#00A8FF" />
          </View>
        )}
        {reviewList.length === 0 && (
          <Text style={styles.noReviewText}>No reviews yet</Text>
        )}

        {reviewList.map((item, index) => {
          const images = item?.files?.map((f) => f.filePath) || [];
          const isOwner = loggedInUserId === property.createdBy;
          const hasOwnerReplied = !!item.ownerReplyText;
          const isMyReview = loggedInUserId === item.userId;
          const canReply = isOwner;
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
                          style={styles.moreBtn}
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


                  {/* NAME */}
                  {/* NAME + TIME */}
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
                    <View style={styles.replyInputContainer}>
                      <TextInput
                        value={replyText}
                        onChangeText={setReplyText}
                        placeholder={
                          editingReplyReviewId === item.id
                            ? "Edit your reply..."
                            : "Write your reply..."
                        }
                        style={styles.replyInput}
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
      </View>
    </ScrollView>
  );
}