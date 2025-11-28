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
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { AntDesign } from '@react-native-vector-icons/ant-design';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { ThemeContext } from '../../theme/ThemeProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../../src/constants/assetsImports';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import TruncateText from '../../../src/components/TruncateText';

const ShootingLocationList = ({ route }) => {
  const { selectedIndIds } = route.params;
  console.log('selectedIndIds-shooting', selectedIndIds);
  const [searchText, setSearchText] = useState('');
  const navigation = useNavigation();
  const colorAnimation = useRef(new Animated.Value(0)).current;
  const { backgroundColor, color: textColor } = useContext(ThemeContext); // Access theme colors
  const getFilteredLocations = () => {
    if (!searchText.trim()) return shootingLocations;
    let filteredResults = {};
    Object.entries(shootingLocations).forEach(([state, locations]) => {
      const filteredLocations = locations.filter(
        item =>
          item.title.toLowerCase().includes(searchText.toLowerCase()) ||
          item.price.toLowerCase().includes(searchText.toLowerCase()),
      );
      if (filteredLocations.length > 0) {
        filteredResults[state] = filteredLocations;
      }
    });
    return filteredResults;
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
        ]),
      ).start();
    };

    startAnimation();
  }, []);

  const color = colorAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['#FF0000', '#0000FF'],
  });

  const [locations, setLocations] = useState([]);

  const [likedItems, setLikedItems] = useState({});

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
      setLoading(true);
      const storedUserId = await AsyncStorage.getItem('userId');
      const userId = storedUserId ? parseInt(storedUserId, 10) : null;

      if (!userId) {
        console.warn('User ID not found in AsyncStorage');
        return;
      }

      console.log('📡 Fetching properties for:', {
        industryIds: Array.isArray(selectedIndIds) ? selectedIndIds : [selectedIndIds],
        userId,
      });

      const response = await privateAPI.post('/api/shooting-location/getPropertiesByIndustry', {
        industryIds: Array.isArray(selectedIndIds) ? selectedIndIds : [selectedIndIds],
        userId,
      });
      const grouped = {};
      const likedMap = {};
      response.data.forEach(item => {
        console.log('categoryName', item.category);
        const industry = item.industryName || 'Others';
        if (!grouped[industry]) grouped[industry] = [];
        likedMap[item.id] = item.likedByUser || false;
        grouped[industry].push({
          id: item.id,
          propertyName: item.propertyName,
          location: item.location,
          imageUrl: item.imageUrls?.[0] || null,
          rating: item.averageRating || 0,
          priceCustomerPay: item.priceCustomerPay || 0,
          type: item.type?.name || 'N/A',
          likedByUser: item.likedByUser || false,
          typeLocation: item.typeLocation || '',
          locationLink: item.locationLink || '',
          likeCount: item.likeCount || 0,
          govtLicenseAndPermissions: item.govtLicenseAndPermissions || '',
          firstName: item.firstName,
          middleName: item.middleName,
          lastName: item.lastName,
          numberOfPeopleAllowed: item.numberOfPeopleAllowed,
          totalArea: item.totalArea,
          selectedUnit: item.selectedUnit,
          numberOfRooms: item.numberOfRooms,
          ceilingHeight: item.ceilingHeight,
          numberOfFloor: item.numberOfFloor,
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
          rentalCost: item.rentalCost || [],
          securityDeposit: item.securityDeposit || [],
          additionalCharges: item.additionalCharges || [],
          paymentModelsAccepted: item.paymentModelsAccepted || [],
          cancellationPolicy: item.cancellationPolicy || [],
          description: item.description,
          highQualityPhotos: item.highQualityPhotos || [],
          videoWalkthrough: item.videoWalkthrough || [],
          imageUrls: item.imageUrls || [],
          videoUrls: item.videoUrls || [],
          categoryName: item.category?.name || '',
          subCategoryName: item.subCategory?.name || '',
          subCategoryImageUrl: item.subCategory?.imageUrl ?? null,
          entireProperty: item.subcategorySelectionDTO?.entireProperty || false,
          singleProperty: item.subcategorySelectionDTO?.singleProperty || false,
          businessInformation: item.businessInformation || {},
          bankDetails: item.bankDetailsDTO || {},
          discount20Percent: item.discount20Percent,
          businessOwner: item.businessOwner,
          availabilityDates: item.availabilityDates || [],
          availabilityStartDate: item.availabilityDates?.[0]?.startDate || null,
          availabilityEndDate: item.availabilityDates?.[0]?.endDate || null,
          averageRating: item.averageRating || 0,
          reviews: Array.isArray(item.reviews)
            ? item.reviews.map(review => ({
                propertyId: review.propertyId,
                userId: review.userId,
                userName: review.userName || 'Unknown',
                rating: review.rating || 0,
                reviewText: review.reviewText || '',
              }))
            : [],
        });
      });
      setLocations(grouped);
      setLikedItems(likedMap);
      console.log('API response:', response.data);
    } catch (error) {
      console.error('Failed to fetch properties:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (selectedIndIds) {
        fetchProperties();
      }
    }, [selectedIndIds]),
  );
  const renderCard = item => {
    const isOutdoor = item.type === 'Outdoor Shooting Location';

    return (
      <TouchableOpacity
        activeOpacity={0.6}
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

        <View style={styles.cardBody}>
          <View>
            <Text style={[styles.name, { color: textColor }]}>
              {isOutdoor ? (
                item.typeLocation
              ) : (
                <TruncateText
                  text={item.propertyName}
                  fontSize={14}
                  maxLength={20}
                  clickable={false}
                />
              )}
            </Text>
            <Text style={[styles.location, { color: textColor }]}>
              📍 {item.location.charAt(0).toUpperCase() + item.location.slice(1)}
            </Text>
          </View>

          {!isOutdoor && (
            <Text style={styles.price}>
              ₹{item.priceCustomerPay}
              <Text style={styles.month}></Text>
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1, backgroundColor }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: responsiveWidth(3),
            marginTop: responsiveHeight(1),
          }}
        >
          {/* 🔍 Search Bar */}
          <View style={styles.searchBar}>
            <Icon name="search" size={20} color="gray" style={styles.icon} />
            <TextInput
              style={[styles.input, { fontSize: 16 }]}
              placeholder="Search Locations"
              placeholderTextColor="gray"
              onChangeText={setSearchText}
              value={searchText}
            />
          </View>

          <TouchableOpacity
            onPress={() => navigation.navigate('FavoriteDetails')}
            style={{
              backgroundColor: 'white',
              padding: 8,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              height: responsiveHeight(5.5),
              width: '16%',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 3,
              elevation: 4,
            }}
          >
            <AntDesign name="heart" size={18} color="red" />
            <Text style={{ fontSize: 10, color: 'black' }}>Favorite</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('AgreeToListLocation')}
            style={[styles.floatingButton, { backgroundColor }]}
          >
            <Animated.Text
              style={{
                color: color,
                fontSize: responsiveFontSize(1.5),
                fontWeight: 'bold',
                width: responsiveWidth(20),
                textAlign: 'center',
              }}
            >
              List New Property here!
            </Animated.Text>
            <View
              style={{
                height: responsiveHeight(4.5),
                width: responsiveWidth(8),
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <FastImage
                source={Images.write_icon_148501_removebg}
                style={styles.floatingButtonIcon}
                resizeMode={FastImage.resizeMode.contain}
              />
            </View>
          </TouchableOpacity>
        </View>

        {loading && <ActivityIndicator size="large" color="#00A2E8" style={{ marginTop: 20 }} />}

        {Object.entries(locations).map(([industryName, props]) => {
          const indoorItems = props.filter(item => item.type === 'Indoor Shooting Location');
          const outdoorItems = props.filter(item => item.type === 'Outdoor Shooting Location');

          return (
            <View key={industryName} style={{ paddingVertical: 5, paddingHorizontal: 15 }}>
              <View style={styles.headerRow}>
                <Text style={[styles.sectionTitle, { color: textColor }]}>{industryName}</Text>
                {/* <TouchableOpacity>
                  <Text style={styles.seeAll}>See All</Text>
                </TouchableOpacity> */}
              </View>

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

      {/* <TouchableOpacity
        onPress={() => navigation.navigate('Chatbot')}
        // onPress={() => navigation.navigate('MapIframe')}
        style={styles.globalChatIcon}
      >
        <AntDesign name="message1" size={28} color="#00A2E8" />
      </TouchableOpacity> */}
    </View>
  );
};

const ShootingLocationsFullView = ({ route }) => {
  const { industryName, props = [] } = route.params;
  const navigation = useNavigation();
  const { backgroundColor, color: textColor } = useContext(ThemeContext);

  const [searchText, setSearchText] = useState('');
  const [likedItems, setLikedItems] = useState({});
  useEffect(() => {
    const initialLikedMap = {};
    props.forEach(item => {
      initialLikedMap[item.id] = item.likedByUser || false;
    });
    setLikedItems(initialLikedMap);
  }, [props]);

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

      setLikedItems(prev => ({
        ...prev,
        [propertyId]: !prev[propertyId],
      }));
    } catch (error) {
      console.error('❌ Error liking property:', error.message);
    }
  };

  const getFilteredLocations = () => {
    if (!searchText.trim()) return locations;

    return locations.filter(
      item =>
        item.title.toLowerCase().includes(searchText.toLowerCase()) ||
        item.price.toLowerCase().includes(searchText.toLowerCase()),
    );
  };

  return (
    <ScrollView style={{ backgroundColor }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          marginTop: responsiveHeight(1),
        }}
      >
        <View style={styles.searchBarfull}>
          <Icon name="search" size={20} color="gray" style={styles.icon} />
          <TextInput
            style={styles.input}
            placeholder="Search Locations"
            placeholderTextColor="gray"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
      </View>

      <Text
        style={[styles.fullViewTitle, { color: textColor }]}
      >{`Shooting Locations in ${industryName}`}</Text>

      {props.map(item => (
        <TouchableOpacity
          key={item.id.toString()}
          style={[styles.fullViewCard, { backgroundColor }]}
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
            <Ionicons
              name={likedItems[item.id] ? 'heart' : 'heart-outline'}
              size={20}
              color="#4A80F0"
            />
          </TouchableOpacity>

          <View style={styles.cardBody}>
            <Text style={[styles.type, { color: textColor }]}>{item.type}</Text>
            <View style={styles.ratingContainer}>
              <FontAwesome name="star" size={14} color="#FFC107" />
              <Text style={[styles.rating, { color: textColor }]}>{item.averageRating}/10</Text>
            </View>
          </View>
          <Text style={[styles.name, { color: textColor }]}>{item.propertyName}</Text>
          <Text style={[styles.location, { color: textColor }]}>📍{item.location}</Text>
          <Text style={[styles.price, { color: textColor }]}>
            ₹{item.priceCustomerPay}
            <Text style={styles.month}></Text>
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

export { ShootingLocationList, ShootingLocationsFullView };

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
    // paddingHorizontal: responsiveWidth(2),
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
    height: 100,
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
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: responsiveHeight(5),
    paddingHorizontal: responsiveWidth(5),
  },
  modalTitle: {
    fontSize: responsiveFontSize(3),
    fontWeight: 'bold',
    marginBottom: responsiveHeight(2),
    textAlign: 'center',
  },
  fullCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: responsiveHeight(2),
  },

  closeButton: {
    backgroundColor: '#00A2E8',
    padding: responsiveHeight(2),
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  title: {
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
    color: '#333',
    padding: responsiveWidth(2),
    textAlign: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: responsiveHeight(5.5),
    width: '52%',
    backgroundColor: 'lightgray',
    borderRadius: responsiveWidth(2),
    paddingHorizontal: responsiveWidth(2),
    columnGap: responsiveWidth(1),
  },

  icon: {
    marginRight: responsiveWidth(2),
  },
  input: {
    color: 'black',
  },
  fullViewTitle: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginVertical: 10 },
  fullViewCard: {
    padding: 10,
    backgroundColor: '#fff',
    margin: 10,
    borderRadius: 10,
    elevation: 3,
    alignItems: 'center',
  },
  fullImage: { width: '100%', height: 200, borderRadius: 10 },
  floatingButton: {
    borderRadius: responsiveWidth(2),
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    height: '99%',
    flexDirection: 'row',
    width: '30%',
  },
  floatingButtonIcon: {
    height: responsiveHeight(4),
    width: responsiveWidth(9),
  },

  searchBarfull: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(5.5),
    width: '83%',
    backgroundColor: 'lightgray',
    borderRadius: responsiveWidth(2),
    paddingHorizontal: 7,
    marginTop: 4,
    columnGap: responsiveWidth(1),
  },
  subSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 10,
  },
  globalChatIcon: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 30,
    padding: 12,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.5,
  },
});
