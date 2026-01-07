import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import React, { useContext, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet,
} from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import PublicAPI from '../../api/publicAPI';
import { Images } from '../../constants/assetsImports';
import loginCallInvitation from '../../legacy/callInvitation/loginCallInvitation';
import { ThemeContext } from '../../theme/ThemeProvider';
import { ScrollView, Text, TouchableOpacity, View } from '../../components/themed';

export default function ProfilePicture({ route }) {
  const navigation = useNavigation();
  const { userId, password } = route.params;
  console.log('profilepic', userId);

  const [profilePic, setProfilePic] = useState(null);
  const [coverPics, setCoverPics] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const selectProfilePhoto = () => {
    ImagePicker.openPicker({
      multiple: false,
      mediaType: 'photo',
      cropping: true,
      cropperCircleOverlay: true,
      cropperToolbarTitle: 'Profile Picture',
      freeStyleCropEnabled: true,
    })
      .then(image => {
        setProfilePic(image.path);
      })
      .catch(error => {
        console.log('Error selecting photo:', error);
      });
  };

  const selectCoverPhotos = () => {
    ImagePicker.openPicker({
      multiple: true,
      mediaType: 'photo',
      cropping: true,
      cropperToolbarTitle: 'Crop Your Cover Photo',
      cropperActiveWidgetColor: '#FF5722',
      width: 1200,
      height: 630,
    }).then(images => {
      const formattedImages = images.map(image => ({ path: image.path }));
      setCoverPics(formattedImages);
    });
  };

  const addAdditionalPhotos = () => {
    ImagePicker.openPicker({
      multiple: true,
      mediaType: 'photo',
      cropping: true,
      cropperToolbarTitle: 'Crop Your Cover Photo',
      cropperActiveWidgetColor: '#FF5722',
      width: 1200,
      height: 630,
    }).then(images => {
      const additionalImages = images.map(image => ({ path: image.path }));
      setCoverPics([...coverPics, ...additionalImages]);
    });
  };

  const uploadPhotos = async () => {
    setIsLoading(true); // Start loading
    try {
      const profilePhotoData = new FormData();
      profilePhotoData.append('userId', userId);
      profilePhotoData.append('profilePhoto.files', {
        uri: profilePic,
        type: 'image/jpeg',
        name: 'profile.jpg',
      });
      profilePhotoData.append('profilePhoto.description', 'Profile photo description');

      const coverPhotosData = new FormData();
      coverPhotosData.append('userId', userId);
      coverPics.forEach((pic, index) => {
        coverPhotosData.append('coverPhoto.files', {
          uri: pic.path,
          type: 'image/jpeg',
          name: `cover${index}.jpg`,
        });
      });
      coverPhotosData.append('coverPhoto.description', 'Cover photo description');

      const profilePhotoResponse = await axios.post(
        'https://filmhookapps.com/user/saveProfilePhotos',
        profilePhotoData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );

      const coverPhotosResponse = await axios.post(
        'https://filmhookapps.com/user/saveCoverPhotos',
        coverPhotosData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );

      console.log('Profile photo upload response:', profilePhotoResponse.data);
      console.log('Cover photos upload response:', coverPhotosResponse.data);
      Alert.alert('Success');
      loginUser();
    } catch (error) {
      console.error('Error uploading photos:', error);
    } finally {
      setIsLoading(false); // Stop loading
    }
  };

  const renderCoverPhoto = ({ item }) => (
    <Image source={{ uri: item.path }} style={styles.coverPicImage} />
  );

  const loginUser = async () => {
    console.log('Triigger 1....');
    setIsLoading(true); // Set loading state to true
    const mail = await AsyncStorage.getItem('mail');
    try {
      const token = await messaging().getToken();
      console.log('Triigger....', token);
      const response = await PublicAPI.post('/user/login', {
        email: mail,
        password: password,
      });
      console.log('Triigger....');
      const jwt = response.data.jwt;
      const emailId = response.data.email;
      const refreshToken = response.data.token;
      await AsyncStorage.setItem('token', refreshToken);
      await AsyncStorage.setItem('jwt', jwt);
      await AsyncStorage.setItem('mail', emailId);
      // console.log("email",emailId)
      await AsyncStorage.setItem('id', response.data.id.toString());
      await AsyncStorage.setItem('userId', response.data.id);
      await AsyncStorage.setItem('profilePic', response.data.profilePic);
      await AsyncStorage.setItem('fcmToken', token);
      await AsyncStorage.setItem('username', response.data.username);
      const userType = response.data.userType;
      const FhCode = response.data.filmHookCode;
      await AsyncStorage.setItem('FhCode', FhCode);
      await AsyncStorage.setItem('usertype', userType);
      console.log('Login -', response.data.id.toString(), response.data.username);
      await loginCallInvitation(
        response.data.id.toString(),
        response.data.username,
        navigation,
        response.data.profilePic,
      );
      const review = response.data.review;
      await AsyncStorage.setItem('review', review.toString());

      setIsLoading(false); // Set loading state to false Tabbar
      Alert.alert('Success', 'Login Successful');

      navigation.navigate('Tabbar');
    } catch (error) {
      setIsLoading(false); // Set loading state to false on error IndustryOne
      if (error.response && error.response.status === 404) {
        Alert.alert('Error', 'Server is not responding');
      } else if (error.response && error.response.status === 400) {
        Alert.alert('Error', 'Invalid User Info');
      } else {
        Alert.alert('Error', `Invalid User Info`);
      }
      console.log('Login failed:', error);
    }
  };
  const { backgroundColor, color } = useContext(ThemeContext);
  return (
    <ScrollView style={[styles.container, { backgroundColor }]}>
      <View style={styles.topbar}>
        <View
          style={styles.imgContainer}
        >
          <Image
            style={styles.image}
            source={Images.FH_Logo}
            resizeMode="stretch"
          />

          <View
            style={styles.userContainer}
          >
            <Text style={styles.userText}>Public User</Text>
          </View>
        </View>
      </View>

      <View style={styles.heading}>
        <View style={styles.headingLeft}>
          <Text style={styles.headingLeftText}>Set your Profile & Cover Pic</Text>
        </View>
        <TouchableOpacity style={styles.headingRight} onPress={() => loginUser()}>
          <Text style={styles.headingRightText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.profilePicContainer, { borderColor: color }]}>
        <TouchableOpacity style={styles.profilePic} onPress={selectProfilePhoto}>
          {profilePic ? (
            <Image source={{ uri: profilePic }} style={styles.profilepicImage} />
          ) : (
            <View style={styles.profilepicImageContainer}>
              <Image source={Images.photos3d} style={styles.profileImg} />
            </View>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.coverPicContainer}>
        <TouchableOpacity
          style={[styles.coverPic, { borderColor: color }]}
          onPress={coverPics.length === 0 ? selectCoverPhotos : null}
          disabled={coverPics.length > 0}
        >
          {coverPics.length > 0 ? (
            <FlatList
              data={coverPics}
              renderItem={renderCoverPhoto}
              keyExtractor={(item, index) => index.toString()}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              style={styles.coverPicsScroll}
            />
          ) : (
            <View style={styles.profilepicImageContainer}>
              <Image source={Images.photos3d} style={styles.profileImg} />
            </View>
          )}
        </TouchableOpacity>
      </View>
      {coverPics && (
        <View style={styles.additionalPhotosContainer}>
          {coverPics.length > 0 && (
            <TouchableOpacity style={styles.addPhotosButton} onPress={addAdditionalPhotos}>
              <Text style={styles.addPhotosText}>Add Photos</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <View style={styles.nextContainer}>
        <TouchableOpacity onPress={uploadPhotos} disabled={isLoading}>
          <View
            style={[
              styles.nextButton,
              isLoading ? styles.nextButtonLoading : styles.nextButtonIdle,
            ]}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.nextText}>NEXT</Text>
            )}
          </View>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  imgContainer: {
    height: responsiveHeight(7),
    width: responsiveWidth(60),
    marginBottom: responsiveHeight(3),
    flexDirection: 'row',
    position: 'relative',
  },
  image: {
    height: responsiveHeight(9),
    width: responsiveWidth(60),
    alignSelf: 'center',
  },
  userContainer: {
    width: responsiveWidth(22),
    position: 'absolute',
    top: responsiveHeight(6.7),
    left: responsiveWidth(36),
    alignItems: 'flex-end',
  },
  userText: {
    color: '#00A2E8',
    fontWeight: 'bold'
  },
  topbar: {
    height: responsiveHeight(10),
  },
  heading: {
    padding: responsiveWidth(2),
    backgroundColor: 'black',
    flexDirection: 'row',
  },
  headingLeft: {
    width: responsiveWidth(70),
  },
  headingLeftText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.6),
    fontFamily: 'Raleway-Light',
  },
  headingRight: {
    width: responsiveWidth(25),
    justifyContent: 'center',
  },
  headingRightText: {
    color: 'white',
    fontSize: responsiveFontSize(2.2),
    textAlign: 'right',
  },
  profilePicContainer: {
    borderWidth: 1,
    height: responsiveHeight(35),
    justifyContent: 'center',
    alignItems: 'center',
  },
  profilePic: {
    width: responsiveWidth(40),
    height: responsiveHeight(25),
    borderWidth: responsiveWidth(1),
    borderRadius: responsiveWidth(2.5),
    borderColor: 'blue',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'gray',
  },
  profilepicImageContainer: {
    height: responsiveWidth(18),
    width: responsiveWidth(18),
    borderRadius: responsiveWidth(18),
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'lightgray',
  },
  profileImg: {
    height: '70%',
    width: '70%'
  },
  profilepicImage: {
    height: '100%',
    width: '100%',
    borderRadius: responsiveWidth(2.5),
  },
  coverPicContainer: {
    alignItems: 'center',
    marginVertical: responsiveHeight(2),
  },
  coverPic: {
    width: responsiveWidth(95),
    height: responsiveHeight(32),
    borderWidth: responsiveWidth(1),
    borderRadius: responsiveWidth(2.5),
    borderColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverPicsScroll: {
    width: '100%',
    height: '100%',
  },
  coverPicImage: {
    width: responsiveWidth(95),
    height: '100%',
    marginRight: responsiveWidth(2),
    borderRadius: responsiveWidth(2.5),
  },
  additionalPhotosContainer: {
    alignItems: 'center',
  },
  addPhotosButton: {
    padding: responsiveWidth(2),
    backgroundColor: 'black',
    borderRadius: responsiveWidth(2),
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotosText: {
    color: 'white',
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
  },
  nextContainer: {
    padding: responsiveWidth(2),
    display: 'flex',
    alignSelf: 'flex-end',
    marginBottom: 10,
  },
  nextButton: {
    padding: responsiveWidth(1),
    width: responsiveWidth(20),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: responsiveWidth(2),
  },
  nextButtonLoading: {
    padding: responsiveWidth(1),
    width: responsiveWidth(20),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: responsiveWidth(2),
    backgroundColor: '#7DCFE8',
  },
  nextButtonIdle: {
    padding: responsiveWidth(1),
    width: responsiveWidth(20),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: responsiveWidth(2),
    backgroundColor: '#00A2E8',
  },
  nextText: {
    color: 'white',
    fontSize: responsiveFontSize(2.8),
    fontWeight: '800',
  },
});
