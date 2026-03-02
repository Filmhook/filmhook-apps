// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { useNavigationContainerRef } from '@react-navigation/native';
import { useCallback, useEffect, useRef } from 'react';
import { NativeModules, PermissionsAndroid, StyleSheet, Text, TextInput, View } from 'react-native';
import GetLocation from 'react-native-get-location';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { Provider } from 'react-redux';
import privateAPI from './src/api/privateAPI';
import NetworkBanner from './src/legacy/Screens/NetworkBanner';
import Appnavigator from './src/navigation/appnavigator';
import { store } from './src/state/redux/store';
import ThemeProvider from './src/theme/ThemeProvider';
import { getUserId } from './src/utils/utils';
// import { app, db, auth } from './FirebaseConfig';

export default function App() {
  const requestAppPermission = async () => {
    try {
      await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
      await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
      await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
      await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE);
      await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CALL_PHONE);
      await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE);
    } catch (err) {
      console.warn(err);
    }
  };

  useEffect(() => {
    requestAppPermission();
  }, []);

  // Disable globally
  if (Text.defaultProps == null) Text.defaultProps = {};
  Text.defaultProps.allowFontScaling = false;

  if (TextInput.defaultProps == null) TextInput.defaultProps = {};
  TextInput.defaultProps.allowFontScaling = false;

  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <ThemeProvider>
          <MainApp />
        </ThemeProvider>
      </Provider>
    </SafeAreaProvider>
  );
}

const MainApp = () => {

  const insets = useSafeAreaInsets();
  useEffect(() => {
    const { ShareIntent } = NativeModules;

    if (ShareIntent?.getSharedData) {
      ShareIntent.getSharedData()
        .then(data => {
          console.log('📨 Shared Data:', data);
        })
        .catch(err => console.warn('❌ Error in ShareIntent:', err));
    } else {
      console.warn('❌ ShareIntent native module not found.');
    }
  }, []);
  const visibilityRef = useRef(null);
  console.log("visibilityRef", visibilityRef.current);
  const watchId = useRef(null);
  const lastLocationRef = useRef(null);
  const startWatchingLocation = useCallback(() => {
    watchId.current = setInterval(async () => {
      try {
        const location = await GetLocation.getCurrentPosition({
          enableHighAccuracy: true,
          timeout: 60000,
        });

        const { latitude, longitude } = location;

        if (!lastLocationRef.current) {
          lastLocationRef.current = { latitude, longitude };
          saveLocationToBackend(latitude, longitude);
          return;
        }

        const distance = getDistance(
          lastLocationRef.current.latitude,
          lastLocationRef.current.longitude,
          latitude,
          longitude
        );

        if (distance > 100) {
          lastLocationRef.current = { latitude, longitude };
          saveLocationToBackend(latitude, longitude);
        }

      } catch (error) {
        console.log("Location error:", error);
      }
    }, 10000);
  }, []);
  useEffect(() => {
    const initLocation = async () => {
      try {
        const userId = await getUserId();

        const res = await privateAPI.get(
          `/user/nearby?pageNo=0&pageSize=10&userId=${userId}`
        );

        const users = res.data;

        if (!users || users.length === 0) return;

        const loggedUser = users[0];

        if (
          loggedUser.latitude == null ||
          loggedUser.longitude == null
        ) {
          console.log("Lat/Lng null → Skip save API");
          return;
        }

        if (
          loggedUser.visbility == null ||
          loggedUser.visbility === "DISABLED"
        ) {
          console.log("Visibility disabled → Skip save API");
          return;
        }

        visibilityRef.current = loggedUser.visbility;
        startWatchingLocation();

      } catch (error) {
        console.log("Nearby API error:", error);
      }
    };

    initLocation();

    return () => {
      if (watchId.current) {
        clearInterval(watchId.current);
      }
    };
  }, [startWatchingLocation]);

  const saveLocationToBackend = async (latitude, longitude) => {
    try {
      const userId = await getUserId();

      const payload = {
        userId,
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        address: "Auto Updated",
        locationName: "Current Location",
        landMark: "N/A",
        visibility: visibilityRef.current 
      };

      const response = await privateAPI.post('/user/saveLocation', payload);

      console.log("Location saved:", response.data);

    } catch (error) {
      console.log("Save location error:", error.response?.data || error);
    }
  };
  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) *
      Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };


  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      <NetworkBanner />
      <Appnavigator />
      <Toast />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#00a2e8',
  },
});
