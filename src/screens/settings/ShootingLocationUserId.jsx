import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Easing, TextInput, ToastAndroid } from 'react-native';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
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
import { Menu, MenuItem } from 'react-native-material-menu';

const ShootingLocationUserId = ({ route }) => {
  const [searchText, setSearchText] = useState('');
  const navigation = useNavigation();
  const colorAnimation = useRef(new Animated.Value(0)).current;
  const { backgroundColor, color: textColor } = useContext(ThemeContext); // Access theme colors
  // const getFilteredLocations = () => {
  //   if (!searchText.trim()) return shootingLocations;
  //   let filteredResults = {};
  //   Object.entries(shootingLocations).forEach(([state, locations]) => {
  //     const filteredLocations = locations.filter(
  //       (item) =>
  //         item.title.toLowerCase().includes(searchText.toLowerCase()) ||
  //         item.price.toLowerCase().includes(searchText.toLowerCase())
  //     );
  //     if (filteredLocations.length > 0) {
  //       filteredResults[state] = filteredLocations;
  //     }
  //   });
  //   return filteredResults;
  // };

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

      // Toggle like/unlike
      setLikedItems(prev => ({
        ...prev,
        [propertyId]: !prev[propertyId],
      }));
    } catch (error) {
      console.error('❌ Error liking property:', error.message);
    }
  };
  const [noPostsFound, setNoPostsFound] = useState(false);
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

      const response = await privateAPI.get(`/api/shooting-location/user/${userId}`);
      if (!response.data || response.data.length === 0) {
        setLocations({});
        setLikedItems({});
        setNoPostsFound(true);
        return;
      }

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
          entireProperty: item.subcategorySelectionDTO?.entireProperty || false,
          singleProperty: item.subcategorySelectionDTO?.singleProperty || false,

          // Business Info
          businessInformation: item.businessInformation || {},
          bankDetails: item.bankDetailsDTO || {},
        });
      });

      setLocations(grouped);
      setLikedItems(likedMap);
      setNoPostsFound(false);
    } catch (error) {
      console.error('Failed to fetch properties:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const [menuVisible, setMenuVisible] = useState({});

  const openMenu = itemId => {
    setMenuVisible(prev => ({
      ...prev,
      [itemId]: true,
    }));
  };

  const closeMenu = itemId => {
    setMenuVisible(prev => ({
      ...prev,
      [itemId]: false,
    }));
  };
  const handleDeleteItem = async propertyId => {
    console.log('propertyId', propertyId);
    try {
      const response = await privateAPI.delete(
        `/api/shooting-location/deleteProperty/${propertyId}`,
      );
      if (response.data.status === 1) {
        ToastAndroid.show('Deleted successfully ✅', ToastAndroid.SHORT);
        fetchProperties();
      } else {
        Alert.alert('Failed', response.data.message || 'Unable to delete');
      }
    } catch (error) {
      console.error('Delete error:', error);
      Alert.alert('Error', 'Something went wrong while deleting.');
    }
  };

  const handleDelete = itemId => {
    closeMenu(itemId);
    Alert.alert('Delete Confirmation', 'Are you sure you want to delete this location?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => handleDeleteItem(itemId) },
    ]);
  };
  const renderCard = item => {
    const isOutdoor = item.type === 'Outdoor Shooting Location';

    return (
      <TouchableOpacity
        activeOpacity={0.6}
        style={[styles.card, { backgroundColor }]}
        onPress={() =>
          navigation.navigate('ShootingLocationUseridCardFullView', { locationDetails: item })
        }
      >
        <FastImage
          source={{ uri: item.imageUrl }}
          style={styles.image}
          resizeMode={FastImage.resizeMode.cover}
        />

        {/* ❤️ Like Icon */}
        <TouchableOpacity onPress={() => handleLike(item.id)} style={styles.heartIcon}>
          <Ionicons name={likedItems[item.id] ? 'heart' : 'heart-outline'} size={20} color="red" />
        </TouchableOpacity>

        <View style={styles.menuContainer}>
          <Menu
            visible={menuVisible[item.id] || false}
            anchor={
              <TouchableOpacity onPress={() => openMenu(item.id)}>
                <Ionicons name="ellipsis-vertical" size={22} color="white" />
              </TouchableOpacity>
            }
            onRequestClose={() => closeMenu(item.id)}
          >
            <MenuItem onPress={() => handleDelete(item.id)}>
              <Text style={{ color: 'black' }}>Delete</Text>
            </MenuItem>
          </Menu>
        </View>

        <View style={styles.cardBody}>
          <Text style={styles.type}>{item.type}</Text>
          <View style={styles.ratingContainer}>
            <FontAwesome name="star" size={14} color="#FFC107" />
            <Text style={[styles.rating, { color: textColor }]}>/10</Text>
          </View>
        </View>

        <Text style={[styles.name, { color: textColor }]}>
          {isOutdoor ? item.typeLocation : item.propertyName}
        </Text>

        <Text style={[styles.location, { color: textColor }]}>
          📍 {item.location.charAt(0).toUpperCase() + item.location.slice(1)}
        </Text>

        {!isOutdoor && <Text style={styles.price}>₹{item.priceCustomerPay}</Text>}
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor }}>
      {/* Loading Indicator */}
      {loading ? (
        <ActivityIndicator size="large" color="#00A2E8" style={{ marginTop: 20 }} />
      ) : noPostsFound ? (
        // No Posts Found View
        <View style={{ alignItems: 'center', marginTop: 40 }}>
          <Text style={{ fontSize: 16, color: '#777' }}>No properties found</Text>
        </View>
      ) : (
        // Properties List
        <>
          {Object.entries(locations).map(([industryName, props]) => {
            const indoorItems = props.filter(item => item.type === 'Indoor Shooting Location');
            const outdoorItems = props.filter(item => item.type === 'Outdoor Shooting Location');

            return (
              <View key={industryName} style={{ paddingVertical: 5, paddingHorizontal: 15 }}>
                {/* Industry Header */}
                <View style={styles.headerRow}>
                  <Text style={[styles.sectionTitle, { color: textColor }]}>{industryName}</Text>
                  <TouchableOpacity
                  // onPress={() =>
                  //   navigation.navigate('ShootingLocationsFullView', {
                  //     industryName,
                  //     props,
                  //   })
                  // }
                  >
                    <Text style={styles.seeAll}>See All</Text>
                  </TouchableOpacity>
                </View>

                {/* Indoor Section */}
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

                {/* Outdoor Section */}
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
        </>
      )}
    </ScrollView>
  );
};

const ShootingLocationUserIdFullView = ({ route }) => {
  const { industryName, props = [] } = route.params;
  const navigation = useNavigation();
  const { backgroundColor, color: textColor } = useContext(ThemeContext);
  // ✅ Add State for Search Text
  const [searchText, setSearchText] = useState('');
  const [likedItems, setLikedItems] = useState({});
  useEffect(() => {
    // Create a mapping of propertyId => likedByUser
    const initialLikedMap = {};
    props.forEach(item => {
      initialLikedMap[item.id] = item.likedByUser || false;
    });
    setLikedItems(initialLikedMap);
  }, [props]); // Run when props changes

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

  // ✅ Function to Filter Locations Based on Search Input
  const getFilteredLocations = () => {
    if (!searchText.trim()) return locations; // If no search text, return all locations

    return locations.filter(
      item =>
        item.title.toLowerCase().includes(searchText.toLowerCase()) ||
        item.price.toLowerCase().includes(searchText.toLowerCase()),
    );
  };

  return (
    <ScrollView style={{ backgroundColor }}>
      {/* 🔹 Search Bar */}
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
            onChangeText={setSearchText} // ✅ Update state
          />
        </View>
      </View>

      {/* 🔹 Display State Title */}
      <Text
        style={[styles.fullViewTitle, { color: textColor }]}
      >{`Shooting Locations in ${industryName}`}</Text>

      {/* 🔹 Filtered List */}
      {props.map(item => (
        <TouchableOpacity
          key={item.id.toString()}
          style={[styles.fullViewCard, { backgroundColor }]}
          onPress={() =>
            navigation.navigate('ShootingLocationUseridCardFullView', { locationDetails: item })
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
              <Text style={[styles.rating, { color: textColor }]}>/10</Text>
            </View>
          </View>
          <Text style={[styles.name, { color: textColor }]}>{item.propertyName}</Text>
          <Text style={[styles.location, { color: textColor }]}>📍{item.location}</Text>
          <Text style={[styles.price, { color: textColor }]}>
            {item.priceCustomerPay}
            <Text style={styles.month}></Text>
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

export { ShootingLocationUserId, ShootingLocationUserIdFullView };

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
    right: 28,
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
    justifyContent: 'flex-start',
    alignItems: 'center',
    height: responsiveHeight(5.5),
    width: '53%',
    backgroundColor: 'lightgray',
    borderRadius: responsiveWidth(2),
    paddingHorizontal: 7,
    marginTop: 4,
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
  chatIconContainer: {
    backgroundColor: 'white',
    borderRadius: responsiveWidth(2),
    padding: 8,
    elevation: 5,
    shadowColor: '#000',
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
  },
  menuContainer: {
    position: 'absolute',
    top: 18,
    right: 5,
    zIndex: 10,
  },
});
