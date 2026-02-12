import FastImage from "@d11/react-native-fast-image";
import { Ionicons } from '@react-native-vector-icons/ionicons';
import MaterialIcons from "@react-native-vector-icons/material-icons";
import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  StyleSheet
} from "react-native";
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Images } from "../../../constants/assetsImports";
import { shootingLocationServices } from "../../../hooks/services";
import { getUserId } from "../../../utils/utils";
import { Text, TextInput, TouchableOpacity, View } from "../../../components/themed";
// import styles from "./shoo";
// const { width } = Dimensions.get("window");
// const CARD_WIDTH = (width - 36) / 2;

// const PriceRow = ({ label, hrs, discount, price, isLast }) => {
//   if (!price || Number(price.replace?.(/[^\d]/g, "")) === 0) {
//     return null;
//   }

//   return (
//     <View
//       style={[
//         styles.priceRow,
//         isLast && styles.priceRowLast,
//       ]}
//     >
//       <Text style={styles.priceLabel}>{label}</Text>
//       <Text style={styles.priceHrs}>{hrs}</Text>
//       <View style={styles.discountChip}>
//         <Text style={styles.discountText}>{discount ?? "-"}</Text>
//       </View>
//       <Text style={styles.priceValue}>{price}</Text>
//     </View>
//   );
// };

// const EmptyState = () => (
//   <View style={styles.emptyWrapper}>
//     <Ionicons name="home-outline" size={48} color="#ccc" />
//     <Text style={styles.emptyTitle}>No property post found</Text>
//     <Text style={styles.emptySub}>
//       Try selecting a different industry or check back later
//     </Text>
//   </View>
// );

// const LocationCard = React.memo(({ item, onToggleFav, likingId, industryId, }) => {
//   const navigation = useNavigation();
//   return (
//     <TouchableOpacity style={styles.card} onPress={() =>
//       navigation.navigate("ShootingLocationDetail", {
//         property: item.__raw,
//         industryId,
//       })
//     }
//       activeOpacity={0.8}>
//       <View style={styles.imageWrapper}>
//         <FastImage
//           source={item.image ? { uri: item.image } : Images.placeholder}
//           style={styles.cardImage}
//         />
//         <View style={styles.leftBadge}>
//           <Text style={styles.badgeText}>⭐{item.rating}</Text>
//         </View>
//         <TouchableOpacity
//           disabled={likingId === item.id}
//           style={ likingId === item.id && styles.favIcon2}
//           onPress={() => onToggleFav(item.id)}
//         >
//           <Ionicons
//             name={item.fav ? "heart" : "heart-outline"}
//             size={16}
//             color={item.fav ? "#ff2d55" : "#ff2d55"}
//           />
//         </TouchableOpacity>
//       </View>

//       <View style={styles.cardBody}>
//         <Text style={styles.cardTitle} numberOfLines={1}>
//           {item.name}
//         </Text>
//         <Text style={styles.cardSubTitle}>{item.location}</Text>
//         <View style={styles.locationDivider} />
//         {item.entire && (
//           <>
//             <Text style={styles.sectionTitle}>Entire Property</Text>

//             {item.entire.day && (
//               <PriceRow
//                 label="Day Shoot"
//                 hrs="12hrs"
//                 discount={item.entire.day.discount}
//                 price={item.entire.day.price}
//               />
//             )}

//             {item.entire.night && (
//               <PriceRow
//                 label="Night Shoot"
//                 hrs="12hrs"
//                 discount={item.entire.night.discount}
//                 price={item.entire.night.price}
//               />
//             )}

//             {item.entire.full && (
//               <PriceRow
//                 label="Full Day"
//                 hrs="24hrs"
//                 discount={item.entire.full.discount}
//                 price={item.entire.full.price}
//                 isLast={!item.single}
//               />
//             )}
//           </>
//         )}

//         {item.entire && item.single && (
//           <View style={styles.sectionDivider} />
//         )}

//         {item.single && (
//           <>
//             <View style={styles.sectionDivider} />
//             <Text style={styles.sectionTitle}>Single Property</Text>

//             {item.single.day && (
//               <PriceRow
//                 label="Day Shoot"
//                 hrs="12hrs"
//                 discount={item.single.day.discount}
//                 price={item.single.day.price}
//               />
//             )}

//             {item.single.night && (
//               <PriceRow
//                 label="Night Shoot"
//                 hrs="12hrs"
//                 discount={item.single.night.discount}
//                 price={item.single.night.price}
//               />
//             )}

//             {item.single.full && (
//               <PriceRow
//                 label="Full Day"
//                 hrs="24hrs"
//                 discount={item.single.full.discount}
//                 price={item.single.full.price}
//                 isLast
//               />
//             )}
//           </>
//         )}
//       </View>
//     </TouchableOpacity>
//   );
// });

// const mapApiPropertyToCard = (property) => {
//   const pricing = property.subcategorySelectionDTO || {};

//   return {
//     id: property.id,
//     __raw: property,
//     name: property.propertyName,
//     location: property.location,
//     rating: property.adminRating?.toFixed(1) || "0.0",
//     fav: property.likedByUser,
//     image: property.imageUrls?.[0] || "",
//     industryName: property.industryName,

