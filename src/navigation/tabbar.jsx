// ==================== Tabbar.jsx ====================
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';

import CustomTabBar from './CustomTabbar';
import TopBar from './Topbar';

// Screens
import { Images } from '../constants/assetsImports';
import SearchRoot from '../screens/allSearch/SearchRoot';
import AuditionRoot from '../screens/auditions/AuditionRoot';
import ChatuserRoot from '../screens/chat/ChatUserRoot';
import HomeRoot from '../screens/home/HomeRoot';
import ProfileRoot from '../screens/profile/ProfileRoot';

const Tab = createBottomTabNavigator();

// Tab configuration - easy to maintain and extend
const TAB_CONFIG = [
  {
    name: 'Home',
    component: HomeRoot,
    icon: Images.home3dlight,          // unselected
    iconFocused: Images.home3dlightselected, // selected
    showLabel: false
  },
  {
    name: 'Chat',
    component: ChatuserRoot,
    icon: Images.chaticonlight,          // unselected
    iconFocused: Images.chaticonlightselected, // selected
    showLabel: false
  },
  {
    name: 'Search',
    component: SearchRoot,
    icon: Images.Allsearch3dlight,          // unselected
    iconFocused: Images.Allsearch3dlightselected, // selected
    showLabel: false
  },
  {
    name: 'Audition',
    component: AuditionRoot,
     icon: Images.Audition3dlight,          // unselected
    iconFocused: Images.Audition3dlightselected, // selected
    showLabel: false
  },
  {
    name: 'ProfileRoot',
    component: ProfileRoot,
    icon: Images.profile3d,
    showLabel: false,
    isProfile: true
  },
];

const renderTabBar = (props) => <CustomTabBar {...props} tabConfig={TAB_CONFIG} />;

function BottomBar() {

  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={renderTabBar}
      backBehavior='order'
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
          options={{ tabBarLabel: tab.showLabel ? tab.name : '' }}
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
    backgroundColor: "white"
  },
});