import FastImage from '@d11/react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useContext, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from '../../components/themed';

import { FlatList, Image, StyleSheet } from 'react-native';
import {
  responsiveHeight,
  responsiveWidth
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from './../../constants/assetsImports';
export default function FollowingList({ route }) {
  const navigation = useNavigation();
  const { userId } = route.params;
  const [followersList, setFollowersList] = useState([]);
  const theme = useContext(ThemeContext);

  const fetchFollowList = useCallback(async () => {
    try {
      const response = await privateAPI.get(
        `friendRequest/getFriendRequest?userId=${userId}`
      );
      const data = response.data.data;

      const followedUsers = data.followingList.filter(
        user => user.followersRequestStatus === 'Followed',
      );

      setFollowersList(followedUsers);
    } catch (error) {
      console.log('Fetching Failed', error);
    }
  }, [userId]);

  useEffect(() => {
    const fetchFollowList = async () => {
      try {
        const response = await privateAPI.get(`friendRequest/getFriendRequest?userId=${userId}`);
        const data = response.data.data;
        const followedUsers = data.followingList.filter(
          user => user.followersRequestStatus === 'Followed',
        );
        setFollowersList(followedUsers);
      } catch (error) {
        console.log('Fetching Failed', error);
      }
    };
    fetchFollowList();
  }, [fetchFollowList]);

  // 🧩 Helper: Get proper image
  const getProfileImage = url => {
    if (url && url.trim() !== '') {
      return { uri: url };
    }
    return Images.defaultProfile || Images.profile3d;
  };

  const handleProfilePress = item => {
    navigation.navigate('ProfileRoot', {
      userId: item.followersRequestReceiverId,
      userType: item.userType,
      userName: item.userName,
      review: item.review,
      profilePic: item.userProfilePicUrl,
      key: `profile-${item.followersRequestSenderId}-${Date.now()}` // Add this unique key

    });
  };

  const renderProfile = ({ item }) => (
    <TouchableOpacity onPress={() => handleProfilePress(item)} style={[styles.containernew, { backgroundColor: theme.backgroundColorSecondary }]}>
      <View style={styles.profileContainer}>
        <Image source={getProfileImage(item.userProfilePicUrl)} style={styles.profileAvatar} />
      </View>

      {item.userType === 'Industry User' && (
        <View
          style={styles.reviewContainer}
        >
          <Text style={styles.reviewText}>{item?.review}</Text>
          <FastImage
            source={Images.star}
            style={styles.fastImage}
          />
        </View>
      )}

      <View themed={false}>
        <Text style={styles.profileName}>{item.userName}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.headerContainer}>
      <View style={styles.header}>
        <Text style={styles.headerLabel}>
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
  fastImage: { width: 10, height: 10 },
  headerLabel: { fontSize: 22, fontWeight: '800' },
  headerContainer: { flex: 1, padding: 12, },
  reviewText: { fontWeight: '600', fontSize: 16 },
  reviewContainer: {
    position: 'absolute',
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    bottom: 0,
    left: 17,
    paddingHorizontal: 10,
    borderRadius: 8
  },
  containernew: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: responsiveWidth(2),
    width: "100%",
    borderRadius: 4,
    marginBottom: 5,
  },

  profileContainer: {
    width: 60,
    height: 60,
    borderRadius: 99,
  },
  profileAvatar: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    borderRadius: responsiveWidth(15),
  },
  profileName: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  header: {
    marginBottom: responsiveHeight(1),
    alignItems: 'center',
    justifyContent: 'center',
    padding: responsiveWidth(3),
    borderRadius: responsiveWidth(2),
    flexDirection: 'row',
    columnGap: responsiveWidth(53),
  },
});
