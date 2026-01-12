import AsyncStorage from '@react-native-async-storage/async-storage';
import { Entypo } from '@react-native-vector-icons/entypo';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  PermissionsAndroid,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
const Map = () => {
  const mapViewRef = useRef(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigation = useNavigation();
  const [search, setSearch] = useState('');
  const [filteredSearch, setFilteredSearch] = useState([]);
  const { backgroundColor, color } = useContext(ThemeContext)
  const [searchOpen, setSearchOpen] = useState(false);
  const [locationName, setLocationName] = useState("Fetching...");
  const [showLocation, setShowLocation] = useState(true);



  useEffect(() => {
    requestLocationPermission();
    console.log("entered map screen")
  }, []);

  const requestLocationPermission = async () => {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message: 'This app needs access to your location for some features.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        Geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            setCurrentLocation({ latitude, longitude });
            try {
              const apiKey = "AIzaSyBgODGGAZDPgnGCEG31x3kOEtYaTTMz9rE";
              const response = await fetch(
                `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`
              );
              const data = await response.json();
              if (data.status === "OK" && data.results.length > 0) {
                // Extract city + state from address components
                let city = "";
                let state = "";
                const addressComponents = data.results[0].address_components;
                addressComponents.forEach((comp) => {
                  if (comp.types.includes("locality")) {
                    city = comp.long_name; // e.g. Parle
                  }
                  if (comp.types.includes("administrative_area_level_1")) {
                    state = comp.long_name; // e.g. Maharashtra
                  }
                });

                if (city && state) {
                  setLocationName(`${city}, ${state}`);
                } else {
                  // fallback to formatted address if city/state missing
                  setLocationName(data.results[0].formatted_address);
                }
              } else {
                setLocationName("Unknown location");
              }
            } catch (err) {
              console.log("Geocoding error:", err);
              setLocationName("Unknown location");
            }
          },
          (error) => {
            console.log(error.code, error.message);
            setLocationName("Location unavailable");
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
        );
        setIsLoading(false);
      } else {
        console.log("Location permission denied");
        setIsLoading(false);
      }
    } catch (err) {
      console.log(err);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    console.log('isLoading - ', isLoading);
    if (!isLoading) {
      api();
    }
  }, [isLoading]);

  useEffect(() => {
    if (search?.length !== 0) {
      const filtered = nearbyUsers.filter(
        (user) =>
          user.userName.toLowerCase().includes(search?.toLowerCase()) ||
          user.professionNames.some((profession) =>
            profession.toLowerCase().includes(search?.toLowerCase())
          )
      );
      setFilteredSearch(filtered);
    }
  }, [search]);

  const api = async () => {
    try {
      const userId = await AsyncStorage.getItem('id');
      if (!userId) {
        Alert.alert('Error', 'User ID not found');
      }
      const res = await privateAPI.get(`/user/getNearByUsers?userId=${userId}&range=5`);
      if (res?.data?.data?.length) {
        const users = res.data.data?.filter((u) => u?.userId?.toString() !== userId);
        setNearbyUsers(users);
        setFilteredSearch(users);
        if (users[0].latitude && users[0].longitude) {
          setCurrentLocation({
            latitude: users[0].latitude,
            longitude: users[0].longitude,
          });
        } else {
          console.log('API did not return valid coordinates');
        }
      } else {
        console.log('No users found in the response');
      }
    } catch (err) {
      console.log('API call error:', err);
    }
  };

  const handleMarkerDragEnd = (event) => {
    const { coordinate } = event.nativeEvent;
    setCurrentLocation(coordinate);
  };

  const centerMapOnCurrentLocation = () => {
    requestLocationPermission();
    if (currentLocation && mapViewRef.current) {
      mapViewRef.current.animateToRegion({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
    }
  };

  const renderItem = ({ item }) => {
    const isIndustryUser = item.userType === "Industry User";
    const isPublicUser = item.userType === "Public User";

    return (
      <TouchableOpacity
        style={[styles.itemContainer, { backgroundColor }]}
        onPress={() =>
          navigation.navigate("ProfileRoot", {
            userId: item.userId,
            userName: item.userName,
            currentReview: item.review,
            CurrentUserType: item.userType,
            currentProfile: item.profilePic,
          })
        }
      >
        {/* Profile Image + Review (Industry only) */}
        <View style={styles.imageOuterContainer}>
          <View style={styles.imageWhiteWrapper}>
            <Image
              source={
                item?.profilePic
                  ? { uri: item?.profilePic }
                  : Images.profile3d
              }
              style={styles.image}
            />
          </View>

          {/* ⭐ Show review only for Industry Users */}
          {isIndustryUser && item.review != null && (
            <View style={styles.ratingContainer}>
              <Text style={styles.rating}> {item.review?.toFixed(1)}⭐</Text>
            </View>
          )}
        </View>

        {/* Text Info */}
        <View style={styles.textContainer}>
          <Text style={[styles.name, { color: color }]}>{item.userName}</Text>

          {/* Industry → Show profession (if exists) */}
          {isIndustryUser && item.professionNames[0] ? (
            <Text style={[styles.role, { color: color }]}>
              {item.professionNames[0]}
            </Text>
          ) : null}

          {/* Public → Always show "Public User" */}
          {isPublicUser && (
            <Text style={[styles.role, { color: color }]}>Public User</Text>
          )}
        </View>

        {/* Distance + Rate */}
        <View style={styles.detailsContainer}>
          <Text style={[styles.distance, { color: color }]}>
            {item.distance} {item?.distanceUnit}
          </Text>
          <Text style={styles.rate}>{item.rate}---</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>

        <>
          <View style={styles.containertop}>
            {/* Top row: Title + Location */}
            <View style={styles.topRow}>
              <Text style={styles.title}>
                <Text style={styles.blue}>N</Text>ear to me
              </Text>
              <View style={[styles.locationChip, { justifyContent: "space-between" }]}>

                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Entypo name="location-pin" size={16} color="#00A2E8" />
                  {showLocation && (
                    <Text style={styles.locationText}>{locationName}</Text>
                  )}
                </View>

                {/* Toggle Button */}
                <TouchableOpacity
                  onPress={() => setShowLocation(!showLocation)}
                  style={{
                    width: 32,
                    height: 18,
                    borderRadius: 20,
                    backgroundColor: showLocation ? "#00a2e8" : "#ccc",
                    justifyContent: "center",
                    padding: 2,
                  }}
                >
                  <View
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 7,
                      backgroundColor: "white",
                      marginLeft: showLocation ? 16 : 0,
                    }}
                  />
                </TouchableOpacity>

              </View>

            </View>

            {/* Bottom row: Search */}
            <View style={styles.searchparant}>
              <View style={styles.searchContainer}>
                <Entypo
                  name="magnifying-glass"
                  size={18}
                  color="gray"
                  style={styles.searchIcon}
                />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search by username..."
                  value={search}
                  onChangeText={setSearch}
                  placeholderTextColor={"black"}
                />
              </View>

              <Image source={Images.filter_tickmark}
                style={{ width: 30, height: 30, }}></Image>
            </View>

          </View>


          <MapView
            ref={mapViewRef}
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            initialRegion={
              currentLocation
                ? {
                  latitude: currentLocation.latitude,
                  longitude: currentLocation.longitude,
                  latitudeDelta: 0.0922,
                  longitudeDelta: 0.0421,
                }
                : null
            }
          >
            {filteredSearch.map((user, index) => (
              <Marker
                key={index}
                coordinate={{
                  latitude: user.latitude,
                  longitude: user.longitude,
                }}
                title={user.name}
                draggable={true}
                onDragEnd={handleMarkerDragEnd}
              >
                <View style={styles.customMarker}>
                  <Text style={styles.markerText}>{user?.userName}</Text>
                  {user?.profilePic ? (
                    <Image source={{ uri: user?.profilePic }} style={styles.markerImage} />
                  ) : (
                    <Image
                      source={Images.profile3d}
                      style={{ width: 40, height: 40, borderRadius: 40 }}
                    />
                  )}
                </View>
              </Marker>
            ))}
          </MapView>
        </>

      <TouchableOpacity
        style={{ top: '15%', position: 'absolute', left: 5 }}
        onPress={() => {
          navigation.goBack();
        }}
      >
        <Ionicons name="arrow-back" size={30} color="#000" />
      </TouchableOpacity>
      <TouchableOpacity style={styles.centerButton} onPress={centerMapOnCurrentLocation}>
        <MaterialIcons name="crosshairs-gps" size={30} color="#00A2E8" />
      </TouchableOpacity>
      <View style={{ backgroundColor: 'white', flex: 1 }}>
        <View>
          <FlatList
            data={filteredSearch}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
          />
        </View>
      </View>
    </View>
  );
};

