// ==================== Tabbar.jsx ====================
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';

import CustomTabBar from './CustomTabbar';
import TopBar from './Topbar';

// Screens
import SearchRoot from '../screens/allSearch/SearchRoot';
import AuditionRoot from '../screens/auditions/AuditionRoot';
import ChatuserRoot from '../screens/chat/ChatUserRoot';
import HomeRoot from '../screens/home/HomeRoot';
import ProfileRoot from '../screens/profile/ProfileRoot';


const Tab = createBottomTabNavigator();

// ✅ DO NOT use theme here
const TAB_CONFIG = [
  {
    name: 'Home',
    component: HomeRoot,
    iconKey: 'homeicon',
  },
  {
    name: 'Chat',
    component: ChatuserRoot,
    iconKey: 'chaticon',
  },
  {
    name: 'Search',
    component: SearchRoot,
    iconKey: 'searchicon',
  },
  {
    name: 'Audition',
    component: AuditionRoot,
    iconKey: 'auditionicon',
  },
  {
    name: 'ProfileRoot',
    component: ProfileRoot,
    iconKey: 'profileicon',
    isProfile: true,
  },
];

function BottomBar() {

  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={(props) => (
        <CustomTabBar
          {...props}
          tabConfig={TAB_CONFIG}
        />
      )}
      backBehavior="order"
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
      }}
    >
      {TAB_CONFIG.map((tab) => (
        <Tab.Screen
          key={tab.name}
          name={tab.name}
          component={tab.component}
        />
      ))}
    </Tab.Navigator>
  );
}

export default function Tabbar() {
  return (
    <PaperProvider>
      <View style={styles.container}>
        <TopBar />
        <BottomBar />
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});