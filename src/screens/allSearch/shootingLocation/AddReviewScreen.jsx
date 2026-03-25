import FastImage from "@d11/react-native-fast-image";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useContext, useEffect, useState } from "react";
import { Image } from "react-native";
import { launchImageLibrary } from "react-native-image-picker";
import Toast from "react-native-toast-message";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "../../../components/themed";
import { shootingLocationServices } from "../../../hooks/services";
import { ThemeContext } from "../../../theme/ThemeProvider";
import { getUserId } from "../../../utils/utils";
import styles from "./ShootingLocationStyles";

export default function AddReviewScreen({ route, navigation }) {
  const { property, editingReview } = route.params || {};

  const [loggedInUserId, setLoggedInUserId] = useState(null);
  const [rating, setRating] = useState(0);
  const [reviewInput, setReviewInput] = useState("");
  const [selectedImages, setSelectedImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [deletedFileIds, setDeletedFileIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const theme = useContext(ThemeContext);

  useEffect(() => {
    const loadUser = async () => {
      const id = await getUserId();
      setLoggedInUserId(id ? Number(id) : null);
    };
    loadUser();
  }, []);

  useEffect(() => {
    if (editingReview) {
      setRating(editingReview.rating);
      setReviewInput(editingReview.reviewText || "");
      setExistingImages(editingReview.files || []);
    }
  }, [editingReview]);

  const totalImagesCount =
    existingImages.length + selectedImages.length;

  // 📸 PICK IMAGES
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

        setSelectedImages((prev) => [
          ...prev,
          ...(response.assets || []),
        ]);
      }
    );
  };

  // ❌ REMOVE EXISTING IMAGE
  const removeExistingImage = (img) => {
    setExistingImages((prev) =>
      prev.filter((i) => i.id !== img.id)
    );
    setDeletedFileIds((prev) => [...prev, img.id]);
  };

  // ❌ REMOVE NEW IMAGE
  const removeNewImage = (index) => {
    setSelectedImages((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  // 🚀 SUBMIT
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

      Toast.show({
        type: "success",
        text1: editingReview ? "Review updated" : "Review added",
      });

      navigation.goBack();

    } catch (err) {
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (editingReview) {
      setRating(editingReview.rating || 0);
      setReviewInput(editingReview.reviewText || "");
      setExistingImages(editingReview.files || []);

      setSelectedImages([]);
      setDeletedFileIds([]);
    }
  }, [editingReview]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundColor }}
      contentContainerStyle={{ padding: 16 }}
    >
      <View style={[styles.modalOverlay, { backgroundColor: theme.backgroundColor }]}>
        <View style={styles.reviewModal}>
          {/* TITLE */}
          <Text style={styles.modalTitle}>
            {editingReview ? "Edit Review" : "Write a Review"}
          </Text>

          {/* ⭐ RATING */}
          <View style={styles.ratingRow}>
            {[1, 2, 3, 4, 5].map((num) => (
              <TouchableOpacity key={num} onPress={() => setRating(num)}>
                <Ionicons
                  name={num <= rating ? "star" : "star-outline"}
                  size={30}
                  color="#f4a100"
                />
              </TouchableOpacity>
            ))}
          </View>

          {/* ✍️ INPUT */}
          <TextInput
            multiline
            placeholder="Write your review..."
            value={reviewInput}
            onChangeText={setReviewInput}
            style={styles.modalInput}
          />

          {/* 📸 ADD PHOTOS */}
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

          {/* EXISTING IMAGES */}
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

          {/* NEW IMAGES */}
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

          {/* 🚀 SUBMIT */}
          <TouchableOpacity
            style={[
              styles.submitReviewBtn,
              submitting && styles.submitBtnVisible,
            ]}
            onPress={submitReviewHandler}
            disabled={submitting}
          >
            {submitting ? (
              <Ionicons name="hourglass-outline" size={20} color="#fff" />
            ) : (
              <Text style={styles.submitReviewText}>
                {editingReview ? "Update Review" : "Submit Review"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}