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
import { Appearance } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import privateAPI from '../../api/privateAPI';
import axios from 'axios';
import { Images } from './../../constants/assetsImports';
const ProfilePic = () => {
  const [filePaths, setFilePaths] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [filePath, setFilePath] = useState('');

  useEffect(() => {
    // Function to fetch data with bearer token
    const fetchData = async () => {
      try {
        const id = 3;

        const jwt = await AsyncStorage.getItem('jwt');
        const response = await axios.post('https://filmhookapps.com/user/getCoverPic', {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${'eyJhbGciOiJIUzUxMiJ9.eyJ1c2VyTmFtZSI6Inlhc3dhbnRoc2hhbmthcjI3MDVAZ21haWwuY29tIiwidXNlclR5cGUiOiJJbmR1c3RyeVVzZXIiLCJpYXQiOjE3MTU4NTI0MzQsImV4cCI6MTcxNTg1MzYzNH0.5MlojsXfC-mEITvrzrN6XB9O5WCDm3vVDKaDb7ykYK8xJjgshF1w06FGSiWtT5zWwoIOqG3peSXirLSekwX9mA'}`,
          },
          body: JSON.stringify({
            userId: 3,
          }),
        });
        const data = await response.json();
        if (data.status === 1 && data.data.length > 0) {
          const paths = data.data.map(item => item.filePath);
          setFilePaths(paths);
        }
      } catch (error) {
        console.error('Error fetching file paths:', error);
      }
    };

    fetchData();
  }, []); // Empty dependency array ensures this effect runs only once on mount

  const renderItem = ({ item }) => <Image source={{ uri: item }} style={styleProfileCover.image} />;

  const handleNext = () => {
    setCurrentIndex(prevIndex => (prevIndex + 1) % filePaths.length);
  };

  const handlePrev = () => {
    setCurrentIndex(prevIndex => (prevIndex === 0 ? filePaths.length - 1 : prevIndex - 1));
  };

  // ProfilePic

  useEffect(() => {
    const fetchProfilePicture = async () => {
      try {
        const jwt = await AsyncStorage.getItem('jwt');
        const id = userId;
        console.log('id', id);
        const myHeaders = {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${'eyJhbGciOiJIUzUxMiJ9.eyJ1c2VyTmFtZSI6Inlhc3dhbnRoc2hhbmthcjI3MDVAZ21haWwuY29tIiwidXNlclR5cGUiOiJJbmR1c3RyeVVzZXIiLCJpYXQiOjE3MTU4NTI0MzQsImV4cCI6MTcxNTg1MzYzNH0.5MlojsXfC-mEITvrzrN6XB9O5WCDm3vVDKaDb7ykYK8xJjgshF1w06FGSiWtT5zWwoIOqG3peSXirLSekwX9mA'}`,
        };

        const requestData = {
          userId: 3,
        };

        const response = await axios.post(
          'https://filmhookapps.com/user/getProfilePic',
          requestData,
          { headers: myHeaders },
        );

        const data = response.data; // Extract response data

        if (data.status === 1) {
          const profilePicUrl = data.data.filePath; // Extract filePath from response
          setFilePath(profilePicUrl); // Update state with profile picture URL
          console.log('Profile pic found successfully:', data);
        } else {
          throw new Error('Failed to fetch profile picture');
        }
      } catch (error) {
        console.error('Error fetching profile picture:', error);
      }
    };

    fetchProfilePicture();
  }, []);

  const [userName, setUserName] = useState('');
  const [followStatus, setFollowStatus] = useState('follow');

  const handleFollow = async () => {
    try {
      console.log('userId for folloow post ', userId);
      const response = await axios.post(
        `https://filmhookapps.com/friendRequest/saveFriendRequest`,
        {
          followersRequestReceiverId: userId,
        },
      );
      setFollowStatus('following');
      console.log('Follow response', response.data);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <View style={styleProfileCover.container}>
      {filePaths.length > 0 && (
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
      )}
      <View style={styleProfileCover.indicatorContainer}>
        {filePaths.map((_, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styleProfileCover.indicator,
              currentIndex === index && styleProfileCover.activeIndicator,
            ]}
            onPress={() => {}}
          />
        ))}
      </View>
      <TouchableOpacity style={styleProfileCover.prevButton} onPress={handlePrev}>
        {/* You can use your own icons for navigation buttons */}
        <Text>Prev</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styleProfileCover.nextButton} onPress={handleNext}>
        {/* You can use your own icons for navigation buttons */}
        <Text>Next</Text>
      </TouchableOpacity>
      <View style={styleProfileCover.profilPic}>
        {filePath ? <Image source={{ uri: filePath }} style={styleProfileCover.imagePic} /> : null}
      </View>
      <View>
        <Text style={styleProfileCover.userName}>{userName}</Text>
      </View>
      <View style={{ flexDirection: 'row', position: 'absolute', top: '92%', left: '43%' }}>
        <TouchableOpacity style={styleProfileCover.followers}>
          <Text style={styleProfileCover.followers_text}>10Followers</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styleProfileCover.followings}>
          <Text style={styleProfileCover.followings_text}>10Followings</Text>
        </TouchableOpacity>
      </View>
      <View style={{ flexDirection: 'row', position: 'absolute', top: '110%', left: '5%' }}>
        <Text style={styleProfileCover.review}>Reviews </Text>
        <View style={styleProfileCover.review_box}>
          <Text style={styleProfileCover.review_num}>9.9</Text>
          <Image source={Images.star} style={styleProfileCover.review_img} />
        </View>
        <TouchableOpacity style={styleProfileCover.follow} onPress={handleFollow}>
          <Text style={styleProfileCover.followers_text}>{followStatus}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styleProfileCover = StyleSheet.create({
  container: {
    //top: 100,
    // borderWidth: 1,
    // backgroundColor: 'red',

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
  follow: {
    borderWidth: 1,
    height: responsiveHeight(4.8),
    width: responsiveWidth(26),
    borderRadius: responsiveWidth(2),
    marginTop: responsiveHeight(2),
    marginLeft: responsiveWidth(18),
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
    //fontWeight:"bold"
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
    fontSize: responsiveFontSize(3.5),
    color: '#323232',
    left: responsiveWidth(38),
    margin: responsiveHeight(2),
  },
  profilPic: {
    position: 'absolute',
    height: responsiveHeight(22),
    width: responsiveWidth(38),
    marginLeft: responsiveWidth(1),
    borderRadius: 3,
    // borderWidth: 1,
    top: responsiveHeight(15),
    // right: responsiveWidth(60),
    // bottom: responsiveHeight(10),

    // left: responsiveWidth(0.5),
    // backgroundColor: "#C1E7FA"
  },
  imagePic: {
    width: '100%',
    height: '100%',
    resizeMode: 'stretch',
    //  backgroundColor:'red'
  },
  image: {
    width: Dimensions.get('window').width,
    height: responsiveHeight(27),
    resizeMode: 'cover',
  },
  indicatorContainer: {
    flexDirection: 'row',
    position: 'absolute',
    top: '70%',
    right: responsiveWidth(50),
    // borderWidth:1
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ccc',
    marginHorizontal: 5,
  },
  activeIndicator: {
    backgroundColor: '#333',
  },
  prevButton: {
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
});
export default ProfilePic;
