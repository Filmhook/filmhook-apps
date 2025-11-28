import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Chatinputscreen from './InboxRoot';
import ProfileRoot from '../.../screens/profile/ProfileMain/ProfileRoot';
import ChatScreen from '../../ChatScreen';
import ChatuserRoot from './ChatUserRoot';
import VideoCallingScreen from '../VideoCallingScreen';
import VoiceCalling from '../VoiceCalling';
import ChatScreenListBuySell from '../../ChatScreenListBuySell';
// import AppStatusManager from "../ChtaUsers/ChatProfiles/AppStatusManager";
const Stack = createNativeStackNavigator();

export default function ChatRoot() {
  return (
    <Stack.Navigator initialRouteName="chatuser">
      <Stack.Screen name="chatuser" component={ChatuserRoot} options={{ headerShown: false }} />
      <Stack.Screen name="chatinbox" component={Chatinputscreen} options={{ headerShown: false }} />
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
