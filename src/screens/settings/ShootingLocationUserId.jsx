import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Easing, TextInput, ToastAndroid } from 'react-native';
import { FlatList, StyleSheet } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { responsiveWidth, responsiveHeight, responsiveFontSize } from 'react-native-responsive-dimensions';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import FontAwesome from '@react-native-vector-icons/fontawesome';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Menu, MenuItem } from 'react-native-material-menu';
import { ThemeContext } from '../../theme/ThemeProvider';
import privateAPI from '../../api/privateAPI';
import { ScrollView, Text, TouchableOpacity, View } from '../../components/themed';
import { getUserId } from '../../utils/utils';

const ShootingLocationUserId = () => {

  const navigation = useNavigation();
  const colorAnimation = useRef(new Animated.Value(0)).current;
  const { backgroundColor, color: textColor } = useContext(ThemeContext);

  useEffect(() => {
    const animation = Animated.loop(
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
    );

    animation.start();
    return () => animation.stop();
  });


  const [locations, setLocations] = useState({});

  const [likedItems, setLikedItems] = useState({});


  const handleLike = async (propertyId) => {
    try {
      const storedUserId = await getUserId();
      const userId = storedUserId ? parseInt(storedUserId, 10) : null;

      if (!userId) {
        console.warn('User ID not found in AsyncStorage');
        return;
      }

      await privateAPI.post(
        `/api/shooting-location/addLike`,
        null,
        {
          params: {
            propertyId,
            userId,
          },
        }
      );


      setLikedItems((prev) => ({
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
      const storedUserId = await getUserId();
      const userId = storedUserId ? parseInt(storedUserId, 10) : null;

      if (!userId) {
        console.warn('User ID not found in AsyncStorage');
        return;
      }

      const response = await privateAPI.get(`/api/shooting-location/user/${userId}`);

      const properties = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.data)
          ? response.data.data
          : [];

      if (properties.length === 0) {
        setLocations({});
        setLikedItems({});
        setNoPostsFound(true);
        return;
      }


      const grouped = {};
      const likedMap = {};
      properties.forEach(item => {
        const industry = item.industryName || 'Others';
        if (!grouped[industry]) grouped[industry] = [];
        likedMap[item.id] = item.likedByUser || false;
        grouped[industry].push({
          id: item.id,
          propertyName: item.propertyName,
          location: item.location,
          imageUrl: item.imageUrls?.[0]?.filePath ||
            item.images?.[0]?.filePath ||
            item.imageUrl ||
            item.image ||
            item.propertyImage ||
            item.highQualityPhotos?.[0] ||
            '',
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
          bankDetails: item.bankDetailsDTO || {}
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

  const openMenu = (itemId) => {
    setMenuVisible(prev => ({
      ...prev,
      [itemId]: true
    }));
  };

  const closeMenu = (itemId) => {
    setMenuVisible(prev => ({
      ...prev,
      [itemId]: false
    }));
  };
  const handleDeleteItem = async (propertyId) => {
    console.log("propertyId", propertyId)
    try {
      const response = await privateAPI.delete(
        `/api/shooting-location/deleteProperty/${propertyId}`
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

  const handleDelete = (itemId) => {
    closeMenu(itemId);
    Alert.alert(
      'Delete Confirmation',
      'Are you sure you want to delete this location?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => handleDeleteItem(itemId) },
      ]
    );
  };


  const renderCard = (item) => {
    const isOutdoor = item.type === 'Outdoor Shooting Location';

    console.log('Image URL:', item.imageUrl);

    // ✅ Add safety checks
    if (!item || !item.id) {
      console.warn('Invalid item data:', item);
      return null;
    }

    return (
      <TouchableOpacity
        activeOpacity={0.6}
        style={[styles.card, { backgroundColor }]}
        onPress={() => {
          try {
            navigation.navigate('ShootingLocationUseridCardFullView', {
              locationDetails: item
            });
          } catch (error) {
            console.error('Navigation error:', error);
            Alert.alert('Error', 'Unable to open location details');
          }
        }}
      >
        <FastImage
          source={{ uri: item.imageUrl || '' }}
          style={styles.image}
          resizeMode={FastImage.resizeMode.cover}
        />

        <TouchableOpacity onPress={() => handleLike(item.id)} style={styles.heartIcon}>
          <Ionicons
            name={likedItems[item.id] ? 'heart' : 'heart-outline'}
            size={20}
            color="red"
          />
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
              <Text style={styles.blackText}>Delete</Text>
            </MenuItem>
          </Menu>
        </View>

        <View style={styles.cardBody}>
          <Text style={styles.type}>{item.type || 'N/A'}</Text>
          <View style={styles.ratingContainer}>
            <FontAwesome name="star" size={14} color="#FFC107" />
            <Text style={[styles.rating, { color: textColor }]}>
              {item.rating || 0}/10
            </Text>
          </View>
        </View>

        {/* ✅ Fix: Use propertyName for both types */}
        <Text style={[styles.name, { color: textColor }]} numberOfLines={1}>
          {item.propertyName || 'Unknown Location'}
        </Text>

        <Text style={[styles.location, { color: textColor }]} numberOfLines={1}>
          📍 {item.location ? item.location.charAt(0).toUpperCase() + item.location.slice(1) : 'Unknown'}
        </Text>

        {!isOutdoor && item.priceCustomerPay > 0 && (
          <Text style={styles.price}>
            ₹{item.priceCustomerPay}
          </Text>
        )}
      </TouchableOpacity>
    );
  };


  return (
    <ScrollView style={styles.container} >
      {/* Loading Indicator */}
      {loading ? (
        <ActivityIndicator size="large" color="#00A2E8" style={styles.activityIndicator} />
      ) : noPostsFound ? (
        // No Posts Found View
        <View style={styles.propertyBox} >
          <Text style={styles.propertiesText}>No properties found</Text>
        </View>
      ) : (
        // Properties List
        <>
          {Object.entries(locations).map(([industryName, props]) => {
            const indoorItems = props.filter(item => item.type === 'Indoor Shooting Location');
            const outdoorItems = props.filter(item => item.type === 'Outdoor Shooting Location');

            return (
              <View key={industryName} style={styles.industryBox}>
                {/* Industry Header */}
                <View style={styles.headerRow}>
                  <Text style={[styles.sectionTitle, { color: textColor }]}>{industryName}</Text>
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

  const handleLike = async (propertyId) => {
    try {
      const storedUserId = await AsyncStorage.getItem('userId');
      const userId = storedUserId ? parseInt(storedUserId, 10) : null;

      if (!userId) {
        console.warn('User ID not found in AsyncStorage');
        return;
      }

      const response = await privateAPI.post(
        `/api/shooting-location/addLike`,
        null,
        {
          params: {
            propertyId,
            userId,
          },
        }
      );

      console.log('✅ Like successful:', response.data);

      // Toggle like/unlike
      setLikedItems((prev) => ({
        ...prev,
        [propertyId]: !prev[propertyId],
      }));
    } catch (error) {
      console.error('❌ Error liking property:', error.message);
    }
  };




  return (
    <ScrollView style={{ backgroundColor }}>
      <View style={styles.container2}>
        <View style={styles.searchBarfull}>
          <Ionicons name="search" size={20} color="gray" style={styles.icon} />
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
      <Text style={[styles.fullViewTitle, { color: textColor }]}>{`Shooting Locations in ${industryName}`}</Text>

      {/* 🔹 Filtered List */}
      {props.map(item => (
        <TouchableOpacity
          key={item.id.toString()}
          style={[styles.fullViewCard, { backgroundColor }]}
          onPress={() => navigation.navigate('ShootingLocationUseridCardFullView', { locationDetails: item })}
        >
          <FastImage source={{ uri: item.imageUrl }} style={styles.image} resizeMode={FastImage.resizeMode.cover} />
          <TouchableOpacity
            onPress={() => handleLike(item.id)}
            style={styles.heartIcon}
          >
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
          <Text style={[styles.price, { color: textColor }]}>{item.priceCustomerPay}<Text style={styles.month} /></Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};


export { ShootingLocationUserId, ShootingLocationUserIdFullView };

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  container2: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(1)
  },
  activityIndicator: {
    marginTop: 20
  },
  sectionTitle: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    marginVertical: responsiveHeight(2),
    textAlign: 'left',
    paddingLeft: responsiveWidth(2),
    color: '#333',
  },
  propertyBox: {
    alignItems: 'center',
    marginTop: 40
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
  industryBox: {
    paddingVertical: 5,
    paddingHorizontal: 15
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
  propertiesText: {
    fontSize: 16,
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
  blackText: {
    color: 'black'
  },
  month: {
    fontWeight: 'normal',
    color: '#666',
  },
  icon: {
    marginRight: responsiveWidth(2),
  },
  input: {
    color: 'black',
  },
  fullViewTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 10
  },
  fullViewCard: {
    padding: 10,
    backgroundColor: '#fff',
    margin: 10,
    borderRadius: 10,
    elevation: 3,
    alignItems: 'center',
  },
  searchBarfull: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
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

