import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import profilepicfullview from './profilepicfullview';
const Stack = createNativeStackNavigator();
export default function UserProfileRoot() {
  return (
      <Stack.Navigator>
        {/* <Stack.Screen component={profilepicfullview} name='profilepicfullview' options={{headerShown:false}}/> */}
      </Stack.Navigator>
  );
}

const styles = StyleSheet.create({});
