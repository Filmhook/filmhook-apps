import Ionicons from "@react-native-vector-icons/ionicons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import Video from "react-native-video";
import LongTextComponent from "../../../components/LongTextComponent";
import { Image, Modal, ScrollView, Text, TouchableOpacity, View } from "../../../components/themed";
import { shootingLocationServices } from "../../../hooks/services";
import { ThemeContext } from "../../../theme/ThemeProvider";
import { getUserId } from "../../../utils/utils";
import AmenitiesSection from "./AmenitiesSection";
import FilmRequirementsSection from "./FilmRequirementsSection";
import GallerySection from "./GallerySection";
import HeaderSlider from "./HeaderSlider";
import HighlightsGrid from "./HighlightsGrid";
import PriceRequirementsSection from "./PriceRequirementsSection";
import PricingSection from "./PricingSection";
import PropertyInfo from "./PropertyInfo";
import ReviewSection from "./ReviewSection";
import styles from "./ShootingLocationStyles";
import TabNavigation from "./TabNavigation";

const ShootingLocationDetail = () => {
  const [activeTab, setActiveTab] = useState("About");
  const [selectedShift, setSelectedShift] = useState(null);
  const [selectedDates, setSelectedDates] = useState([]);
  const navigation = useNavigation();
  const route = useRoute();
  const { property, industryId } = route.params;
  console.log("property=========", property)
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [muted, setMuted] = useState(true);
  const theme = useContext(ThemeContext);
  const openMediaModal = (item) => {
    setSelectedMedia(item);
    setShowMediaModal(true);
  };
  useEffect(() => {
    if (selectedMedia) {
      setMuted(true);
    }
  }, [selectedMedia]);
  const isVideo = (url) => {
    if (typeof url !== "string") return false;
    return (
      url.endsWith(".mp4") ||
      url.endsWith(".webm") ||
      url.endsWith(".mov")
    );
  };

  const [loggedInUserId, setLoggedInUserId] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      const id = await getUserId();
      setLoggedInUserId(Number(id));
    };
    loadUser();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (e) => {
      if (route.params?.from === "ShootinglocationOwnerPost") {
        e.preventDefault();
        navigation.navigate("ShootinglocationOwnerPost");
      }
    });

    return unsubscribe;
  }, [navigation, route.params]);
  const isOutdoorLocation =
    property?.type?.name === "Outdoor Shooting Location";

  const getSafeImages = (imageUrls) => {
    if (!Array.isArray(imageUrls) || imageUrls.length === 0) {
      return [null]; // 👈 forces fallback
    }

    return imageUrls.map(item => {
      if (typeof item === "string" && item.trim() !== "") {
        return item;
      }

      if (item?.filePath && item.filePath.trim() !== "") {
        return item.filePath;
      }

      return null; // 👈 fallback trigger
    });
  };

  return (
    <View style={styles.container}>

      {/* MEDIA MODAL */}
      <Modal
        visible={showMediaModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMediaModal(false)}
      >
        <View style={styles.mediaModalOverlay}>
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => setShowMediaModal(false)}
          >
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
          {selectedMedia && isVideo(selectedMedia) && (
            <TouchableOpacity
              onPress={() => setMuted(prev => !prev)}
              style={styles.modalSoundBtn}
            >
              <Ionicons
                name={muted ? "volume-mute" : "volume-high"}
                size={22}
                color="#fff"
              />
            </TouchableOpacity>
          )}
          {selectedMedia && isVideo(selectedMedia) ? (
            <Video
              source={{ uri: selectedMedia }}
              style={styles.modalMedia}
              resizeMode="contain"
              muted={true}
              repeat
            />
          ) : (
            <Image
              source={{ uri: selectedMedia }}
              style={styles.modalMedia}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>

      <ScrollView
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.scrollContent}>
          <Text style={styles.sectionTitle}>All Search - Shooting Location</Text>
        </View>
        {/* {property?.imageUrls?.length > 0 && ( */}
          <HeaderSlider
            images={getSafeImages(property?.imageUrls)}
            muted={muted}
            setMuted={setMuted}
            onPressItem={openMediaModal}
            isOutdoorLocation={isOutdoorLocation}
          />
        {/* )} */}
        <View style={styles.scrollContent}>
          {/* COMMON */}
          <PropertyInfo property={property} />
          {isOutdoorLocation && (
            <View >
              <Text style={styles.sectionTitle}>Description</Text>
              <LongTextComponent
                text={property.description || ""}
                style={styles.descriptionText}
              />
              <Text style={styles.sectionTitle}>Shooting Held Previously</Text>
              <LongTextComponent
                text={property.shootingHeldDescription || ""}
                style={styles.descriptionText}
              />
              <ReviewSection property={property} />
            </View>

          )}
          {!isOutdoorLocation && (
            <>
              <TabNavigation
                activeTab={activeTab}
                onChangeTab={setActiveTab}
              />

              {activeTab === "About" && (
                <View style={styles.descriptionSection}>
                  <Text style={styles.sectionTitle}>Description</Text>
                  <LongTextComponent
                    text={property.description || ""}
                    style={styles.descriptionText}
                  />

                  <HighlightsGrid property={property} />
                  <AmenitiesSection property={property} />
                  <FilmRequirementsSection property={property} />
                  <PriceRequirementsSection property={property} />
                  <ReviewSection property={property} />
                </View>
              )}

              {activeTab === "Gallery" && (
                <GallerySection property={property} />
              )}

              {activeTab === "Pricing" && (
                <PricingSection
                  pricing={property.subcategorySelectionDTO}
                  onShiftSelect={setSelectedShift}
                  onDateSelect={setSelectedDates}
                  propertyId={property.id}
                />
              )}
            </>
          )}
        </View>
        <View style={styles.bottomSpace} />
      </ScrollView>


      {!isOutdoorLocation && (
        <View style={[styles.bottomBar, { backgroundColor: theme.backgroundColorSecondary }]}>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={async () => {
              if (activeTab !== "Pricing") {
                setActiveTab("Pricing");
                return;
              }
              if (!selectedShift || selectedDates.length === 0) {
                Alert.alert("Please select pricing shift and date");
                return;
              }
              if (!loggedInUserId) {
                Alert.alert("Please login to continue");
                return;
              }
              try {
                const payload = {
                  propertyId: property.id,
                  clientId: loggedInUserId,

                  bookingType:
                    selectedShift.type === "entire"
                      ? "ENTIRE_PROPERTY"
                      : "SINGLE_PROPERTY",

                  slotType: selectedShift.slotType,
                  slotTimings:
                    selectedShift.slotType === "DAY"
                      ? "6 AM - 6 PM"
                      : selectedShift.slotType === "NIGHT"
                        ? "6 PM - 6 AM"
                        : "12 AM - 11:59 PM",

                  bookingDates: selectedDates,
                  bookingMessage: "Shooting location booking",
                };
                console.log("propertyId", property.id);
                console.log("BOOKING PAYLOAD", payload);
                const response = await shootingLocationServices.createBooking(payload);
                navigation.navigate("BookingSummaryScreen", {
                  bookingId: response.bookingId,
                  bookingType: response.bookingType,
                  slotType: response.slotType,
                  slotTimings: response.slotTimings,
                  bookingDates: response.bookingDates,
                  totalDays: response.totalDays,
                  pricePerDay: response.pricePerDay,
                  subtotal: response.subtotal,
                  discountPercent: response.discountPercent,
                  discountAmount: response.discountAmount,
                  amountAfterDiscount: response.amountAfterDiscount,
                  gstPercent: response.gstPercent,
                  gstAmount: response.gstAmount,
                  netAmount: response.netAmount,
                  selectedDates,
                  shift: selectedShift,
                  propertyType:
                    selectedShift.type === "entire"
                      ? "Entire Property"
                      : "Single Property",
                  price: selectedShift.rate,
                  discount: selectedShift.discount,
                  industryId,
                });
              } catch (error) {
                console.log("FULL ERROR:", error);
                console.log("API ERROR:", error?.response?.data);
                console.log("STATUS:", error?.response?.status);

                Alert.alert(
                  "Booking Failed",
                  error?.response?.data?.message || "Something went wrong"
                );
              }
            }}
          >
            <Text style={styles.dateButtonText}>
              {selectedShift && selectedDates.length > 0
                ? "Book Now"
                : "Select Date"}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}


export default ShootingLocationDetail;