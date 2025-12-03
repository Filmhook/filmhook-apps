// ==================== components/TopBar.jsx ====================
import FontAwesome from '@react-native-vector-icons/fontawesome';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useContext } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';

import { Images } from '../constants/assetsImports';
import { useNotifications } from '../hooks/useNotifications';
import { useUserProfile } from '../hooks/useUserProfile';
import PlusIcon from '../legacy/Screens/PlusIcon';
import { ThemeContext } from '../theme/ThemeProvider';
import NotificationBadge from './NotificationBadge';

const TopBar = () => {
  const { backgroundColor } = useContext(ThemeContext);
  const navigation = useNavigation();
  
  const { userType } = useUserProfile();
  const { unseenCount, refreshCount } = useNotifications();

  const handleSearchPress = useCallback(() => {
    navigation.navigate('SearchScreen');
  }, [navigation]);

  const handleNotificationPress = useCallback(() => {
    navigation.navigate('NotificationScreen', {
      refreshUnseen: refreshCount,
    });
  }, [navigation, refreshCount]);

  const displayUserType = userType === "Public User" ? "Public User" : "Industry User";

  return (
    <View style={[styles.topBar, { backgroundColor }]}>
      <View style={styles.leftSection}>
        <Image
          style={styles.logo}
          source={Images.Film_hook_old}
          resizeMode="cover"
        />
        <Text style={styles.userTypeText}>{displayUserType}</Text>
      </View>

      <View style={styles.rightSection}>
        <TouchableOpacity style={styles.iconButton} onPress={handleSearchPress}>
          <FontAwesome name="search" size={22} color="#3f48cc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.iconButton} onPress={handleNotificationPress}>
          <NotificationBadge count={unseenCount} />
          <Ionicons name="notifications-outline" size={30} color="#3f48cc" />
        </TouchableOpacity>

        <PlusIcon />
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
    height: responsiveHeight(8),
  },
  leftSection: {
    flexDirection: 'column',
  },
  logo: {
    height: responsiveHeight(5),
    width: responsiveWidth(45),
  },
  userTypeText: {
    color: '#00a2e8',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right',
    marginTop: 4,
  },
  rightSection: {
    width: responsiveWidth(33),
    height: responsiveHeight(7),
    flexDirection: 'row',
    columnGap: responsiveWidth(3),
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconButton: {
    width: responsiveWidth(9),
    height: responsiveWidth(9),
    borderRadius: responsiveWidth(9),
    elevation: 10,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default React.memo(TopBar);
