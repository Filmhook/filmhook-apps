import FontAwesome from '@react-native-vector-icons/fontawesome';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback } from 'react';
import { Image, StyleSheet } from 'react-native';
import { Text, TouchableOpacity, View } from '../components/themed';
import { Images } from '../constants/assetsImports';
import { useNotifications } from '../hooks/useNotifications';
import { useUserProfile } from '../hooks/useUserProfile';
import PlusIcon from '../legacy/Screens/PlusIcon';
import NotificationBadge from './NotificationBadge';

const TopBar = () => {
  const navigation = useNavigation();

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
    <View style={styles.topBar}>
      <View style={styles.sideContainer}>
        <PlusIcon />
      </View>
      <View style={styles.centerAbsolute}>
        <Image
          style={styles.logo}
          source={Images.Film_hook_old}
          resizeMode="contain"
        />

        <View style={styles.userRow}>
          <Text style={styles.userTypeText}>{userType}</Text>

          {userType?.trim() !== 'Public User' && Number(adminRating) > 0 && (
            <View style={styles.ratingContainer}>
              <Text style={styles.ratingText}>
                {Number(adminRating).toFixed(1)}
              </Text>
              <Image
                source={Images.star}
                style={styles.star}
                resizeMode="cover"
              />
            </View>
          )}
        </View>
      </View>

      {/* RIGHT ICONS */}
      <View style={styles.rightSection}>
        <TouchableOpacity style={styles.iconButton} onPress={handleSearchPress}>
          <FontAwesome name="search" size={20} color="#00a2e8" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.iconButton} onPress={handleNotificationPress}>
          <NotificationBadge count={unseenCount} />
          <Ionicons name="notifications-outline" size={24} color="#00a2e8" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingTop: 20
  },

  centerAbsolute: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 0,
  },

  sideContainer: {
    width: "10%",
    alignItems: 'flex-start',
    zIndex: 1,
  },

  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    zIndex: 1,
  },
  logo: {
    height: 50,
    width: "100%",
  },

  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginLeft: 5,
    marginBottom:5
  },

  userTypeText: {
    color: '#07a4f5',
    fontSize: 12,
    fontWeight: '600',
  },

  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  ratingText: {
    fontSize: 12,
    fontWeight: '600',
  },
  star: {
    width: 10,
    height: 10,
    marginLeft: 2,
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#d1cfcf',
  },
});

export default React.memo(TopBar);
