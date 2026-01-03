// ==================== Tabbar.jsx ====================
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';

import { ThemeContext } from '../theme/ThemeProvider';
import CustomTabBar from './CustomTabbar';
import TopBar from './Topbar';

// Screens
import { Images } from '../constants/assetsImports';
import AuditionRoot from '../screens/auditions/AuditionRoot';
import ChatuserRoot from '../screens/chat/ChatUserRoot';
import HomeRoot from '../screens/home/HomeRoot';
import SearchRoot from '../screens/marketplace/SearchRoot';
import ProfileRoot from '../screens/profile/ProfileRoot';

const Tab = createBottomTabNavigator();

// Tab configuration - easy to maintain and extend
const TAB_CONFIG = [
  {
    name: 'Home',
    component: HomeRoot,
    icon: Images.home3dlight,
    showLabel: false
  },
  {
    name: 'Chat',
    component: ChatuserRoot,
    icon: Images.chaticonlight,
    showLabel: false
  },
  {
    name: 'Search',
    component: SearchRoot,
    icon: Images.Allsearch3dlight,
    showLabel: false
  },
  {
    name: 'Audition',
    component: AuditionRoot,
    icon: Images.Audition3dlight,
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
  const { backgroundColor } = React.useContext(ThemeContext);

  return (
    <PaperProvider>
      <View style={[styles.container, { backgroundColor }]}>
        <TopBar />
        <View style={styles.content}>
          <BottomBar />
        </View>
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});