//     entire: pricing.entireProperty
//       ? {
//         day: {
//           discount: `${pricing.entirePropertyDayDiscountPercent || 0}%`,
//           price: `₹ ${pricing.entireDayPropertyPrice || 0}`,
//         },
//         night: {
//           discount: `${pricing.entirePropertyNightDiscountPercent || 0}%`,
//           price: `₹ ${pricing.entireNightPropertyPrice || 0}`,
//         },
//         full: {
//           discount: `${pricing.entirePropertyFullDayDiscountPercent || 0}%`,
//           price: `₹ ${pricing.entireFullDayPropertyPrice || 0}`,
//         },
//       }
//       : null,

//     single: pricing.singleProperty
//       ? {
//         day: {
//           discount: `${pricing.singlePropertyDayDiscountPercent || 0}%`,
//           price: `₹ ${pricing.singleDayPropertyPrice || 0}`,
//         },
//         night: {
//           discount: `${pricing.singlePropertyNightDiscountPercent || 0}%`,
//           price: `₹ ${pricing.singleNightPropertyPrice || 0}`,
//         },
//         full: {
//           discount: `${pricing.singlePropertyFullDayDiscountPercent || 0}%`,
//           price: `₹ ${pricing.singleFullDayPropertyPrice || 0}`,
//         },
//       }
//       : null,
//   };
// };

const FavoriteDetails = ({ route }) => {
  // const [filter, setFilter] = useState("BOLLYWOOD");
  const [query, setQuery] = useState("");
  // const [selectedDates] = useState("Thu, 13 Dec 26 - Tue, 18 Jan 27");
  const colorAnimation = useRef(new Animated.Value(0)).current;
  const navigation = useNavigation();
  const [, setProperties] = useState([]);
  const [, setLoading] = useState(false);
  // const { selectedIndIds } = route.params || {};

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      setLoading(true);

      const userId = await getUserId();
      if (!userId) return;

      const response =
        await shootingLocationServices.getShootingLocationsFavorite(userId);

      setProperties(response?.data?.data ?? []);
    } catch (error) {
      console.log(
        "❌ Error:",
        error.response?.data || error.message
      );
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    const startAnimation = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(colorAnimation, {
            toValue: 1,
            duration: 1000,
            easing: Easing.linear,
            useNativeDriver: false,
          }),
          Animated.timing(colorAnimation, {
            toValue: 0,
            duration: 1000,
            easing: Easing.linear,
            useNativeDriver: false,
          }),
        ])
      ).start();
    };

    startAnimation();
  });

  const color = colorAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['#FF0000', '#0000FF'],
  });
  // const [likingId, setLikingId] = useState(null);

  // const handleToggleFav = useCallback(async (propertyId) => {
  //   if (likingId === propertyId) return;

  //   try {
  //     setLikingId(propertyId);
  //     const userId = await getUserId();

  //     await shootingLocationServices.togglePropertyLike({
  //       propertyId,
  //       userId,
  //     });

  //     await fetchProperties();
  //   } finally {
  //     setLikingId(null);
  //   }
  // }, [likingId]);

  // const renderItem = useCallback(
  //   ({ item }) => <LocationCard item={item} onToggleFav={handleToggleFav} />,
  //   [handleToggleFav]
  // );

  // const keyExtractor = useCallback((item) => item.id.toString(), []);

  const headerComponent = useMemo(
    () => (
      <View style={styles.headerRow}>
        {/* LEFT SIDE */}
        <View style={styles.leftColumn}>
          <Text style={styles.headerTitle}>Shoot Locations</Text>

          <TouchableOpacity style={styles.allSearchWrap}>
            <Text style={styles.allSearch}>All Search</Text>
          </TouchableOpacity>
        </View>
        {/* RIGHT SIDE */}
        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={() => navigation.navigate('AgreeToListLocation')}
            style={styles.floatingButton}
          >
            <Animated.Text style={[styles.listPropertyText, { color }]}>
              List New Property here!
            </Animated.Text>
            <View style={styles.writeIconWrapper}>
              <FastImage
                source={Images.write_icon_148501_removebg}
                style={styles.floatingButtonIcon}
                resizeMode={FastImage.resizeMode.contain}
              />
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconHeart}>
            <Ionicons name="heart" size={20} color="#ff2d55" />
            <Text style={styles.Favorite}>Favorite</Text>
          </TouchableOpacity>
        </View>
      </View>
    ),
    [navigation, color] 
  );

  // const mappedProperties = useMemo(
  //   () => properties.map(mapApiPropertyToCard),
  //   [properties]
  // );
  // const industryName = mappedProperties?.[0]?.industryName ?? "";
  // const filteredProperties = useMemo(() => {
  //   return mappedProperties.filter(item =>
  //     item.name?.toLowerCase().includes(query.trim().toLowerCase())
  //   );
  // }, [mappedProperties, query]);


  const searchSection = useMemo(
    () => (
      <>
        <View style={styles.searchBox}>
          <MaterialIcons name="search" size={20} color="#0077c8" />
          <TextInput
            placeholder="Search by Property Name"
            placeholderTextColor="#9b9b9b"
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
          />
        </View>
      </>
    ),
    [query]
  );

  return (
    <SafeAreaProvider style={styles.screen}>
      <View style={styles.container}>
        {headerComponent}
        {searchSection}


        {/* {!loading && filteredProperties.length === 0 ? (
          <EmptyState />
        ) : (
          <MasonryList
            data={filteredProperties}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            renderItem={({ item }) => (
              <LocationCard
                item={item}
                onToggleFav={handleToggleFav}
                likingId={likingId}
                industryId={selectedIndIds}
              />

            )}
          />
        )} */}
      </View>
    </SafeAreaProvider>
  );
};


export default FavoriteDetails;

const styles = StyleSheet.create({

})
