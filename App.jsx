// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { useNavigationContainerRef } from '@react-navigation/native';
import { useContext, useEffect } from 'react';

import { NativeModules, PermissionsAndroid, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { Provider } from 'react-redux';
import { View } from './src/components/themed';
import NetworkBanner from './src/legacy/Screens/NetworkBanner';
import Appnavigator from './src/navigation/appnavigator';
import { store } from './src/state/redux/store';
import ThemeProvider, { ThemeContext } from './src/theme/ThemeProvider';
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
  // const navigationRef = useNavigationContainerRef();
  const theme = useContext(ThemeContext)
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

  // useEffect(() => {
  //   const checkForIncomingCall = async () => {
  //     const data = await AsyncStorage.getItem('incomingCallData');
  //     if (data) {
  //       const callData = JSON.parse(data);
  //       await AsyncStorage.removeItem('incomingCallData');
  //       navigationRef.navigate('VideoCallingScreen', {
  //         loginedUsername: callData.userName,
  //         remoteUserId: callData.userId,
  //         userName: callData.userName,
  //         loggedUserId: callData.userId,
  //         channelToken: callData.channelToken,
  //       });
  //     }
  //   };

  //   checkForIncomingCall();
  // }, [navigationRef]);

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          backgroundColor: theme.statusBar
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
  },
});
