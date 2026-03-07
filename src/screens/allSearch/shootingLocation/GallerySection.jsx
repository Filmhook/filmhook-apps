import React, { useMemo, useState } from "react";
import {
  Image,
  FlatList,
  Dimensions,
  Modal,
  StatusBar
} from "react-native";
import Video from "react-native-video";
import styles from "./ShootingLocationStyles";
import { Text, TouchableOpacity, View } from "../../../components/themed";

const { width } = Dimensions.get("window");
const IMAGE_SIZE = (width - 40) / 3;

const isVideo = (url) => {
  if (typeof url !== "string") return false;

  return (
    url.endsWith(".mp4") ||
    url.endsWith(".webm") ||
    url.endsWith(".mov")
  );
};


const VIDEO_THUMBNAIL =
  "https://img.icons8.com/ios-filled/100/ffffff/play-button-circled.png";

export default function GallerySection({ property }) {
  const [viewType, setViewType] = useState("owner");
  const [activeMedia, setActiveMedia] = useState(null);

  const ownerMedia = useMemo(() => {
    return (property?.imageUrls || [])
      .map(item => item?.filePath)
      .filter(item => typeof item === "string" && item.length > 0);
  }, [property]);

  const customerMedia = useMemo(() => {
    return (property?.reviews || [])
      .flatMap(review => review.files || [])
      .map(file => file.filePath)
      .filter(item => typeof item === "string" && item.length > 0);
  }, [property]);


  const data = viewType === "owner" ? ownerMedia : customerMedia;

  return (
    <View style={styles.galleryWrapper}>

      {/* 🔹 TOGGLE (ALWAYS VISIBLE) */}
      <View style={styles.galleryToggleRow}>
        <TouchableOpacity
          onPress={() => setViewType("owner")}
          style={[
            styles.galleryToggleBtn,
            viewType === "owner" && styles.galleryToggleActive,
          ]}
        >
          <Text style={styles.galleryToggleText}>OWNER VIEW</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setViewType("customer")}
          style={[
            styles.galleryToggleBtn,
            viewType === "customer" && styles.galleryToggleActive,
          ]}
        >
          <Text style={styles.galleryToggleText}>CUSTOMER VIEW</Text>
        </TouchableOpacity>
      </View>

      {/* 🔹 EMPTY STATE */}
      {!data.length ? (
        <Text style={styles.emptyText}>No media available</Text>
      ) : (
        <FlatList
          data={data}
          numColumns={3}
          scrollEnabled={false}
          keyExtractor={(_, index) => index.toString()}
          columnWrapperStyle={styles.galleryRow}
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setActiveMedia(item)}
              style={[
                styles.galleryItem,
                { width: IMAGE_SIZE, height: IMAGE_SIZE },
              ]}
            >
              {/* IMAGE / VIDEO THUMB */}
              <Image
                source={{
                  uri: isVideo(item) ? VIDEO_THUMBNAIL : item,
                }}
                style={styles.galleryMedia}
              />

              {/* PLAY ICON FOR VIDEO */}
              {isVideo(item) && (
                <View style={styles.playIconOverlay}>
                  <Image
                    source={{ uri: VIDEO_THUMBNAIL }}
                    style={styles.playIcon}
                  />
                </View>
              )}
            </TouchableOpacity>
          )}
        />
      )}

      {/* 🔹 FULLSCREEN MODAL (IMAGE + VIDEO) */}
      <Modal
        visible={!!activeMedia}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveMedia(null)}
      >
        <StatusBar hidden />
        <View style={styles.videoModalContainer}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setActiveMedia(null)}
          >
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>

          {isVideo(activeMedia) ? (
            <Video
              source={{ uri: activeMedia }}
              style={styles.fullscreenVideo}
              resizeMode="contain"
              controls
              paused={false}
            />
          ) : (
            <Image
              source={{ uri: activeMedia }}
              style={styles.fullscreenVideo}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>
    </View>
  );
}