import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { UserServices } from '../../../../../src/hooks/services';
import { getUserId } from '../../../../../src/utils/utils';
import { Images } from '../../../../constants/assetsImports';
import eventEmitter from '../../../EventEmitter';
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';

export default function Chatinput({ search, setSearch }) {
  const [profilepic, setProfilepic] = useState(undefined);
  const [userId, setUserId] = useState(null);
  const [review, setReview] = useState();
  const [userType, setUserType] = useState();
  const navigation = useNavigation();

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const userId = await getUserId();
        const userType = await AsyncStorage.getItem('userType');
        const review = await AsyncStorage.getItem('review');
        const pic = await AsyncStorage.getItem('profilePic');
        setUserId(userId);
        setProfilepic(pic || null);
      } catch (error) {
        console.error('Error loading profile info:', error);
      }
    };

    const fetchUserDetails = async () => {
      try {
        const userId = await getUserId();
        const response = await UserServices.getUsersById(userId);
        setProfilepic(response.data.profilePicOutput.filePath);
        setReview(response.data.adminReview.toFixed(1));
        setUserType(response.data.userType);
      } catch (error) {
        console.error(error);
      }
    };

    fetchProfileData();
    fetchUserDetails();

    // ✅ Listen for profile updates
    const listener = newProfilePic => {
      setProfilepic(newProfilePic);
    };

    eventEmitter.on('updateProfilePic', listener);

    return () => {
      eventEmitter.removeListener('updateProfilePic', listener);
    };
  }, []);

  const handleProfilePress = () => {
    if (userId) {
      navigation.navigate('ProfileRoot', { userId });
    } else {
      console.warn('User ID not found in AsyncStorage.');
    }
  };

  return (
    <View style={style.container}>
      <TouchableOpacity
        activeOpacity={1}
        style={[style.profileContainer, profilepic === undefined && { backgroundColor: '#ccc' }]}
        onPress={handleProfilePress}
      >
        {profilepic !== undefined && (
          <Image
            source={profilepic ? { uri: profilepic } : Images.profile3d}
            style={style.profileImage}
          />
        )}
      </TouchableOpacity>
      {userType === 'Industry User' && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: responsiveWidth(2),
            borderWidth: 1,
            borderColor: '#ffffff',
            backgroundColor: '#000000',
            position: 'absolute',
            top: responsiveHeight(4.5),
            left: 4,
            paddingHorizontal: responsiveWidth(0.5),
          }}
        >
          <Text
            style={{
              color: '#ffffff',
              fontSize: responsiveFontSize(1.4),
              fontWeight: '800',
              marginRight: responsiveWidth(0.5),
            }}
          >
            {review}
          </Text>
          <FastImage
            source={Images.star}
            style={{
              width: responsiveWidth(2.5),
              height: responsiveWidth(2.5),
            }}
            resizeMode="contain"
          />
        </View>
      )}

      <View style={style.inputField}>
        <TextInput
          placeholder="Search..."
          placeholderTextColor="gray"
          value={search}
          style={{
            borderRadius: responsiveWidth(2),
            width: '100%',
            textAlign: 'center',
            margin: responsiveHeight(0.8),
            backgroundColor: 'lightgray',
            color: 'black',
            fontSize: responsiveFontSize(2),
            fontWeight: '400',
            height: responsiveHeight(5.4),
          }}
          onChangeText={text => setSearch(text)}
        />
        <MaterialDesignIcons name="search" size={20} color="gray" style={style.searchIcon} />
      </View>
    </View>
  );
}
const style = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 10,
    marginLeft: responsiveWidth(5),
  },
  profileContainer: {
    width: 40,
    height: 40,
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 5,
    resizeMode: 'cover',
  },
  inputField: {
    flex: 1,
    borderRadius: 10,
    paddingRight: 15,
    paddingLeft: responsiveHeight(1),
    width: responsiveWidth(55),
    right: responsiveWidth(2.5),
  },
  input: {
    height: responsiveHeight(5.4),
    fontSize: responsiveFontSize(2),
    paddingLeft: 0,
    color: 'black',
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  searchIcon: {
    height: 22,
    width: 22,
    position: 'absolute',
    right: 15,
    top: 13,
  },
});
