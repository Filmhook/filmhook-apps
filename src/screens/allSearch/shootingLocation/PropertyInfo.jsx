import { Alert, Image, Linking } from "react-native";
import { Entypo } from '@react-native-vector-icons/entypo';
import Ionicons from "@react-native-vector-icons/ionicons";
import styles from "./ShootingLocationStyles";
import { Images } from "../../../constants/assetsImports";
import { Text, TouchableOpacity, View } from "../../../components/themed";
export default function PropertyInfo({ property }) {
  const pricing = property?.subcategorySelectionDTO;

  let propertyTypeLabel = "";

  if (pricing?.entireProperty && pricing?.singleProperty) {
    propertyTypeLabel = "Entire Property & Single Property";
  } else if (pricing?.entireProperty) {
    propertyTypeLabel = "Entire Property";
  } else if (pricing?.singleProperty) {
    propertyTypeLabel = "Single Property";
  }
  const openMap = () => {
    if (!property?.locationLink) return;

    Linking.canOpenURL(property.locationLink).then((supported) => {
      if (supported) {
        Linking.openURL(property.locationLink);
      } else {
        Alert.alert("Map not supported");
      }
    });
  };
  const isOutdoorLocation =
    property?.type?.name === "Outdoor Shooting Location";
  return (
    <View style={styles.propertyContainer}>
      {!isOutdoorLocation && (
        <View style={styles.propertyTypeRow}>

          <View style={styles.subCategoryWrapper}>
            <Image
              source={
                property?.subCategory?.imageUrl
                  ? { uri: property.subCategory.imageUrl }
                  : Images.logo_fallback
              }
              style={styles.subCategoryImage}
            />
          </View>
          <View style={styles.propertyDetails}>
            <Text style={styles.propertyTitle}>
              {property.subCategory?.name ||
                property.category?.name ||
                property.type?.name ||
                "Shooting Location"}
            </Text>
            {propertyTypeLabel ? (
              <Text style={styles.subInfo}>{propertyTypeLabel}</Text>
            ) : null}
            <Text style={styles.subInfo}>
              Owner: <Text style={styles.ownerName}>
                {property.fullName || "Property Owner"}
              </Text>

            </Text>
          </View>
          <View style={styles.ratingBox}>
            <Ionicons name="star" size={20} color="#f2c200" />
            <Text style={styles.ratingText}>{property.adminRating?.toFixed(1) || "0.0"}</Text>
          </View>
        </View>
      )}
      {isOutdoorLocation && (
        <Text style={styles.propertyTitle}>{property.category?.name || "Outdoor Shooting Location"}</Text>
      )}
      <Text style={styles.locationTitle}>
        {property.propertyName ||
          property.category?.name ||
          "Outdoor Shooting Location"}
      </Text>

      <View style={styles.addressRow}>
        <Text style={styles.addressText}>
          {property.location}
        </Text>
        {isOutdoorLocation && (
          <View style={styles.ratingBox2}>
            <Ionicons name="star" size={20} color="#f2c200" />
            <Text style={styles.ratingText}>{property.adminRating?.toFixed(1) || "0.0"}</Text>
          </View>
        )}
        <TouchableOpacity style={styles.directionBtn} onPress={openMap}>
          <Entypo name="location" size={20} color="#0077c8" />
          <Text style={styles.directionText}>See Map</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}