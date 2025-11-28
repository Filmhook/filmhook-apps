import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, TextInput } from 'react-native';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {
  responsiveWidth,
  responsiveHeight,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';

import { Ionicons } from '@react-native-vector-icons/ionicons';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { ThemeContext } from '../../theme/ThemeProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import privateAPI from '../../api/privateAPI';
const FavoriteDetails = () => {
  const [locations, setLocations] = useState([]);

  const [likedItems, setLikedItems] = useState({});
  const navigation = useNavigation();
  const { backgroundColor, color: textColor } = useContext(ThemeContext);
  const handleLike = async propertyId => {
    try {
      const storedUserId = await AsyncStorage.getItem('userId');
      const userId = storedUserId ? parseInt(storedUserId, 10) : null;

      if (!userId) {
        console.warn('User ID not found in AsyncStorage');
        return;
      }

      const response = await privateAPI.post(`/api/shooting-location/addLike`, null, {
        params: {
          propertyId,
          userId,
        },
      });

      console.log('✅ Like successful:', response.data);

      // Toggle like/unlike
      setLikedItems(prev => ({
        ...prev,
        [propertyId]: !prev[propertyId],
      }));
    } catch (error) {
      console.error('❌ Error liking property:', error.message);
    }
  };

  const [loading, setLoading] = useState('');
  const fetchProperties = async () => {
    try {
      setLoading(true); // Start loading
      const storedUserId = await AsyncStorage.getItem('userId');
      const userId = storedUserId ? parseInt(storedUserId, 10) : null;

      if (!userId) {
        console.warn('User ID not found in AsyncStorage');
        return;
      }

      const response = await privateAPI.get(
        `/api/shooting-location/getPropertiesByliked/?userId=${userId}`,
      );

      // Group by industryName
      const grouped = {};
      const likedMap = {};
      response.data.forEach(item => {
        console.log('categoryName', item.category); // ✅ Now item is defined
        const industry = item.industryName || 'Others';
        if (!grouped[industry]) grouped[industry] = [];
        // Save like state
        likedMap[item.id] = item.likedByUser || false;
        grouped[industry].push({
          // Basic
          id: item.id,
          propertyName: item.propertyName,
          location: item.location,
          imageUrl: item.imageUrls?.[0] || null,
          rating: item.averageRating || 0,
          priceCustomerPay: item.priceCustomerPay || 0,
          type: item.type?.name || 'N/A',
          likedByUser: item.likedByUser || false,

          // ✅ Added fields here
          typeLocation: item.typeLocation || '',
          locationLink: item.locationLink || '',
          likeCount: item.likeCount || 0,
          govtLicenseAndPermissions: item.govtLicenseAndPermissions || '',
          // Personal Info
          firstName: item.firstName,
          middleName: item.middleName,
          lastName: item.lastName,
          numberOfPeopleAllowed: item.numberOfPeopleAllowed,
          totalArea: item.totalArea,
          selectedUnit: item.selectedUnit,
          numberOfRooms: item.numberOfRooms,
          ceilingHeight: item.ceilingHeight,
          numberOfFloor: item.numberOfFloor,

          // Features
          outdoorFeatures: item.outdoorFeatures || [],
          architecturalStyle: item.architecturalStyle || [],
          vintage: item.vintage || [],
          industrial: item.industrial || [],
          traditional: item.traditional || [],
          powerSupply: item.powerSupply,
          bakupGeneratorsAndVoltage: item.bakupGeneratorsAndVoltage || [],
          wifi: item.wifi,
          airConditionAndHeating: item.airConditionAndHeating,
          numberOfWashrooms: item.numberOfWashrooms,
          restrooms: item.restrooms || [],
          waterSupply: item.waterSupply || [],
          changingRooms: item.changingRooms || [],
          kitchen: item.kitchen || [],
          furnitureAndProps: item.furnitureAndProps || [],
          neutralLightingConditions: item.neutralLightingConditions || [],
          artificialLightingAvailability: item.artificialLightingAvailability || [],
          parkingCapacity: item.parkingCapacity || [],
          droneUsage: item.droneUsage,
          firearms: item.firearms,
          actionScenes: item.actionScenes,
          security: item.security,
          structuralModification: item.structuralModification || [],
          temporary: item.temporary,
          dressing: item.dressing,
          permissions: item.permissions || [],
          noiseRestrictions: item.noiseRestrictions || [],
          shootingTiming: item.shootingTiming || [],
          insuranceRequired: item.insuranceRequired || [],
          legalAgreements: item.legalAgreements || [],
          roadAccessAndCondition: item.roadAccessAndCondition || [],
          publicTransport: item.publicTransport || [],
          nearestAirportOrRailway: item.nearestAirportOrRailway || [],
          accommodationNearby: item.accommodationNearby || [],
          foodAndCatering: item.foodAndCatering || [],
          emergencyServicesNearby: item.emergencyServicesNearby || [],

          // Cost & Terms
          rentalCost: item.rentalCost || [],
          securityDeposit: item.securityDeposit || [],
          additionalCharges: item.additionalCharges || [],
          paymentModelsAccepted: item.paymentModelsAccepted || [],
          cancellationPolicy: item.cancellationPolicy || [],
          description: item.description,

          // Media
          highQualityPhotos: item.highQualityPhotos || [],
          videoWalkthrough: item.videoWalkthrough || [],
          imageUrls: item.imageUrls || [],
          videoUrls: item.videoUrls || [],

          // Category Info
          categoryName: item.category?.name || '',
          subCategoryName: item.subCategory?.name || '',
          subCategoryImageUrl: item.subCategory?.imageUrl ?? null, // ✅ Add this line
          entireProperty: item.subcategorySelectionDTO?.entireProperty || false,
          singleProperty: item.subcategorySelectionDTO?.singleProperty || false,

          // Business Info
          businessInformation: item.businessInformation || {},
          bankDetails: item.bankDetailsDTO || {},
        });
      });

      setLocations(grouped);
      setLikedItems(likedMap); // 👈 this initializes like state
      console.log('API response:', response.data);
    } catch (error) {
      console.error('Failed to fetch properties:', error.message);
    } finally {
      setLoading(false); // Stop loading
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);
  const renderCard = item => {
    const isOutdoor = item.type === 'Outdoor Shooting Location';

    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor }]}
        onPress={() =>
          navigation.navigate('ShootingLocationCardFullView', { locationDetails: item })
        }
      >
        <FastImage
          source={{ uri: item.imageUrl }}
          style={styles.image}
          resizeMode={FastImage.resizeMode.cover}
        />
        <TouchableOpacity onPress={() => handleLike(item.id)} style={styles.heartIcon}>
          <Ionicons name={likedItems[item.id] ? 'heart' : 'heart-outline'} size={20} color="red" />
        </TouchableOpacity>

        <View style={styles.cardBody}>
          <Text style={styles.type}>{item.type}</Text>
          <View style={styles.ratingContainer}>
            <FontAwesome name="star" size={14} color="#FFC107" />
            <Text style={[styles.rating, { color: textColor }]}>/10</Text>
          </View>
        </View>

        {/* ✅ Name / typeLocation */}
        <Text style={[styles.name, { color: textColor }]}>
          {isOutdoor ? item.typeLocation : item.propertyName}
        </Text>

        <Text style={[styles.location, { color: textColor }]}>📍 {item.location}</Text>
        {/* <Text style={{
  color: '#4A80F0',
  fontSize: 14,
  fontWeight: 'bold'
}}>
  Likes❤️: {item.likeCount}
</Text> */}

        {/* ✅ Show price only if not Outdoor */}
        {!isOutdoor && (
          <Text style={styles.price}>
            ₹{item.priceCustomerPay}
            <Text style={styles.month}></Text>
          </Text>
        )}
      </TouchableOpacity>
    );
  };
  return (
    <ScrollView style={{ flex: 1, backgroundColor }}>
      {loading && <ActivityIndicator size="large" color="#00A2E8" style={{ marginTop: 20 }} />}

      {Object.entries(locations).map(([industryName, props]) => {
        // ✅ Separate only Indoor & Outdoor
        const indoorItems = props.filter(item => item.type === 'Indoor Shooting Location');
        const outdoorItems = props.filter(item => item.type === 'Outdoor Shooting Location');

        return (
          <View key={industryName} style={{ paddingVertical: 5, paddingHorizontal: 15 }}>
            {/* Industry Header */}
            <View style={styles.headerRow}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>{industryName}</Text>
              {/* <TouchableOpacity
          onPress={() =>
            navigation.navigate('ShootingLocationsFullView', {
              industryName,
              props,
            })
          }
        >
          <Text style={styles.seeAll}>See All</Text>
        </TouchableOpacity> */}
            </View>

            {/* Indoor */}
            {indoorItems.length > 0 && (
              <>
                <Text style={[styles.subSectionTitle, { color: textColor }]}>
                  Indoor Shooting Locations
                </Text>
                <FlatList
                  data={indoorItems}
                  keyExtractor={item => item.id.toString()}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.listContainer}
                  renderItem={({ item }) => renderCard(item)}
                />
              </>
            )}

            {/* Outdoor */}
            {outdoorItems.length > 0 && (
              <>
                <Text style={[styles.subSectionTitle, { color: textColor }]}>
                  Outdoor Shooting Locations
                </Text>
                <FlatList
                  data={outdoorItems}
                  keyExtractor={item => item.id.toString()}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.listContainer}
                  renderItem={({ item }) => renderCard(item)}
                />
              </>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
};

export default FavoriteDetails;

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    marginVertical: responsiveHeight(2),
    textAlign: 'left',
    paddingLeft: responsiveWidth(2),
    color: '#333',
  },
  seeAll: {
    fontSize: responsiveFontSize(2),
    color: '#4A80F0',
    paddingRight: responsiveWidth(2),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(2),
  },
  listContainer: {
    paddingHorizontal: responsiveWidth(2),
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: 250,
    marginRight: 16,
    padding: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  image: {
    width: '100%',
    height: 180,
    borderRadius: 10,
  },
  heartIcon: {
    position: 'absolute',
    top: 15,
    right: 18,
    backgroundColor: '#ffffffdd',
    padding: 5,
    borderRadius: 20,
  },
  cardBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  type: {
    fontSize: 15,
    color: '#4A80F0',
    fontWeight: '600',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: 12,
    marginLeft: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 6,
  },
  location: {
    fontSize: 14,
    color: '#555',
    marginTop: 5,
  },
  price: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#4A80F0',
    marginTop: 8,
  },
  month: {
    fontWeight: 'normal',
    color: '#666',
  },
  subSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
  },
});
