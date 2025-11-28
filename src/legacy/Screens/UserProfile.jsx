import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  TextInput,
  Button,
  Modal,
  Text,
  ImageBackground,
  Dimensions,
  FlatList,
  Alert,
  useColorScheme,
  Pressable,
  ActivityIndicator,
  useWindowDimensions,
  BackHandler,
  PermissionsAndroid,
} from 'react-native';
import React, { useEffect, useState, useRef } from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import moment from 'moment';
// import RenderVideo from './RenderVideo';
import { Appearance } from 'react-native';

import DateTimePicker from '@react-native-community/datetimepicker';

import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import privateAPI from '../api/privateAPI';
import PublicAPI from '../api/publicAPI';

import { DefaultTheme, DarkTheme } from 'react-native-paper';
import FastImage from '@d11/react-native-fast-image';
import eventEmitter from './EventEmitter';
import Video from 'react-native-video';

// import Sound from 'react-native-sound';
import ImageViewer from 'react-native-image-zoom-viewer';
import RenderVideo from './RenderVideo';
const { width, height } = Dimensions.get('window');

import MaterialIcon from '@react-native-vector-icons/material-design-icons';
import { Item } from 'react-native-paper/lib/typescript/components/Drawer/Drawer';
import { Images } from '../../src/constants/assetsImports';
// const screenWidth = Dimensions.get('window').width;
const { width: screenWidth } = Dimensions.get('window');

// Instagram-like aspect ratio constants
const SINGLE_MEDIA_ASPECT_RATIO = 5 / 5; // 4:5 for single images/videos (Portrait)
const MULTI_MEDIA_ASPECT_RATIO = 1; // 1:1 for carousel with multiple images/videos (Square)

const ProfilePic = (userId, userName, currentReview, CurrentUserType) => {
  const [filePaths, setFilePaths] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [filePath, setFilePath] = useState('');

  const [noCoverPic, setNoCoverPic] = useState(false);
  const [noProfilePic, setNoProfilePic] = useState(false);
  const [userType, setUserType] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const jwt = await AsyncStorage.getItem('jwt');

        const response = await privateAPI.post('user/getCoverPic', { userId });
        const data = response.data;
        if (data.status === 1 && data.data.length > 0) {
          const paths = data.data.map(item => item.filePath);
          setFilePaths(paths);
          setNoCoverPic(false);
        } else {
          setNoCoverPic(true);
        }
      } catch (error) {
        console.log('Error fetching file paths:', error);
        setNoCoverPic(true);
      }
    };

    fetchData();
  }, [userId]);

  useEffect(() => {
    const fetchProfilePic = async () => {
      try {
        const jwt = await AsyncStorage.getItem('jwt');

        const response = await privateAPI.post('user/getProfilePic', { userId });
        const data = response.data;
        if (data.status === 1 && data.data) {
          setFilePath(data.data.filePath);
          setNoProfilePic(false);
        } else {
          setNoProfilePic(true);
        }
      } catch (error) {
        console.log('Error fetching profile picture:', error);
        setNoProfilePic(true);
      }
    };

    fetchProfilePic();
  }, [userId]);

  const renderItem = ({ item }) => (
    <FastImage
      source={{ uri: item }}
      style={styleProfileCover.image}
      resizeMode={FastImage.resizeMode.cover}
    />
  );

  const handleNext = () => {
    setCurrentIndex(prevIndex => (prevIndex + 1) % filePaths.length);
  };

  const handlePrev = () => {
    setCurrentIndex(prevIndex => (prevIndex === 0 ? filePaths.length - 1 : prevIndex - 1));
  };
  const [followingCount, setFollowingCount] = useState(0);
  const [followerCount, setFollowerCount] = useState(0);

  useEffect(() => {
    const followingCount = async () => {
      try {
        const usertype = await AsyncStorage.getItem('usertype');
        setUserType(usertype);
        const response = await privateAPI.get(`friendRequest/getFriendRequest?userId=${userId}`);
        const data = response.data.data;
        if (data && data.followingList) {
          setFollowingCount(data.followingList.length);
        }
      } catch (error) {
        console.log('Error fetching data:', error);
      }
    };

    followingCount();
  }, [followingCount]);

  useEffect(() => {
    const followerCount = async () => {
      try {
        const response = await privateAPI.get(`friendRequest/getFriendRequest?userId=${userId}`);
        const data = response.data.data;
        if (data && data.followersList) {
          setFollowerCount(data.followersList.length); // Set the count of following
        }
      } catch (error) {
        console.log('Error fetching data:', error);
      }
    };
    followerCount();
  }, [followerCount]);

  const navigation = useNavigation();
  const [followStatus, setFollowStatus] = useState('follow');

  const handleFollow = async () => {
    try {
      senderId = await AsyncStorage.getItem('userId');
      console.log('userId for folloow post ', userId);
      console.log('userId for folloow post ', senderId);

      if (senderId === userId) {
        Alert.alert('Error', 'You cannot follow your own profile');
        return;
      }
      const response = await privateAPI.post(`friendRequest/saveFriendRequest`, {
        followersRequestSenderId: senderId,
        followersRequestReceiverId: userId,
      });
      setFollowStatus('following');
      Alert.alert('Success', 'Profile successfully followed');
      console.log('Follow response', response.data);
    } catch (error) {
      console.log(error);
    }
  };
  const handleUnFollow = async () => {
    try {
      senderId = await AsyncStorage.getItem('userId');

      console.log('userId for UNfollow post ', userId); // Check the value of userId
      const response = await privateAPI.put(`friendRequest/updateFriendRequest`, {
        followersRequestSenderId: senderId,
        followersRequestReceiverId: userId,
      });
      Alert.alert('Success', 'Profile successfully Unfollowed');
      console.log('Unfollow response', response.data);
    } catch (error) {
      console.log('Error while unfollowing:', error.response ? error.response.data : error.message);
    }
  };

  return (
    <View style={styleProfileCover.container}>
      <View style={{ height: responsiveHeight(27) }}>
        <Pressable onPress={() => navigation.navigate('UserProfilecoverpic', { userId })}>
          {filePaths.length > 0 ? (
            <>
              <FlatList
                data={filePaths}
                renderItem={renderItem}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item, index) => index.toString()}
                onMomentumScrollEnd={event => {
                  const width = Dimensions.get('window').width;
                  const newIndex = Math.floor(event.nativeEvent.contentOffset.x / width);
                  setCurrentIndex(newIndex);
                }}
              />
            </>
          ) : noCoverPic ? (
            <Text style={styleProfileCover.noCoverText}>No cover picture available</Text>
          ) : null}
        </Pressable>
      </View>
      <View style={styleProfileCover.profilePic}>
        <Pressable onPress={() => navigation.navigate('UserProfilefullview', { userId })}>
          {filePath ? (
            <FastImage
              source={{ uri: filePath }}
              style={styleProfileCover.imagePic}
              resizeMode={FastImage.resizeMode.stretch}
            />
          ) : (
            <View
              style={{
                width: '100%',
                height: '100%',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <FastImage
                source={Images.Filmhook_UserProfileNew}
                resizeMode={FastImage.resizeMode.stretch}
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: responsiveWidth(5),
                }}
              />
            </View>
          )}
        </Pressable>
      </View>
      <View>
        <Text style={styleProfileCover.userName}>{userName}</Text>
      </View>
      <View
        style={{
          flexDirection: 'row',
          position: 'absolute',
          top: '92%',
          left: '43%',
        }}
      >
        <TouchableOpacity
          style={styleProfileCover.followers}
          onPress={() =>
            navigation.navigate('FollowersList', {
              userId,
              userName,
              currentReview,
              CurrentUserType,
            })
          }
        >
          <Text style={styleProfileCover.followers_text}>{followerCount} Followers</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styleProfileCover.followings}
          onPress={() =>
            navigation.navigate('FollowingList', {
              userId,
              userName,
              currentReview,
              CurrentUserType,
            })
          }
        >
          <Text style={styleProfileCover.followings_text}>{followingCount} Followings</Text>
        </TouchableOpacity>
      </View>
      <View></View>

      {CurrentUserType === 'Industry User' && (
        <View
          style={{
            flexDirection: 'row',
            position: 'absolute',
            top: '105%',
            left: '5%',
          }}
        >
          <Text style={styleProfileCover.review}>Reviews</Text>
          <View style={styleProfileCover.review_box}>
            <Text style={styleProfileCover.review_num}>{parseFloat(currentReview).toFixed(1)}</Text>
            <Image source={Images.star} style={styleProfileCover.review_img} />
          </View>
        </View>
      )}

      {/* <View style={{ flexDirection: 'row', position: 'absolute', top: '110%', left: '43%', columnGap: responsiveWidth(2) }}>
        <TouchableOpacity style={styleProfileCover.followers} onPress={handleFollow}>

          <Text style={styleProfileCover.followers_text}>Follow</Text>

        </TouchableOpacity>

        <TouchableOpacity style={styleProfileCover.followers} onPress={handleUnFollow}>

          <Text style={styleProfileCover.followers_text}>UnFollow</Text>

        </TouchableOpacity>
      </View> */}
    </View>
  );
};

const styleProfileCover = StyleSheet.create({
  container: {
    flex: 1,
  },
  followers: {
    borderWidth: 1,
    height: responsiveHeight(4.8),
    width: responsiveWidth(26),
    borderRadius: responsiveWidth(2),
    marginTop: responsiveHeight(2),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#949EE9',
  },
  followings: {
    borderWidth: 1,
    height: responsiveHeight(4.8),
    width: responsiveWidth(26),
    borderRadius: responsiveWidth(2),
    marginLeft: responsiveWidth(2),
    marginTop: responsiveHeight(2),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#999999',
  },
  followings_text: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: 'bold',
    color: '#E4E4E4',
  },
  followers_text: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: 'bold',
    color: '#001AD9',
  },
  review: {
    fontSize: responsiveFontSize(2.3),
    color: '#323232',
    marginTop: responsiveHeight(0.7),
  },
  review_box: {
    marginTop: responsiveHeight(0.8),
    backgroundColor: 'black',
    width: responsiveWidth(12),
    height: responsiveHeight(3.3),
    borderRadius: responsiveWidth(2),
  },
  review_num: {
    fontSize: responsiveFontSize(1.8),
    color: '#FFFF',
    marginLeft: responsiveWidth(1.5),
    marginTop: responsiveHeight(0.4),
    fontWeight: 'bold',
  },
  review_img: {
    position: 'absolute',
    width: responsiveWidth(3),
    height: responsiveHeight(2),
    left: responsiveWidth(7),
    top: responsiveHeight(0.5),
  },
  userName: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(3),
    color: '#323232',
    left: responsiveWidth(38),
    margin: responsiveHeight(2),
    width: responsiveWidth(57),
  },
  profilePic: {
    position: 'absolute',
    height: responsiveHeight(22),
    width: responsiveWidth(38),
    marginLeft: responsiveWidth(1),
    borderRadius: responsiveWidth(6),
    top: responsiveHeight(15),
  },
  imagePic: {
    width: '100%',
    height: '100%',
    resizeMode: 'stretch',
    borderRadius: responsiveWidth(5),
  },
  image: {
    width: Dimensions.get('window').width,
    height: responsiveHeight(27),
  },
  indicatorContainer: {
    flexDirection: 'row',
    position: 'absolute',
    top: '104%',
    right: responsiveWidth(50),
    borderWidth: 1,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ccc',
    marginHorizontal: 5,
  },
  activeIndicator: {
    backgroundColor: 'red',
  },
  prevButton: {
    borderWidth: 1,
    position: 'absolute',
    left: 10,
    top: '40%',
    transform: [{ translateY: -20 }],
  },
  nextButton: {
    position: 'absolute',
    right: 10,
    top: '40%',
    transform: [{ translateY: -20 }],
  },
  noCoverText: {
    fontSize: responsiveFontSize(2.3),
    color: 'black',
    textAlign: 'center',
    marginTop: responsiveHeight(10),
    //  borderWidth:1
  },
  noProfileText: {
    fontSize: responsiveFontSize(2.3),
    color: 'black',
    textAlign: 'center',
    marginTop: responsiveHeight(12),
  },
});

