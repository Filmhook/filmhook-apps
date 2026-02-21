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
  PermissionsAndroid,
  Platform,
  StyleSheet
} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import privateAPI from '../../api/privateAPI';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';


const Map = () => {
  const mapViewRef = useRef(null);
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [filteredSearch, setFilteredSearch] = useState([]);
  const [search, setSearch] = useState('');
  const [locationName, setLocationName] = useState('Fetching...');
  const [showLocation, setShowLocation] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [panelMode, setPanelMode] = useState('users');
  const [initialLoading, setInitialLoading] = useState(true);
  const [selectedVisibility, setSelectedVisibility] = useState('Followers');
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [showMyLocationMarker, setShowMyLocationMarker] = useState(false);
  const [showModal, setShowModal] = useState(false)
  const [visibilityStep, setVisibilityStep] = useState('terms');
  const [isChecked, setIsChecked] = useState(false);



  const PANEL_COLLAPSED_HEIGHT = 60;
  const PANEL_EXPANDED_HEIGHT = 420;

  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const panelHeight = useRef(new Animated.Value(PANEL_EXPANDED_HEIGHT)).current;

  // const togglePanel = () => {
  //   const nextState = !isPanelOpen;

  //   Animated.spring(panelHeight, {
  //     toValue: nextState
  //       ? PANEL_EXPANDED_HEIGHT
  //       : PANEL_COLLAPSED_HEIGHT,
  //     useNativeDriver: false,
  //   }).start();

  //   setIsPanelOpen(nextState);
  // };

  useFocusEffect(
    useCallback(() => {
      setInitialLoading(true);

      const loadData = async () => {
        await initLocation();
        setInitialLoading(false);
      };

      loadData();

    }, [])
  );


  const focusOnUser = (user) => {
    if (!mapViewRef.current) return;

    const latitude = Number(user.latitude);
    const longitude = Number(user.longitude);

    if (isNaN(latitude) || isNaN(longitude)) return;

    mapViewRef.current.animateToRegion({
      latitude,
      longitude,
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
    }, 500);

    setIsPanelOpen(false);
    setSelectedUserId(user.userId);
    Animated.spring(panelHeight, {
      toValue: PANEL_COLLAPSED_HEIGHT,
      useNativeDriver: false,
    }).start();
  };


  // Optional: drag to resize panel
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dy) > 5,
      onPanResponderMove: (_, gestureState) => {
        const newHeight = PANEL_EXPANDED_HEIGHT - gestureState.dy;
        if (newHeight >= PANEL_COLLAPSED_HEIGHT && newHeight <= PANEL_EXPANDED_HEIGHT) {
          panelHeight.setValue(newHeight);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        const shouldClose = gestureState.vy > 0.5 || gestureState.dy > 80;

        Animated.spring(panelHeight, {
          toValue: shouldClose
            ? PANEL_COLLAPSED_HEIGHT
            : PANEL_EXPANDED_HEIGHT,
          useNativeDriver: false,
        }).start(() => setIsPanelOpen(!shouldClose));
      },
    })
  ).current;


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
            setCurrentLocation({ latitude: 28.6139, longitude: 77.2090 });
            setLocationName('Delhi, India (Emulator)');
            setIsReady(true);
            return;
          }

          setLocationName('Location Unavailable');
          setIsReady(true);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
          showLocationDialog: true,
          forceRequestLocationUpdates: false,
          forceLocationManager: true,
        }
      );
    } catch (e) {
      console.log('❌ Permission error:', e);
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
    setShowMyLocationMarker(true);
    mapViewRef.current.animateToRegion({
      latitude: currentLocation.latitude,
      longitude: currentLocation.longitude,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    });
  };

  /* ---------------- LIST ITEM ---------------- */

  const renderItem = ({ item }) => (
    <View
      style={[styles.itemContainer, { backgroundColor }]}
    >
      <TouchableOpacity
        style={styles.profileBox}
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
      </TouchableOpacity>

      <TouchableOpacity style={{ width: '50%', alignItems: 'flex-end' }} onPress={() => focusOnUser(item)}>
        <Text style={[styles.distance, { color: '#00A2E8' }]}>
          {item.distance} {item.distanceUnit}
        </Text>
      </TouchableOpacity>

    </View>
  );

  /* ---------------- RENDER ---------------- */

  return (

    <>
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
                <Text style={styles.locationText}>{locationName}</Text>
              )}
            </TouchableOpacity>

            <Modal
              visible={showModal}
              animationType="slide"
              transparent={true}
              onRequestClose={() => setShowModal(false)}
            >

              <View style={styles.overlay}>
                <SafeAreaView style={styles.modalContainer}>
                  <ScrollView
                    style={styles.scrollView}
                    showsVerticalScrollIndicator={false}
                  >
                    {/* Header */}
                    <View style={styles.header}>
                      <Text style={styles.headerTitle}>📍Location Sharing Film-hook Apps</Text>
                      <TouchableOpacity onPress={() => setShowModal(false)}>
                        <Entypo name="cross" style={styles.closeIcon} />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.effectiveDate}>
                      1. Overview
                    </Text>

                    <Text style={styles.effectiveDate}>
                      We respect your privacy and are committed to protecting your personal information.
                      Our platform provides flexible location-sharing controls so you can decide who can view your location.
                    </Text>
                    <Text style={styles.effectiveDate}>
                      2. Location Visibility Options
                    </Text>
                    <Text style={styles.effectiveDate}>
                      🌐 Everyone & Public Users
                    </Text>
                    <Text style={styles.effectiveDate}>
                      Your location may be visible to all users, including public visitors on the platform.
                    </Text>
                    <Text style={styles.effectiveDate}>
                      🏢 Industry Users Only
                    </Text>
                    <Text style={styles.effectiveDate}>
                      Your location is visible only to verified industry professionals or business accounts.
                    </Text>
                    <Text style={styles.effectiveDate}>
                      👥 Followers Only
                    </Text>
                    <Text style={styles.effectiveDate}>
                      Only users who follow you, or whom you approve, can view your location.
                    </Text>
                    <Text style={styles.effectiveDate}>
                      🚫 Location Sharing Disabled
                    </Text>
                    <Text style={styles.effectiveDate}>
                      Your location is not visible to anyone on the platform.
                    </Text>
                    <Text style={styles.effectiveDate}>
                      3. How We Use Location Data
                    </Text>
                    <Text style={styles.effectiveDate}>
                      We may use location data to:
                    </Text>
                    <Text style={styles.effectiveDate}>
                      Provide location-based features
                    </Text>
                    <Text style={styles.effectiveDate}>
                      Improve services and user experience
                    </Text>
                    <Text style={styles.effectiveDate}>
                      Enhance safety and platform functionality
                    </Text>
                    <Text style={styles.effectiveDate}>
                      We do not sell or rent your location information.
                    </Text>
                    <Text style={styles.effectiveDate}>
                      4. User Control
                    </Text>
                    <Text style={styles.effectiveDate}>
                      You can change your location visibility at any time in your account settings. Changes apply immediately.
                    </Text>
                    <Text style={styles.effectiveDate}>
                      5. Data Security
                    </Text>
                    <Text style={styles.effectiveDate}>
                      We implement reasonable administrative and technical safeguards to protect your location data from unauthorized access or misuse.
                    </Text>


                    {/* Footer Button */}
                    {/* <TouchableOpacity
                      style={styles.acceptButton}
                      onPress={() => setShowModal(false)}
                    >
                      <Text style={styles.acceptButtonText}>I Agree</Text>
                    </TouchableOpacity> */}
                  </ScrollView>
                </SafeAreaView>
              </View>
            </Modal>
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
        </View >


        {currentLocation && (
          <MapView
            ref={mapViewRef}
            style={[styles.map]}
            provider={PROVIDER_GOOGLE}
            initialRegion={{
              latitude: currentLocation.latitude,
              longitude: currentLocation.longitude,
              latitudeDelta: 0.0922,
              longitudeDelta: 0.0421,
            }}
          >
            {/* ✅ Current User Location Marker */}
            <Marker
              coordinate={{
                latitude: currentLocation.latitude,
                longitude: currentLocation.longitude,
              }}
              tracksViewChanges={false}
            >
              <View style={styles.currentLocationMarker}>
                <View style={styles.currentLocationDot} />
              </View>
            </Marker>

            {/* Nearby Users Markers */}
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
                      source={
                        user?.profilePic
                          ? { uri: user.profilePic }
                          : Images.profile3d
                      }
                      style={styles.pinProfileImage}
                    />
                  </View>
                </Marker>
              );
            })}
          </MapView>
        )
        }


        <Animated.View
          style={[
            styles.bottomPanel,
            { height: panelHeight, backgroundColor }
          ]}
        >
          {/* ── Drag Handle ── */}
          <View style={styles.dragHandleRow} {...panResponder.panHandlers}>
            <View style={styles.dragBar} />

            {panelMode === 'users' ? (
              <Text style={[styles.panelTitle, { color }]} />
            ) : (
              <>
                <Text style={styles.title1}>
                  Your Location, Your Choice
                </Text>
                <Text style={styles.paraText}>
                  Your Privacy Comes First — Choose Your Viewers
                </Text>
              </>
            )}
          </View>

          {/* ── USERS MODE ── */}
          {panelMode === 'users' && isPanelOpen && (
            filteredSearch?.length > 0 ? (
              <FlatList
                data={filteredSearch}
                renderItem={renderItem}
                initialNumToRender
                maxToRenderPerBatch
                windowSize
                scrollEnabled={isPanelOpen}
                keyExtractor={(item, index) =>
                  item.userId?.toString() || index.toString()
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 20 }}
              />
            ) : (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No users nearby</Text>
              </View>
            )
          )}

          {/* ── VISIBILITY MODE ── */}
          {panelMode === 'visibility' && (
            <>
              <View style={{ paddingHorizontal: 20 }}>
                {[
                  { label: 'Everyone', des: 'Your location may be visible to all users, including public visitors on the platform.', icon: 'globe-outline', type: 'ion' },
                  { label: 'Public User Only', des: 'Your location may be visible to all users, including public visitors on the platform.', icon: 'people-outline', type: 'ion' },
                  { label: 'Industry User Only', des: 'Your location is visible only to verified industry professionals or business accounts.', icon: 'briefcase-outline', type: 'ion' },
                  { label: 'Followers Only', des: '', icon: 'heart-outline', type: 'ion' },
                  { label: 'Location Sharing Disable', icon: 'location-off', type: 'material' },
                ].map((option) => (
                  <TouchableOpacity
                    key={option.label}
                    style={[styles.optionRow]}
                    onPress={() => setSelectedVisibility(option.label)}
                    activeOpacity={0.8}
                  >
                    {/* Left Icon + Text */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                      {option.type === 'ion' ? (
                        <Ionicons
                          name={option.icon}
                          size={20}
                          color={selectedVisibility === option.label ? '#0077c8' : '#777'}
                          style={{ marginRight: 12 }}
                        />
                      ) : (
                        <MaterialIcons
                          name={option.icon}
                          size={20}
                          color={selectedVisibility === option.label ? '#0077c8' : '#777'}
                          style={{ marginRight: 12 }}
                        />
                      )}
                      <Text
                        style={{
                          fontSize: 16,
                          color: selectedVisibility === option.label ? '#0077c8' : color,
                          fontWeight: selectedVisibility === option.label ? '600' : '400',
                        }}
                      >
                        {option.label}
                      </Text>
                    </View>

                    {/* Radio */}
                    <View style={styles.radioOuter}>
                      {selectedVisibility === option.label && (
                        <View style={styles.radioInner} />
                      )}
                    </View>
                  </TouchableOpacity>
                ))}


                <View>
                  <TouchableOpacity
                    style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 12 }}
                    onPress={() => setIsChecked(prev => !prev)}
                    activeOpacity={0.8}
                  >
                    <View
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 4,
                        borderWidth: 2,
                        borderColor: '#00A2E8',
                        backgroundColor: isChecked ? '#00A2E8' : 'transparent',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: 10,
                      }}
                    >
                      {isChecked && (
                        <Ionicons name="checkmark" size={14} color="#fff" />
                      )}
                    </View>

                    <Text style={{ fontSize: 17 }}>I agree to Location Sharing
                      <Text style={{ color: '#00a2e8' }}> privacy policy </Text>
                      and
                      {'\n'}
                      <Text style={{ color: '#00a2e8' }}> terms & Condition</Text>
                    </Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  style={styles.doneButton}
                  onPress={() => setPanelMode('users')}
                >
                  <Text style={styles.doneText}>Done</Text>
                </TouchableOpacity>

              </View>

            </>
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
                // ── Already open → CLOSE ──
                setPanelMode('users');
                setVisibilityStep('terms');
                setIsChecked(false);
                setIsPanelOpen(false);
                Animated.spring(panelHeight, {
                  toValue: PANEL_COLLAPSED_HEIGHT,
                  useNativeDriver: false,
                }).start();
              } else {
                // ── Closed → OPEN ──
                setPanelMode('visibility');
                setVisibilityStep('terms');
                setIsChecked(false);
                setIsPanelOpen(true);
                Animated.spring(panelHeight, {
                  toValue: PANEL_EXPANDED_HEIGHT,
                  useNativeDriver: false,
                }).start();
              }
            }}
          >
            {/* <Feather name="settings" size={26} color="#00A2E8" /> */}
            <Image source={Images.privacySecurity} style={styles.privacyIcon} />
          </TouchableOpacity>


          <TouchableOpacity
            style={[styles.centerButton, { backgroundColor }]}
            onPress={centerMapOnCurrentLocation}
          >
            <MaterialIcons name="my-location" size={30} color="#00a2e8" />
          </TouchableOpacity>
        </View>
      </View >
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

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '92%',
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  closeIcon: {
    fontSize: 24,
    color: '#555',
  },
  pinContainer: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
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
    width: '50%'
  },
  image: { width: 44, height: 44, borderRadius: 22 },
  name: { fontSize: 16, fontWeight: 'bold' },
  role: { fontSize: 13, color: 'gray' },
  distance: { fontWeight: 'bold', color: 'gray' },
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

  termsContainer: {
    backgroundColor: '#F8F9FB',
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  termsMainTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 14,
  },
  termsSection: {
    marginBottom: 12,
  },
  termsSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#00A2E8',
    marginBottom: 4,
  },
  termsSectionBody: {
    fontSize: 12,
    color: '#555',
    lineHeight: 18,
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

  acceptButton: {
    backgroundColor: '#00A2E8',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 6,
  },
  acceptButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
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
    backgroundColor: 'rgba(0, 162, 232, 0.25)',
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

});

