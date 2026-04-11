import { Entypo } from '@react-native-vector-icons/entypo';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import React, { useCallback, useContext, useEffect, useRef, useState, } from 'react';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Image,
  Modal,
  PanResponder,
  Platform,
  StyleSheet, Switch,
  ToastAndroid
} from 'react-native';
import GetLocation from 'react-native-get-location';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { PERMISSIONS, request, RESULTS } from 'react-native-permissions';
import { SafeAreaView } from 'react-native-safe-area-context';
import privateAPI from '../../api/privateAPI';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';


const getAvatarColor = (name = '') => {
  const colors = [
    '#eae4e4', '#e91e63', '#9c27b0', '#572f9c',
    '#6674c5', '#2196f3', '#03a9f4', '#00bcd4',
    '#009688', '#4caf50', '#8bc34a', '#cddc39',
    '#ffc107', '#ff9800', '#ff5722'
  ];

  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }

  return colors[sum % colors.length];
};

const getTextColor = (bgColor) => {
  const color = bgColor.replace('#', '');
  const r = parseInt(color.substring(0, 2), 16);
  const g = parseInt(color.substring(2, 4), 16);
  const b = parseInt(color.substring(4, 6), 16);
  const darken = (val) => Math.max(0, val - 80);

  return `rgb(${darken(r)}, ${darken(g)}, ${darken(b)})`;
};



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
  const { backgroundColor, color, backgroundColorSecondary } = useContext(ThemeContext);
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
  const [isEnabled, setIsEnabled] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [currentUserType, setCurrentUserType] = useState(null);
  const [savingLocation, setSavingLocation] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [hasSavedVisibility, setHasSavedVisibility] = useState(false);
  const [backendvisibility, setbackendvisibility] = useState('')
  const [myProfilePic, setMyProfilePic] = useState(null);


  const visibilityMap = {
    'Everyone': 'EVERYONE',
    'Public User Only': 'PUBLIC_USER_ONLY',
    'Industry User Only': 'INDUSTRY_USER_ONLY',
    'Followers Only': 'FOLLOWERS_ONLY',
    'Conversation Only': 'CHAT_USERS_ONLY',
    'Following Only': 'FOLLOWINGS_ONLY'
  };

  const PANEL_COLLAPSED_HEIGHT = 60;
  const PANEL_EXPANDED_HEIGHT = 420;
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const panelHeight = useRef(new Animated.Value(PANEL_EXPANDED_HEIGHT)).current;

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        setInitialLoading(true);

        const granted = await requestLocationPermission();

        if (granted) {
          await getLocation();
        }

        setInitialLoading(false);
      };

      loadData();
    }, [requestLocationPermission, getLocation])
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
        const components = results[0].address_components;

        const city =
          components.find(c => c.types.includes('locality'))?.long_name ||
          components.find(c => c.types.includes('administrative_area_level_2'))?.long_name ||
          '';

        const state =
          components.find(c => c.types.includes('administrative_area_level_1'))?.long_name ||
          '';

        const country =
          components.find(c => c.types.includes('country'))?.long_name ||
          '';

        const fullLocation = [city, state, country]
          .filter(Boolean)
          .join(', ');

        setAddress(results[0].formatted_address);
        setLocationName(fullLocation || 'Unknown Location');
      }
    } catch (err) {
      console.log('Error fetching address:', err);
      setLocationName('Unknown Location');
    }
  }, []);
  const isFetchingLocation = useRef(false);
  const getLocation = useCallback(async () => {
    try {
      const location = await GetLocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 20000,
      });

      setCurrentLocation(location);
      setIsReady(true);
      fetchAddress(location.latitude, location.longitude);

    } catch (error) {
      console.log("Location error:", error);

      // Retry once after 2 seconds
      setTimeout(async () => {
        try {
          const retryLocation = await GetLocation.getCurrentPosition({
            enableHighAccuracy: true,
            timeout: 20000,
          });

          setCurrentLocation(retryLocation);
          setIsReady(true);
          fetchAddress(retryLocation.latitude, retryLocation.longitude);

        } catch (retryError) {
          console.log("Retry location failed:", retryError);
        }
      }, 2000);
    }
  }, [fetchAddress]);

  const requestLocationPermission = useCallback(async () => {
    try {
      const permission =
        Platform.OS === 'ios'
          ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
          : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

      const result = await request(permission);

      if (result === RESULTS.GRANTED) {
        return true;
      } else {
        console.log('Location permission denied:', result);
        return false;
      }
    } catch (err) {
      console.log('Permission error', err);
      return false;
    }
  }, []);
  const saveLocation = async (customVisibility = null) => {
    try {
      const userId = await getUserId();

      if (!userId || !currentLocation) return;

      const payload = {
        userId,
        latitude: String(currentLocation.latitude),
        longitude: String(currentLocation.longitude),
        address: address || '',
        locationName: locationName || '',
        landMark: '',
        visibility: customVisibility
          ? customVisibility
          : visibilityMap[selectedVisibility] || 'FOLLOWERS_ONLY',
      };

      console.log("PAYLOAD:", payload);

      const res = await privateAPI.post('/user/saveLocation', payload);

      console.log('✅ Saved:', res?.data);

    } catch (e) {
      console.log('❌ saveLocation error:', e.response?.data || e.message);
    }
  };
  const handleDone = async () => {
    if (!hasSavedVisibility && !isChecked) {
      alert('Please accept Privacy Policy & Terms to continue.');
      return;
    }

    try {
      setSavingLocation(true);

      await saveLocation();
      setHasSavedVisibility(true);

      setPanelMode('users');
      setVisibilityStep('terms');
      setIsChecked(false);
      setIsPanelOpen(true);

      Animated.spring(panelHeight, {
        toValue: PANEL_EXPANDED_HEIGHT,
        useNativeDriver: false,
      }).start();

      setPageNo(0);
      await fetchNearbyUsers(0, pageSize);

    } catch (error) {
      console.log('❌ handleDone error:', error);
    } finally {
      setSavingLocation(false);
    }
  };

  useEffect(() => {
    if (isReady) fetchNearbyUsers();
  }, [isReady]);

  const fetchNearbyUsers = async (page = 0, size = 10) => {
    try {
      const userId = await getUserId();
      if (!userId) return;

      const res = await privateAPI.get(
        `/user/nearby?userId=${userId}&pageNo=${page}&pageSize=${size}`
      );

      console.log("NEARBY USERS RESPONSE:", res.data);

      const users = res?.data || [];

      const myUser = users.find(u => u.userId === Number(userId));
      console.log("MY USER OBJECT:", myUser);

      if (myUser) {
        setCurrentUserType(myUser.userType);
        setMyProfilePic(myUser.profilePic); // ✅ Add this
        const backendVisibility = myUser.visbility;
        console.log("backendVisibility", backendVisibility)
        setbackendvisibility(backendVisibility)

        if (backendVisibility && backendVisibility !== "DISABLED") {
          setHasSavedVisibility(true);
          setIsEnabled(true);

          const reverseMap = {
            EVERYONE: 'Everyone',
            PUBLIC_USER_ONLY: 'Public User Only',
            INDUSTRY_USER_ONLY: 'Industry User Only',
            FOLLOWERS_ONLY: 'Followers Only',
            CHAT_USERS_ONLY: 'Conversation Only',
            FOLLOWINGS_ONLY: 'Following Only',
          };

          setSelectedVisibility(
            reverseMap[backendVisibility] || 'Followers Only'
          );

        } else {
          setHasSavedVisibility(false);
          setIsEnabled(false);
        }
      }

      const validUsers = users.filter(
        u =>
          u?.userId &&
          u.userId !== Number(userId) &&
          u.latitude !== null &&
          u.longitude !== null &&
          !isNaN(Number(u.latitude)) &&
          !isNaN(Number(u.longitude))
      );

      setNearbyUsers(validUsers);
      setFilteredSearch(validUsers);

    } catch (e) {
      console.log('❌ API ERROR:', e.response?.status, e.message);
      setFilteredSearch([]);
    }
  };

  useEffect(() => {
    if (!search) {
      setFilteredSearch(nearbyUsers);
      return;
    }

    const searchText = search.toLowerCase();

    const filtered = nearbyUsers.filter(u =>

      u.userName?.toLowerCase().includes(searchText) ||

      (Array.isArray(u.professionNames) &&
        u.professionNames.some(p =>
          p.toLowerCase().includes(searchText)
        )) ||

      u.locationName?.toLowerCase().includes(searchText) ||

      u.address?.toLowerCase().includes(searchText)
    );

    setFilteredSearch(filtered);
  }, [search, nearbyUsers]);


  useEffect(() => {
    if (selectedFilter === 'All') {
      setFilteredSearch(nearbyUsers);
      return;
    }
    const filtered = nearbyUsers.filter(user => {

      if (selectedFilter === 'Industry User') {
        return user.userType === 'Industry User';
      }

      if (selectedFilter === 'Public User') {
        return user.userType === 'Public User';
      }

      if (selectedFilter === 'Followers') {
        return user.relationshipType === 'FOLLOWER';
      }

      if (selectedFilter === 'Following') {
        return user.relationshipType === 'FOLLOWING';
      }

      if (selectedFilter === 'From Conversation') {
        return user.relationshipType === 'CHAT_USER';
      }
      return true;
    });
    setFilteredSearch(filtered);
  }, [selectedFilter, nearbyUsers]);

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
  const renderItem = ({ item }) => {
    const isValidImage =
      item.profilePic &&
      item.profilePic.trim() !== '' &&
      item.profilePic !== 'null';

    const bgColor = getAvatarColor(item.userName);

    return (
      <View style={[styles.itemContainer, { backgroundColor }]}>
        <TouchableOpacity
          style={styles.profileBox}
          onPress={() =>
            navigation.navigate('ProfileRoot', { userId: item.userId })
          }
        >
          <View style={{ alignItems: 'center' }}>

            <View style={styles.image}>
              {isValidImage ? (
                <Image
                  source={{ uri: item.profilePic }}
                  style={{ width: '100%', height: '100%', borderRadius: 5 }}
                />
              ) : (
                <View
                  style={{
                    flex: 1,
                    backgroundColor: bgColor,
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderRadius: 5,
                  }}
                >
                  <Text
                    style={{
                      color: getTextColor(bgColor),
                      fontWeight: 'bold',
                      fontSize: 18,
                    }}
                  >
                    {item.userName?.charAt(0)?.toUpperCase() || '?'}
                  </Text>
                </View>
              )}
            </View>

            {item.userType === 'Industry User' && (
              <View style={styles.ratingBadge}>
                <Text style={styles.ratingText}>
                  ⭐ {item.review?.toFixed(1) ?? '0.0'}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.container2}>
            <Text style={[styles.name, { color }]}>
              {item.userName}
            </Text>

            <Text style={styles.role}>
              {item.userType === 'Public User'
                ? 'Public User'
                : item.professionNames?.[0]}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            width: '30%',
            flexDirection: "row",
            alignItems: 'flex-end',
            justifyContent: "flex-end"
          }}
          onPress={() => {
            if (!isEnabled) {
              if (Platform.OS === 'android') {
                ToastAndroid.show(
                  'Please turn on your location',
                  ToastAndroid.SHORT
                );
              } else {
                alert('Please turn on your location');
              }
              return;
            }
            focusOnUser(item);
          }}
        >
          <MaterialIcons name="location-pin" size={20} color="#00A2E8" />
          <Text style={styles.distance}>
            {item.distance === '0 m' ||
              item.distance === '0km' ||
              item.distance === '0 km'
              ? 'Nearby'
              : item.distance ?? ''}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const visibilityOptions =
    currentUserType === 'Industry User'
      ? [
        { label: 'Everyone', icon: 'globe-outline', type: 'ion' },
        { label: 'Public User Only', icon: 'people-outline', type: 'ion' },
        { label: 'Industry User Only', icon: 'briefcase-outline', type: 'ion' },
        { label: 'Following Only', icon: 'heart-outline', type: 'ion' },
        { label: 'Conversation Only', icon: 'chat', type: 'material' },
      ]
      : [
        { label: 'Everyone', icon: 'globe-outline', type: 'ion' },
        { label: 'Public User Only', icon: 'people-outline', type: 'ion' },
        { label: 'Industry User Only', icon: 'briefcase-outline', type: 'ion' },
        { label: 'Followers Only', icon: 'heart-outline', type: 'ion' },
        { label: 'Conversation Only', icon: 'chat', type: 'material' },
      ];
  const filterOptions =
    currentUserType === 'Industry User'
      ? ['All', 'Industry User', 'Public User', 'Following', 'From Conversation']
      : ['All', 'Industry User', 'Public User', 'Followers', 'From Conversation'];
  return (
    <>
      <PrivacyPolicyModal
        visible={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
      />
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
          </View>
          <View style={styles.subRow}>
            <Text style={styles.usertype}>{currentUserType}</Text>

            <View style={styles.rightControls}>
              <TouchableOpacity
                onPress={() => setShowInfoModal(true)}
                style={{ marginRight: 8 }}
              >
                <Ionicons
                  name="information-circle-outline"
                  size={20}
                  color="#07a4f5"
                />
              </TouchableOpacity>

              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ marginRight: 8, fontWeight: '600' }}>
                  {isEnabled ? 'ON' : 'OFF'}
                </Text>

                <Switch
                  value={isEnabled}
                  onValueChange={async (value) => {
                    setIsEnabled(value);

                    if (value) {
                      setPanelMode('visibility');
                      setIsChecked(false);
                      setIsPanelOpen(true);

                      Animated.spring(panelHeight, {
                        toValue: PANEL_EXPANDED_HEIGHT,
                        useNativeDriver: false,
                      }).start();

                    } else {
                      try {
                        setSavingLocation(true);
                        await saveLocation("DISABLED");
                        setHasSavedVisibility(false);
                      } catch (e) {
                        console.log("Disable error:", e);
                      } finally {
                        setSavingLocation(false);
                      }

                      setPanelMode('users');
                      setIsPanelOpen(false);

                      Animated.spring(panelHeight, {
                        toValue: PANEL_COLLAPSED_HEIGHT,
                        useNativeDriver: false,
                      }).start();
                    }
                  }}
                  trackColor={{ false: '#ccc', true: '#07a4f5' }}
                  thumbColor={isEnabled ? '#fff' : '#f4f3f4'}
                />
              </View>
            </View>
          </View>
          <View style={[styles.searchContainer, { backgroundColor: backgroundColorSecondary }]}>
            <Entypo name="magnifying-glass" size={18} color={color} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by Location, User, Name, Followers"
              value={search}
              onChangeText={setSearch}
              placeholderTextColor={color}
            />
          </View>
          {isEnabled && (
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
          )}
        </View>
        <Modal
          visible={showInfoModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowInfoModal(false)}
        >
          <TouchableOpacity
            style={styles.infoOverlay}
            activeOpacity={1}
            onPress={() => setShowInfoModal(false)}
          >
            <View style={styles.infoModal}>
              <Text style={styles.infoTitle}>Location Sharing</Text>
              <Text style={styles.infoText}>
                If you turn on location sharing, your current location will be visible to nearby users based on your selected privacy settings.
              </Text>
            </View>
          </TouchableOpacity>
        </Modal>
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
              <View style={styles.pinContainer}>
                <MaterialIcons name="location-pin" size={60} color="#00A2E8" />
                <Image
                  source={myProfilePic ? { uri: myProfilePic } : Images.profile3d}
                  style={styles.pinProfileImage}
                />
                <Text style={styles.pinUserName} numberOfLines={1}>You</Text>
              </View>
            </Marker>


            {filteredSearch.slice(0, 25).map((user, index) => {
              const latitude = Number(user.latitude);
              const longitude = Number(user.longitude);
              const bgColor = getAvatarColor(user.userName);
              if (isNaN(latitude) || isNaN(longitude)) return null;
              return (
                // <Marker
                //   key={user.userId?.toString() || index.toString()}
                //   coordinate={{ latitude, longitude }}
                //   onPress={() => setSelectedUserId(user.userId)}
                // >
                //   <View style={styles.pinContainer}>
                //     <MaterialIcons name="location-pin" size={60} color="#00A2E8" />
                //     <Image
                //       source={user?.profilePic ? { uri: user.profilePic } : Images.profile3d}
                //       style={styles.pinProfileImage}
                //       onLoad={() => { }}
                //     />
                //     <Text style={styles.pinUserName} numberOfLines={1}>
                //       {user.userName}
                //     </Text>
                //   </View>
                // </Marker>


                <Marker
                  key={user.userId?.toString() || index.toString()}
                  coordinate={{ latitude, longitude }}
                  onPress={() => setSelectedUserId(user.userId)}
                >
                  <View style={styles.pinContainer}>
                    <MaterialIcons name="location-pin" size={60} color="#00A2E8" />

                    {user?.profilePic ? (
                      <Image
                        source={{ uri: user.profilePic }}
                        style={styles.pinProfileImage}
                      />
                    ) : (
                      <View style={[styles.avatarFallback, { backgroundColor: bgColor }]}>
                        <Text style={[styles.avatarText, { color: getTextColor(bgColor) }]}>
                          {user?.userName ? user.userName.charAt(0).toUpperCase() : "U"}
                        </Text>
                      </View>
                    )}
      {user?.userType === 'Industry User' && (
                   
                      <View style={styles.pinRating}>
                        <Text style={styles.pinRatingText}>
                          ⭐ {user?.review?.toFixed(1) || '0.0'}
                        </Text>
                      </View>
                    )}

                    <Text style={styles.pinUserName} numberOfLines={1}>
                      {user.userName}
                    </Text>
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
            <>
              {/* ✅ Filter Bar Always Visible */}
              <View style={styles.filterBar}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {filterOptions.map((item) => (
                    <TouchableOpacity
                      key={item}
                      onPress={() => setSelectedFilter(item)}
                      style={[
                        styles.filterChip,
                        selectedFilter === item && styles.activeFilter,
                      ]}
                    >
                      <Text
                        style={{
                          color: selectedFilter === item ? '#fff' : '#00A2E8',
                          fontWeight: '600',
                        }}
                      >
                        {item}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* ✅ User List or Empty */}
              {filteredSearch?.length > 0 ? (
                <FlatList
                  data={filteredSearch}
                  renderItem={renderItem}
                  keyExtractor={(item, index) =>
                    item.userId?.toString() || index.toString()
                  }
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ paddingBottom: 20 }}
                />
              ) : (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>
                    {selectedFilter === 'All'
                      ? 'No users nearby'
                      : `No ${selectedFilter.toLowerCase()} found`}
                  </Text>
                </View>
              )}
            </>
          )}
          {panelMode === 'visibility' && (
            <ScrollView
              style={{ paddingHorizontal: 20 }}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 30 }}
            >
              {visibilityOptions.map((option) => (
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

              {/* Show checkbox only if visibility NOT already saved */}
              {!hasSavedVisibility && (
                <TouchableOpacity
                  style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 12 }}
                  onPress={() => setIsChecked(prev => !prev)}
                  activeOpacity={0.8}
                >
                  <View style={{
                    width: 20,
                    height: 20,
                    borderRadius: 4,
                    borderWidth: 2,
                    borderColor: '#00A2E8',
                    backgroundColor: isChecked ? '#00A2E8' : 'transparent',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 10,
                  }}>
                    {isChecked && <Ionicons name="checkmark" size={14} color="#fff" />}
                  </View>

                  <Text style={{ fontSize: 15, flex: 1, flexWrap: 'wrap' }}>
                    {'I agree to Location Sharing '}
                    <Text
                      style={{ color: '#00a2e8' }}
                      onPress={() => setShowPrivacyModal(true)}
                    >
                      Privacy Policy
                    </Text>
                    {' and '}
                    <Text
                      style={{ color: '#00a2e8' }}
                      onPress={() => setShowTermsModal(true)}
                    >
                      Terms & Conditions
                    </Text>
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.doneButton}
                onPress={handleDone}
              >
                {savingLocation ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.doneText}>Done</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          )}
        </Animated.View>

        <TouchableOpacity
          style={[styles.backButton, { backgroundColor }]}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={30} color={color} />
        </TouchableOpacity>

        <View style={styles.locationBtnContainer}>
          {isEnabled && (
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
          )}
          <TouchableOpacity
            style={[styles.centerButton, { backgroundColor }]}
            onPress={() => {
              if (!isEnabled) {
                if (Platform.OS === 'android') {
                  ToastAndroid.show(
                    'Please turn on location',
                    ToastAndroid.SHORT
                  );
                } else {
                  alert('Please turn on location');
                }
                return;
              }
              centerMapOnCurrentLocation();
            }}
          >
            <Image source={Images.MapTarget} style={styles.privacyIcon} />
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
};

export default Map;

const styles = StyleSheet.create({
  container: { flex: 1 },
  containertop: { padding: 10, },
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
  avatarFallback: {
    width: 20,
    height: 18,
    borderRadius: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: 12,
    borderWidth: 1,
    borderColor: '#ccc',
  },

  avatarText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  pinRating: {
    position: 'absolute',
    top: 27, 
    backgroundColor: '#000',
    paddingHorizontal: 0.1,
  paddingVertical: 0.5,  
    borderRadius: 4,  
  },

  pinRatingText: {
    color: '#fff',
    fontSize: 7,    
    fontWeight: 'bold',
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  nearToMeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 5,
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
    marginBottom: 5
  },
  title: { fontSize: 28, fontWeight: 'bold', color: '#7e8387' },
  blue: { color: '#07a4f5' },
  locationChip: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: "flex-end",
    borderRadius: 20,
    padding: 2,
  },
  locationText: { marginLeft: 4 },
  searchContainer: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  pinContainer: {
    width: 60,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',

  },
  pinProfileImage: {
    position: 'absolute',
    top: 12,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: "white"
  },
  pinUserName: {
    marginTop: 2,
    fontSize: 10,
    fontWeight: '600',
    color: '#000',
    backgroundColor: '#fff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
    maxWidth: 80,
    textAlign: 'center',
  },
  searchInput: { flex: 1, marginLeft: 8, color: 'black' },
  itemContainer: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    padding: 6,
    borderBottomWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  profileBox: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '70%'
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
    bottom: 5
  },
  ratingText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  image: { width: 50, height: 50, borderRadius: 5, borderWidth: 1, borderColor: "#1f0c0c" },
  name: { fontSize: 16, fontWeight: 'bold' },
  role: { fontSize: 13, color: 'gray' },
  distance: { fontWeight: 'bold', color: '#00a2e8', },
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
    top: '20%',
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
    top: '20%',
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
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  usertype: {
    fontSize: 14,
    fontWeight: "700",
    color: '#07a4f5',
    marginLeft: 85,
  },
  rightControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoModal: {
    width: '80%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    elevation: 10,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
    color: '#07a4f5',
  },
  infoText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  filterBar: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#00A2E8',
    marginRight: 8,
  },
  activeFilter: {
    backgroundColor: '#00A2E8',
  },
});
