import FontAwesome from '@react-native-vector-icons/fontawesome';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useContext } from 'react';
import { Image, StyleSheet } from 'react-native';
import { Text, TouchableOpacity, View } from '../components/themed';
import { Images } from '../constants/assetsImports';
import { useNotifications } from '../hooks/useNotifications';
import { useUserProfile } from '../hooks/useUserProfile';
import PlusIcon from '../legacy/Screens/PlusIcon';
import { ThemeContext } from '../theme/ThemeProvider';
import NotificationBadge from './NotificationBadge';
import MaterialIcons from '@react-native-vector-icons/material-icons';

const TopBar = () => {
  const navigation = useNavigation();
  const theme = useContext(ThemeContext);
  const { userType, adminRating } = useUserProfile();
  const { unseenCount, refreshCount } = useNotifications();
  const handleSearchPress = useCallback(() => {
    navigation.navigate('SearchScreen');
  }, [navigation]);

  const handleNotificationPress = useCallback(() => {
    navigation.navigate('NotificationScreen', {
      refreshUnseen: refreshCount,
    });
  }, [navigation, refreshCount]);


  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
      {/* LEFT */}
      <View style={styles.left}>
        <PlusIcon />
      </View>

      {/* CENTER */}
      <View style={styles.center}>
        <Image
          source={Images.Film_hook_old}
          style={styles.logo}
          resizeMode="contain"
        />

        <View style={styles.userRow}>
          <Text style={styles.userType}>{userType}</Text>

          {userType?.trim() !== 'Public User' && Number(adminRating) > 0 && (
            <View style={styles.rating}>
              <Text style={styles.ratingText}>
                {Number(adminRating).toFixed(1)}
              </Text>
              <Image source={Images.star} style={styles.star} />
            </View>
          )}
        </View>
      </View>

      {/* RIGHT */}
      <View style={styles.right}>
        <TouchableOpacity onPress={handleSearchPress} style={styles.iconBtn}>
          <FontAwesome name="search" size={20} color="#00a2e8" />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleNotificationPress} style={styles.iconBtn}>
          <NotificationBadge count={unseenCount} />
          <Ionicons name="notifications-outline" size={24} color="#00a2e8" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 60,
    paddingHorizontal: 10,
    // backgroundColor: '#fff',
  },

  left: {
    width: 60,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  right: {
    width: 90,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  logo: {
    width: 140,
    height: 35,
  },

  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },

  userType: {
    fontSize: 11,
    color: '#07a4f5',
    fontWeight: '600',
  },

  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 5,
  },

  ratingText: {
    fontSize: 11,
    fontWeight: '600',
  },

  star: {
    width: 10,
    height: 10,
    marginLeft: 2,
  },

  iconBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
});
export default React.memo(TopBar);