const Biography = userId => {
  const navigation = useNavigation();
  const [dob, setDob] = useState();
  const [gender, setGender] = useState('');
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [workExperience, setWorkExperience] = useState('');
  const [workSchedule, setWorkSchedule] = useState('');
  const [userType, setUserType] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await privateAPI.get(`user/getUserByUserId?userId=${userId}`, {});

        const user = response.data.data;
        setDob(user.dob || '');
        setGender(user.gender || '');
        setCountry(user.birthPlace || '');
        setState(user.livingPlace || '');
        setDistrict(user.district || '');
        setWorkExperience(user.experience);
        setWorkSchedule(user.bookingAvailableDate);
        setUserType(user.userType);
      } catch (error) {
        console.log('Error fetching user data:', error);
        if (error.response) {
          console.log('Response status:', error.response.status);
          console.log('Response data:', error.response.data);
        }
      }
    };

    fetchData();
  }, []);

  return (
    <>
      <View style={style.container}>
        <View style={{ flexDirection: 'row' }}>
          <Text style={style.bio_title_text}>BIOGRAPHY :</Text>
          <View
            style={{
              flexDirection: 'row',
              width: responsiveWidth(48),
              left: responsiveWidth(10),
              justifyContent: 'center',
              flexWrap: 'wrap',
              rowGap: responsiveHeight(1.2),
            }}
          >
            <ImageBackground
              style={{
                flexDirection: 'row',
                width: responsiveWidth(60),
                padding: responsiveWidth(1),
                alignItems: 'center',
              }}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <View style={{ width: responsiveWidth(10), height: responsiveHeight(4) }}>
                <FastImage
                  source={Images.Dob_IconNew}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode={FastImage.resizeMode.contain}
                />
              </View>
              <View
                style={{
                  width: responsiveWidth(40),
                  height: responsiveHeight(4),
                  marginLeft: responsiveWidth(2),
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{ color: 'black', fontSize: responsiveFontSize(2.2), fontWeight: '500' }}
                >
                  {dob}
                </Text>
              </View>
            </ImageBackground>
            <ImageBackground
              style={{
                flexDirection: 'row',
                width: responsiveWidth(60),
                padding: responsiveWidth(1),
                alignItems: 'center',
              }}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <View style={{ width: responsiveWidth(10), height: responsiveHeight(4) }}>
                <FastImage
                  source={Images.Gender_IconNew}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode={FastImage.resizeMode.contain}
                />
              </View>
              <View
                style={{
                  width: responsiveWidth(40),
                  height: responsiveHeight(4),
                  marginLeft: responsiveWidth(2),
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{ color: 'black', fontSize: responsiveFontSize(2.2), fontWeight: '500' }}
                >
                  {gender}
                </Text>
              </View>
            </ImageBackground>
            <ImageBackground
              style={{
                flexDirection: 'row',
                width: responsiveWidth(60),
                padding: responsiveWidth(1),
                alignItems: 'center',
              }}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <View style={{ width: responsiveWidth(10), height: responsiveHeight(4) }}>
                <FastImage
                  source={Images.BirthPlaceNew}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode={FastImage.resizeMode.contain}
                />
              </View>
              <View
                style={{
                  width: responsiveWidth(40),
                  padding: 1,
                  marginLeft: responsiveWidth(2),
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{ color: 'black', fontSize: responsiveFontSize(2.2), fontWeight: '500' }}
                >
                  {country}
                </Text>
              </View>
            </ImageBackground>
            <ImageBackground
              style={{
                flexDirection: 'row',
                width: responsiveWidth(60),
                padding: responsiveWidth(1),
                alignItems: 'center',
              }}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <View style={{ width: responsiveWidth(10), height: responsiveHeight(4) }}>
                <FastImage
                  source={Images.LivingPlaceNew}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode={FastImage.resizeMode.contain}
                />
              </View>
              <View
                style={{
                  width: responsiveWidth(40),
                  height: responsiveHeight(4),
                  marginLeft: responsiveWidth(2),
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{ color: 'black', fontSize: responsiveFontSize(2.2), fontWeight: '500' }}
                >
                  {state}
                </Text>
              </View>
            </ImageBackground>
            <ImageBackground
              style={{
                flexDirection: 'row',
                width: responsiveWidth(60),
                padding: responsiveWidth(1),
                alignItems: 'center',
              }}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <View style={{ width: responsiveWidth(10), height: responsiveHeight(4) }}>
                <FastImage
                  source={Images.hometown_iconNew}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode={FastImage.resizeMode.contain}
                />
              </View>
              <View
                style={{
                  width: responsiveWidth(40),
                  height: responsiveHeight(4),
                  marginLeft: responsiveWidth(2),
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{ color: 'black', fontSize: responsiveFontSize(2.2), fontWeight: '500' }}
                >
                  {district}
                </Text>
              </View>
            </ImageBackground>

            {userType === 'Industry User' && (
              <>
                <ImageBackground
                  style={{
                    flexDirection: 'row',
                    width: responsiveWidth(60),
                    padding: responsiveWidth(1),
                    alignItems: 'center',
                  }}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <View style={{ width: responsiveWidth(10), height: responsiveHeight(4) }}>
                    <FastImage
                      source={Images.ExperienceNew}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                  </View>
                  <View
                    style={{
                      width: responsiveWidth(40),
                      height: responsiveHeight(4),
                      marginLeft: responsiveWidth(2),
                      justifyContent: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: 'black',
                        fontSize: responsiveFontSize(2.2),
                        fontWeight: '500',
                      }}
                    >
                      {workExperience}
                    </Text>
                  </View>
                </ImageBackground>
                <ImageBackground
                  style={{
                    flexDirection: 'row',
                    width: responsiveWidth(60),
                    padding: responsiveWidth(1),
                    alignItems: 'center',
                  }}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <View style={{ width: responsiveWidth(10), height: responsiveHeight(4) }}>
                    <FastImage
                      source={Images.BookingNew}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                  </View>
                  <View
                    style={{
                      width: responsiveWidth(40),
                      height: responsiveHeight(4),
                      marginLeft: responsiveWidth(2),
                      justifyContent: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: 'black',
                        fontSize: responsiveFontSize(2.2),
                        fontWeight: '500',
                      }}
                    >
                      {workSchedule}
                    </Text>
                  </View>
                </ImageBackground>
              </>
            )}
          </View>
        </View>
      </View>
      <View style={style.hr_tag} />
    </>
  );
};

const style = StyleSheet.create({
  container: {
    padding: responsiveWidth(2.5),
    marginTop: responsiveHeight(5),
  },

  bio_title: {
    flex: responsiveWidth(0.2),
    // borderWidth: 1
  },

  bio_title_text: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(3),
    color: '#323232',
    marginLeft: responsiveWidth(2),
    fontFamily: 'Times New Roman',
    textDecorationLine: 'underline',
  },

  bio_title: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#d3d3d3', // Light gray background color
    padding: responsiveWidth(4),
    borderRadius: 8,
    marginTop: responsiveHeight(1),
  },
  bio_title_touchable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  bio_title_text: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.4),
    color: 'black',
    fontFamily: 'Cochin',

    textDecorationLine: 'underline',
  },
  downArrowContainer: {
    width: responsiveWidth(6),
    height: responsiveHeight(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  downArrow: {
    width: 20,
    height: 20,
  },
});

// BodyMeasurment

const BodyMeasurement = userId => {
  const [expanded, setExpanded] = useState(false);
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [skinTone, setSkinTone] = useState('');
  const [chest, setChest] = useState('');
  const [waist, setWaist] = useState('');
  const [biceps, setBiceps] = useState('');
  const [theme, setTheme] = useState(Appearance.getColorScheme());
  const [heightUnit, setHeightUnit] = useState('');
  const [weightUnit, setWeightUnit] = useState('');
  const [gender, setGender] = useState('');
  const [bust, setBust] = useState('');
  const [hip, setHip] = useState('');
  const [hairColor, setHairColor] = useState();

  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setTheme(colorScheme);
    });
    return () => {
      subscription.remove();
    };
  }, []);

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        // const userId = await AsyncStorage.getItem('userId');

        const jwt = await AsyncStorage.getItem('jwt');

        const response = await privateAPI.get(`user/getUserByUserId?userId=${userId}`);
        setHeightUnit(response.data.data.heightUnit);
        setWeightUnit(response.data.data.weightUnit);
        setHeight(response.data.data.height);
        setWeight(response.data.data.weight);
        setSkinTone(response.data.data.skinTone);
        setGender(response.data.data.gender);
        setHairColor(response.data.data.hairColor);

        if (response.data.data.gender === 'Female') {
          setBust(response.data.data.bust);
          setHip(response.data.data.hip);
        } else {
          setChest(response.data.data.chestSize);
          setBiceps(response.data.data.bicepsSize);
        }
        setWaist(response.data.data.waistSize);
      } catch (error) {
        console.log('Error fetching user data:', error);
        if (error.response) {
          console.log('Response status:', error.response.status);
          console.log('Response data:', error.response.data);
        }
      }
    };

    fetchData();
  }, []);

  const styles = getStyles(theme);

  return (
    <>
      <View style={styles.container}>
        <View style={styles.bio_title}>
          <TouchableOpacity style={styles.bio_title_touchable} onPress={toggleExpanded}>
            <Text style={styles.bio_title_text}>BODY MEASUREMENT</Text>
            <View style={styles.downArrowContainer}>
              <FastImage source={Images.down_arrow} style={styles.downArrow} />
            </View>
          </TouchableOpacity>
        </View>
        {expanded && (
          <View style={styles.bio_content}>
            <View style={{ flexDirection: 'row' }}>
              <View
                style={{
                  flexDirection: 'row',
                  width: responsiveWidth(48),
                  left: responsiveWidth(39),
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  rowGap: responsiveHeight(1.2),
                }}
              >
                <ImageBackground
                  style={{
                    flexDirection: 'row',
                    width: responsiveWidth(60),
                    padding: responsiveWidth(1),
                    alignItems: 'center',
                  }}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <View style={{ width: responsiveWidth(10), height: responsiveHeight(4) }}>
                    <FastImage
                      source={Images.Height_iconNew}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                  </View>

                  <View
                    style={{
                      width: responsiveWidth(40),
                      height: responsiveHeight(5),
                      marginLeft: responsiveWidth(2),
                      justifyContent: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: 'black',
                        fontSize: responsiveFontSize(2.2),
                        fontWeight: '500',
                      }}
                    >
                      {height} {heightUnit}
                    </Text>
                  </View>
                </ImageBackground>

                <ImageBackground
                  style={{
                    flexDirection: 'row',
                    width: responsiveWidth(60),
                    padding: responsiveWidth(1),
                    alignItems: 'center',
                  }}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <View style={{ width: responsiveWidth(10), height: responsiveHeight(4) }}>
                    <FastImage
                      source={Images.Weight_iconNew}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                  </View>
                  <View
                    style={{
                      width: responsiveWidth(40),
                      height: responsiveHeight(4),
                      marginLeft: responsiveWidth(2),
                      justifyContent: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: 'black',
                        fontSize: responsiveFontSize(2.2),
                        fontWeight: '500',
                      }}
                    >
                      {weight} {weightUnit}
                    </Text>
                  </View>
                </ImageBackground>
                <ImageBackground
                  style={{
                    flexDirection: 'row',
                    width: responsiveWidth(60),
                    padding: responsiveWidth(1),
                    alignItems: 'center',
                  }}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <View style={{ width: responsiveWidth(10), height: responsiveHeight(4) }}>
                    <FastImage
                      source={Images.skin_tone_iconNew}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                  </View>
                  <View
                    style={{
                      width: responsiveWidth(40),
                      height: responsiveHeight(4),
                      marginLeft: responsiveWidth(2),
                      justifyContent: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: 'black',
                        fontSize: responsiveFontSize(2.2),
                        fontWeight: '500',
                      }}
                    >
                      {skinTone}
                    </Text>
                  </View>
                </ImageBackground>
                <ImageBackground
                  style={{
                    flexDirection: 'row',
                    width: responsiveWidth(60),
                    padding: responsiveWidth(1),
                    alignItems: 'center',
                  }}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <View style={{ width: responsiveWidth(10), height: responsiveHeight(4) }}>
                    <FastImage
                      source={Images.Hair_ColourNew}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                  </View>
                  <View
                    style={{
                      width: responsiveWidth(40),
                      height: responsiveHeight(4),
                      marginLeft: responsiveWidth(2),
                      justifyContent: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: 'black',
                        fontSize: responsiveFontSize(2.2),
                        fontWeight: '500',
                      }}
                    >
                      {hairColor}
                    </Text>
                  </View>
                </ImageBackground>
                <View style={{ flexDirection: 'row', columnGap: responsiveWidth(2.8) }}>
                  <ImageBackground
                    source={Images.Medium_B_User_Profile}
                    resizeMode="stretch"
                    style={{ width: responsiveWidth(13), height: responsiveHeight(5) }}
                  >
                    <FastImage
                      source={Images.BMI_IconNew}
                      style={{
                        width: '100%',
                        height: '100%',
                      }}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                  </ImageBackground>
                  <ImageBackground
                    source={Images.Medium_B_User_Profile}
                    resizeMode="stretch"
                    style={{ width: responsiveWidth(13), height: responsiveHeight(5) }}
                  >
                    <Text style={{ color: 'black', alignSelf: 'center', fontWeight: '800' }}>
                      {gender === 'Female' ? `BUST` : `CHEST`}
                    </Text>

                    <Text
                      style={{
                        color: 'black',
                        fontSize: responsiveFontSize(1.5),
                        alignSelf: 'center',
                        fontWeight: '800',
                      }}
                    >
                      {gender === 'Female' ? `${bust}` : `${chest}`}
                    </Text>
                  </ImageBackground>
                  <ImageBackground
                    source={Images.Medium_B_User_Profile}
                    resizeMode="stretch"
                    style={{ width: responsiveWidth(13), height: responsiveHeight(5) }}
                  >
                    <Text style={{ color: 'black', alignSelf: 'center', fontWeight: '800' }}>
                      WAIST
                    </Text>

                    <Text
                      style={{
                        color: 'black',
                        fontSize: responsiveFontSize(1.5),
                        alignSelf: 'center',
                        fontWeight: '800',
                      }}
                    >
                      {waist}
                    </Text>
                  </ImageBackground>
                  <ImageBackground
                    source={Images.Medium_B_User_Profile}
                    resizeMode="stretch"
                    style={{ width: responsiveWidth(13), height: responsiveHeight(5) }}
                  >
                    <Text style={{ color: 'black', alignSelf: 'center', fontWeight: '800' }}>
                      {gender === 'Female' ? `HIP` : `BICEPS`}
                    </Text>

                    <Text
                      style={{
                        color: 'black',
                        fontSize: responsiveFontSize(1.5),
                        alignSelf: 'center',
                        fontWeight: '800',
                      }}
                    >
                      {gender === 'Female' ? `${hip}` : `${biceps}`}
                    </Text>
                  </ImageBackground>
                </View>
              </View>
            </View>
          </View>
        )}
      </View>
    </>
  );
};

const getStyles = theme => {
  return StyleSheet.create({
    container: {
      marginTop: responsiveHeight(0.2),
    },
    bio_title: {
      flex: responsiveWidth(0.2),
      width: '100%',
      flexDirection: 'row',
      columnGap: responsiveWidth(20),
      marginTop: responsiveHeight(1),
    },
    downArrow: {
      width: 20,
      height: 20,
      marginRight: responsiveWidth(2),
    },
    bio_title_text: {
      fontWeight: 'bold',
      fontSize: responsiveFontSize(2.2),
      color: 'black',
      marginLeft: responsiveWidth(2),
      fontFamily: 'Cochin',
      width: responsiveWidth(70),
    },
    bio_content: {
      flex: 1,
      marginTop: responsiveHeight(1),
    },
    bio_content_section: {
      flexDirection: 'row',

      width: '80%',
      height: responsiveHeight(10),
      padding: responsiveWidth(2),
      //   borderWidth:responsiveWidth(0.3),
      borderRadius: responsiveWidth(2),
      marginBottom: responsiveHeight(0.2),
    },
    inputContainer: {
      flex: 1,
      height: '100%',
    },
    text: {
      fontSize: responsiveFontSize(2),
      color: '#000000',
      fontWeight: '500',
      fontFamily: 'Times New Roman',
      top: responsiveHeight(1),
      left: responsiveWidth(4),
    },
    hr_tag: {
      borderBottomWidth: 1,
    },
    bio_title: {
      width: '100%',
      flexDirection: 'row',
      backgroundColor: '#d3d3d3', // Light gray background color
      padding: responsiveWidth(1),
      borderRadius: 8,
      marginTop: responsiveHeight(1),
    },
    bio_title_touchable: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
    },
    bio_title_text: {
      fontWeight: 'bold',
      fontSize: responsiveFontSize(2.2),
      color: 'black',
      fontFamily: 'Cochin',
      width: responsiveWidth(70),
    },
    downArrowContainer: {
      width: responsiveWidth(6),
      height: responsiveHeight(4),
      alignItems: 'center',
      justifyContent: 'center',
    },
    downArrow: {
      width: 20,
      height: 20,
    },
  });
};

//Personal Info

