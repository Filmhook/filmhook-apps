import { Entypo } from '@react-native-vector-icons/entypo';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Image,
  Modal,
  PanResponder,
  Platform,
  StyleSheet
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import privateAPI from '../../api/privateAPI';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';
import axios from 'axios';
import GetLocation from 'react-native-get-location';
import { PERMISSIONS, request, RESULTS } from 'react-native-permissions';

// ─────────────────────────────────────────────
// Privacy Policy Modal Content
// ─────────────────────────────────────────────
const PrivacyPolicyModal = ({ visible, onClose }) => (
  <Modal
    visible={visible}
    animationType="slide"
    transparent={true}
    onRequestClose={onClose}
  >
    <View style={styles.overlay}>
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalHeaderTitle}>📍 Location Sharing Privacy Policy</Text>
          <TouchableOpacity onPress={onClose}>
            <Entypo name="cross" size={24} color="#333" />
          </TouchableOpacity>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} style={{ paddingHorizontal: 16 }}>

          <Text style={styles.sectionTitle}>1. Overview</Text>
          <Text style={styles.sectionBody}>
            We respect your privacy and are committed to protecting your personal information.
            Our platform provides flexible location-sharing controls so you can decide who can view your location.
          </Text>

          <Text style={styles.sectionTitle}>2. Location Visibility Options</Text>
          <Text style={styles.sectionSubTitle}>🌐 Everyone & Public Users</Text>
          <Text style={styles.sectionBody}>
            Your location may be visible to all users, including public visitors on the platform.
          </Text>
          <Text style={styles.sectionSubTitle}>🏢 Industry Users Only</Text>
          <Text style={styles.sectionBody}>
            Your location is visible only to verified industry professionals or business accounts.
          </Text>
          <Text style={styles.sectionSubTitle}>👥 Followers Only</Text>
          <Text style={styles.sectionBody}>
            Only users who follow you, or whom you approve, can view your location.
          </Text>
          <Text style={styles.sectionSubTitle}>🚫 Location Sharing Disabled</Text>
          <Text style={styles.sectionBody}>
            Your location is not visible to anyone on the platform.
          </Text>

          <Text style={styles.sectionTitle}>3. How We Use Location Data</Text>
          <Text style={styles.sectionBody}>We may use location data to:</Text>
          <Text style={styles.bullet}>• Provide location-based features</Text>
          <Text style={styles.bullet}>• Improve services and user experience</Text>
          <Text style={styles.bullet}>• Enhance safety and platform functionality</Text>
          <Text style={styles.sectionBody}>We do not sell or rent your location information.</Text>

          <Text style={styles.sectionTitle}>4. User Control</Text>
          <Text style={styles.sectionBody}>
            You can change your location visibility at any time in your account settings. Changes apply immediately.
          </Text>

          <Text style={styles.sectionTitle}>5. Data Security</Text>
          <Text style={styles.sectionBody}>
            We implement reasonable administrative and technical safeguards to protect your location data from unauthorized access or misuse.
          </Text>

          <View style={{ height: 30 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  </Modal>
);

// ─────────────────────────────────────────────
// Terms & Conditions Modal Content
// ─────────────────────────────────────────────
const TermsModal = ({ visible, onClose }) => (
  <Modal
    visible={visible}
    animationType="slide"
    transparent={true}
    onRequestClose={onClose}
  >
    <View style={styles.overlay}>
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalHeaderTitle}>📄 Location Sharing Terms & Conditions</Text>
          <TouchableOpacity onPress={onClose}>
            <Entypo name="cross" size={24} color="#333" />
          </TouchableOpacity>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} style={{ paddingHorizontal: 16 }}>

          <Text style={styles.sectionTitle}>1. Acceptance of Terms</Text>
          <Text style={styles.sectionBody}>
            By enabling location sharing, you agree to these terms and acknowledge that your location
            will be displayed according to your selected visibility option.
          </Text>

          <Text style={styles.sectionTitle}>2. User Responsibility</Text>
          <Text style={styles.sectionBody}>
            You are responsible for choosing the appropriate visibility setting. We are not liable
            for any consequences resulting from your chosen sharing level.
          </Text>

          <Text style={styles.sectionTitle}>3. Accuracy of Information</Text>
          <Text style={styles.sectionBody}>
            Location data is provided based on device permissions and may not always be accurate or real-time.
          </Text>

          <Text style={styles.sectionTitle}>4. Changes to Settings</Text>
          <Text style={styles.sectionBody}>
            You may disable or modify location sharing at any time through your account settings.
          </Text>

          <Text style={styles.sectionTitle}>5. Service Limitations</Text>
          <Text style={styles.sectionBody}>
            We do not guarantee uninterrupted availability or accuracy of location-based features.
          </Text>

          <Text style={styles.sectionTitle}>6. Updates to Policy</Text>
          <Text style={styles.sectionBody}>
            We may update this policy from time to time. Continued use of location features after
            updates constitutes acceptance of the revised terms.
          </Text>

          <View style={{ height: 30 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  </Modal>
);

// ─────────────────────────────────────────────
// Main Map Component
// ─────────────────────────────────────────────
const Map = () => {
  const mapViewRef = useRef(null);
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [filteredSearch, setFilteredSearch] = useState([]);
  const [search, setSearch] = useState('');
  const [locationName, setLocationName] = useState('');
  const [showLocation, setShowLocation] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [panelMode, setPanelMode] = useState('users');
  const [initialLoading, setInitialLoading] = useState(true);
  const [selectedVisibility, setSelectedVisibility] = useState('Followers Only');
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [showMyLocationMarker, setShowMyLocationMarker] = useState(false);
  const [visibilityStep, setVisibilityStep] = useState('terms');
  const [isChecked, setIsChecked] = useState(false);
  const [address, setAddress] = useState(null);
  const [pageNo, setPageNo] = useState(0);
  const [pageSize] = useState(10);

  // ✅ Two separate modal states
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  const visibilityMap = {
    'Everyone': 'EVERYONE',
    'Public User Only': 'PUBLIC_USER_ONLY',
    'Industry User Only': 'INDUSTRY_USER_ONLY',
    'Followers Only': 'FOLLOWERS_ONLY',
    'Location Sharing Disable': 'LOCATION_SHARING_DISABLE',
  };

  const PANEL_COLLAPSED_HEIGHT = 60;
  const PANEL_EXPANDED_HEIGHT = 420;
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const panelHeight = useRef(new Animated.Value(PANEL_EXPANDED_HEIGHT)).current;

  useFocusEffect(
    useCallback(() => {
      setInitialLoading(true);
      const loadData = async () => {
        await requestLocationPermission();
        setInitialLoading(false);
      };
      loadData();
    }, [requestLocationPermission])
  );

  const focusOnUser = (user) => {
    if (!mapViewRef.current) return;
    const latitude = Number(user.latitude);
    const longitude = Number(user.longitude);
    if (isNaN(latitude) || isNaN(longitude)) return;
    mapViewRef.current.animateToRegion({ latitude, longitude, latitudeDelta: 0.02, longitudeDelta: 0.02 }, 500);
    setIsPanelOpen(false);
    setSelectedUserId(user.userId);
    Animated.spring(panelHeight, { toValue: PANEL_COLLAPSED_HEIGHT, useNativeDriver: false }).start();
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dy) > 5,
      onPanResponderMove: (_, gestureState) => {
        const newHeight = PANEL_EXPANDED_HEIGHT - gestureState.dy;
        if (newHeight >= PANEL_COLLAPSED_HEIGHT && newHeight <= PANEL_EXPANDED_HEIGHT) {
          panelHeight.setValue(newHeight);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        const shouldClose = gestureState.vy > 0.5 || gestureState.dy > 80;
        Animated.spring(panelHeight, {
          toValue: shouldClose ? PANEL_COLLAPSED_HEIGHT : PANEL_EXPANDED_HEIGHT,
          useNativeDriver: false,
        }).start(() => setIsPanelOpen(!shouldClose));
      },
    })
  ).current;

  const fetchAddress = useCallback(async (latitude, longitude) => {
    const API_KEY = 'AIzaSyBgODGGAZDPgnGCEG31x3kOEtYaTTMz9rE';
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${API_KEY}`;
    try {
      const response = await axios.get(url);
      const results = response.data.results;
      if (results && results.length > 0) {
        const fullAddress = results[0].formatted_address;
        setAddress(fullAddress);
        const locality =
          results[0].address_components?.find(c => c.types.includes('locality'))?.long_name ||
          results[0].address_components?.find(c => c.types.includes('administrative_area_level_2'))?.long_name ||
          results[0].address_components?.find(c => c.types.includes('administrative_area_level_1'))?.long_name ||
          fullAddress;
        setLocationName(locality);
      }
    } catch (err) {
      console.log('Error fetching address:', err);
      setLocationName('Unknown Location');
    }
  }, []);

  const getLocation = useCallback(() => {
    return new Promise((resolve, reject) => {
      GetLocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 60000 })
        .then(location => {
          setCurrentLocation(location);
          setIsReady(true);
          fetchAddress(location.latitude, location.longitude);
          resolve(location);
        })
        .catch(reject);
    });
  }, [fetchAddress]);

  const requestLocationPermission = useCallback(async () => {
    try {
      const permission = Platform.OS === 'ios'
        ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
        : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
      const result = await request(permission);
      if (result === RESULTS.GRANTED) {
        await getLocation().catch(err => console.log('❌ getLocation error:', err));
      } else {
        console.log('❌ Location permission denied:', result);
      }
    } catch (err) {
      console.log('Error requesting location permission', err);
    }
  }, [getLocation]);

  const saveLocation = async () => {
    try {
      const userId = await getUserId();
      if (!userId) return;
      if (!currentLocation) return;
      const payload = {
        userId,
        latitude: String(currentLocation.latitude),
        longitude: String(currentLocation.longitude),
        address: address || '',
        locationName: locationName || '',
        landMark: '',
        visibility: visibilityMap[selectedVisibility] || 'FOLLOWERS_ONLY',
      };
      const res = await privateAPI.post('/user/saveLocation', payload);
      console.log('✅ Saved:', res?.data);
    } catch (e) {
      console.log('❌ saveLocation error:', e.response?.status, e.message);
    }
  };

  const handleDone = async () => {
    if (!isChecked) return;
    await saveLocation();
    setPanelMode('users');
    setVisibilityStep('terms');
    setIsChecked(false);
    setIsPanelOpen(true);
    Animated.spring(panelHeight, { toValue: PANEL_EXPANDED_HEIGHT, useNativeDriver: false }).start();
    setPageNo(0);
    await fetchNearbyUsers(0, pageSize);
  };

  useEffect(() => {
    if (isReady) fetchNearbyUsers();
  }, [isReady]);

  const fetchNearbyUsers = async (page = 0, size = 10) => {
    try {
      const userId = await getUserId();
      if (!userId) return;
      const res = await privateAPI.get(`/user/nearby?userId=${userId}&pageNo=${page}&pageSize=${size}`);
      const users = res?.data || [];
      const validUsers = users.filter(
        u => u?.userId && u.latitude !== null && u.longitude !== null &&
          !isNaN(Number(u.latitude)) && !isNaN(Number(u.longitude))
      );
      setNearbyUsers(validUsers);
      setFilteredSearch(validUsers); // ✅ fixed: use validUsers not raw users
    } catch (e) {
      console.log('❌ API ERROR:', e.response?.status, e.message);
      setFilteredSearch([]);
    }
  };

  useEffect(() => {
    if (!search) { setFilteredSearch(nearbyUsers); return; }
    const filtered = nearbyUsers.filter(
      u => u.userName?.toLowerCase().includes(search.toLowerCase()) ||
        (Array.isArray(u.professionNames) && u.professionNames.some(p => p.toLowerCase().includes(search.toLowerCase())))
    );
    setFilteredSearch(filtered);
  }, [search, nearbyUsers]);

  const centerMapOnCurrentLocation = () => {
    if (!currentLocation || !mapViewRef.current) return;
    setShowMyLocationMarker(true);
    mapViewRef.current.animateToRegion({
      latitude: currentLocation.latitude,
      longitude: currentLocation.longitude,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    });
  };

  const renderItem = ({ item }) => (
    <View style={[styles.itemContainer, { backgroundColor }]}>
      <TouchableOpacity
        style={styles.profileBox}
        onPress={() => navigation.navigate('ProfileRoot', { userId: item.userId })}
      >
        <Image
          source={item.profilePic ? { uri: item.profilePic } : Images.profile3d}
          style={styles.image}
        />
        <View style={styles.container2}>
          <Text style={[styles.name, { color }]}>{item.userName}</Text>
          <Text style={styles.role}>
            {item.userType === 'Public User' ? 'Public User' : item.professionNames?.[0]}
          </Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity style={{ width: '50%', alignItems: 'flex-end' }} onPress={() => focusOnUser(item)}>
        <Text style={styles.distance}>{item.distance === '0 m' || item.distance === '0km' || item.distance === '0 km'
          ? 'Nearby'
          : item.distance ?? ''}</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <>
      {/* ✅ Privacy Policy Modal */}
      <PrivacyPolicyModal
        visible={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
      />

      {/* ✅ Terms & Conditions Modal */}
      <TermsModal
        visible={showTermsModal}
        onClose={() => setShowTermsModal(false)}
      />

      {initialLoading && (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#00A2E8" />
        </View>
      )}

      <View style={styles.container}>
        <View style={styles.containertop}>
          <View style={styles.topRow}>
            <View style={styles.nearToMeBox}>
              <Image source={Images.nearToMeTwo} style={styles.nearToMeIcon} />
              <Text style={styles.title}>
                <Text style={styles.blue}>N</Text>ear to me
              </Text>
            </View>

            <TouchableOpacity
              style={styles.locationChip}
              onPress={() => setShowLocation(!showLocation)}
            >
              <Entypo name="location-pin" size={16} color="#00A2E8" />
              {showLocation && (
                locationName
                  ? <Text style={styles.locationText}>{locationName}</Text>
                  : <ActivityIndicator size="small" color="#00A2E8" />
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.searchContainer}>
            <Entypo name="magnifying-glass" size={18} color="gray" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by location or user..."
              value={search}
              onChangeText={setSearch}
              placeholderTextColor="black"
            />
          </View>
        </View>

        {currentLocation && (
          <MapView
            ref={mapViewRef}
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            initialRegion={{
              latitude: currentLocation.latitude,
              longitude: currentLocation.longitude,
              latitudeDelta: 0.0922,
              longitudeDelta: 0.0421,
            }}
          >
            <Marker
              coordinate={{ latitude: currentLocation.latitude, longitude: currentLocation.longitude }}
              tracksViewChanges={false}
            >
              <View style={styles.currentLocationMarker}>
                <View style={styles.currentLocationDot} />
              </View>
            </Marker>

            {filteredSearch.slice(0, 25).map((user, index) => {
              const latitude = Number(user.latitude);
              const longitude = Number(user.longitude);
              if (isNaN(latitude) || isNaN(longitude)) return null;
              return (
                <Marker
                  key={user.userId?.toString() || index.toString()}
                  coordinate={{ latitude, longitude }}
                  tracksViewChanges={false}
                  onPress={() => setSelectedUserId(user.userId)}
                >
                  <View style={styles.pinContainer}>
                    <MaterialIcons name="location-pin" size={60} color="#00A2E8" />
                    <Image
                      source={user?.profilePic ? { uri: user.profilePic } : Images.profile3d}
                      style={styles.pinProfileImage}
                      onLoad={() => { }}
                    />
                  </View>
                </Marker>
              );
            })}
          </MapView>
        )}

        <Animated.View style={[styles.bottomPanel, { height: panelHeight, backgroundColor }]}>
          <View style={styles.dragHandleRow} {...panResponder.panHandlers}>
            <View style={styles.dragBar} />
            {panelMode === 'users' ? (
              <Text style={[styles.panelTitle, { color }]} />
            ) : (
              <>
                <Text style={styles.title1}>Your Location, Your Choice</Text>
                <Text style={styles.paraText}>Your Privacy Comes First — Choose Your Viewers</Text>
              </>
            )}
          </View>

          {panelMode === 'users' && isPanelOpen && (
            filteredSearch?.length > 0 ? (
              <FlatList
                data={filteredSearch}
                renderItem={renderItem}
                initialNumToRender={10}
                maxToRenderPerBatch={10}
                windowSize={5}
                scrollEnabled={isPanelOpen}
                keyExtractor={(item, index) => item.userId?.toString() || index.toString()}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 20 }}
              />
            ) : (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No users nearby</Text>
              </View>
            )
          )}

          {panelMode === 'visibility' && (
            <View style={{ paddingHorizontal: 20 }}>
              {[
                { label: 'Everyone', icon: 'globe-outline', type: 'ion' },
                { label: 'Public User Only', icon: 'people-outline', type: 'ion' },
                { label: 'Industry User Only', icon: 'briefcase-outline', type: 'ion' },
                { label: 'Followers Only', icon: 'heart-outline', type: 'ion' },
                { label: 'Location Sharing Disable', icon: 'location-off', type: 'material' },
              ].map((option) => (
                <TouchableOpacity
                  key={option.label}
                  style={styles.optionRow}
                  onPress={() => setSelectedVisibility(option.label)}
                  activeOpacity={0.8}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    {option.type === 'ion' ? (
                      <Ionicons
                        name={option.icon} size={20}
                        color={selectedVisibility === option.label ? '#0077c8' : '#777'}
                        style={{ marginRight: 12 }}
                      />
                    ) : (
                      <MaterialIcons
                        name={option.icon} size={20}
                        color={selectedVisibility === option.label ? '#0077c8' : '#777'}
                        style={{ marginRight: 12 }}
                      />
                    )}
                    <Text style={{
                      fontSize: 16,
                      color: selectedVisibility === option.label ? '#0077c8' : color,
                      fontWeight: selectedVisibility === option.label ? '600' : '400',
                    }}>
                      {option.label}
                    </Text>
                  </View>
                  <View style={styles.radioOuter}>
                    {selectedVisibility === option.label && <View style={styles.radioInner} />}
                  </View>
                </TouchableOpacity>
              ))}

              {/* ✅ Checkbox with tappable Privacy Policy & Terms links */}
              <TouchableOpacity
                style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 12 }}
                onPress={() => setIsChecked(prev => !prev)}
                activeOpacity={0.8}
              >
                <View style={{
                  width: 20, height: 20, borderRadius: 4, borderWidth: 2,
                  borderColor: '#00A2E8',
                  backgroundColor: isChecked ? '#00A2E8' : 'transparent',
                  alignItems: 'center', justifyContent: 'center', marginRight: 10,
                }}>
                  {isChecked && <Ionicons name="checkmark" size={14} color="#fff" />}
                </View>

                <Text style={{ fontSize: 15, flex: 1, flexWrap: 'wrap' }}>
                  {'I agree to Location Sharing '}
                  {/* ✅ Tapping "Privacy Policy" opens Privacy Modal */}
                  <Text
                    style={{ color: '#00a2e8' }}
                    onPress={() => setShowPrivacyModal(true)}
                  >
                    Privacy Policy
                  </Text>
                  {' and '}
                  {/* ✅ Tapping "Terms & Condition" opens Terms Modal */}
                  <Text
                    style={{ color: '#00a2e8' }}
                    onPress={() => setShowTermsModal(true)}
                  >
                    Terms & Conditions
                  </Text>
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.doneButton} onPress={handleDone}>
                <Text style={styles.doneText}>Done</Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>

        <TouchableOpacity
          style={[styles.backButton, { backgroundColor }]}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={30} color={color} />
        </TouchableOpacity>

        <View style={styles.locationBtnContainer}>
          <TouchableOpacity
            style={[styles.centerButton1, { backgroundColor }]}
            onPress={() => {
              if (isPanelOpen && panelMode === 'visibility') {
                setPanelMode('users');
                setVisibilityStep('terms');
                setIsChecked(false);
                setIsPanelOpen(false);
                Animated.spring(panelHeight, { toValue: PANEL_COLLAPSED_HEIGHT, useNativeDriver: false }).start();
              } else {
                setPanelMode('visibility');
                setVisibilityStep('terms');
                setIsChecked(false);
                setIsPanelOpen(true);
                Animated.spring(panelHeight, { toValue: PANEL_EXPANDED_HEIGHT, useNativeDriver: false }).start();
              }
            }}
          >
            <Image source={Images.privacySecurity} style={styles.privacyIcon} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.centerButton, { backgroundColor }]}
            onPress={centerMapOnCurrentLocation}
          >
            <MaterialIcons name="my-location" size={30} color="#00a2e8" />
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
};

export default Map;


/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: { flex: 1 },
  containertop: { padding: 15, },
  loaderContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nearToMeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 5
  },
  container2: {
    flex: 1,
    marginLeft: 10
  },
  map: {
    flex: 1,
    width: '100%',
    height: '100%',
    borderBottomWidth: 1,
    borderBottomColor: '#000',
  },
  nearToMeIcon: {
    width: 30,
    height: 30,
    marginBottom: 8
  },
  title: { fontSize: 28, fontWeight: 'bold', color: '#7e8387' },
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
    paddingHorizontal: 10,
    paddingVertical: 2
  },
  pinContainer: {
    width: 60,
    height: 60,

    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent'
  },

  pinProfileImage: {
    position: 'absolute',
    top: 12,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: 'white',
  },
  searchInput: { flex: 1, marginLeft: 8, color: 'black' },
  itemContainer: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    padding: 12,
    borderBottomWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  profileBox: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '70%'
  },
  image: { width: 60, height: 60, borderRadius: 22 },
  name: { fontSize: 16, fontWeight: 'bold' },
  role: { fontSize: 13, color: 'gray' },
  distance: { fontWeight: 'bold', color: '#00a2e8' },
  // ── Bottom Panel ──
  bottomPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 12,
  },


  locationBtnContainer: {
    position: 'absolute',
    right: 10,
    top: '15%',
    alignItems: 'center',
    backgroundColor: 'transparent'
  },

  dragHandleRow: {
    alignItems: 'center',
    paddingVertical: 8,
  },

  dragBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#ccc',
    marginBottom: 4,
  },

  title1: {
    marginTop: 5,
    fontSize: 17,
    fontWeight: 700
  },

  paraText: {
    marginTop: 2,
    fontSize: 15,

  },

  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },

  emptyText: {
    fontSize: 14,
    color: 'gray',
  },

  backButton: {
    position: 'absolute',
    top: '15%',
    left: 5,
    borderRadius: 20,
    padding: 4,
  },

  centerButton1: {
    backgroundColor: 'white',
    borderRadius: 30,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    marginBottom: 12,
  },

  privacyIcon: {
    width: 35,
    height: 35
  },

  centerButton: {
    backgroundColor: 'white',
    borderRadius: 30,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },

  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },

  currentLocationMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    // backgroundColor: 'rgba(0, 162, 232, 0.25)',
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#00A2E8',
  },
  currentLocationDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#00A2E8',
  },


  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#00A2E8',
    justifyContent: 'center',
    alignItems: 'center',
  },

  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00A2E8',
  },

  doneButton: {
    backgroundColor: '#00A2E8',
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: 'center',
  },

  doneText: {
    color: 'white',
    fontWeight: '600',
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalHeaderTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
    marginRight: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 4,
  },
  sectionSubTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 10,
    marginBottom: 2,
  },
  sectionBody: {
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 4,
  },
  bullet: {
    fontSize: 14,
    lineHeight: 21,
    paddingLeft: 10,
  },

});

