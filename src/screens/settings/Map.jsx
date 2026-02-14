import { Entypo } from '@react-native-vector-icons/entypo';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  PermissionsAndroid,
  Platform,
  StyleSheet
} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { getUserId } from '../../utils/utils';

const DEFAULT_REGION = {
  latitude: 20.5937,
  longitude: 78.9629,
  latitudeDelta: 5,
  longitudeDelta: 5,
};

const Map = () => {
  const mapViewRef = useRef(null);
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);
  const [mapReady, setMapReady] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [filteredSearch, setFilteredSearch] = useState([]);
  const [search, setSearch] = useState('');
  const [locationName, setLocationName] = useState('Fetching...');
  const [showLocation, setShowLocation] = useState(true);
  const [isReady, setIsReady] = useState(false);

  /* ---------------- PERMISSION + LOCATION ---------------- */

  useEffect(() => {
    initLocation();
  }, []);

  const initLocation = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
        ]);

        const hasFinePermission = granted['android.permission.ACCESS_FINE_LOCATION'] === PermissionsAndroid.RESULTS.GRANTED;
        const hasCoarsePermission = granted['android.permission.ACCESS_COARSE_LOCATION'] === PermissionsAndroid.RESULTS.GRANTED;

        if (!hasFinePermission && !hasCoarsePermission) {
          console.log('Location permission denied');
          setLocationName('Location Disabled');
          setIsReady(true);
          return;
        }
      }

      Geolocation.getCurrentPosition(
        position => {
          console.log('✅ Location success:', position.coords);
          const { latitude, longitude } = position.coords;
          setCurrentLocation({ latitude, longitude });
          setLocationName('Current Location');
          setIsReady(true);
        },
        error => {
          console.log('❌ Location error:', error.code, error.message);

          if (Platform.OS === 'android') {
            console.log('Using emulator fallback location');
            setCurrentLocation({ latitude: 28.6139, longitude: 77.2090 }); // Delhi
            setLocationName('Delhi, India (Emulator)');
            setIsReady(true);
            return;
          }

          setLocationName('Location Unavailable');
          setIsReady(true);
        },
        {
          enableHighAccuracy: Platform.OS === 'ios',  // false on Android = emulator safe
          timeout: Platform.OS === 'ios' ? 15000 : 8000,
          maximumAge: 30000,
          // ✅ ANDROID-SPECIFIC FLAGS (required)
          showLocationDialog: true,
          forceRequestLocationUpdates: false,
          forceLocationManager: true,
        }
      );
    } catch (e) {
      console.log('❌ Permission error:', e);
      // ✅ CRASH-PROOF FALLBACK
      setCurrentLocation({ latitude: 20.5937, longitude: 78.9629 });
      setLocationName('Fallback Location');
      setIsReady(true);
    }
  };

  /* ---------------- API ---------------- */

  useEffect(() => {
    if (isReady) {
      fetchNearbyUsers();
    }
  }, [isReady]);

  const fetchNearbyUsers = async () => {
    console.log('🚀 fetchNearbyUsers START');
    try {
      const userId = await getUserId();
      console.log('👤 userId:', userId);

      if (!userId) {
        console.log('❌ NO USER ID - Check login');
        setFilteredSearch([]);
        return;
      }

      const res = await privateAPI.get(`/user/getNearByUsers?userId=${userId}&range=5`);
      console.log('📡 API FULL RESPONSE:', res?.data);

      const users = res?.data?.data || [];
      console.log('✅ RAW users:', users.length);

      const validUsers = users.filter(
        u => u?.userId && typeof u.latitude === 'number' && typeof u.longitude === 'number'
      );
      console.log('✅ VALID users:', validUsers.length);

      setNearbyUsers(validUsers);
      setFilteredSearch(validUsers);
    } catch (e) {
      console.log('❌ API ERROR:', e.response?.status, e.message);
      setFilteredSearch([]); // Show empty state
    }
  };

  /* ---------------- SEARCH ---------------- */

  useEffect(() => {
    if (!search) {
      setFilteredSearch(nearbyUsers);
      return;
    }

    const filtered = nearbyUsers.filter(
      u =>
        u.userName?.toLowerCase().includes(search.toLowerCase()) ||
        u.professionNames?.some(p =>
          p.toLowerCase().includes(search.toLowerCase())
        )
    );

    setFilteredSearch(filtered);
  }, [search, nearbyUsers]);

  /* ---------------- MAP HELPERS ---------------- */

  const centerMapOnCurrentLocation = () => {
    if (!currentLocation || !mapViewRef.current) return;

    mapViewRef.current.animateToRegion({
      latitude: currentLocation.latitude,
      longitude: currentLocation.longitude,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    });
  };

  /* ---------------- LIST ITEM ---------------- */

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.itemContainer, { backgroundColor }]}
      onPress={() =>
        navigation.navigate('ProfileRoot', {
          userId: item.userId,
        })
      }
    >
      <Image
        source={item.profilePic ? { uri: item.profilePic } : Images.profile3d}
        style={styles.image}
      />

      <View style={styles.container2}>
        <Text style={[styles.name, { color }]}>{item.userName}</Text>
        <Text style={styles.role}>
          {item.userType === 'Public User'
            ? 'Public User'
            : item.professionNames?.[0]}
        </Text>
      </View>

      <Text style={styles.distance}>
        {item.distance} {item.distanceUnit}
      </Text>
    </TouchableOpacity>
  );

  /* ---------------- RENDER ---------------- */

  return (
    <View style={styles.container}>
      <View style={styles.containertop}>
        <View style={styles.topRow}>
          <Text style={styles.title}>
            <Text style={styles.blue}>N</Text>ear to me
          </Text>

          <TouchableOpacity
            style={styles.locationChip}
            onPress={() => setShowLocation(!showLocation)}
          >
            <Entypo name="location-pin" size={16} color="#00A2E8" />
            {showLocation && (
              <Text style={styles.locationText}>{locationName}</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <Entypo name="magnifying-glass" size={18} color="gray" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="black"
          />
        </View>
      </View>


      <MapView
        ref={mapViewRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={currentLocation ? {
          ...currentLocation,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05
        } : DEFAULT_REGION}
        onMapReady={() => {
          console.log('🗺️ Map loaded successfully - API 33');
          setMapReady(true);
        }}
      >
        {mapReady && filteredSearch
          .filter(user => typeof user.latitude === 'number' && typeof user.longitude === 'number')
          .map(user => (
            <Marker
              key={user.userId.toString()}
              coordinate={{ latitude: user.latitude, longitude: user.longitude }}
            />
          ))}
      </MapView>


      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={30} color={color} />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.centerButton}
        onPress={centerMapOnCurrentLocation}
      >
        <MaterialIcons name="my-location" size={30} color="#00A2E8" />
      </TouchableOpacity>

      {filteredSearch?.length > 0 ? (
        <FlatList
          style={styles.list}
          data={filteredSearch}
          renderItem={renderItem}
          keyExtractor={(item, index) => item.userId?.toString() || index.toString()}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No users nearby</Text>
            </View>
          }
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Loading users...</Text>
        </View>
      )}

    </View>
  );
};

export default Map;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: { flex: 1 },
  containertop: { padding: 15, },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  container2: {
    flex: 1,
    marginLeft: 10
  },
  map: {
    width: '100%',
    height: '40%',
    borderBottomWidth: 1,
    borderBottomColor: '#000',
  },
  list: {
    position: 'absolute',
    bottom: 0,
    top: 500,
    left: 0,
    right: 0,
    maxHeight: 380,
    zIndex: 10,
  },
  title: { fontSize: 28, fontWeight: 'bold' },
  blue: { color: '#00A2E8' },
  locationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 20,
    padding: 6,
  },
  locationText: { marginLeft: 4 },
  searchContainer: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eee',
    borderRadius: 20,
    padding: 10,
  },
  searchInput: { flex: 1, marginLeft: 8, color: 'black' },
  backButton: { position: 'absolute', top: 150, left: 15 },
  centerButton: {
    position: 'absolute',
    right: 10,
    top: '45%',
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 30,
  },
  itemContainer: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  image: { width: 44, height: 44, borderRadius: 22 },
  name: { fontSize: 16, fontWeight: 'bold' },
  role: { fontSize: 13, color: 'gray' },
  distance: { fontWeight: 'bold', color: 'gray' },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    minHeight: 100,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});