const Professionalinfo = userId => {
  const [expanded, setExpanded] = useState(false);
  const [religion, setReligion] = useState('');
  const [caste, setCaste] = useState('');
  const [marital, setMarital] = useState('');
  const [spouse, setSpouse] = useState('');
  const [mother, setMother] = useState('');
  const [father, setFather] = useState('');
  const [sister, setSister] = useState([]);
  const [brother, setBrother] = useState([]);

  const [dataArray, setDataArray] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const jwt = await AsyncStorage.getItem('jwt');

        const response = await PublicAPI.get(`user/getUserByUserId?userId=${userId}`, {
          headers: {
            Authorization: `Bearer ${jwt}`,
          },
        });

        setDataArray(response.data.data.childrenNames || []);
        setReligion(response.data.data.religion || '');
        setCaste(response.data.data.caste || '');
        setMarital(response.data.data.maritalStatus || '');
        setSpouse(response.data.data.spouseName || '');
        setMother(response.data.data.motherName || '');
        setFather(response.data.data.fatherName || '');
        setBrother(response.data.data.brotherNames || []);
        setSister(response.data.data.sisterNames || []);
      } catch (error) {
        console.log('Error fetching user data:', error);
        if (error.response) {
          console.log('Response status:', error.response.status);
          console.log('Response data:', error.response.data);
        }
      }
    };

    fetchData();
  }, []);

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  return (
    <>
      <View style={{}}>
        <View
          style={{
            width: '100%',
            flexDirection: 'row',
            backgroundColor: '#d3d3d3', // Light gray background color
            padding: responsiveWidth(2),
            borderRadius: 8,
            marginTop: responsiveHeight(1),
          }}
        >
          <TouchableOpacity style={style.bio_title_touchable} onPress={toggleExpanded}>
            <Text
              style={{
                fontWeight: 'bold',
                fontSize: responsiveFontSize(2.2),
                color: 'black',
                fontFamily: 'Cochin',
                width: responsiveWidth(70),
              }}
            >
              PERSONAL INFORMATION
            </Text>
            <View style={style.downArrowContainer}>
              <FastImage source={Images.down_arrow} style={style.downArrow} />
            </View>
          </TouchableOpacity>
        </View>

        {expanded && (
          <View style={{ flex: 1, padding: responsiveWidth(2) }}>
            <View style={{ flexDirection: 'row', marginBottom: responsiveHeight(1) }}>
              <View
                style={{
                  width: responsiveWidth(32),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{ color: 'black', fontSize: responsiveFontSize(2), fontWeight: '600' }}
                >
                  Relegion
                </Text>
              </View>
              <ImageBackground
                style={{
                  width: responsiveWidth(64),
                  height: responsiveHeight(5),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                source={Images.Medium_B_User_Profile}
                resizeMode="stretch"
              >
                <Text style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}>
                  {religion}
                </Text>
              </ImageBackground>
            </View>

            <View style={{ flexDirection: 'row', marginBottom: responsiveHeight(1) }}>
              <View
                style={{
                  width: responsiveWidth(32),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{ color: 'black', fontSize: responsiveFontSize(2), fontWeight: '600' }}
                >
                  Marital Status
                </Text>
              </View>
              <ImageBackground
                style={{
                  width: responsiveWidth(64),
                  height: responsiveHeight(5),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                source={Images.Medium_B_User_Profile}
                resizeMode="stretch"
              >
                <Text style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}>{marital}</Text>
              </ImageBackground>
            </View>
            {marital === 'Married' && (
              <View style={{ flexDirection: 'row', marginBottom: responsiveHeight(1) }}>
                <View
                  style={{
                    width: responsiveWidth(32),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{ color: 'black', fontSize: responsiveFontSize(2), fontWeight: '600' }}
                  >
                    Spouse
                  </Text>
                </View>
                <ImageBackground
                  style={{
                    width: responsiveWidth(64),
                    height: responsiveHeight(5),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                  source={Images.Medium_B_User_Profile}
                  resizeMode="stretch"
                >
                  <Text style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}>
                    {spouse}
                  </Text>
                </ImageBackground>
              </View>
            )}

            {marital === 'Married' && (
              <View
                style={{
                  flexDirection: 'row',
                  marginBottom: responsiveHeight(1),
                  width: responsiveWidth(100),
                }}
              >
                <View style={{ width: responsiveWidth(32), alignItems: 'center' }}>
                  <Text
                    style={{ color: 'black', fontSize: responsiveFontSize(2), fontWeight: '600' }}
                  >
                    Childrens
                  </Text>
                </View>
                <View style={{ rowGap: responsiveHeight(1) }}>
                  {dataArray &&
                    dataArray.length > 0 &&
                    dataArray.map((value, index) => (
                      <ImageBackground
                        style={{
                          width: responsiveWidth(64),
                          height: responsiveHeight(5),
                          justifyContent: 'center',
                          alignItems: 'center',
                          flexDirection: 'row',
                        }}
                        source={Images.Medium_B_User_Profile}
                        resizeMode="stretch"
                        key={index}
                      >
                        <Text
                          style={{
                            color: 'black',
                            fontSize: responsiveFontSize(2.5),
                            textAlign: 'center',
                          }}
                        >
                          {value}
                        </Text>
                      </ImageBackground>
                    ))}
                </View>
              </View>
            )}

            <View style={{ flexDirection: 'row', marginBottom: responsiveHeight(1) }}>
              <View
                style={{
                  width: responsiveWidth(32),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{ color: 'black', fontSize: responsiveFontSize(2), fontWeight: '600' }}
                >
                  Mother
                </Text>
              </View>
              <ImageBackground
                style={{
                  width: responsiveWidth(64),
                  height: responsiveHeight(5),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                source={Images.Medium_B_User_Profile}
                resizeMode="stretch"
              >
                <Text style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}>{mother}</Text>
              </ImageBackground>
            </View>
            <View style={{ flexDirection: 'row', marginBottom: responsiveHeight(1) }}>
              <View
                style={{
                  width: responsiveWidth(32),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{ color: 'black', fontSize: responsiveFontSize(2), fontWeight: '600' }}
                >
                  Father
                </Text>
              </View>
              <ImageBackground
                style={{
                  width: responsiveWidth(64),
                  height: responsiveHeight(5),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                source={Images.Medium_B_User_Profile}
                resizeMode="stretch"
              >
                <Text style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}>{father}</Text>
              </ImageBackground>
            </View>

            <View
              style={{
                flexDirection: 'row',
                marginBottom: responsiveHeight(1),
                width: responsiveWidth(100),
              }}
            >
              <View style={{ width: responsiveWidth(32), alignItems: 'center' }}>
                <Text
                  style={{ color: 'black', fontSize: responsiveFontSize(2), fontWeight: '600' }}
                >
                  Brother
                </Text>
              </View>
              <View style={{ rowGap: responsiveHeight(1) }}>
                {brother &&
                  brother.length > 0 &&
                  brother.map((value, index) => (
                    <ImageBackground
                      key={`brother-${index}`}
                      style={{
                        width: responsiveWidth(64),
                        height: responsiveHeight(5),
                        justifyContent: 'center',
                        alignItems: 'center',
                        flexDirection: 'row',
                      }}
                      source={Images.Medium_B_User_Profile}
                      resizeMode="stretch"
                    >
                      <Text
                        style={{
                          fontSize: responsiveFontSize(2.5),
                          color: '#000000',
                          fontWeight: '500',
                          fontFamily: 'Times New Roman',
                          textAlign: 'center',
                        }}
                      >
                        {value}
                      </Text>
                    </ImageBackground>
                  ))}
              </View>
            </View>
            <View
              style={{
                flexDirection: 'row',
                marginBottom: responsiveHeight(1),
                width: responsiveWidth(100),
              }}
            >
              <View style={{ width: responsiveWidth(32), alignItems: 'center' }}>
                <Text
                  style={{ color: 'black', fontSize: responsiveFontSize(2), fontWeight: '600' }}
                >
                  Sister
                </Text>
              </View>
              <View style={{ rowGap: responsiveHeight(1) }}>
                {sister &&
                  sister.length > 0 &&
                  sister.map((value, index) => (
                    <ImageBackground
                      key={`sister-${index}`}
                      style={{
                        width: responsiveWidth(64),
                        height: responsiveHeight(5),
                        justifyContent: 'center',
                        alignItems: 'center',
                        flexDirection: 'row',
                      }}
                      source={Images.Medium_B_User_Profile}
                      resizeMode="stretch"
                    >
                      <Text
                        style={{
                          fontSize: responsiveFontSize(2.5),
                          color: '#000000',
                          fontWeight: '500',
                          fontFamily: 'Times New Roman',
                          textAlign: 'center',
                        }}
                      >
                        {value}
                      </Text>
                    </ImageBackground>
                  ))}
              </View>
            </View>
          </View>
        )}
      </View>

      {/* <View style={style.hr_tag} /> */}
    </>
  );
};

const stylePi = StyleSheet.create({
  container: {
    marginBottom: responsiveHeight(1),
    // height:responsiveHeight(71)
  },
  addButton: {
    fontSize: responsiveFontSize(2),
    color: 'white',
  },
  bio_title: {
    flex: responsiveWidth(0.2),
    width: '100%',
    flexDirection: 'row',
    columnGap: responsiveWidth(20),
    marginTop: responsiveHeight(1),
    // borderWidth:1
  },
  bio_title_text: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.2),
    color: 'black',
    marginLeft: responsiveWidth(2),
    fontFamily: 'Cochin',
    //  textDecorationLine: "underline",
    //  borderWidth:1,
    width: responsiveWidth(70),
  },
  downArrow: {
    width: 20,
    height: 20,
    marginRight: responsiveWidth(2),
    // Add styles for your down arrow icon
  },
  headder: {
    // marginTop: 20,
  },
  headder_text: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(3),
    color: '#323232',
    marginLeft: responsiveWidth(2),
    fontFamily: 'Times New Roman',
    textDecorationLine: 'underline',
  },
  Lhs: {
    height: responsiveHeight(5),
    width: responsiveWidth(50),
    marginLeft: responsiveWidth(2),
  },

  editButton: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textDecorationLine: 'underline',
    alignSelf: 'flex-end',
    paddingRight: responsiveWidth(3),
    color: 'black',
  },
  Lhs_text: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.8),
    color: '#323232',
    // marginLeft: responsiveWidth(1.5),
    fontFamily: 'Times New Roman',
  },
  Rhs: {
    height: responsiveHeight(8),
    width: responsiveWidth(76),
    borderColor: 'black',
    borderRadius: responsiveWidth(2),
    marginLeft: responsiveWidth(11),
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputContainer: {
    width: '101%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  Rhs_childOne: {
    height: responsiveHeight(5.5),
    width: responsiveWidth(53),
    // borderWidth: responsiveWidth(0.3),
    borderColor: 'black',
    borderRadius: responsiveWidth(2),
    marginLeft: responsiveWidth(5.5),
    justifyContent: 'center',
    alignItems: 'center',
  },
  Rhs_ChildTwo: {
    height: responsiveHeight(5.5),
    width: responsiveWidth(53),
    // borderWidth: responsiveWidth(0.3),
    borderColor: 'black',
    borderRadius: responsiveWidth(2),
    marginLeft: responsiveWidth(5.5),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(2),
  },
  Rhs_text: {
    fontSize: responsiveFontSize(2),
    color: '#000000',
    fontWeight: '500',
    fontFamily: 'Times New Roman',
    marginLeft: responsiveWidth(20),
    top: responsiveHeight(1),
  },
  hr_tag: {
    borderBottomWidth: 4,
    borderBottomColor: '#D7D7D7',
    marginVertical: responsiveHeight(1),
  },
  bio_content: {
    flex: 1,
    marginTop: responsiveHeight(1),
  },
  editButton: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textDecorationLine: 'underline',
    alignSelf: 'flex-end',
    paddingRight: responsiveWidth(3),
    color: 'black',
    // top: responsiveHeight(1)
  },
  textInput: {
    height: responsiveHeight(5.5),
    width: responsiveWidth(53),
    paddingHorizontal: 10,
    // marginBottom: 10,
    width: 200,
    textAlign: 'center',
  },
  bio_title: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#d3d3d3', // Light gray background color
    padding: responsiveWidth(4),
    borderRadius: 8,
    marginTop: responsiveHeight(1),
  },
  bio_title_touchable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  bio_title_text: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.2),
    color: 'black',
    fontFamily: 'Cochin',
    width: responsiveWidth(70),
  },
  downArrowContainer: {
    width: responsiveWidth(6),
    height: responsiveHeight(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  downArrow: {
    width: 20,
    height: 20,
  },
});

//Education

const Education = userid => {
  // console.log('educ', useriii)
  const [expanded, setExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [school, setSchool] = useState();
  const [collage, setCollege] = useState();
  const [qualification, setQualification] = useState();

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        // const userId = await AsyncStorage.getItem('userId');
        // const userIdString = userId.toString(); // Convert to string if needed
        const jwt = await AsyncStorage.getItem('jwt');

        const response = await PublicAPI.get(`user/getUserByUserId?userId=${userid}`, {
          headers: {
            Authorization: `Bearer ${jwt}`,
          },
        });

        // Handle response data as needed
        // setHeight(response.data.data.height);
        setSchool(response.data.data.schoolName);
        setCollege(response.data.data.collegeName);
        setQualification(response.data.data.qualification);
      } catch (error) {
        console.log('Error fetching user data:', error);
        // Log additional details
        if (error.response) {
          console.log('Response status:', error.response.status);
          console.log('Response data:', error.response.data);
        }
      }
    };

    fetchData();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <View
        style={{
          width: '100%',
          flexDirection: 'row',
          backgroundColor: '#d3d3d3', // Light gray background color
          padding: responsiveWidth(2),
          borderRadius: 8,
          marginTop: responsiveHeight(1),
        }}
      >
        <TouchableOpacity style={style.bio_title_touchable} onPress={toggleExpanded}>
          <Text
            style={{
              fontWeight: 'bold',
              fontSize: responsiveFontSize(2.2),
              color: 'black',
              fontFamily: 'Cochin',
              width: responsiveWidth(70),
            }}
          >
            EDUCATION
          </Text>
          <View style={style.downArrowContainer}>
            <Image source={Images.down_arrow} style={style.downArrow} />
          </View>
        </TouchableOpacity>
      </View>

      {expanded && (
        <View style={{ flex: 1, padding: responsiveWidth(2) }}>
          <View style={{ flexDirection: 'row', marginBottom: responsiveHeight(1) }}>
            <View
              style={{ width: responsiveWidth(32), justifyContent: 'center', alignItems: 'center' }}
            >
              <Text style={{ color: 'black', fontSize: responsiveFontSize(2), fontWeight: '600' }}>
                School
              </Text>
            </View>
            <ImageBackground
              style={{
                width: responsiveWidth(64),
                height: responsiveHeight(5),
                justifyContent: 'center',
                alignItems: 'center',
              }}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <Text style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}>{school}</Text>
            </ImageBackground>
          </View>

          <View style={{ flexDirection: 'row', marginBottom: responsiveHeight(1) }}>
            <View
              style={{ width: responsiveWidth(32), justifyContent: 'center', alignItems: 'center' }}
            >
              <Text style={{ color: 'black', fontSize: responsiveFontSize(2), fontWeight: '600' }}>
                Collage
              </Text>
            </View>
            <ImageBackground
              style={{
                width: responsiveWidth(64),
                height: responsiveHeight(5),
                justifyContent: 'center',
                alignItems: 'center',
              }}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <Text style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}>{collage}</Text>
            </ImageBackground>
          </View>

          <View style={{ flexDirection: 'row', marginBottom: responsiveHeight(1) }}>
            <View
              style={{ width: responsiveWidth(32), justifyContent: 'center', alignItems: 'center' }}
            >
              <Text style={{ color: 'black', fontSize: responsiveFontSize(2), fontWeight: '600' }}>
                Graduated
              </Text>
            </View>
            <ImageBackground
              style={{
                width: responsiveWidth(64),
                height: responsiveHeight(5),
                justifyContent: 'center',
                alignItems: 'center',
              }}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <Text style={{ color: 'black', fontSize: responsiveFontSize(2.5) }}>
                {qualification}
              </Text>
            </ImageBackground>
          </View>
        </View>
      )}
    </View>
  );
};
const styleEducation = StyleSheet.create({
  container: {
    //  borderWidth:2,
    //  height: responsiveHeight(28),
    // flex: 1,
    marginBottom: responsiveHeight(1),
  },
  headder_text: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.2),
    color: '#323232',
    marginLeft: responsiveWidth(2),
    fontFamily: 'Times New Roman',
    textDecorationLine: 'underline',
  },
  bio_title_text: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.2),
    color: 'black',
    marginLeft: responsiveWidth(2),
    fontFamily: 'Cochin',
    // textDecorationLine: "underline",
    //  borderWidth:1,
    width: responsiveWidth(70),
  },
  bio_title: {
    flex: responsiveWidth(0.2),
    width: '100%',
    flexDirection: 'row',
    columnGap: responsiveWidth(20),
    marginTop: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    // borderWidth:1
  },
  downArrow: {
    width: 20,
    height: 20,
    marginRight: responsiveWidth(2),
    // Add styles for your down arrow icon
  },
  Lhs: {
    height: responsiveHeight(5),
    width: responsiveWidth(50),
    marginLeft: responsiveWidth(2),
  },
  Lhs_text: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.8),
    color: '#323232',
    marginLeft: responsiveWidth(1.5),
    fontFamily: 'Times New Roman',
  },
  Rhs: {
    height: responsiveHeight(8),
    width: responsiveWidth(76),

    //borderWidth: responsiveWidth(0.3),
    borderColor: 'black',
    borderRadius: responsiveWidth(2),
    marginLeft: responsiveWidth(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '101%',
    height: '100%',
  },
  Rhs_text: {
    fontSize: responsiveFontSize(2.8),
    color: '#000000',
    fontWeight: '500',
    fontFamily: 'Times New Roman',
    // borderWidth: 1
  },
  hr_tag: {
    borderBottomWidth: 4,
    borderBottomColor: '#D7D7D7',
    marginVertical: responsiveHeight(1),
  },
  editButton: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textDecorationLine: 'underline',
    alignSelf: 'flex-end',
    paddingRight: responsiveWidth(3),
  },
  bio_title: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#d3d3d3', // Light gray background color
    padding: responsiveWidth(4),
    borderRadius: 8,
    marginTop: responsiveHeight(1),
  },
  bio_title_touchable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  bio_title_text: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.2),
    color: 'black',
    fontFamily: 'Cochin',
    width: responsiveWidth(70),
  },
  downArrowContainer: {
    width: responsiveWidth(6),
    height: responsiveHeight(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  downArrow: {
    width: 20,
    height: 20,
  },
});

// profession

