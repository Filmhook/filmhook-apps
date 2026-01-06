import AuditionRoot from '.../screens/auditions/AuditionRoot';
import HomeRoot from '.../screens/home/HomeRoot';
import { createMaterialBottomTabNavigator } from '@react-navigation/material-bottom-tabs';
import { Image } from 'react-native';
import ProfileRoot from '../screens/profile/ProfileRoot';
//import ChatRoot from '.../screens/chat/ChatRoot';
import SearchRoot from '.../screens/marketplace/SearchRoot';

import SignUpRoot from '.../screens/auth/SignUp/signUpRoot';
import { Images } from '../../constants/assetsImports';

const Tab = createMaterialBottomTabNavigator();
export default function BottomBar() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      activeColor="blue"
      inactiveColor="black"
      barStyle={{ backgroundColor: 'white' }}
      backBehavior="order "
      style={{ top: 10 }}
    >
      <Tab.Screen
        name="Home"
        component={HomeRoot}
        options={{
          // tabBarLabel:false,
          tabBarIcon: ({ focused: boolean, color: string }) => {
            return (
              <Image
                style={{
                  width: 30,
                  height: 30,
                  bottom: 4,
                  top: 0,
                  alignSelf: 'center',
                  padding: 5,
                }}
                source={Images.Home}
              />
            );
          },
        }}
      />
      <Tab.Screen
        name="Chat"
        component={SignUpRoot}
        options={{
          // tabBarLabel:false,
          tabBarIcon: ({ focused: boolean, color: string }) => {
            return (
              <Image
                style={{
                  width: 30,
                  height: 30,
                  bottom: 4,
                  top: 0,
                  alignSelf: 'center',
                  padding: 5,
                }}
                source={Images.chatNew}
              />
            );
          },
        }}
      />
      <Tab.Screen
        name="Search"
        component={SearchRoot}
        options={{
          // tabBarLabel:false,
          tabBarIcon: ({ focused: boolean, color: string }) => {
            return (
              <Image
                style={{
                  width: 30,
                  height: 30,
                  bottom: 4,
                  top: 0,
                  alignSelf: 'center',
                  padding: 5,
                }}
                source={Images.search_icon}
              />
            );
          },
        }}
      />
      <Tab.Screen
        name="Audition"
        component={AuditionRoot}
        options={{
          // tabBarLabel:false,
          tabBarIcon: ({ focused: boolean, color: string }) => {
            return (
              <Image
                style={{
                  width: 30,
                  height: 30,
                  bottom: 4,
                  top: 0,
                  alignSelf: 'center',
                  padding: 5,
                }}
                source={Images.Filmhook_Audition}
              />
            );
          },
        }}
      />

      <Tab.Screen
        name="User Profile"
        component={ProfileRoot}
        options={{
          // tabBarLabel:false,
          tabBarIcon: ({ focused: boolean, color: string }) => {
            return (
              <Image
                style={{
                  width: 30,
                  height: 30,
                  bottom: 4,
                  top: 0,
                  alignSelf: 'center',
                  padding: 5,
                }}
                source={Images.Filmhook_UserProfile}
              />
            );
          },
        }}
      />
    </Tab.Navigator>
  );
}
