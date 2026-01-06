import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, FlatList, StyleSheet } from 'react-native';
import privateAPI from '../../api/privateAPI';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import FastImage from '@d11/react-native-fast-image';
import { Images } from './../../constants/assetsImports';
import { useNavigation } from '@react-navigation/native';
export default function FollowingList({ route }) {
  const navigation = useNavigation();
  const { userId } = route.params;
  const [followersList, setFollowersList] = useState([]);

  const fetchFollowList = async () => {
    try {
      const response = await privateAPI.get(`friendRequest/getFriendRequest?userId=${userId}`);
      const data = response.data.data;

      // Filter the array to get only "Followed" users
      const followedUsers = data.followingList.filter(
        user => user.followersRequestStatus === 'Followed',
      );
      setFollowersList(followedUsers);
    } catch (error) {
      console.log('Fetching Failed', error);
    }
  };

  useEffect(() => {
    fetchFollowList();
  }, [userId]);

  // 🧩 Helper: Get proper image
  const getProfileImage = url => {
    if (url && url.trim() !== '') {
      return { uri: url };
    }
    // fallback image
    return Images.defaultProfile || Images.profile3d;
  };

  const handleProfilePress = item => {
    navigation.navigate('ProfileRoot', {
      userId: item.followersRequestReceiverId,
      userType: item.userType,
      userName: item.userName,
      review: item.review, // may be undefined now; backend will add later
      profilePic: item.userProfilePicUrl,
    });
  };

  const renderProfile = ({ item }) => (
    <TouchableOpacity onPress={() => handleProfilePress(item)} style={styles.containernew}>
      <View style={styles.profileContainer}>
        <Image source={getProfileImage(item.userProfilePicUrl)} style={styles.profileAvatar} />
      </View>

      {/* ⭐ Show review only if userType is "industryuser" */}
      {item.userType === 'industryuser' && (
        <View
          style={{
            position: 'absolute',
            backgroundColor: '#525254',
            padding: responsiveWidth(0.5),
            borderRadius: responsiveWidth(2),
            flexDirection: 'row',
            columnGap: responsiveWidth(2),
            left: responsiveWidth(4.5),
            top: responsiveHeight(6),
            alignItems: 'center',
          }}
        >
          <Text style={{ color: 'white', fontWeight: '600' }}>{item.review ?? 0.1}</Text>
          <FastImage
            source={Images.star}
            style={{ width: responsiveWidth(3), height: responsiveHeight(2) }}
          />
        </View>
      )}

      <View style={styles.NameContainer}>
        <Text style={styles.profileName}>{item.userName}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, padding: responsiveWidth(2), alignItems: 'center' }}>
      <View style={styles.header}>
        <Text style={{ color: 'white', fontSize: responsiveFontSize(2.5), fontWeight: '800' }}>
          Following List
        </Text>
      </View>

      <FlatList
        data={followersList}
        renderItem={renderProfile}
        keyExtractor={item => item.followersRequestId.toString()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  containernew: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: responsiveWidth(2),
    borderWidth: 1,
    width: responsiveWidth(96),
    borderRadius: responsiveWidth(4),
    height: responsiveHeight(10),
    marginBottom: responsiveHeight(1),
  },
  NameContainer: {
    padding: responsiveWidth(2),
    width: responsiveWidth(75),
  },
  profileContainer: {
    width: responsiveWidth(15),
    height: responsiveWidth(15),
    borderRadius: responsiveWidth(15),
    marginRight: responsiveWidth(1),
    borderWidth: 1,
    overflow: 'hidden',
  },
  profileAvatar: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    borderRadius: responsiveWidth(15),
  },
  profileName: {
    fontSize: responsiveFontSize(2.5),
    color: 'black',
    fontWeight: 'bold',
    width: responsiveWidth(60),
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  header: {
    marginBottom: responsiveHeight(1),
    alignItems: 'center',
    justifyContent: 'center',
    padding: responsiveWidth(3),
    borderWidth: 1,
    borderRadius: responsiveWidth(2),
    backgroundColor: '#525254',
    width: responsiveWidth(98),
    flexDirection: 'row',
    columnGap: responsiveWidth(53),
  },
});
