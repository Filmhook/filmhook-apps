/**
 * @format
 */
import 'fast-text-encoding';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

// ✅ Modular API imports
import { getApp } from '@react-native-firebase/app';
import { getMessaging, setBackgroundMessageHandler } from '@react-native-firebase/messaging';

// ✅ Get default Firebase app
const app = getApp();

// ✅ Get messaging instance
const messaging = getMessaging(app);

// ✅ Background message handler (MODULAR – no warning)
setBackgroundMessageHandler(messaging, async remoteMessage => {
  console.log('📥 Background message:', remoteMessage);
});

// ✅ Register app
AppRegistry.registerComponent(appName, () => App);
