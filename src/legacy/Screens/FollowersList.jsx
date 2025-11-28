import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, FlatList, StyleSheet } from 'react-native';
import privateAPI from '../api/privateAPI';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import FastImage from '@d11/react-native-fast-image';
import { Images } from '../../src/constants/assetsImports';
import { useNavigation } from '@react-navigation/native';
import CurrentIndustry from '../screens/profile/ProfileMain/Current_Industry';
import { UserServices } from '../../src/hooks/services';

export default function FollowersList({ route }) {
  const navigation = useNavigation();
  const { userId } = route.params;
  const [followersList, setFollowersList] = useState([]);

  const fetchFollowList = async () => {
    try {
      const response = await UserServices.getFollowersList(userId);
      console.log(response, '********************************');
      setFollowersList(response.filter(e => e.followersRequestStatus == 'Followed') || []);
    } catch (error) {
      console.log('Fetching Failed', error.response?.data || error);
      setFollowersList([]);
    }
  };

  useEffect(() => {
    fetchFollowList();
  }, [userId]);

  const getProfileImage = url => {
    if (url && url.trim() !== '') {
      return { uri: url };
    }
    return Images.profile3d;
  };
  const handleProfilePress = item => {
    navigation.navigate('ProfileRoot', {
      userId: item.followersRequestSenderId,
      CurrentUserType: item.userType,
      userName: item.userName,
      currentReview: item.review,
      profilePic: item.userProfilePicUrl,
    });
    console.log('------------Followers list-----------', item.followersRequestSenderId);
  };
  const renderProfile = ({ item }) => {
    const isIndustryUser =
      item.userType?.toLowerCase() === 'industryuser' ||
      item.userType?.toLowerCase() === 'industry user';

    return (
      <TouchableOpacity onPress={() => handleProfilePress(item)} style={styles.containernew}>
        <View style={styles.profileContainer}>
          <Image source={getProfileImage(item.userProfilePicUrl)} style={styles.profileAvatar} />
        </View>

        {/* ⭐ Show review only for industry users */}
        {isIndustryUser && (
          <View style={styles.reviewContainer}>
            <Text style={styles.reviewText}>{item.review ? item.review.toFixed(1) : '0.1'}</Text>
            <FastImage source={Images.star} style={styles.reviewStar} resizeMode="contain" />
          </View>
        )}

        <View style={styles.NameContainer}>
          <Text style={styles.profileName} numberOfLines={1}>
            {item.userName || 'Unknown'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.mainView}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Followers List</Text>
      </View>

      {followersList.length === 0 && (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text>No followers found</Text>
        </View>
      )}
      <FlatList
        data={followersList}
        renderItem={renderProfile}
        keyExtractor={(item, index) => item.followersRequestId?.toString() || `follower-${index}`}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  mainView: {
    flex: 1,
    alignItems: 'center',
    padding: responsiveWidth(2),
    backgroundColor: '#fff',
  },
  header: {
    marginBottom: responsiveHeight(1),
    alignItems: 'center',
    justifyContent: 'center',
    padding: responsiveWidth(3),
    borderRadius: responsiveWidth(2),
    backgroundColor: '#525254',
    width: responsiveWidth(98),
  },
  headerText: {
    color: 'white',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '800',
  },
  containernew: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: responsiveWidth(2),
    borderWidth: 1,
    width: responsiveWidth(96),
    borderRadius: responsiveWidth(4),
    height: responsiveHeight(10),
    marginBottom: responsiveHeight(1),
    backgroundColor: '#f9f9f9',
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
  },
  NameContainer: {
    padding: responsiveWidth(2),
    width: responsiveWidth(70),
  },
  profileName: {
    fontSize: responsiveFontSize(2.5),
    color: 'black',
    fontWeight: 'bold',
    width: responsiveWidth(60),
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  reviewContainer: {
    position: 'absolute',
    backgroundColor: 'black',
    paddingHorizontal: responsiveWidth(1.2),
    paddingVertical: responsiveHeight(0.3),
    borderRadius: responsiveWidth(2),
    flexDirection: 'row',
    alignItems: 'center',
    left: responsiveWidth(4.5),
    top: responsiveHeight(6),
  },
  reviewText: {
    color: 'white',
    fontSize: responsiveFontSize(1.8),
    marginRight: responsiveWidth(1),
  },
  reviewStar: {
    width: responsiveWidth(3),
    height: responsiveHeight(2),
  },
});
