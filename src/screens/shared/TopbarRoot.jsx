import { View, Text } from 'react-native';
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Dummy from '.../screens/marketplace/ReadyToPage';
import HelpAndContent from './HelpAndContent';
import TopBar from '.../screens/settings/TopBar';

const Stack = createNativeStackNavigator();

export default function TopbarRoot() {
  return (
      <Stack.Navigator>
        <Stack.Screen name="HelpAndContent" component={HelpAndContent}></Stack.Screen>
        <Stack.Screen name="test" component={Dummy}></Stack.Screen>
      </Stack.Navigator>
  );
}
