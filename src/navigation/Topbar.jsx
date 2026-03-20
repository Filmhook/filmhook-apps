import FontAwesome from '@react-native-vector-icons/fontawesome';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useContext } from 'react';
import { Image, StyleSheet } from 'react-native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { Text, TouchableOpacity, View } from '../components/themed';
import { Images } from '../constants/assetsImports';
import { useNotifications } from '../hooks/useNotifications';
import { useUserProfile } from '../hooks/useUserProfile';
import PlusIcon from '../legacy/Screens/PlusIcon';
import { ThemeContext } from '../theme/ThemeProvider';
import NotificationBadge from './NotificationBadge';

const TopBar = () => {
  const navigation = useNavigation();
  const theme = useContext(ThemeContext);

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


  return (
    <View style={styles.topBar}>
      <PlusIcon />
      <View style={styles.leftSection}>
        <Image
          style={styles.logo}
          source={Images.Film_hook_old}
          resizeMode="contain"
        />
        <Text style={styles.userTypeText}>{userType}</Text>
      </View>

      <View style={styles.rightSection}>
        <TouchableOpacity style={styles.iconButton} onPress={handleSearchPress}>
          <FontAwesome name="search" size={24} color="#00a2e8" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.iconButton} onPress={handleNotificationPress}>
          <NotificationBadge count={unseenCount} />
          <Ionicons name="notifications-outline" size={30} color="#00a2e8" />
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
    height: responsiveHeight(8),
  },
  leftSection: {
    flexDirection: 'column',
  },
  logo: {
    height: responsiveHeight(6),
    width: responsiveWidth(50),
  },
  userTypeText: {
    color: '#07a4f5',
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'right',
    paddingHorizontal: 35
  },
  rightSection: {
    width: responsiveWidth(25),
    height: responsiveHeight(6),
    flexDirection: 'row',
    columnGap: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconButton: {
    width: responsiveWidth(9),
    height: responsiveWidth(9),
    borderRadius: responsiveWidth(9),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#d1cfcf',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,

  },
});

export default React.memo(TopBar);
