import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ImageBackground } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import privateAPI from '../../api/privateAPI';
import FastImage from '@d11/react-native-fast-image';
import { useNavigation } from '@react-navigation/native';

// Import the background image (fix for Metro Bundler)
import profileBg from '../../Assets/Home_Icon_And_Fonts/profilebg.png';
import { Images } from '../../../src/constants/assetsImports';

export default function Profilephoto() {
  const [filePath, setFilePath] = useState(undefined);
  const [filmCode, setFilmCode] = useState('');
  const [userType, setUserType] = useState('');
  const [review, setReview] = useState();
  const navigation = useNavigation();

  const handleProfileNavigation = () => {
    navigation.navigate('User Profile');
  };

  useEffect(() => {
    const fetchUserType = async () => {
      const value = await AsyncStorage.getItem('usertype');
      const review = await AsyncStorage.getItem('review');
      setUserType(value);
      setReview(review);

      const type = await AsyncStorage.getItem('FhCode');
      setFilmCode(type);
    };
    fetchUserType();
  }, []);

  const fetchProfilePicture = async () => {
    try {
      const userId = await AsyncStorage.getItem('id');
      const requestData = { userId };

      const response = await privateAPI.post('user/getProfilePic', requestData);
      const data = response.data;

      if (data.status === 1) {
        setFilePath(data.data.filePath);
      } else {
        setFilePath(null);
      }
    } catch (error) {
      console.log('Error fetching profile picture:', error);
      setFilePath(null);
    }
  };

  useEffect(() => {
    fetchProfilePicture();
  }, []);

  if (filePath === undefined) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={{ width: responsiveWidth(28) }}>
        <Text style={{ color: 'white', fontSize: responsiveFontSize(2.2) }}>{userType}</Text>
      </View>

      <ImageBackground
        source={Images.profilebg}
        style={styles.background}
        resizeMode="cover"
        // key={filePath} // Ensure re-render when filePath changes
      >
        <TouchableOpacity style={styles.imgdiv} onPress={handleProfileNavigation}>
          {filePath ? (
            <FastImage
              source={{ uri: filePath }}
              style={{ width: '100%', height: '100%' }}
              resizeMode={FastImage.resizeMode.stretch}
            />
          ) : (
            <FastImage
              source={Images.Filmhook_UserProfileNew}
              resizeMode={FastImage.resizeMode.stretch}
              style={{ width: '100%', height: '100%' }}
            />
          )}
        </TouchableOpacity>
      </ImageBackground>

      {userType === 'Industry User' && (
        <View style={styles.reviewContainer}>
          <Text style={styles.reviewText}>{parseFloat(review).toFixed(1)}</Text>
          <FastImage source={Images.star} style={styles.starIcon} />
        </View>
      )}

      {/* {userType === 'Industry User' && ( */}
      <View style={styles.filmCodeContainer}>
        <Text style={styles.filmCodeText}>ID : {filmCode}</Text>
      </View>
      {/* )} */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: responsiveHeight(20),
    width: responsiveWidth(20),
    borderRadius: responsiveWidth(50),
    justifyContent: 'center',
    alignItems: 'center',
  },
  imgdiv: {
    height: responsiveHeight(16),
    width: responsiveWidth(25),
    borderRadius: responsiveWidth(50),
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    bottom: responsiveHeight(2),
  },
  background: {
    height: responsiveHeight(24),
    width: responsiveWidth(70),
    borderRadius: responsiveWidth(50),
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  reviewContainer: {
    bottom: responsiveHeight(1),
    width: responsiveWidth(18),
    height: responsiveHeight(4),
    backgroundColor: 'black',
    borderRadius: responsiveWidth(3),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    columnGap: responsiveWidth(2),
    position: 'absolute',
  },
  reviewText: {
    color: 'white',
    fontWeight: '600',
    fontSize: responsiveFontSize(2),
  },
  starIcon: {
    width: responsiveWidth(4),
    height: responsiveHeight(3),
  },
  filmCodeContainer: {
    position: 'absolute',
    top: responsiveHeight(23),
    width: responsiveWidth(58),
    justifyContent: 'center',
    alignItems: 'center',
  },
  filmCodeText: {
    color: 'white',
    fontWeight: '500',
    fontSize: responsiveFontSize(2),
  },
});
