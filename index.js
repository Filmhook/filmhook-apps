import 'react-native-gesture-handler';
import 'react-native-reanimated'; // MUST BE FIRST

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

// Firebase
import { getApp } from '@react-native-firebase/app';
import { getMessaging, setBackgroundMessageHandler } from '@react-native-firebase/messaging';

const app = getApp();
const messaging = getMessaging(app);

setBackgroundMessageHandler(messaging, async remoteMessage => {
  console.log('📥 Background message:', remoteMessage);
});

AppRegistry.registerComponent(appName, () => App);

if (!__DEV__) {
  console.log = () => {};
  console.warn = () => {};
  console.error = () => {};
}