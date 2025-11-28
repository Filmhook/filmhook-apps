import { createMaterialBottomTabNavigator } from '@react-navigation/material-bottom-tabs';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import privateAPI from '../api/privateAPI';
import * as Animatable from 'react-native-animatable';

import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';

// Import screens
import HomeRoot from '../screens/home/HomeRoot';
import ChatRoot from '../screens/chat/ChatRoot/ChatRoot';
import AuditionRoot from '../screens/auditions/AuditionRoot';
import SearchRoot from '../screens/marketplace/SearchRoot';
import ProfileRoot from '../screens/profile/ProfileMain/ProfileRoot';
import ProfileModalRoot from '../screens/settings/PlusModel';
import { getToken } from 'firebase/installations';
import handleincomingvideoCall, { NotifeecancelAllNotification } from '../../notification';

import eventEmitter from './EventEmitter';
import { Images } from '../../src/constants/assetsImports';

const Tab = createMaterialBottomTabNavigator();

function BottomBar({ setActiveTab }) {
  const [profilepic, setProfilepic] = useState(undefined);
  const { backgroundColor, color } = useContext(ThemeContext); // Access theme colors

  useEffect(() => {
    const fetchProfilePic = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        if (userId) {
          const response = await privateAPI.post('/user/getProfilePic', { userId });
          const data = response.data;
          if (data.status === 1 && data.data?.filePath) {
            setProfilepic(data.data.filePath);
          } else {
            setProfilepic(null); // No profile picture available
          }
        }
      } catch (error) {
        console.error('Error fetching profile picture:', error);
      }
    };

    fetchProfilePic();

    // Listen for profile picture update events
    eventEmitter.on('updateProfilePic', newProfilePic => {
      console.log('Profile picture updated:', newProfilePic);
      setProfilepic(newProfilePic);
    });

    return () => {
      eventEmitter.removeListener('updateProfilePic', newProfilePic => {
        setProfilepic(newProfilePic);
      });
    };
  }, [profilepic]);

  const handleTabPress = (tabName, viewRef) => {
    setActiveTab(tabName);

    // Animate the background color change
    backgroundColor.value = withTiming(tabName === 'Home' ? 'white' : 'lightgray', {
      duration: 500,
    });

    if (viewRef && viewRef.current) {
      viewRef.current.animate(
        {
          0: { scale: 0.8, rotate: '0deg', opacity: 0.7 },
          0.3: { scale: 1.2, rotate: '10deg', opacity: 1 },
          0.6: { scale: 1.1, rotate: '-10deg', opacity: 1 },
          1: { scale: 1, rotate: '0deg', opacity: 1 },
        },
        600,
      );
    }
  };

  // Animated style for the tab bar
  const animatedBarStyle = useAnimatedStyle(() => ({
    backgroundColor: backgroundColor.value,
  }));

  return (
    <Tab.Navigator
      initialRouteName="Home"
      activeColor="black"
      barStyle={[styles.tabBar, animatedBarStyle]} // Apply animated background color
      backBehavior="order"
      shifting={true}
    >
      {[
        {
          name: 'Home',
          component: HomeRoot,
          icon: Images.home3dlight,
        },
        {
          name: 'Chat',
          component: ChatRoot,
          icon: Images.chaticonlight,
        },
        {
          name: 'Search',
          component: SearchRoot,
          icon: Images.Allsearch3dlight,
        },
        {
          name: 'Audition',
          component: AuditionRoot,
          icon: Images.Audition3dlight,
        },
      ].map(({ name, component, icon }) => {
        const viewRef = useRef(null);
        return (
          <Tab.Screen
            key={name}
            name={name}
            component={component}
            listeners={{
              tabPress: () => handleTabPress(name, viewRef),
            }}
            options={{
              tabBarLabel: false,
              tabBarIcon: ({ focused }) => (
                <View style={[styles.tabIconContainer, focused && styles.focusedTab]}>
                  <Animatable.Image
                    ref={viewRef}
                    animation={focused ? 'pulse' : undefined}
                    style={[styles.tabIcon, focused && styles.activeIcon]}
                    source={icon}
                    resizeMode="stretch"
                    duration={500}
                  />
                  {focused && <View style={styles.underline} />}
                </View>
              ),
            }}
          />
        );
      })}

      <Tab.Screen
        name="User Profile"
        component={ProfileRoot}
        listeners={{
          tabPress: () => handleTabPress('User Profile', null),
        }}
        options={{
          tabBarLabel: false,
          tabBarIcon: ({ focused }) => (
            <View style={[styles.tabIconContainer, focused && styles.focusedTab]}>
              <TouchableOpacity
                style={[
                  styles.profileContainer,
                  profilepic === undefined && { backgroundColor: '#ccc' }, // Show gray background only while loading
                ]}
              >
                {profilepic !== undefined && (
                  <Animatable.Image
                    source={
                      profilepic
                        ? { uri: profilepic } // Show user's profile picture
                        : Images.profile3d // Fallback image
                    }
                    style={[styles.profileImage, focused && styles.activeProfile]}
                    resizeMode="stretch"
                  />
                )}
              </TouchableOpacity>
              {focused && <View style={styles.underline} />}
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: responsiveHeight(7.5),
    backgroundColor: 'white',
  },
  tabIconContainer: {
    width: responsiveWidth(15.5),
    height: responsiveHeight(6),
    alignItems: 'center',
    bottom: responsiveHeight(1),
  },
  focusedTab: {
    backgroundColor: 'gray',
    borderRadius: responsiveWidth(2),
  },
  tabIcon: {
    width: responsiveWidth(11),
    height: responsiveHeight(5.3),
    borderWidth: 1,
  },
  activeIcon: {
    tintColor: 'black',
    transform: [{ scale: 1.2 }],
  },
  underline: {
    width: responsiveWidth(9),
    height: 2,
    backgroundColor: 'blue',
    position: 'absolute',
    bottom: 0,
  },
  profileContainer: {
    width: responsiveHeight(5.6),
    height: responsiveHeight(5),
    borderRadius: responsiveHeight(1.2),
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: responsiveHeight(1.2),
  },
  activeProfile: {
    borderColor: 'black',
    borderWidth: 2,
  },
});
