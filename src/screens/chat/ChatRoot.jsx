import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import ChatScreenListBuySell from '../../legacy/Screens/ChatScreenListBuySell';
import VideoCallingScreen from '../../screens/chat/VideoCallingScreen';
import ProfileRoot from '../../screens/profile/ProfileRoot';
import VoiceCalling from './../chat/VoiceCalling';
import ChatuserRoot from './ChatUserRoot';
// import AppStatusManager from "../ChtaUsers/ChatProfiles/AppStatusManager";
const Stack = createNativeStackNavigator();

export default function ChatRoot() {
  return (
    <Stack.Navigator initialRouteName="chatuser">
      <Stack.Screen name="chatuser" component={ChatuserRoot} options={{ headerShown: false }} />
      <Stack.Screen name="userprofile" component={ProfileRoot} options={{ headerShown: false }} />
      <Stack.Screen
        name="VideoCallingScreen"
        component={VideoCallingScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="VoiceCalling" component={VoiceCalling} options={{ headerShown: false }} />
      <Stack.Screen
        name="ChatScreenListBuySell"
        component={ChatScreenListBuySell}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