export default Map;

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: {
    width: '100%',
    height: '40%',
    borderBottomWidth: 1,
    borderBottomColor: '#000',
  },
  customMarker: {
    alignItems: 'center',
  },
  markerImage: {
    width: 40,
    height: 40,
    borderRadius: 25,
  },
  markerText: {
    marginTop: 5,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000',
  },
  centerButton: {
    position: 'absolute',
    right: 10,
    backgroundColor: 'white',
    borderRadius: 30,
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
    top: '16%',
    bottom: 0,
  },
  itemContainer: {
    flexDirection: 'row',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },

  // Outer layer → glow shadow
  imageOuterContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',

    // Light blue shadow
    shadowColor: '#00A2E8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
    elevation: 6,
  },

  // Middle layer → white padding
  imageWhiteWrapper: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Actual image
  image: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },

  // Rating badge
  ratingContainer: {
    position: 'absolute',
    bottom: -3,
    backgroundColor: '#000',
    borderRadius: 10,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  rating: {
    fontSize: 9,
    color: '#FFD700',
    fontWeight: 'bold',
  },

  textContainer: {
    marginLeft: 10,
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    textAlign: "left",
    writingDirection: "ltr",
  },
  role: {
    fontSize: 14,
    fontWeight: '400',
    color: 'gray',
  },
  detailsContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
  },
  distance: {
    color: 'gray',
    fontSize: 14,
    fontWeight: 'bold',
  },
  rate: {
    color: 'green',
  },
  containertop: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },

  // Row for Near to me + Location chip
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "black",
  },

  blue: {
    color: "#00A2E8",
  },

  locationChip: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "black",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
    top: 10
  },

  locationText: {
    fontSize: 12,
    color: "black",
  },
  searchparant: {
    flexDirection: "row",
    alignItems: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
    width: "90%",
    backgroundColor: "#f0f0f0",
    borderRadius: 20,
    paddingHorizontal: 10,
    color: 'black',
  },

  searchIcon: {
    marginRight: 8,
  },

  searchInput: {
    flex: 1,
    paddingVertical: 6,
    fontSize: 14,
    color: 'black',
  },


});