const Profession = userId => {
  const us = userId;
  const [platformData, setPlatformData] = useState([]);
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  const [filmCountInput, setFilmCountInput] = useState('');
  const [netWorthInput, setNetWorthInput] = useState('');
  const [dailySalaryInput, setDailySalaryInput] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentTitle, setCurrentTitle] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const [editingPlatformId, setEditingPlatformId] = useState(null);
  const [isModalVisibleExp, setModalVisibleExp] = useState(false);
  const [startYear, setStartYear] = useState('');
  const [endYear, setEndYear] = useState('');
  const [currentSubProfessionId, setCurrentSubProfessionId] = useState(null);
  const [subProfessions, setSubProfessions] = useState([]);
  // const toggleModal = () => {
  //   setModalVisibleExp(!isModalVisibleExp);
  // };

  // const years = Array.from(new Array(124), (val, index) => 1900 + index).concat('Present');

  // const toggleEditMode = (platformId) => {

  //   setIsEditing(true)
  //   if (platformId === editingPlatformId) {
  //     // Save changes and exit edit mode
  //     handleSave();
  //     setEditingPlatformId(null);
  //   } else {
  //     // Enter edit mode for the selected platform
  //     setEditingPlatformId(platformId);
  //   }
  // };

  // // useEffect(() => {

  // //   fetchData(); // Fetch data initially when component mounts if expanded

  // // }, []);

  // const handleSave = async () => {
  //   setIsEditing(false)
  //   try {
  //     const platform = platformData.find(platform => platform.platformPermanentId === editingPlatformId);
  //     if (!platform) {
  //       console.log('Platform not found for editing.');
  //       return;
  //     }

  //     const response = await privateAPI.post(
  //       'industryUser/updateIndustryUserPermanentDetails',
  //       {
  //         platformPermanentId: editingPlatformId,
  //         filmCount: filmCountInput,
  //         netWorth: netWorthInput,
  //         dailySalary: dailySalaryInput,

  //         // subProfession: subProfessionsInput.map((sp) => ({
  //         //   subProfessionId: sp.subProfessionId,
  //         //   startingYear: sp.startYear,
  //         //   endingYear: sp.endYear,
  //         // })),
  //       },
  //     );
  //     Alert.alert('Update', `${platform.platformName} Updated`);

  //     console.log('Platform details updated successfully:', response.data);

  //     setFilmCountInput('');
  //     setNetWorthInput('');
  //     setDailySalaryInput('');
  //     setEditingPlatformId(null); // Reset editingPlatformId after saving changes
  //     // Update the state with the new values
  //     setPlatformData(prevState =>
  //       prevState.map(p => {
  //         if (p.platformPermanentId === editingPlatformId) {
  //           return {
  //             ...p,
  //             filmCount: filmCountInput,
  //             netWorth: netWorthInput,
  //             dailySalary: dailySalaryInput,
  //           };
  //         }
  //         return p;
  //       })
  //     );
  //   } catch (error) {
  //     console.log('Error updating platform details:', error);
  //   }
  // };

  const years = Array.from(new Array(124), (val, index) => 1900 + index).concat('Present');

  const toggleModal = subProfessionId => {
    const subProfession = subProfessions.find(sp => sp.subProfessionId === subProfessionId);
    if (subProfession) {
      setStartYear(subProfession.startingYear);
      setEndYear(subProfession.endingYear);
    }
    setCurrentSubProfessionId(subProfessionId);
    setModalVisibleExp(true);
  };

  const saveYearSelection = () => {
    updateSubProfessionYears(currentSubProfessionId, startYear, endYear);
    setModalVisibleExp(false);
  };

  const toggleEditMode = platformId => {
    setIsEditing(true);
    if (platformId === editingPlatformId) {
      handleSave();
      setEditingPlatformId(null);
    } else {
      setEditingPlatformId(platformId);
      const platform = platformData.find(platform => platform.platformPermanentId === platformId);
      if (platform) {
        setFilmCountInput(platform.filmCount.toString());
        setNetWorthInput(platform.netWorth.toString());
        setDailySalaryInput(platform.dailySalary.toString());
        setSubProfessions(platform.professions.flatMap(profession => profession.subProfessions));
      }
    }
  };

  const handleSave = async () => {
    setIsEditing(false);
    try {
      const platform = platformData.find(
        platform => platform.platformPermanentId === editingPlatformId,
      );
      if (!platform) {
        console.log('Platform not found for editing.');
        return;
      }

      const response = await privateAPI.post('industryUser/updateIndustryUserPermanentDetails', {
        platformPermanentId: editingPlatformId,
        filmCount: filmCountInput,
        netWorth: netWorthInput,
        dailySalary: dailySalaryInput,
        subProfession: subProfessions.map(subProf => ({
          subProfessionId: subProf.subProfessionId,
          startingYear: subProf.startingYear,
          endingYear: subProf.endingYear,
        })),
      });

      Alert.alert('Update', `${platform.platformName} Updated`);

      console.log('Platform details updated successfully:', response.data);

      setFilmCountInput('');
      setNetWorthInput('');
      setDailySalaryInput('');
      setEditingPlatformId(null);

      setPlatformData(prevState =>
        prevState.map(p => {
          if (p.platformPermanentId === editingPlatformId) {
            return {
              ...p,
              filmCount: filmCountInput.toString(),
              netWorth: netWorthInput.toString(),
              dailySalary: dailySalaryInput.toString(),
              professions: p.professions.map(profession => ({
                ...profession,
                subProfessions: profession.subProfessions.map(subProf => {
                  const updatedSubProf = subProfessions.find(
                    sp => sp.subProfessionId === subProf.subProfessionId,
                  );
                  return updatedSubProf || subProf;
                }),
              })),
            };
          }
          return p;
        }),
      );
    } catch (error) {
      console.log('Error updating platform details:', error);
    }
  };

  const updateSubProfessionYears = (subProfessionId, startYear, endYear) => {
    setSubProfessions(prev =>
      prev.map(subProf =>
        subProf.subProfessionId === subProfessionId
          ? { ...subProf, startingYear: startYear, endingYear: endYear }
          : subProf,
      ),
    );
  };

  const fetchData = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const resp = await privateAPI.post(
        `industryUser/getIndustryUserPermanentDetails?userId=${userId}`,
      );
      const response = resp.data;

      // console.log(response[0].professions[0].subProfessions[0].subProfessionName);

      const modifiedData = response.map(item => ({
        platformName: item.platformName,
        industries: item.industries.map(industry => ({
          industryName: industry.industryName,
          imageURL: `data:image/jpeg;base64,${industry.industryimage}`, // Decode base64 to image URL
        })),
        professions: item.professions.map(profession => ({
          professionName: profession.professionName,
          // subProfessions: profession.subProfessionName || [],
          subProfessions: profession.subProfessions.map(subName => subName.subProfessionName) || [],
          startYear: profession.subProfessions.map(subName => subName.startingYear) || [],
          endYear: profession.subProfessions.map(subName => subName.endingYear) || [],
          subProfessionId: profession.subProfessions.map(subName => subName.subProfessionId) || [],
          imageURL: `data:image/jpeg;base64,${profession.image}`, // Decode base64 to image URL
        })),
        filmCount: item.filmCount,
        netWorth: item.netWorth,
        dailySalary: item.dailySalary,
        platformPermanentId: item.platformPermanentId,
        platformImageURL: `data:image/jpeg;base64,${item.platformImage}`, // Decode base64 to image URL
        filePaths: item.outputWebModelList.map(file => ({
          filePath: file.filePath,
          description: file.description,
        })),
      }));

      setPlatformData(modifiedData);
      setLoading(false);
    } catch (error) {
      console.log('Error fetching data:', error);
      setLoading(false);
    }
  };

  // State to track the platform being edited
  const [projectPlatformId, setProjectPlatformId] = useState(null);
  const [openingImagePicker, setOpeningImagePicker] = useState(false);

  const project = platformId => {
    console.log('platformId', platformId);
    if (platformId === projectPlatformId) {
      // Save changes and exit edit mode
      openImagePicker(platformId);
      setProjectPlatformId(null);
    } else {
      // Enter edit mode for the selected platform
      setProjectPlatformId(platformId);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await privateAPI.post(
          `industryUser/getIndustryUserPermanentDetails?userId=${userId}`,
          {},
        );
        setPlatformData(response.data);
        setLoading(false);
      } catch (error) {
        console.log('Error fetching data:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  //project

  const [description, setDescription] = useState('');
  const [platformId, setPlatformId] = useState(null);

  const openImagePicker = id => {
    setPlatformId(id);
    const options = {
      mediaType: 'photo',
      includeBase64: false,
      maxHeight: 300,
      maxWidth: 300,
    };

    launchImageLibrary(options, response => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorCode) {
        console.log('Image picker error: ', response.errorMessage);
      } else {
        const selectedImage = response.assets[0];
        setSelectedImage(selectedImage);
        setModalVisible(true); // Show the modal to enter description
      }
    });
  };

  const uploadImage = async () => {
    if (!selectedImage) {
      Alert.alert('No image selected', 'Please select an image first.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('No description', 'Please enter a description.');
      return;
    }

    try {
      const userId = await AsyncStorage.getItem('userId');
      const jwt = await AsyncStorage.getItem('jwt');

      const formData = new FormData();
      formData.append('userId', userId);
      formData.append('platformPermanentId', platformId); // Replace with actual platform ID
      formData.append('fileInputWebModel.description', description);

      const imageUriParts = selectedImage.uri.split('.');
      const fileType = imageUriParts[imageUriParts.length - 1];
      formData.append('fileInputWebModel.files[0]', {
        uri: selectedImage.uri,
        name: `image.${fileType}`,
        type: `image/${fileType}`,
      });

      const response = await privateAPI.post('IndustryUser/project/saveProjectFiles', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.status === 1) {
        Alert.alert('Success', 'Image uploaded successfully.');
      } else {
        Alert.alert('Upload failed', `Server returned status: ${response.data.status}`);
      }
    } catch (error) {
      console.log('Failed to upload image:', error);
      Alert.alert('Error', 'Failed to upload image. Please try again.');
    }

    // Reset state
    setSelectedImage(null);
    setDescription('');
    setModalVisible(false);
  };

  // Render JSX based on fetched data
  return (
    <View style={styleProfession.containers}>
      <View style={styleProfession.bio_title}>
        <TouchableOpacity style={styleProfession.bio_title_touchable} onPress={toggleExpanded}>
          <Text style={styleProfession.bio_title_text}>PROFESSION</Text>
          <View style={styleProfession.downArrowContainer}>
            <Image source={Images.down_arrow} style={styleProfession.downArrow} />
          </View>
        </TouchableOpacity>
      </View>

      {expanded && (
        <ScrollView style={{ width: responsiveWidth(100), marginTop: responsiveHeight(1) }}>
          {loading ? (
            <Text style={{ textAlign: 'center' }}>Loading...</Text>
          ) : (
            platformData.map((platform, index) => (
              <View key={index} style={styleProfession.platformContainer}>
                <View
                  style={{
                    flexDirection: 'row',
                    columnGap: responsiveWidth(3),
                    width: responsiveWidth(100),
                    padding: responsiveWidth(1),
                  }}
                >
                  <View
                    style={{
                      width: responsiveHeight(19),
                      height: responsiveHeight(12),
                      justifyContent: 'center',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      top: responsiveHeight(1),
                    }}
                  >
                    <ImageBackground
                      style={{
                        width: '100%',
                        flexDirection: 'row',
                        justifyContent: 'center',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                      }}
                      source={Images.Medium_B_User_Profile}
                      resizeMode="stretch"
                    >
                      <View
                        style={{
                          width: responsiveWidth(21),
                          height: responsiveHeight(10),
                          right: responsiveWidth(2),
                          margin: responsiveWidth(1),
                        }}
                      >
                        <FastImage
                          source={{ uri: platform.platformImage }}
                          style={{ width: '100%', height: '80%' }}
                          resizeMode="stretch"
                        />
                      </View>

                      <Text style={[styleProfession.platformName, styleProfession.border]}>
                        {platform.platformName}
                      </Text>
                    </ImageBackground>
                  </View>
                  <View style={{ width: responsiveWidth(58) }}>
                    <View style={styleProfession.industriesContainer}>
                      {platform.industries.map((industry, index) => (
                        <ImageBackground
                          key={index}
                          style={{
                            width: responsiveWidth(45),
                            marginBottom: responsiveHeight(1),
                            flexDirection: 'row',
                            justifyContent: 'center',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                          }}
                          source={Images.Medium_B_User_Profile}
                          resizeMode="stretch"
                        >
                          <View
                            style={{
                              width: responsiveWidth(9),
                              height: responsiveHeight(5),
                              right: responsiveWidth(2),
                            }}
                          >
                            <Image
                              source={{ uri: industry.imageURL }}
                              style={{ width: '90%', height: '80%', padding: 1 }}
                              resizeMode="stretch"
                            />
                          </View>
                          <View style={{ width: responsiveWidth(29) }}>
                            <Text style={styleProfession.industry}>{industry.industryName}</Text>
                          </View>
                        </ImageBackground>
                      ))}
                    </View>
                    <View style={styleProfession.professionsContainer}>
                      {platform.professions.map((profession, index) => (
                        <View key={index} style={styleProfession.professionContainer}>
                          <ImageBackground
                            style={{
                              width: responsiveWidth(53),
                              marginBottom: responsiveHeight(1),
                              flexDirection: 'row',
                              justifyContent: 'center',
                              alignItems: 'center',
                              flexWrap: 'wrap',
                            }}
                            source={Images.Medium_B_User_Profile}
                            resizeMode="stretch"
                          >
                            <View
                              style={{
                                width: responsiveWidth(9),
                                height: responsiveHeight(6),
                                right: responsiveWidth(2),
                              }}
                            >
                              <FastImage
                                source={{ uri: profession.professionIcon }}
                                style={{ width: '100%', height: '80%' }}
                                resizeMode="stretch"
                              />
                            </View>
                            <View style={{ width: responsiveWidth(29) }}>
                              <Text style={styleProfession.profession}>
                                {profession.professionName}
                              </Text>
                            </View>
                          </ImageBackground>
                          {profession.subProfessions.map((subProfession, subIndex) => (
                            <View
                              style={{
                                flexDirection: 'row',
                                rowGap: 1,
                                width: responsiveWidth(52),
                                justifyContent: 'center',
                                alignItems: 'center',
                              }}
                            >
                              <ImageBackground
                                key={subIndex}
                                style={{
                                  width: responsiveWidth(30),
                                  marginBottom: responsiveHeight(1),
                                  padding: 2,
                                  flexDirection: 'row',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  height: responsiveHeight(5.5),
                                }}
                                source={Images.Medium_B_User_Profile}
                                resizeMode="stretch"
                              >
                                <Text style={styleProfession.subProfession}>
                                  {subProfession.subProfessionName}{' '}
                                </Text>
                              </ImageBackground>

                              {editingPlatformId === platform.platformPermanentId ? (
                                <TouchableOpacity
                                  onPress={() => toggleModal(subProfession.subProfessionId)}
                                  style={{ marginLeft: responsiveWidth(3) }}
                                >
                                  <Icon name="calendar" size={responsiveWidth(7)} color="blue" />
                                </TouchableOpacity>
                              ) : (
                                <Text style={styleProfession.subProfessionYear}>
                                  {subProfession.startingYear ?? 'N/A'} -{' '}
                                  {subProfession.endingYear ?? 'N/A'}
                                </Text>
                              )}

                              {/* <Text style={styles.subProfession}>{profession.endYear}</Text> */}
                            </View>
                          ))}
                        </View>
                      ))}
                    </View>

                    <View style={styleProfession.professionContainer}>
                      <ImageBackground
                        style={{
                          width: responsiveWidth(45),
                          height: responsiveHeight(5.5),
                          marginBottom: responsiveHeight(1),
                          flexDirection: 'row',
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}
                        source={Images.Medium_B_User_Profile}
                        resizeMode="stretch"
                      >
                        {editingPlatformId === platform.platformPermanentId ? (
                          <TextInput
                            placeholder="Film Count"
                            value={filmCountInput}
                            onChangeText={text => setFilmCountInput(text)}
                            keyboardType="numeric"
                          />
                        ) : (
                          <Text style={{ color: 'black' }}>
                            {platform.filmCount !== null
                              ? `${platform.filmCount} ${platform.platformName}`
                              : `0 ${platform.platformName}`}
                          </Text>
                        )}
                      </ImageBackground>
                    </View>
                    <View style={styleProfession.professionContainer}>
                      <ImageBackground
                        style={{
                          width: responsiveWidth(45),
                          height: responsiveHeight(5.5),
                          marginBottom: responsiveHeight(1),
                          flexDirection: 'row',
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}
                        source={Images.Medium_B_User_Profile}
                        resizeMode="stretch"
                      >
                        {editingPlatformId === platform.platformPermanentId ? (
                          <TextInput
                            placeholder="Net Worth"
                            value={netWorthInput}
                            onChangeText={text => setNetWorthInput(text)}
                            keyboardType="numeric"
                          />
                        ) : (
                          <Text style={{ color: 'black' }}>Net Worth: {platform.netWorth}</Text>
                        )}
                      </ImageBackground>
                    </View>
                    <View style={styleProfession.professionContainer}>
                      <ImageBackground
                        style={{
                          width: responsiveWidth(45),
                          height: responsiveHeight(5.5),
                          marginBottom: responsiveHeight(1),
                          flexDirection: 'row',
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}
                        source={Images.Medium_B_User_Profile}
                        resizeMode="stretch"
                      >
                        {editingPlatformId === platform.platformPermanentId ? (
                          <TextInput
                            placeholder="Daily Salary"
                            value={dailySalaryInput}
                            onChangeText={text => setDailySalaryInput(text)}
                            keyboardType="numeric"
                          />
                        ) : (
                          <Text style={{ color: 'black' }}>
                            Daily Salary: {platform.dailySalary}
                          </Text>
                        )}
                      </ImageBackground>
                    </View>
                  </View>
                </View>
                <View style={{ width: '100%' }}>
                  <Text
                    style={{
                      fontSize: 25,
                      color: '#323232',
                      fontWeight: 'bold',
                      marginLeft: 10,
                      textDecorationLine: 'underline',
                    }}
                  >
                    Projects
                  </Text>
                </View>
                <ScrollView
                  horizontal
                  contentContainerStyle={{ margin: 1 }}
                  style={{ width: '100%', padding: responsiveWidth(1) }}
                >
                  {/* <View style={{ marginRight: responsiveWidth(2) }}>
                    <TouchableOpacity onPress={() => openImagePicker(platform.platformPermanentId)} style={{ width: 130, height: 150, borderWidth: 1, backgroundColor: "#F5F5F5", }} >
                      <Image source={require('../../Assets/Home_Icon_And_Fonts/plus_icon.png')} style={{ width: 80, height: 80, alignSelf: 'center', top: 29 }} />
                    </TouchableOpacity>
                    <Modal
                      animationType="slide"
                      transparent={true}
                      visible={modalVisible}
                      onRequestClose={() => {
                        setModalVisible(!modalVisible);
                      }}
                    >
                      <View style={styleProfession.modalView}>
                        {selectedImage && (
                          <Image source={{ uri: selectedImage.uri }} style={styleProfession.image} />
                        )}
                        <TextInput
                          style={styleProfession.textInput}
                          placeholder="Enter description"
                          value={description}
                          onChangeText={setDescription}
                        />
                        <TouchableOpacity
                          style={styleProfession.uploadButton}
                          onPress={uploadImage}
                        >
                          <Text style={styleProfession.textStyle}>Upload Image</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styleProfession.cancelButton}
                          onPress={() => setModalVisible(!modalVisible)}
                        >
                          <Text style={styleProfession.textStyle}>Cancel</Text>
                        </TouchableOpacity>
                      </View>
                    </Modal>
                  </View> */}

                  {platform.outputWebModelList.map((file, index) => (
                    <View
                      style={{
                        width: 130,
                        height: 150,
                        borderWidth: 1,
                        backgroundColor: '#F5F5F5',
                        marginRight: responsiveWidth(2),
                      }}
                    >
                      <Image
                        key={index}
                        source={{ uri: file.filePath }}
                        style={{ width: '100%', height: '100%' }}
                        resizeMode="stretch"
                      />
                      <View style={{ borderWidth: 1 }}>
                        <Text style={styles.fileDescription}>{file.description}</Text>
                      </View>
                    </View>
                  ))}
                </ScrollView>

                <View
                  style={{
                    borderBottomWidth: responsiveHeight(0.5),
                    borderBottomColor: 'gray',
                    width: responsiveWidth(100),
                    marginTop: responsiveHeight(0.5),
                    marginBottom: responsiveHeight(2),
                  }}
                />
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
};

const styleProfession = StyleSheet.create({
  containers: {},
  horizontalLine: {
    borderBottomWidth: 6,
    borderBottomColor: 'black',
    marginVertical: 5, // Adjust the vertical margin as needed
  },
  editButton: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textDecorationLine: 'underline',
    alignSelf: 'flex-end',
    paddingRight: responsiveWidth(3),
    top: responsiveHeight(0.5),
    color: 'black',
  },
  downArrow: {
    width: 20,
    height: 20,
    marginRight: responsiveWidth(2),
    // Add styles for your down arrow icon
  },
  bio_title_text: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.2),
    color: 'black',
    marginLeft: responsiveWidth(2),
    fontFamily: 'Cochin',
    // textDecorationLine: "underline",
    //  borderWidth:1,
    width: responsiveWidth(70),
  },
  bio_title: {
    flex: responsiveWidth(0.2),
    width: '100%',
    flexDirection: 'row',
    columnGap: responsiveWidth(20),
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(2),
  },
  platformContainer: {
    flex: 1,

    alignItems: 'center',
  },
  bottomLine: {
    borderBottomWidth: 6,
    borderBottomColor: 'red',
    marginBottom: responsiveHeight(1),
  },
  platformName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'black',

    textAlign: 'center',
  },
  industriesContainer: {
    marginLeft: responsiveWidth(2),
    marginBottom: 5,
  },
  industry: {
    fontWeight: 'bold',
    color: 'black',
  },
  professionsContainer: {
    //  marginLeft: responsiveWidth(2),
  },
  professionContainer: {
    marginBottom: 5,
  },
  profession: {
    fontWeight: 'bold',
    color: 'black',
  },
  subProfession: {
    color: 'black',
    textAlign: 'center',
    fontSize: responsiveFontSize(1.9),
  },
  subProfessionYear: {
    color: 'black',
    textAlign: 'center',
    width: responsiveWidth(22),
  },
  image: {
    alignSelf: 'center',
    width: 300,
    height: 300,
    // marginVertical: 16,
  },
  textInput: {
    width: '100%',
    padding: 8,
    borderColor: '#ccc',
    borderWidth: 1,
    marginVertical: 8,
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  uploadButton: {
    backgroundColor: '#2196F3',
    borderRadius: 20,
    padding: 10,
    elevation: 2,
  },
  cancelButton: {
    backgroundColor: '#f44336',
    borderRadius: 20,
    padding: 10,
    elevation: 2,
    marginTop: 10,
  },
  textStyle: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  bio_title: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#d3d3d3', // Light gray background color
    padding: responsiveWidth(2),
    borderRadius: 8,
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(1),
  },
  bio_title_touchable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  bio_title_text: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.2),
    color: 'black',
    fontFamily: 'Cochin',
    width: responsiveWidth(70),
  },
  downArrowContainer: {
    width: responsiveWidth(6),
    height: responsiveHeight(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  downArrow: {
    width: 20,
    height: 20,
  },
  button: {
    padding: 10,
    backgroundColor: '#007BFF',
    borderRadius: 5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    marginVertical: 10,
    color: 'black',
  },
  picker: {
    width: '100%',
    height: 50,
  },
});

const MyActive = userId => {
  const navigation = useNavigation();
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? DarkTheme : DefaultTheme;

  // Ensure theme object exists and has colors property
  const { colors } = theme || {};
  // If theme or colors is undefined, provide default values
  //  const [userPost, setUserPost] = useState([]);

  const [pageNo, setPageNo] = useState(1);
  const [loading, setLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [lat, setLat] = useState(0);
  const [lon, setLon] = useState(0);
  const isFetchingRef = useRef(false);

  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [userPost, setUserPost] = useState([]);
  // const fetchUserPost = async (page) => {
  //   if (isFetchingRef.current) return;
  //   isFetchingRef.current = true;

  //   try {
  //     const response = await privateAPI.get(`user/post/getAllUsersPosts?pageNo=${page}&pageSize=1`, {
  //       headers: {
  //         'Content-Type': 'application/json',
  //       }
  //     });

  //     const responseData = await response.data;
  //     if (responseData.status === 1) {
  //       setUserPost(prevPosts => page === 1 ? responseData.data : [...prevPosts, ...responseData.data]);
  //       console.log('Fetched User Post', responseData.data);
  //     } else {
  //       console.log('Fetching Failed in user post:', responseData.message);
  //     }
  //   } catch (e) {
  //     console.log('Fetching Failed in user post:', e.message || e);
  //   } finally {
  //     isFetchingRef.current = false;
  //     setLoading(false);
  //     setIsFetching(false);
  //   }
  // };

  // useEffect(() => {
  //   fetchUserPost(pageNo);
  // }, [pageNo]);

  //   useEffect(() => {
  //     const handleRefresh = () => {
  //       console.log('Refresh event received');
  //       setPageNo(1);
  //     };
  //
  //     eventEmitter.on('refreshPostfeedContainer', handleRefresh);
  //
  //     return () => {
  //       eventEmitter.off('refreshPostfeedContainer', handleRefresh);
  //     };
  //   }, []);

  const [userType, setUserType] = useState();

  const fetchUserPost = async () => {
    try {
      const posts = await privateAPI.get(`user/post/getPostsByUserId?userId=${userId}`);
      setUserPost(posts.data.data);
    } catch (e) {
      console.log('Fetching Failed in user post', e);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchUserPost();
  }, []);

  useEffect(() => {
    const handleRefresh = () => {
      console.log('Refresh event received');
      fetchUserPost();
    };

    eventEmitter.on('refreshPostfeedContainer', handleRefresh);

    return () => {
      eventEmitter.off('refreshPostfeedContainer', handleRefresh);
    };
  }, []);

  if (loading) {
    return <ActivityIndicator size="large" color="#0000ff" />;
  }

  const Datas = ({ item }) => {
    const [imageUrl, setImageUrl] = useState(item.postFiles[0]?.filePath || '');
    const [imageUrls, setImageUrls] = useState([]);

    const [caption, setCaption] = useState('');
    const [hitLike, setHitLike] = useState(false);
    const [likeId, setLikeId] = useState(null);

    const [likeCount, setLikeCount] = useState(item.likeCount);
    const [shareCount, setShareCount] = useState(item.shareCount);
    const [commentCount, setCommentCount] = useState(item.commentCount);
    const [profilePicUrl, setProfilePicUrl] = useState(null);
    const [usertype, setUsertype] = useState(item.userType);

    const [like, setLike] = useState(item.likes || 0);
    const [privateOrPublic, setPrivateOrPublic] = useState(item.privateOrPublic);
    const [likeStatus, setLikeStatus] = useState(item.likeStatus);
    const [pinStatus, setPinStatus] = useState(item.pinStatus);
    const [profileURL, setProfileURL] = useState();
    const [promoteFlag, setPromoteFlag] = useState(item.promoteFlag);

    // Initialize likes with the value from the item
    // const [hitlike, setHitlike] = useState(false);

    useEffect(() => {
      if (item.postFiles && item.postFiles.length > 0) {
        const firstPostFile = item.postFiles[0]; // Access the first element of the postFiles array
        setImageUrl(firstPostFile?.filePath);
        setElapsedTime(firstPostFile.elapsedTime);
      }
      setPostId(item.id);
      setUserId(item.userId);
      // setCountLike(item.LikeCount);
    }, []);

    useEffect(() => {
      if (item.postFiles && item.postFiles.length > 0) {
        const postFilePaths = item.postFiles.map(file => file.filePath);
        setImageUrls(postFilePaths);
      }

      // setCountLike(item.likeCount);
    }, [item]);

    const [loginUserId, setLoginUserId] = useState();
    useEffect(() => {
      const userId = async () => {
        const id = await AsyncStorage.getItem('id');
        setLoginUserId(id);
      };
      userId();
    }, []);

    useEffect(() => {
      const fetchProfilePicture = async () => {
        const id = await AsyncStorage.getItem('id');
        const requestData = { userId: id };

        try {
          const response = await privateAPI.post('user/getProfilePic', requestData);
          const data = response.data;
          if (data.status === 1) {
            const profilePicUrl = data.data.filePath;
            setProfileURL(profilePicUrl);
          } else {
            setProfileURL(null);
            //              console.log('Profile pic not found:', data.message);
          }
        } catch (error) {
          setProfilePicUrl(null);
          console.log('Error fetchProfilePicture in postfeedcontainer: ', error);
        }
      };

      fetchProfilePicture();
    }, []);

    const options = {
      notation: 'compact',
      compactDisplay: 'short',
    };

    // const likeSound = new Sound('likesound.mp3', undefined, error => {
    //   if (error) {
    //     console.log('Failed to load the like sound', error);
    //     return;
    //   }
    // });

    // const unlikeSound = new Sound('likesound.mp3', undefined, error => {
    //   if (error) {
    //     console.log('Failed to load the unlike sound', error);
    //   }
    // });

    const handleLikePress = async (id, likeIds) => {
      console.log('Log id', id, likeIds);
      try {
        const userId = await AsyncStorage.getItem('userId');
        // Call the API to add or remove like
        console.log('Postlike', userId, postId, likeIds);
        const likeResponse = await privateAPI.post('user/post/addLike', {
          category: 'Post',
          userId: userId,
          postId: postId,
          likeId: likeIds,
        });
        // Update like state based on the response
        if (!hitLike) {
          // If post wasn't liked, now liking it
          console.log('Like posted successfully for post with id:', postId);
          const data = likeResponse.data.data;
          const likeid = data.likeId;
          console.log('response', data);
          setLikeId(likeid);
          setLike(like + 1); // Update the like count
          setHitLike(true); // Set like status to true

          // Play like sound
          likeSound.play(success => {
            if (!success) {
              console.log('Failed to play like sound');
            }
          });
        } else {
          // If post was liked, now unliking it
          console.log('Post unliked successfully:', postId);
          console.log('response', likeResponse.data);

          setLike(like - 1); // Decrement the like count
          setHitLike(false); // Set like status to false

          // Play unlike sound
          unlikeSound.play(success => {
            if (!success) {
              console.log('Failed to play unlike sound');
            }
          });
        }

        const count = likeResponse.data.data;
        console.log('count', count.totalLikesCount);
        setLikeCount(count.totalLikesCount); // Update like count from the response
        setLikeStatus(count.status);
      } catch (error) {
        console.log('Error:', error.message);
        console.log('postid', postId);
        const userId = await AsyncStorage.getItem('userId');
        console.log('suriD', userId);
      }
    };

    const deletePost = async () => {
      const url = '/user/post/deletePostById';
      const body = {
        mediaFilesIds: [postId],
        userId: userId,
      };

      try {
        const response = await privateAPI.post(url, body);
        Alert.alert('Success', 'Post deleted successfully,');
        fetchUserPost();
        console.log('Post deleted successfully:', response.data);
      } catch (error) {
        Alert.alert('Error', 'Failed to delete post');
        console.error('Error deleting post:', error.response ? error.response.data : error.message);
      }
    };

    const promoteEdit = () => {
      navigation.navigate('PromoteEdit', {
        imageUrls,
        id: postId,
      });
      console.log('Image URLs', imageUrls);
      console.log('ID passed', postId);
    };

    const [paused, setPaused] = useState(true);
    const [currentTime, setCurrentTime] = useState(0); // Current time of the video
    const isFileArrayEmpty = !item?.postFiles || item.postFiles.length === 0;
    const [postId, setPostId] = useState(null); // Add postId state
    const [userId, setUserId] = useState(null);
    const [elapsedTime, setElapsedTime] = useState('');
    const LongTextComponent = ({ text }) => {
      const [showFullText, setShowFullText] = useState(false);

      const toggleTextVisibility = () => {
        setShowFullText(!showFullText);
      };

      const handleSeeLess = () => {
        setShowFullText(false);
      };

      return (
        <View
          style={{
            width: responsiveWidth(94),
            padding: responsiveWidth(1),
          }}
        >
          <Text
            style={{
              fontSize: responsiveFontSize(1.8),
              fontWeight: '400',
              lineHeight: responsiveHeight(2.5),
              color: 'black',
              textAlign: 'justify',
              flexDirection: 'row',
              fontFamily: 'Quicksand-SemiBold',
            }}
            numberOfLines={showFullText ? undefined : 3}
          >
            {text}
          </Text>
          {text.length > 40 && (
            <View>
              {showFullText ? (
                <TouchableOpacity onPress={handleSeeLess}>
                  <Text style={{ color: 'blue' }}>See Less</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity onPress={toggleTextVisibility}>
                  <Text style={{ color: 'blue' }}>See More</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      );
    };

    const onSharePress = async () => {
      const options = {
        // Your default message
        // message: `${item.caption} `,
        message: imageUrl,
      };
      try {
        const result = await Share.share(options);
        if (result.action === Share.sharedAction) {
          console.log('Post shared successfully');
          // Assuming you want to share the file after sharing via Share API
          const shareResponse = await privateAPI.post('user/post/addShare', {
            userId: userId,
            // postUrl: imageUrl,
            postId: postId,
          });
          console.log('File shared via API successfully');
          console.log('psotId', postId);
          const count = shareResponse.data.data;
          setShareCount(count.totalSharesCount);
          console.log('share count ', count.totalSharesCount);
        } else if (result.action === Share.dismissedAction) {
          console.log('Share dismissed');
        }
      } catch (error) {
        console.log('Error sharing post:', error.message);
      }
    };
    const [visible, setVisible] = useState(false);

    const handle_seemoreicon = () => {
      setVisible(!visible);
    };

    const [comvisible, setcomvisible] = useState(false);

    const commentvisible = () => {
      setcomvisible(!comvisible);
    };

    const pinPost = async postId => {
      try {
        const body = {
          flag: 1,
          pinMediaId: postId,
        };

        // Make API call to pin the post using postId
        const response = await privateAPI.post('/pin/addPin', body);
        // Handle response as needed
        console.log('Post pinned successfully:', response.data);
        Alert.alert('success', 'Post pinned successfully');
      } catch (error) {
        console.log('Error pinning post:', error);
      }
    };

    const reportPost = async postId => {
      try {
        const body = {
          postId: postId,
          reason: 'report',
        };
        const response = await privateAPI.post('/report/addPostReport', body);
        console.log('reported Post successfully:', response.data);
        Alert.alert('success', 'reported Post successfully');
      } catch (error) {
        console.log('Error repoting post:', error);
      }
    };

    const { width, height } = useWindowDimensions();
    const [isCommentVisible, setCommentVisible] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [comments, setComments] = useState([]);
    const [activeCommentId, setActiveCommentId] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editedComment, setEditedComment] = useState('');
    const [commentHitLike, setCommentHitLike] = useState(false);
    const [commentLikeId, setCommentLikeId] = useState(null);
    const [commentLikeCount, setCommentLikeCount] = useState(0);
    const [commentLike, setCommentLike] = useState(item.likes || 0);
    const [commentLikeStatus, setCommentLikeStatus] = useState(comments.commentLikeStatus);
    const [replyText, setReplyText] = useState('');
    const [replyToCommentId, setReplyToCommentId] = useState(null);
    const [likedComments, setLikedComments] = useState({});
    const [childCommentsVisibility, setChildCommentsVisibility] = useState({});

    // Handle comment press function

    const onCommentPress = async id => {
      setPostId(id);
      setCommentVisible(true);
      if (id) {
        await fetchComment(id);
      } else {
        console.log('PostId is null');
      }
    };
    const closeCommentModal = () => {
      setCommentVisible(!isCommentVisible);
    };

    const handleCommentSubmit = async () => {
      try {
        const trimmedComment = commentText.trim();
        const userId = await AsyncStorage.getItem('userId');

        if (!trimmedComment) {
          alert('Comment section should not be empty');
          return;
        }

        if (!postId) {
          console.log('PostId is null');
          return;
        }

        const commentResponse = await privateAPI.post(`user/post/addComment`, {
          category: 'Post',
          postId: postId,
          content: trimmedComment,
          userId: userId,
        });

        console.log('Comment posted successfully:', commentResponse.data);
        console.log(postId);
        console.log(trimmedComment);

        await fetchComment(postId); // Fetch comments after adding a new one
        setCommentText('');
        const count = commentResponse.data.data;
        console.log('post comment response', count);
        setCommentCount(count.totalCommentCount);

        console.log('comment count', count.totalCommentCount); // Check comment count
      } catch (error) {
        console.log('Error posting comment:', error);
      }
    };

    const handleEditComment = (commentId, content) => {
      setIsEditing(true);
      setActiveCommentId(commentId);
      setEditedComment(content);
    };

    const handleCommentUpdate = async commentId => {
      try {
        const userId = await AsyncStorage.getItem('userId');

        const response = await privateAPI.post(`user/post/updateComment`, {
          category: 'Post',
          commentId: commentId,
          postId: postId,
          userId: userId,
          content: editedComment,
        });
        fetchComment();
        console.log('Comment edit API response: ', response.data);
        setIsEditing(false);
        setActiveCommentId(null);
        setEditedComment('');
      } catch (error) {
        console.log('Error while updating the comment: ', error);
      }
    };

    const fetchComment = async () => {
      try {
        const response = await privateAPI.post('user/post/getComment', {
          postId,
        });

        // Ensure response.data.data is an array
        const commentsData = Array.isArray(response.data.data)
          ? response.data.data.map(comment => ({
              ...comment,
              childComments: comment.childComments || [], // Ensure childComments is an array
            }))
          : [];
        setComments(commentsData);
        const userIds = [...new Set(commentsData.map(comment => comment.userId))];
        console.log('User IDs:', userIds);
      } catch (error) {
        console.log('Error fetching comments:', error);
      }
    };

    const handleReplyPress = async commentId => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        const requestData = {
          category: 'Comment',
          postId: postId,
          userId: userId,
          parentCommentId: commentId,
          content: replyText,
        };

        const response = await privateAPI.post('user/post/addComment', requestData);
        const data = response.data;

        if (data.status === 1) {
          console.log('Reply sent successfully:', data);
          setReplyText('');
          setActiveCommentId(null); // Close the reply input box by resetting activeCommentId
          fetchComment();
        } else {
          console.log('Failed to send reply:', data.message);
        }
      } catch (error) {
        console.log('Error sending reply:', error);
      }
    };

    useEffect(() => {
      const fetchLikedComments = async () => {
        const storedLikedComments = await AsyncStorage.getItem('likedComments');
        if (storedLikedComments) {
          setLikedComments(JSON.parse(storedLikedComments));
        }
      };

      fetchLikedComments();
    }, []);

    const handleLikeComment = async (commentId, commentLikeId) => {
      try {
        console.log(`Attempting to like/unlike comment with ID: ${commentId}`);
        const userId = await AsyncStorage.getItem('userId');
        if (!userId) {
          console.log('User ID not found');
          return;
        }

        console.log(`User ID found: ${userId}`);

        const findComment = (commentsArray, commentId) => {
          for (let i = 0; i < commentsArray.length; i++) {
            if (commentsArray[i].commentId === commentId) {
              return {
                comment: commentsArray[i],
                parentIndex: -1,
                index: i,
                isChildComment: false,
              };
            }
            if (commentsArray[i].childComments && commentsArray[i].childComments.length > 0) {
              const childResult = findComment(commentsArray[i].childComments, commentId);
              if (childResult.comment) {
                return { ...childResult, parentIndex: i, isChildComment: true };
              }
            }
          }
          return { comment: null };
        };

        const {
          comment: targetComment,
          parentIndex,
          index: targetIndex,
          isChildComment,
        } = findComment(comments, commentId);
        if (!targetComment) {
          console.log(`Comment with ID ${commentId} not found`);
          return;
        }

        console.log(`Found comment: ${JSON.stringify(targetComment)}`);

        const isLiked = !!targetComment.commentLikeId;
        const postId = targetComment.postId;

        console.log(`Sending request to like/unlike comment with ID: ${commentId}`);

        const requestBody = {
          category: 'Comment',
          userId: userId,
          commentId: commentId,
          postId: postId,
          likeId: isLiked ? targetComment.commentLikeId : null,
        };

        const commentLikeResponse = await privateAPI.post('user/post/addLike', requestBody);

        console.log(`API response: ${JSON.stringify(commentLikeResponse.data)}`);

        let updatedComments = [...comments];
        const newLikeId = isLiked ? null : commentLikeResponse.data.data.likeId;
        const increment = isLiked ? -1 : 1;

        if (isChildComment && parentIndex !== -1) {
          updatedComments[parentIndex] = {
            ...updatedComments[parentIndex],
            childComments: updatedComments[parentIndex].childComments.map(child =>
              child.commentId === commentId
                ? {
                    ...child,
                    commentLikeId: newLikeId,
                    totalLikesCount: child.totalLikesCount + increment,
                    commentHitLike: !isLiked,
                  }
                : child,
            ),
          };
        } else {
          updatedComments[targetIndex] = {
            ...updatedComments[targetIndex],
            commentLikeId: newLikeId,
            totalLikesCount: updatedComments[targetIndex].totalLikesCount + increment,
            commentHitLike: !isLiked,
          };
        }

        setComments(updatedComments);

        const updatedLikedComments = { ...likedComments };
        if (isLiked) {
          delete updatedLikedComments[commentId];
        } else {
          updatedLikedComments[commentId] = newLikeId;
        }
        setLikedComments(updatedLikedComments);

        // Store the updated likedComments in AsyncStorage
        await AsyncStorage.setItem('likedComments', JSON.stringify(updatedLikedComments));
      } catch (error) {
        console.log('Error liking/unliking comment:', error);
      }
    };

    const handleDeleteComment = async commentId => {
      try {
        console.log('Deleting comment with ID:', commentId);

        const response = await privateAPI.post(`user/post/deleteComment`, {
          postId: postId,
          commentId: commentId,
        });

        if (response.data.status === 1) {
          const updatedComments = comments.filter(comment => comment.commentId !== commentId);
          setComments(updatedComments);
          const count = response.data.data;
          console.log('Updated comments after deletion:', count.totalCommentCount);

          setCommentCount(count.totalCommentCount);
          fetchComment();
        } else {
          console.log('Error deleting comment:', response.data.message);
        }
      } catch (error) {
        console.log('Error deleting comment:', error);
      }
    };

    const submitReply = commentId => {
      console.log('Replying to comment:', replyToCommentId, 'with text:', replyText);
      handleReplyPress(commentId);
      setReplyText('');
      setReplyToCommentId(null);
    };

    const toggleChildComments = commentId => {
      setChildCommentsVisibility(prev => ({
        ...prev,
        [commentId]: !prev[commentId],
      }));
    };

    const getVisibleChildComments = comment => {
      if (childCommentsVisibility[comment.commentId]) {
        return comment.childComments;
      }
      return comment.childComments.slice(0, 2);
    };

    const toggleEllipsisMenu = commentId => {
      setActiveCommentId(commentId === activeCommentId ? null : commentId);
      setIsEditing(false);
    };

    const renderComments = comments => {
      if (!comments || !Array.isArray(comments)) {
        return null;
      }

      return comments.map((comment, index) => (
        <View key={index} style={myactive.commentItem}>
          <View style={{ flexDirection: 'row', columnGap: responsiveWidth(13) }}>
            <View style={{ flexDirection: 'row', width: responsiveWidth(50) }}>
              <TouchableOpacity
                style={{
                  width: responsiveWidth(8),
                  height: responsiveWidth(8),
                  borderColor: '#000000',
                  borderRadius: responsiveWidth(8),
                }}
              >
                {comment?.userProfilePic ? (
                  <Image
                    source={{ uri: comment?.userProfilePic }}
                    style={{
                      width: responsiveWidth(8),
                      height: responsiveWidth(8),
                      borderRadius: responsiveWidth(8),
                    }}
                  />
                ) : null}
              </TouchableOpacity>
              <TouchableOpacity style={{ left: 3, flexDirection: 'row' }}>
                <Text style={{ fontSize: 10, color: '#000000', fontWeight: '700' }}>
                  {comment.userName}
                </Text>
                <Text style={{ fontSize: 10, color: '#000000', height: 15, fontWeight: '400' }}>
                  {comment.time}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={{ left: responsiveWidth(15) }}>
              {(comment.userId == loginUserId || comment.postUserId == loginUserId) && (
                <TouchableOpacity
                  onPress={() => toggleEllipsisMenu(comment.commentId)}
                  style={{
                    width: responsiveWidth(5),
                    height: responsiveWidth(5),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Image
                    source={Images.see_more}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              )}

              {activeCommentId === comment.commentId && (
                <View
                  style={{
                    position: 'absolute',
                    right: responsiveWidth(5),
                    width: responsiveWidth(18),
                    height: responsiveHeight(8),
                    borderRadius: responsiveWidth(3),
                    justifyContent: 'center',
                    alignItems: 'center',
                    rowGap: responsiveHeight(1.1),
                    zIndex: 3,
                    backgroundColor: '#ffffff',
                  }}
                >
                  {comment.userId == loginUserId && (
                    <TouchableOpacity
                      onPress={() => handleEditComment(comment.commentId, comment.content)}
                      style={{
                        height: responsiveHeight(4),
                        width: responsiveWidth(15),
                        backgroundColor: '#000000',
                        borderRadius: responsiveWidth(2),
                        alignItems: 'center',
                        borderColor: 'white',
                        borderWidth: responsiveWidth(0.3),
                        flexDirection: 'row',
                        paddingHorizontal: responsiveWidth(2),
                        columnGap: responsiveWidth(3),
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>Edit</Text>
                    </TouchableOpacity>
                  )}

                  {(comment.userId == loginUserId || comment.postUserId == loginUserId) && (
                    <TouchableOpacity
                      onPress={() => handleDeleteComment(comment.commentId)}
                      style={{
                        height: responsiveHeight(4),
                        width: responsiveWidth(14),
                        backgroundColor: '#000000',
                        borderRadius: responsiveWidth(2),
                        justifyContent: 'center',
                        borderColor: 'white',
                        alignItems: 'center',
                        borderWidth: responsiveWidth(0.3),
                      }}
                    >
                      <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>Delete</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          </View>
          <View>
            {isEditing && activeCommentId === comment.commentId ? (
              <View>
                <TextInput
                  style={{ fontSize: responsiveFontSize(1.8), fontWeight: '700', color: 'black' }}
                  onChangeText={setEditedComment}
                  value={editedComment}
                />
                {activeCommentId === comment.commentId && (
                  <TouchableOpacity onPress={() => handleCommentUpdate(comment.commentId)}>
                    <Text style={{ color: 'black' }}>Save</Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <Text
                style={{
                  fontSize: responsiveFontSize(1.8),
                  fontWeight: '700',
                  color: 'black',
                  left: responsiveWidth(4),
                }}
              >
                {comment.content}
              </Text>
            )}
          </View>
          <View style={myactive.commentActions}>
            <TouchableOpacity
              key={comment.commentId}
              onPress={() => handleLikeComment(comment.commentId, comment.commentLikeId)}
            >
              <Text style={myactive.commentActionText}>
                {likedComments[comment.commentId] ? 'liked' : 'Like'} ({comment.totalLikesCount})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                setReplyToCommentId(
                  replyToCommentId === comment.commentId ? null : comment.commentId,
                )
              }
              style={[styles.commentActionButton, { marginLeft: responsiveWidth(4) }]}
            >
              <Text style={myactive.commentActionText}>Reply</Text>
            </TouchableOpacity>
          </View>
          {replyToCommentId === comment.commentId && (
            <View style={myactive.replyContainer}>
              <TextInput
                style={myactive.replyInput}
                value={replyText}
                onChangeText={setReplyText}
                placeholder="Write a reply..."
              />
              <TouchableOpacity
                onPress={() => submitReply(comment.commentId)}
                style={myactive.replyButton}
              >
                <Text style={myactive.replyButtonText}>Send</Text>
              </TouchableOpacity>
            </View>
          )}
          {comment.childComments && comment.childComments.length > 0 && (
            <TouchableOpacity
              style={myactive.viewRepliesButton}
              onPress={() => toggleChildComments(comment.commentId)}
            >
              <Text style={myactive.viewRepliesText}>
                {childCommentsVisibility[comment.commentId]
                  ? 'Hide replies'
                  : `View ${comment.childComments.length} replies`}
              </Text>
            </TouchableOpacity>
          )}
          {childCommentsVisibility[comment.commentId] &&
            renderComments(comment.childComments || [])}
        </View>
      ));
    };

    const TruncateText = ({ text, maxLength }) => {
      const [isTruncated, setIsTruncated] = useState(true);

      const handlePress = () => {
        setIsTruncated(!isTruncated);
      };

      const displayText = text ? (isTruncated ? `${text.substring(0, maxLength)}..` : text) : '';

      return (
        <TouchableOpacity onPress={handlePress}>
          <Text
            style={{
              fontWeight: '500',
              color: 'black',
              fontSize: responsiveFontSize(1.2),
              width: responsiveWidth(55),
            }}
          >
            {displayText}
          </Text>
        </TouchableOpacity>
      );
    };

    const [modalVisible, setModalVisible] = useState(false);
    const [selectedImage, setSelectedImage] = useState('');
    const [selectedFileType, setSelectedFileType] = useState('');
    const [imageDimensions, setImageDimensions] = useState({});

    useEffect(() => {
      const handleBackPress = () => {
        if (modalVisible) {
          closeModal();
          return true; // Prevent default behavior (exiting the app)
        }
        return false; // Let the default behavior happen
      };

      if (modalVisible) {
        BackHandler.addEventListener('hardwareBackPress', handleBackPress);
      } else {
        BackHandler.removeEventListener('hardwareBackPress', handleBackPress);
      }

      // Cleanup the event listener
      return () => {
        BackHandler.removeEventListener('hardwareBackPress', handleBackPress);
      };
    }, [modalVisible]);

    const openModal = filePath => {
      const fileType = filePath.endsWith('.mp4') || filePath.endsWith('.mov') ? 'video' : 'image';
      setSelectedFileType(fileType);
      setSelectedImage(filePath);
      setModalVisible(true);
    };

    const closeModal = () => {
      setModalVisible(false);
      setSelectedImage('');
      setSelectedFileType('');
    };

    useEffect(() => {
      // Handle image sizing
      item?.postFiles.forEach(file => {
        if (!file.filePath.endsWith('.mp4') && !file.filePath.endsWith('.mov')) {
          Image.getSize(file.filePath, (width, height) => {
            const aspectRatio = width / height;

            // Adjust carousel height to match target aspect ratio
            const calculatedHeight = responsiveWidth(100) / aspectRatio;
            const maxHeight = Math.min(calculatedHeight, screenWidth * TARGET_ASPECT_RATIO);

            setCarouselHeight(maxHeight);
          });
        }
      });
    }, [item]);

    const [carouselHeight, setCarouselHeight] = useState(
      responsiveWidth(100) * SINGLE_MEDIA_ASPECT_RATIO,
    ); // Default height for single media
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
      if (item?.postFiles?.length === 1) {
        // If it's a single media file, use 4:5 ratio
        const singleFile = item.postFiles[0];
        if (!singleFile.filePath.endsWith('.mp4') && !singleFile.filePath.endsWith('.mov')) {
          // If it's an image, get the size to calculate proper height
          Image.getSize(singleFile.filePath, (width, height) => {
            const aspectRatio = width / height;
            const calculatedHeight = responsiveWidth(100) / aspectRatio;
            const maxHeight = Math.min(calculatedHeight, screenWidth * SINGLE_MEDIA_ASPECT_RATIO);

            setCarouselHeight(maxHeight); // Set height based on single image ratio
          });
        } else {
          // For video, set height to match the 4:5 ratio
          setCarouselHeight(screenWidth * SINGLE_MEDIA_ASPECT_RATIO);
        }
      } else {
        // For multiple media files, use 1:1 square aspect ratio
        setCarouselHeight(screenWidth * MULTI_MEDIA_ASPECT_RATIO);
      }
    }, [item]);

    const renderItem = ({ item: file }) => (
      <View style={[myactive.slide, { height: carouselHeight }]} key={file.id}>
        {file.filePath.endsWith('.mp4') || file.filePath.endsWith('.mov') ? (
          <View style={{ position: 'relative', width: '100%', height: '100%' }}>
            <RenderVideo
              itemFile={file}
              style={{ width: '100%', height: '100%' }}
              resizeMode="cover"
              repeat={true}
            />
          </View>
        ) : (
          <Pressable
            style={{ position: 'relative', width: '100%', height: '100%' }}
            onPress={() => openModal(file.filePath)}
          >
            <FastImage
              source={{ uri: file.filePath }}
              style={{ width: '100%', height: '100%' }}
              resizeMode={FastImage.resizeMode.cover}
            />
          </Pressable>
        )}
      </View>
    );

    const handleMomentumScrollEnd = event => {
      const contentOffsetX = event.nativeEvent.contentOffset.x;
      const newIndex = Math.round(contentOffsetX / responsiveWidth(100)); // Calculate the index based on screen width
      setCurrentIndex(newIndex);
    };

    // Function to extract usernames from taggedUserss and format them with hash symbol
    const getTaggedUsernames = taggedUserss => {
      return taggedUserss
        .map(user => {
          if (user.username) {
            const name = `#${user.username.split('#')[0]}`;
            return name;
          }
          return '';
        })
        .filter(name => name); // Filter out empty strings
    };

    const taggedUsernames = getTaggedUsernames(item.taggedUserss);

    const handlePress = () => {
      // Assuming item.postLinkUrl contains the URL you want to open
      const url = item.postLinkUrl;

      // Open the URL using Linking.openURL
      Linking.openURL(url)
        .then(() => console.log(`Opened URL: ${url}`))
        .catch(err => console.log('Failed to open URL', err));
    };

    return (
      <View>
        <View style={{}}>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {/* <LongTextComponent  text={caption}/> */}

              <View
                style={{
                  width: responsiveWidth(18),
                  justifyContent: 'center',
                  alignContent: 'center',
                  left: responsiveWidth(2),
                  bottom: responsiveHeight(1),
                }}
              >
                <TouchableOpacity
                  style={{
                    marginLeft: responsiveWidth(0),
                    width: responsiveWidth(13),
                    height: responsiveHeight(7),
                    borderWidth: responsiveWidth(0.5),
                    borderRadius: responsiveWidth(3),
                    backgroundColor: 'grey',
                    top: responsiveHeight(1),
                  }}
                  onPress={() =>
                    navigation.replace('UserProfile', {
                      userId: item.userId,
                      userName: item.userName,
                      currentReview: item.adminReview,
                      CurrentUserType: item.userType,
                      CurrentProfile: item.userProfilePic,
                    })
                  }
                >
                  <Image
                    source={{ uri: item.userProfilePic }}
                    style={{ width: '100%', height: '100%', borderRadius: 10 }}
                    resizeMode="stretch"
                  />
                </TouchableOpacity>
                {item.userType == 'Industry User' && (
                  <View
                    style={{
                      width: responsiveWidth(9),
                      height: responsiveHeight(2.4),
                      borderRadius: responsiveWidth(2),
                      borderWidth: 1,
                      backgroundColor: '#000000',
                      left: responsiveWidth(2),
                    }}
                  >
                    <Text
                      style={{
                        color: '#ffffff',
                        fontSize: responsiveFontSize(1.4),
                        fontWeight: '800',
                        left: responsiveWidth(0.2),
                      }}
                    >
                      {parseFloat(item.adminReview).toFixed(1)}{' '}
                    </Text>
                    <View
                      style={{
                        width: responsiveWidth(3),
                        height: responsiveHeight(1.8),
                        left: responsiveWidth(4.8),
                        bottom: responsiveHeight(1.9),
                      }}
                    >
                      <Image
                        source={Images.star}
                        style={{ width: '100%', height: '100%' }}
                        resizeMode="stretch"
                      />
                    </View>
                  </View>
                )}
              </View>

              <View style={{ width: responsiveWidth(43), bottom: responsiveHeight(1.5) }}>
                <TouchableOpacity
                  onPress={() =>
                    navigation.replace('UserProfile', {
                      userId: item.userId,
                      userName: item.userName,
                      currentReview: item.adminReview,
                      CurrentUserType: item.userType,
                      CurrentProfile: item.userProfilePic,
                    })
                  }
                >
                  <Text
                    style={{
                      fontSize: responsiveFontSize(2),
                      fontWeight: '600',
                      color: '#000000',
                      letterSpacing: 0.5,
                      textAlign: 'left', // Align to the left regardless of language
                      writingDirection: 'ltr', // Force left-to-right direction
                    }}
                  >
                    {item.userName}
                  </Text>
                </TouchableOpacity>

                <TruncateText
                  text={
                    item.userType === 'Industry User'
                      ? item.professionNames.join(',')
                      : item.userType
                  }
                  maxLength={15}
                />

                <View
                  style={{
                    height: responsiveHeight(2),
                    top: responsiveHeight(0.6),
                    flexDirection: 'row',
                    right: responsiveWidth(1),
                  }}
                >
                  <View style={{ height: responsiveHeight(2), width: responsiveWidth(4) }}>
                    <Image
                      source={Images.location}
                      style={{ width: '100%', height: '100%', bottom: responsiveHeight(0.5) }}
                      resizeMode="stretch"
                    />
                  </View>
                  <View
                    style={{
                      width: '100%',
                      flexDirection: 'row',
                      left: responsiveWidth(0.5),
                      height: responsiveHeight(5),
                      top: responsiveHeight(-0.6),
                    }}
                  >
                    <TruncateText text={item.address} maxLength={20} />
                  </View>
                </View>
              </View>
              <View
                style={{
                  width: responsiveWidth(8),
                  height: responsiveWidth(9),
                  borderRadius: responsiveWidth(5),
                  overflow: 'hidden', // This ensures the image respects the border radius
                  justifyContent: 'center', // This centers the image
                  alignItems: 'center', // This centers the image
                  // right: responsiveWidth(4.5),
                  bottom: responsiveHeight(1.8),
                  // borderWidth:2
                }}
              >
                {pinStatus === true && (
                  <Image
                    source={Images.pin}
                    style={{ width: '90%', height: '90%' }}
                    resizeMode="stretch"
                  />
                )}
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  width: responsiveWidth(32),
                  justifyContent: 'space-evenly',
                  alignItems: 'center',
                  bottom: responsiveHeight(2),
                  // right: responsiveWidth(4),
                }}
              >
                <Text
                  style={{
                    fontWeight: '600',
                    color: '#000000',
                    fontSize: responsiveHeight(2),
                    // right: responsiveWidth(2),
                  }}
                >
                  {item.elapsedTime.replace(/\s+/g, '')}
                </Text>
                <View
                  style={{
                    width: responsiveWidth(6),
                    height: responsiveHeight(3.6),
                    borderRadius: responsiveWidth(5),
                    // top: responsiveHeight(0.3)
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  {privateOrPublic === true ? (
                    <Image
                      source={Images.lock}
                      style={{ width: '90%', height: '90%' }}
                      resizeMode="stretch"
                    />
                  ) : (
                    <Image
                      source={Images.worldlight}
                      style={{ width: '92%', height: '92%' }}
                      resizeMode="cover"
                    />
                  )}
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text
                    style={{
                      fontWeight: '600',
                      color: '#000000',
                      fontSize: responsiveFontSize(2),
                      marginRight: responsiveWidth(2), // Add margin to create space between text and image
                      flexShrink: 1, // This allows the text to adjust based on content length
                    }}
                  >
                    {item.followersCount}
                  </Text>
                  <Image
                    source={Images.followerslight}
                    style={{
                      width: responsiveWidth(4),
                      height: responsiveHeight(3),
                    }}
                  />
                </View>

                <View>
                  <View>
                    <TouchableOpacity
                      onPress={handle_seemoreicon}
                      style={{
                        width: responsiveWidth(7),
                        height: responsiveHeight(3),
                        justifyContent: 'center',

                        // borderWidth:2
                      }}
                    >
                      {visible ? (
                        <Image
                          source={Images.see_morelight}
                          style={{
                            width: '100%',
                            height: '80%',
                            backgroundColor: '#d3d3d3',
                          }}
                          resizeMode="stretch"
                        />
                      ) : (
                        <Image
                          source={Images.see_morelight}
                          style={{ width: '100%', height: '80%' }}
                          resizeMode="stretch"
                        />
                      )}
                    </TouchableOpacity>
                    {visible ? (
                      <View
                        style={{
                          position: 'absolute',
                          marginTop: responsiveHeight(4),
                          right: responsiveWidth(2.2),
                          width: responsiveWidth(35),
                          height: responsiveHeight(10),
                          borderRadius: responsiveWidth(3),
                          justifyContent: 'center',
                          alignItems: 'center',
                          rowGap: responsiveHeight(1.1),
                          zIndex: 3,
                        }}
                      >
                        <TouchableOpacity
                          onPress={() => pinPost(postId)}
                          style={{
                            height: responsiveHeight(5),
                            width: responsiveWidth(25),
                            backgroundColor: '#000000',
                            borderRadius: responsiveWidth(2),
                            alignItems: 'center',
                            borderColor: 'white',
                            borderWidth: responsiveWidth(0.3),
                            flexDirection: 'row',
                            paddingHorizontal: responsiveWidth(2),
                            columnGap: responsiveWidth(3),
                          }}
                        >
                          {/* <Image style={{ height: responsiveHeight(4), width: responsiveWidth(5), tintColor: 'white', zIndex: 3 }} source={require('../../Assets/Home_Icon_And_Fonts/pin_icon.png')} resizeMode='stretch'></Image> */}
                          <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>Pin Post</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={() => reportPost(postId)}
                          style={{
                            height: responsiveHeight(5),
                            width: responsiveWidth(25),
                            backgroundColor: '#000000',
                            borderRadius: responsiveWidth(2),
                            justifyContent: 'center',
                            borderColor: 'white',
                            alignItems: 'center',
                            borderWidth: responsiveWidth(0.3),
                            bottom: responsiveHeight(1.1),
                          }}
                        >
                          <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>Report Post</Text>
                        </TouchableOpacity>
                      </View>
                    ) : null}
                  </View>
                </View>
              </View>
            </View>

            <View
              style={{
                flexDirection: 'column',
                width: responsiveWidth(94),
                padding: responsiveWidth(1),
                left: responsiveWidth(2),
                marginTop: responsiveWidth(-2),
                // borderWidth:3
              }}
            >
              {item.description ? <LongTextComponent text={item.description} /> : null}

              {item.postLinkUrl ? (
                <TouchableOpacity onPress={() => handlePress(item.postLinkUrl)}>
                  <Text style={{ color: 'blue', left: responsiveWidth(1) }}>
                    {item.postLinkUrl}
                  </Text>
                </TouchableOpacity>
              ) : null}

              {taggedUsernames.length > 0 ? (
                <View style={myactive.taggedUserContainer}>
                  {taggedUsernames.map((name, index) => (
                    <TouchableOpacity key={index} style={myactive.nameContainer}>
                      <Text style={myactive.usernameText}>{name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : null}
            </View>

            <Pressable onPress={() => setPaused(!paused)}>
              {item?.postFiles && item.postFiles.length > 0 ? (
                <View style={myactive.mediaContainer}>
                  {item.postFiles.length > 1 && (
                    <View style={myactive.imageCountContainer}>
                      <Text style={myactive.imageCountText}>
                        {currentIndex + 1}/{item?.postFiles.length}
                      </Text>
                    </View>
                  )}
                  <FlatList
                    data={item?.postFiles}
                    renderItem={renderItem}
                    keyExtractor={file => file.id.toString()}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    onMomentumScrollEnd={handleMomentumScrollEnd}
                    scrollEventThrottle={16}
                  />
                </View>
              ) : (
                <View style={myactive.emptyContainer}></View>
              )}
            </Pressable>

            <View>
              {item.postFiles.length > 1 && (
                <>
                  {/* Dots for Pagination */}
                  <View style={myactive.dotsContainer}>
                    {item?.postFiles.map((_, index) => (
                      <View
                        key={index}
                        style={[
                          myactive.dot,
                          currentIndex === index ? myactive.activeDot : myactive.inactiveDot,
                        ]}
                      />
                    ))}
                  </View>
                </>
              )}
            </View>

            <View
              style={{
                height: responsiveHeight(7),
                width: responsiveWidth(100),
                flexDirection: 'row',
                justifyContent: 'space-between',
                top: responsiveHeight(0.5),
                paddingHorizontal: responsiveWidth(2),
              }}
            >
              <View>
                {/* like button */}
                <Text
                  style={{
                    textAlign: 'center',
                    fontWeight: '500',
                    fontSize: responsiveFontSize(1.4),
                    fontWeight: '500',
                    color: '#000000',
                  }}
                >
                  {likeCount} likes
                </Text>
                <TouchableOpacity
                  onPress={() => handleLikePress(item.id, item.likeId)} // Call handleLikePress with postId
                  style={{
                    width: responsiveWidth(18),
                    paddingLeft: responsiveWidth(1),
                    height: responsiveHeight(4.5),
                    borderWidth: 1,
                    borderRadius: responsiveWidth(2),
                    flexDirection: 'row',

                    alignItems: 'center',
                  }}
                >
                  <View
                    style={{
                      width: responsiveWidth(7),
                      height: responsiveHeight(3.5),
                    }}
                  >
                    {likeStatus ? (
                      <Image
                        source={Images.likedlight}
                        style={{ width: '100%', height: '100%' }}
                        resizeMode="stretch"
                      />
                    ) : (
                      <Image
                        source={Images.likedlight}
                        style={{ width: '100%', height: '98%' }}
                        resizeMode="stretch"
                      />
                    )}
                  </View>
                  <Text
                    style={{
                      alignSelf: 'center',
                      fontSize: responsiveFontSize(1.9),
                      fontWeight: '500',
                      color: '#000000',
                    }}
                  >
                    {likeStatus ? 'Liked' : 'Like'}{' '}
                    {/* Conditional rendering for Like/Unlike text */}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* comments button */}
              <View>
                <Text
                  style={{
                    textAlign: 'center',
                    fontWeight: '500',
                    fontSize: responsiveFontSize(1.4),
                    fontWeight: '500',
                    color: '#000000',
                    right: responsiveWidth(2.1),
                  }}
                >
                  {commentCount} Comments
                </Text>
                <TouchableOpacity
                  onPress={() => onCommentPress(item.id)}
                  style={{
                    width: responsiveWidth(28),
                    height: responsiveHeight(4.5),
                    borderWidth: 1,
                    borderRadius: responsiveWidth(2),
                    flexDirection: 'row',
                    justifyContent: 'center',
                    alignItems: 'center',
                    right: responsiveWidth(2),
                  }}
                >
                  <View
                    style={{
                      width: responsiveWidth(6),
                      height: responsiveHeight(3.5),
                      right: responsiveWidth(1),
                    }}
                  >
                    <Image
                      source={Images.messagelight}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode="stretch"
                    />
                  </View>
                  <Text
                    style={{
                      alignSelf: 'center',
                      fontSize: responsiveFontSize(1.9),
                      fontWeight: '500',
                      color: '#000000',
                    }}
                  >
                    Comments
                  </Text>
                </TouchableOpacity>
              </View>

              {/* shares button */}
              <View>
                <Text
                  style={{
                    textAlign: 'center',
                    fontWeight: '500',
                    fontSize: responsiveFontSize(1.4),
                    fontWeight: '500',
                    color: '#000000',
                    right: responsiveWidth(5),
                  }}
                >
                  {shareCount} Shares
                </Text>
                <TouchableOpacity
                  onPress={() => onSharePress(item.filePath, item.userId)}
                  style={{
                    width: responsiveWidth(28),
                    height: responsiveHeight(4.5),
                    borderWidth: 1,
                    borderRadius: responsiveWidth(2),
                    flexDirection: 'row',
                    justifyContent: 'center',
                    alignItems: 'center',
                    right: responsiveWidth(2),
                  }}
                >
                  <View
                    style={{
                      width: responsiveWidth(6),
                      height: responsiveHeight(3.5),
                      right: responsiveWidth(1),
                    }}
                  >
                    <Image
                      source={Images.sharelight}
                      style={{ width: '100%', height: '95%' }}
                      resizeMode="stretch"
                    />
                  </View>
                  <Text
                    style={{
                      alignSelf: 'center',
                      fontSize: responsiveFontSize(1.9),
                      fontWeight: '500',
                      color: '#000000',
                    }}
                  >
                    Share
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Comment Modal */}
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Modal
              visible={isCommentVisible}
              onRequestClose={closeCommentModal}
              animationType="slide"
              transparent={true}
            >
              <View
                style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}
              >
                <View
                  style={{
                    backgroundColor: '#F3F3F3',
                    padding: 20,
                    borderTopLeftRadius: 15,
                    borderTopRightRadius: 15,
                    height: responsiveHeight(60),
                  }}
                >
                  <View style={{ flex: 1, width: '100%' }}>
                    {comments && comments.length > 0 ? (
                      <ScrollView style={{ maxHeight: responsiveHeight(65) }}>
                        {renderComments(comments)}
                      </ScrollView>
                    ) : (
                      <Text style={{ color: 'black' }}>No comments yet.</Text>
                    )}
                  </View>

                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      borderTopWidth: 1,
                      borderTopColor: '#ccc',
                      paddingVertical: responsiveHeight(1),
                    }}
                  >
                    <TouchableOpacity
                      style={{
                        width: responsiveWidth(10),
                        height: responsiveWidth(10),
                        borderRadius: responsiveWidth(8),
                        borderWidth: responsiveWidth(0.1),
                        borderColor: 'black',
                        marginRight: responsiveWidth(3),
                      }}
                    >
                      <Image
                        source={{ uri: profileURL }}
                        style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: responsiveWidth(8),
                          borderWidth: responsiveWidth(0.3),
                          borderColor: 'black',
                        }}
                      />
                    </TouchableOpacity>

                    <TextInput
                      style={[myactive.commentInput, { fontSize: 17 }]}
                      placeholder="Add a Comment..."
                      multiline
                      placeholderTextColor="gray"
                      value={commentText}
                      onChangeText={text => setCommentText(text)}
                    />

                    <TouchableOpacity
                      style={{
                        backgroundColor: '#000000',
                        borderRadius: 10,
                        width: responsiveWidth(20),
                        padding: 7,
                        alignItems: 'center',
                        marginLeft: responsiveWidth(3),
                        borderWidth: 2,
                        borderColor: 'grey',
                      }}
                      onPress={handleCommentSubmit}
                    >
                      <Text style={{ color: 'white' }}>Post</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>

            <Modal
              visible={modalVisible}
              transparent={true}
              animationType="fade"
              onRequestClose={closeModal}
              style={myactive.modalfullview}
            >
              <View style={myactive.modalContainerImage}>
                <TouchableOpacity style={myactive.closeButton} onPress={closeModal}>
                  <Text style={myactive.closeButtonText}>Close</Text>
                </TouchableOpacity>
                {selectedFileType === 'video' ? (
                  <RenderVideo
                    itemFile={selectedImage}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="contain"
                    repeat={true}
                  />
                ) : (
                  <ImageViewer
                    imageUrls={[{ url: selectedImage }]}
                    enableSwipeDown={true}
                    onSwipeDown={closeModal}
                    backgroundColor="black"
                    style={myactive.imageViewer}
                  />
                )}
              </View>
            </Modal>
          </View>
        </View>
        <View
          style={{
            borderBottomWidth: 10,
            borderBottomColor: '#D7D7D7',
            marginVertical: 5,
          }}
        />

        {/* ------------------------------------ */}
      </View>
    );
  };

  const myactivePage = () => {
    const UserId = userId;
    navigation.navigate('MyActiveUserProfile', { UserId });
  };

  return (
    <>
      <TouchableOpacity onPress={myactivePage} style={myactive.bio_title}>
        <Text style={myactive.bio_title_text}>MY ACTIVITIES</Text>
      </TouchableOpacity>
      {/* <FlatList
        data={userPost}
        style={{ padding: 0, margin: 0 }}
        renderItem={({ item }) => <Datas item={item} />}
        keyExtractor={(item, index) => index.toString()} // Use index as the key since there are no unique IDs in the data
      /> */}
    </>
  );
};

const myactive = StyleSheet.create({
  bio_title: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#d3d3d3', // Light gray background color
    padding: responsiveWidth(4),
    borderRadius: 8,
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(1),
  },

  bio_title_text: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.2),
    color: 'black',
    fontFamily: 'Cochin',
    width: responsiveWidth(70),
  },

  // container: {
  //   flex: 1,
  //   justifyContent: 'center',
  //   alignItems: 'center',
  // },
  slide: {
    width: responsiveWidth(100), // Full screen width for each media item
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    height: responsiveHeight(-50),
  },

  slide: {
    width: width,
    height: responsiveHeight(50),
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaContainer: {
    width: responsiveWidth(100),
  },
  imageCountContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 5,
    borderRadius: 5,
    zIndex: 1,
  },
  imageCountText: {
    color: 'white',
    fontSize: 14,
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#3498db', // Blue color for active dot
  },
  inactiveDot: {
    backgroundColor: '#ccc', // Gray color for inactive dot
  },
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  modalContainer: {
    backgroundColor: '#F3F3F3',
    padding: 20,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    height: responsiveHeight(60),
    borderWidth: 4,
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    paddingVertical: responsiveHeight(1),
  },
  commentProfilePic: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: responsiveWidth(8),
    borderWidth: responsiveWidth(0.1),
    borderColor: 'black',
    marginRight: responsiveWidth(3),
  },
  commentProfilePicImage: {
    width: '100%',
    height: '100%',
    borderRadius: responsiveWidth(8),
    borderWidth: responsiveWidth(0.3),
    borderColor: 'black',
  },
  commentInput: {
    flex: 1,
    height: 50,
    // borderColor: 'gray',
    // borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    color: 'black',
    backgroundColor: 'lightgray',
  },
  submitButton: {
    backgroundColor: '#000000',
    borderRadius: 10,
    width: responsiveWidth(20),
    padding: 7,
    alignItems: 'center',
    marginLeft: responsiveWidth(3),
    borderWidth: 2,
    borderColor: 'grey',
  },
  submitButtonText: {
    color: 'white',
  },
  commentsSection: {
    flex: 1,
    width: '100%',
  },
  commentsScrollView: {
    maxHeight: responsiveHeight(65),
    // borderWidth:3
  },
  commentItem: {
    marginBottom: responsiveHeight(1.5),
    padding: responsiveWidth(2),
    backgroundColor: '#f0f0f0',
    borderRadius: responsiveWidth(3),
    backgroundColor: 'white',
  },
  commentActions: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: responsiveHeight(1),
    marginLeft: responsiveWidth(8),
    // borderWidth:2
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white', // Change the background color as needed
  },

  commentActionButton: {
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(0.5),
  },
  commentActionText: {
    fontSize: responsiveFontSize(1.5),
    color: '#000000',
    fontWeight: '600',
  },
  replyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: responsiveWidth(8),
    marginTop: responsiveHeight(1),
  },
  replyInput: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 5,
    padding: 5,
    width: '80%',
    fontSize: responsiveFontSize(1.5),
  },
  replyButton: {
    backgroundColor: '#000',
    borderRadius: 5,
    marginLeft: 5,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  replyButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.5),
  },
  editCommentInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: responsiveWidth(1),
    padding: responsiveWidth(2),
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(0.5),
  },
  saveButton: {
    backgroundColor: '#28a745',
    padding: responsiveWidth(2),
    borderRadius: responsiveWidth(1),
    alignItems: 'center',
    marginTop: responsiveHeight(0.5),
  },
  saveButtonText: {
    color: '#fff',
  },
  childCommentItem: {
    marginTop: responsiveHeight(1),
    paddingLeft: responsiveWidth(4),
    borderLeftWidth: 1,
    borderLeftColor: '#ccc',
  },
  viewRepliesText: {
    fontSize: 12,
    color: '#007BFF',
  },

  viewRepliesButton: {
    marginTop: responsiveHeight(0.5),
  },
  taggedUserContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  nameContainer: {
    backgroundColor: 'gray',
    padding: responsiveWidth(1),
    margin: responsiveWidth(0.5),
    borderRadius: 5, // Optional: to make the container's corners rounded
  },
  usernameText: {
    color: 'blue',
    fontSize: 16,
  },
  modalfullview: {
    margin: 0,
  },
  modalContainerImage: {
    backgroundColor: '#F3F3F3',
    height: '100%',
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 1,
  },
  closeButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  fullImage: {
    width: '100%',
    height: '100%',
  },
});

export default function UserProfile({ route }) {
  const { userId, userName, currentReview, CurrentUserType, CurrentProfile } = route.params;

  const [showIcons, setShowIcons] = useState(false);

  const [showRequestModal, setShowRequestModal] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());

  const [startPickerVisible, setStartPickerVisible] = useState(false);
  const [endPickerVisible, setEndPickerVisible] = useState(false);

  const handleFloatingButtonClick = () => {
    setShowIcons(!showIcons);
  };

  const navigation = useNavigation();

  const [loginUserType, setloginUserType] = useState();
  const [loginReview, setloginReview] = useState(0.0);
  useEffect(() => {
    const userType = async () => {
      const response = await AsyncStorage.getItem('usertype');

      const review = await AsyncStorage.getItem('review');
      setloginUserType(response);
      setloginReview(review);
    };
    userType();
  }, []);

  const handleChat = (userId, userName, profilePicUrl) => {
    const data = { userId: userId, userName: userName, profilePicUrl: profilePicUrl };

    console.log('Current User revee', currentReview);

    if (loginUserType == 'Public User' && CurrentUserType == 'Industry User' && currentReview < 5) {
      console.log(2);
      navigation.navigate('ChatScreen', {
        data: data,
      });
    } else if (loginUserType == 'Industry User' && parseFloat(loginReview).toFixed(1) > 5) {
      console.log(3);
      navigation.navigate('ChatScreen', {
        data: data,
      });
    } else if (
      loginUserType == 'Industry User' &&
      CurrentUserType == 'Industry User' &&
      parseFloat(loginReview).toFixed(1) > 5
    ) {
      console.log(4);
      navigation.navigate('ChatScreen', {
        data: data,
      });
    } else if (loginUserType == 'Industry User' && CurrentUserType == 'Public User') {
      navigation.navigate('ChatScreen', {
        data: data,
      });
    } else if (loginUserType == 'Public User' && CurrentUserType == 'Public User') {
      console.log(5);
      navigation.navigate('ChatScreen', {
        data: data,
      });
    }
  };

  const [userTypes, setUserTypes] = useState('');

  useEffect(() => {
    const jwt = async () => {
      const userType = await AsyncStorage.getItem('usertype');
      setUserTypes(userType);
    };
    jwt();
  }, []);

  const handlePressBlock = async userId => {
    const apiUrl = 'block/addBlock';

    try {
      const userLoginId = await AsyncStorage.getItem('userId');

      console.log('useridlogin', userLoginId, 'userId', userId);

      const response = await privateAPI.post(
        apiUrl,
        {
          blockedBy: userLoginId,
          blockedUser: userId,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );

      if (response.status !== 200) {
        Alert.alert('Error', 'Network response was not ok');
      } else {
        Alert.alert('Success', response.data.data[0].blockStatus);
        console.log('Success:', response.data);
      }
    } catch (error) {
      console.log('Error:', error);
      Alert.alert('Error', 'Something went wrong');
    }
  };

  const pinProfile = async userId => {
    console.log('checlid', userId);
    try {
      const body = {
        flag: 0,
        pinProfileId: userId,
      };
      const response = await privateAPI.post('pin/addPin', body);
      console.log('profile pinned successfully:', response.data);
      Alert.alert('success', 'profile pinned successfully');
    } catch (error) {
      console.log('Error pinning profile:', error);
    }
  };
  const handleFollow = async () => {
    try {
      const senderId = await AsyncStorage.getItem('id');
      console.log('userId for follow post ', userId);

      const response = await privateAPI.post(`friendRequest/saveFriendRequest`, {
        followersRequestSenderId: senderId,
        followersRequestReceiverId: userId,
      });

      Alert.alert('Success', 'Profile successfully followed');
      console.log('Follow response', response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleUnFollow = async userId => {
    try {
      senderId = await AsyncStorage.getItem('userId');

      console.log('userId for UNfollow post ', userId); // Check the value of userId
      const response = await privateAPI.put(`friendRequest/updateFriendRequest`, {
        followersRequestSenderId: senderId,
        followersRequestReceiverId: userId,
      });
      Alert.alert('Success', 'Profile successfully Unfollowed');
      console.log('Unfollow response', response.data);
    } catch (error) {
      console.log('Error while unfollowing:', error.response ? error.response.data : error.message);
    }
  };

  const handleIconClick = icon => {
    // Implement functionality for each icon
    switch (icon) {
      case 'Icon 1':
        handleFollow(userId);
        console.log('Functionality for Icon 1');
        break;
      case 'Icon 2':
        handleUnFollow(userId);
        console.log('Functionality for Icon 2');
        break;

      case 'Icon 3':
        pinProfile(userId);
        console.log('Functionality for Icon 3');
        break;
      case 'Icon 4':
        handleChat(userId, userName, CurrentProfile);
        console.log('Functionality for Icon 4');
        break;

      case 'Icon 5':
        navigation.navigate('ProjectByUserHomePage', { userId, userName });
        console.log('Functionality for Icon 6');
        break;
      case 'Icon 6':
        console.log('Functionality for Icon 7');
        handlePressBlock(userId);
        break;
      case 'Icon 7':
        console.log('Functionality for Icon 8');
        setShowRequestModal(true);
        break;
      case 'Icon 8':
        navigation.navigate('BuyRental', { userId });
        console.log('Functionality for Icon 9');
        break;

      default:
        console.log('Unknown icon clicked');
    }
  };

  const handleFormSubmit = () => {
    // Validate form inputs
    if (!projectName || !startDate || !endDate) {
      alert('Please fill in all fields');
      return;
    }
    console.log('Start Date:', startDate);
    console.log('End Date:', endDate);

    // Perform actions with form data

    // Close the modal
    setShowRequestModal(false);
  };

  const handleFormCancel = () => {
    // Close the modal
    setShowRequestModal(false);
  };

  const handleStartDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || startDate;
    setStartDate(currentDate);
    setStartPickerVisible(false);
  };

  const handleEndDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || endDate;
    setEndDate(currentDate);
    setEndPickerVisible(false);
  };

  const saveBookingRequest = async () => {
    try {
      if (!projectName || !startDate || !endDate) {
        alert('Please fill in all fields');
        return;
      }
      console.log('projectName', projectName);
      console.log('Start Date:', startDate);
      console.log('End Date:', endDate);

      const formattedStartDate = moment(startDate).format('DD-MM-YYYY');
      const formattedEndDate = moment(endDate).format('DD-MM-YYYY');
      const userIdLogin = await AsyncStorage.getItem('id');

      console.log('Start Date:', formattedStartDate);
      console.log('End Date:', formattedEndDate);

      const response = await privateAPI.post('user/booking/saveBookingRequest', {
        currentUserId: userIdLogin,
        bookingUserId: userId,
        projectName: projectName,
        fromDate: formattedStartDate,
        toDate: formattedEndDate,
        bookingStatus: 'Pending',
      });

      Alert.alert('Success', 'Booked Sucessfully');
      console.log('booked successfully:', response.data);
    } catch (error) {
      console.log('Error:', error);
    } finally {
      setShowRequestModal(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView>
        {ProfilePic(userId, userName, currentReview, CurrentUserType)}

        {Biography(userId)}

        {BodyMeasurement(userId)}

        {Professionalinfo(userId)}

        {Education(userId)}

        {Profession(userId)}

        {MyActive(userId)}
      </ScrollView>

      <Modal
        visible={showRequestModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowRequestModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <TextInput
              style={styles.input}
              placeholderTextColor="black"
              placeholder="Project Name"
              value={projectName}
              onChangeText={setProjectName}
            />
            <TouchableOpacity onPress={() => setStartPickerVisible(true)}>
              <View style={styles.rowContainer}>
                <Text style={styles.label}>Start Date:</Text>
                <Image source={Images.BookingNew} style={styles.calendarIcon} />
                <Text style={styles.dateText}>{startDate.toLocaleDateString()}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setEndPickerVisible(true)}>
              <View style={styles.rowContainer}>
                <Text style={styles.label}>End Date:</Text>
                <Image source={Images.BookingNew} style={styles.calendarIcon} />
                <Text style={styles.dateText}>{endDate.toLocaleDateString()}</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.buttonContainer}>
              <Button title="Submit" onPress={saveBookingRequest} />
              <Button title="Cancel" onPress={handleFormCancel} />
            </View>
          </View>
        </View>
      </Modal>
      {startPickerVisible && (
        <DateTimePicker
          value={startDate}
          mode="date"
          is24Hour={true}
          display="default"
          onChange={handleStartDateChange}
        />
      )}
      {endPickerVisible && (
        <DateTimePicker
          value={endDate}
          mode="date"
          is24Hour={true}
          display="default"
          onChange={handleEndDateChange}
        />
      )}

      {showIcons && (
        <View style={styles.iconGrid}>
          {/* Example icons */}
          {Array.from({ length: 8 }, (_, index) => (
            <TouchableOpacity
              key={index}
              style={styles.iconContainer}
              onPress={() => handleIconClick(`Icon ${index + 1}`)}
            >
              {/* Replace with your icon images */}
              {index === 0 && <FastImage source={Images.hireNew} style={styles.iconImage} />}
              {index === 1 && <FastImage source={Images.removeNew} style={styles.iconImage} />}
              {index === 2 && (
                <FastImage source={Images.pinNew} style={{ width: 50, height: 32 }} />
              )}
              {index === 3 && (
                <FastImage source={Images.chatNew} style={{ width: 35, height: 35 }} />
              )}
              {/* {index === 4 && (
                <FastImage source={Images.call} style={styles.iconImage} />
              )} */}
              {index === 4 && (
                <FastImage source={Images.projectNew} style={{ width: 36, height: 35 }} />
              )}
              {index === 5 && (
                <FastImage source={Images.blockNew} style={{ width: 30, height: 30 }} />
              )}
              {index === 6 && <FastImage source={Images.BookingNew} style={styles.iconImage} />}
              {index === 7 && <FastImage source={Images.market} style={styles.iconImage} />}

              {/* Add more conditions for other icons */}
            </TouchableOpacity>
          ))}
        </View>
      )}
      <TouchableOpacity style={styles.floatingButton} onPress={handleFloatingButtonClick}>
        {/* Replace with your floating button icon */}
        <FastImage
          source={Images.Chats_MenuNew}
          style={styles.floatingButtonImage}
          resizeMode={FastImage.resizeMode.stretch}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingButton: {
    position: 'absolute',
    bottom: 50,
    left: responsiveWidth(5),
    width: 60,
    borderWidth: responsiveWidth(0.5),
    height: 60,
    borderRadius: 15,

    alignItems: 'center',
    justifyContent: 'center',
    elevation: 1, // Shadow for Android
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    width: '80%',
    elevation: 5, // Add elevation to create a shadow effect
  },
  calendarIcon: {
    width: 30,
    height: 30,
    marginBottom: 10,
  },
  dateText: {
    fontSize: 16,
    color: 'black',
    // marginBottom: 10,
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  label: {
    marginRight: 10,
    fontSize: 16,
    fontWeight: 'bold',
  },
  input: {
    marginBottom: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    color: 'black',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
  floatingButtonImage: {
    width: '90%',
    height: '90%',
  },
  iconGrid: {
    position: 'absolute',
    bottom: responsiveHeight(9),
    width: responsiveWidth(42),
    height: responsiveHeight(17.3),
    left: responsiveWidth(19),
    borderRadius: responsiveWidth(4),
    flexDirection: 'row',
    columnGap: responsiveWidth(1),
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    rowGap: responsiveHeight(0.5),
    borderWidth: 1,
    backgroundColor: '#c0c4c1',
    padding: responsiveWidth(1),
    // opacity: 0.7
  },
  iconContainer: {
    width: responsiveWidth(12),
    height: responsiveHeight(5),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.5)', // Semi-transparent white
    borderRadius: 10,
    borderWidth: responsiveWidth(0.2),
  },
  iconImage: {
    width: 32,
    height: 35,
    opacity: 10,
  },
});
