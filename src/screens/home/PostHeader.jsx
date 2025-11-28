import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import TruncateText from '../../../../src/components/TruncateText';
import { Images } from '../../../../src/constants/assetsImports';
import PropTypes from 'prop-types';
import styles from './../.../screens/home/Posts/styles';

const PostHeader = ({ item, navigation, profileURL, color }) => {
  const handleUserPress = async () => {
    try {
      const loggedInUserId = await AsyncStorage.getItem('userId');
      const loggedInUserIdNumber = parseInt(loggedInUserId, 10);
      const itemUserIdNumber = parseInt(item.userId, 10);

      if (loggedInUserIdNumber === itemUserIdNumber) {
        navigation.navigate('User Profile');
      } else {
        navigation.navigate('UserProfile', {
          userId: item.userId,
          userName: item.userName,
          currentReview: item.adminReview,
          CurrentUserType: item.userType,
          CurrentProfile: item.userProfilePic,
        });
      }
    } catch (error) {
      console.error('Error fetching userId:', error);
    }
  };

  return (
    <View style={styles.headerContainer}>
      <TouchableOpacity style={styles.profileImageContainer} onPress={handleUserPress}>
        <FastImage
          source={
            item?.userProfilePic?.length > 0 ? { uri: item.userProfilePic } : Images.profile3d
          }
          style={styles.profileImage}
          resizeMode="stretch"
        />
        {item.userType === 'Industry User' && (
          <View style={styles.ratingContainer}>
            <Text style={styles.ratingText}>{parseFloat(item.adminReview).toFixed(1)}</Text>
            <FastImage source={Images.star} style={styles.starIcon} resizeMode="stretch" />
          </View>
        )}
      </TouchableOpacity>
      <View style={styles.userInfoContainer}>
        <TouchableOpacity onPress={handleUserPress}>
          <Text style={[styles.userName, { color }]}>{item.userName}</Text>
        </TouchableOpacity>
        {!item.promoteFlag && (
          <>
            <TruncateText
              text={
                item.userType === 'Industry User' ? item.professionNames.join(',') : item.userType
              }
              maxLength={15}
            />
            {item.address && (
              <View style={styles.postHeading}>
                <FastImage
                  source={Images.location}
                  style={styles.locationIcon}
                  resizeMode="contain"
                />
                <TruncateText text={item.address} maxLength={80} />
              </View>
            )}
          </>
        )}
        {item.promoteFlag && (
          <View style={styles.sponsoredContainer}>
            <Text style={styles.sponsoredText}>Sponsored</Text>
          </View>
        )}
      </View>
      <View style={styles.postInfoContainer}>
        {!item.promoteFlag && (
          <Text style={[styles.elapsedTime, { color }]}>
            {item.elapsedTime.replace(/\s+/g, '')}
          </Text>
        )}
        <View style={styles.privacyIconContainer}>
          <FastImage
            source={item.privateOrPublic ? Images.lock : Images.worldlight}
            style={styles.privacyIcon}
            resizeMode={item.privateOrPublic ? 'stretch' : 'cover'}
          />
        </View>
        <View style={styles.followersContainer}>
          <Text style={[styles.followersText, { color }]}>{item.followersCount}</Text>
          <FastImage source={Images.followerslight} style={styles.followersIcon} />
        </View>
      </View>
    </View>
  );
};

PostHeader.propTypes = {
  item: PropTypes.shape({
    userId: PropTypes.number.isRequired,
    userName: PropTypes.string.isRequired,
    userProfilePic: PropTypes.string,
    userType: PropTypes.string,
    adminReview: PropTypes.number,
    professionNames: PropTypes.arrayOf(PropTypes.string),
    address: PropTypes.string,
    promoteFlag: PropTypes.bool,
    elapsedTime: PropTypes.string,
    privateOrPublic: PropTypes.bool,
    followersCount: PropTypes.number,
  }).isRequired,
  navigation: PropTypes.object.isRequired,
  profileURL: PropTypes.string,
  color: PropTypes.string.isRequired,
};

export default PostHeader;
