import React, { useState, useRef, useEffect, useContext } from 'react';
import { View, TouchableOpacity, StyleSheet, Image, Text } from 'react-native';
import { NavigationContainer, CommonActions } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BottomNavigation, Provider as PaperProvider } from 'react-native-paper';
// import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import * as Animatable from 'react-native-animatable';
import { ThemeContext } from '../theme/ThemeProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import eventEmitter from './EventEmitter';

// Import your screens here
import HomeRoot from '../screens/home/HomeRoot';
import ChatRoot from '../screens/chat/ChatRoot/ChatRoot';
import AuditionRoot from '../screens/auditions/AuditionRoot';
import SearchRoot from '../screens/marketplace/SearchRoot';
import ProfileRoot from '../screens/profile/ProfileMain/ProfileRoot';
import { Images } from '../../src/constants/assetsImports';
import privateAPI from '../api/privateAPI';

const Tab = createBottomTabNavigator();

function TopBar() {
  const { backgroundColor, color } = useContext(ThemeContext);
  const [userType, setUserType] = useState('');
  const [unseenCount, setUnseenCount] = useState(0);

  useEffect(() => {
    const getUserType = async () => {
      try {
        const value = await AsyncStorage.getItem('userType');
        if (value) {
          const capitalized = value.charAt(0).toUpperCase() + value.slice(1);
          setUserType(capitalized);
        }
      } catch (e) {
        console.error('Error getting userType:', e);
      }
    };
    getUserType();
  }, []);

  const fetchUnseenCount = async () => {
    try {
      const response = await privateAPI.get('/chat/getInAppNotification?page=0&size=20');
      const count = response?.data?.data?.unseenCount ?? 0;
      setUnseenCount(count);
    } catch (error) {
      console.error('Error fetching unseenCount:', error);
    }
  };

  useEffect(() => {
    fetchUnseenCount();
  }, []);

  const style = StyleSheet.create({
    topBar: {
      backgroundColor,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 10,
      height: 60,
    },
    userTypeText: {
      color,
      fontWeight: 'bold',
      marginTop: 4,
      fontSize: 16,
    },
    iconTouchable: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'white',
      justifyContent: 'center',
      alignItems: 'center',
      marginHorizontal: 5,
      elevation: 3,
    },
    notificationBadge: {
      position: 'absolute',
      right: -6,
      top: -4,
      backgroundColor: 'red',
      borderRadius: 10,
      minWidth: 18,
      height: 18,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 4,
      zIndex: 10,
    },
    notificationBadgeText: {
      color: 'white',
      fontWeight: '600',
      fontSize: 12,
    },
  });

  const navigation = useContext(NavigationContainer)?.navigation;

  return (
    <View style={style.topBar}>
      <View style={{ flexDirection: 'column' }}>
        <Image
          source={Images.Film_hook_old}
          style={{ width: 140, height: 30 }}
          resizeMode="contain"
        />
        <MaterialIcons name="account" size={20} color={color} />
        <View>
          <Text style={style.userTypeText}>{userType}</Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <TouchableOpacity
          style={style.iconTouchable}
          onPress={() => navigation?.navigate('SearchScreen')}
        >
          <MaterialIcons name="magnify" size={24} color="#3f48cc" />
        </TouchableOpacity>

        <TouchableOpacity
          style={style.iconTouchable}
          onPress={() => navigation?.navigate('NotificationScreen')}
        >
          <MaterialIcons name="bell-outline" size={26} color="#3f48cc" />
          {unseenCount > 0 && (
            <View style={style.notificationBadge}>
              <Text style={style.notificationBadgeText}>{unseenCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Add PlusIcon and Modal toggling as you had before here */}
      </View>
    </View>
  );
}

function CustomTabBar({ state, descriptors, navigation }) {
  const { backgroundColor, color, borderColor } = useContext(ThemeContext);
  const [filePath, setFilePath] = useState(undefined);

  useEffect(() => {
    // Fetch profile picture once userId is available
    const fetchProfilePicture = async () => {
      try {
        const id = await AsyncStorage.getItem('userId');
        if (id) {
          const response = await privateAPI.post('/user/getProfilePic', { userId: Number(id) });
          const filePathFromApi = response?.data?.data?.filePath ?? null;
          setFilePath(filePathFromApi);
        }
      } catch (error) {
        console.error('Error fetching profile picture:', error);
        setFilePath(null);
      }
    };
    fetchProfilePicture();

    // Listen to profile pic update events
    const handleProfilePicUpdate = newPic => setFilePath(newPic);
    eventEmitter.on('updateProfilePic', handleProfilePicUpdate);

    return () => eventEmitter.removeListener('updateProfilePic', handleProfilePicUpdate);
  }, []);

  // Animation refs for icons (optional)
  const animationRefs = useRef([]);

  const handleTabPress = (route, index) => {
    navigation.dispatch(CommonActions.navigate({ name: route.name, merge: true }));

    if (animationRefs.current[index]) {
      animationRefs.current[index].pulse(800);
    }
  };

  return (
    <BottomNavigation.Bar
      navigationState={state}
      onTabPress={({ route }) => {
        const index = state.routes.findIndex(r => r.key === route.key);
        if (index !== -1) handleTabPress(route, index);
      }}
      getLabelText={({ route }) => descriptors[route.key].options.tabBarLabel ?? route.name}
      renderIcon={({ route, focused, color }) => {
        // For User Profile show image, else icon
        if (route.name === 'User Profile') {
          return (
            <TouchableOpacity>
              <Animatable.Image
                ref={ref => (animationRefs.current[state.index] = ref)}
                source={filePath ? { uri: filePath } : Images.profile3d}
                style={[
                  {
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    borderWidth: focused ? 2 : 0,
                    borderColor: focused ? 'black' : 'transparent',
                  },
                ]}
              />
            </TouchableOpacity>
          );
        }
        const iconName = descriptors[route.key].options.tabBarIconName;
        return (
          <Animatable.View ref={ref => (animationRefs.current[state.index] = ref)}>
            <MaterialIcons name={iconName} size={28} color={color} />
          </Animatable.View>
        );
      }}
      activeColor={color}
      inactiveColor={'gray'}
      style={{
        backgroundColor,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
      }}
    />
  );
}

export default function Tabbar() {
  return (
    <PaperProvider>
      <TopBar />
      <Tab.Navigator
        tabBar={props => <CustomTabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
        <Tab.Screen name="Home" component={HomeRoot} options={{ tabBarIconName: 'home' }} />
        <Tab.Screen name="Chat" component={ChatRoot} options={{ tabBarIconName: 'chat' }} />
        <Tab.Screen
          name="Search"
          component={SearchRoot}
          options={{ tabBarIconName: 'magnify' }}
        />
        <Tab.Screen
          name="Audition"
          component={AuditionRoot}
          options={{ tabBarIconName: 'microphone' }}
        />
        <Tab.Screen
          name="User Profile"
          component={ProfileRoot}
          options={{ tabBarIconName: 'account' }}
        />
      </Tab.Navigator>
    </PaperProvider>
  );
}
