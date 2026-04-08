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
import MaterialIcons from '@react-native-vector-icons/material-icons';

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
    {/* LEFT */}
    <View style={styles.leftSection}>
      <PlusIcon />
    </View>

    {/* CENTER */}
    <View style={styles.centerSection}>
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

    {/* RIGHT */}
    <View style={styles.rightSection}>
      <TouchableOpacity style={styles.iconButton} onPress={handleSearchPress}>
       <MaterialIcons name="search" size={30} color="#03a9f4" />
      </TouchableOpacity>

      <TouchableOpacity style={styles.iconButton} onPress={handleNotificationPress}>
        <NotificationBadge count={unseenCount} />
        <MaterialIcons name="notifications" size={30} color="#03a9f4" />
      </TouchableOpacity>
    </View>
  </View>
);
};

const styles = StyleSheet.create({
 topBar: {
  flexDirection: 'row',
  alignItems: 'center',   // 🔥 vertical center
  justifyContent: 'space-between',
  paddingHorizontal: 12,
  paddingVertical: 1,     // 🔥 reduced height
},

leftSection: {
  justifyContent: 'center',
  width: 36,
  height: 35,
  alignItems: 'center',
},

centerSection: {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
},

rightSection: {
  flexDirection: 'row',
  alignItems: 'center',
},

logo: {
  height: 35,   // 🔥 reduced
  width: 150,
},

userRow: {
  flexDirection: 'row',
  alignItems: 'center',
  marginTop: 1,
},

userTypeText: {
  color: '#07a4f5',
  fontSize: 11,
  fontWeight: '600',
  paddingLeft: 10,

},

ratingContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  marginLeft: 4,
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

iconButton: {
  width: 36,
  height: 36,
  alignItems: 'center',
  justifyContent: 'center',
},
});

export default React.memo(TopBar);
