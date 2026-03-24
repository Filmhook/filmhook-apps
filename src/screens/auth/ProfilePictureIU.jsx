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
import { ScrollView, Text, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';

export default function ProfilePictureIndustryUser({ route }) {
  const navigation = useNavigation();
  const { userId, password, mail } = route.params;
  console.log('profilepic', userId);
  const [profilePic, setProfilePic] = useState(null);
  const [coverPics, setCoverPics] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const selectProfilePhoto = () => {
    ImagePicker.openPicker({
      multiple: false,
      mediaType: 'photo',
      cropping: true, // Enables cropping
      cropperCircleOverlay: true, // Optional: If you want a circular crop (useful for profile pictures)
      cropperToolbarTitle: 'Profile Picture',
      freeStyleCropEnabled: true,
    }).then(image => {
      setProfilePic(image.path);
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
        'http://192.168.0.21:8080/user/saveProfilePhotos',
        profilePhotoData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );

      const coverPhotosResponse = await axios.post(
        'http://192.168.0.21:8080/user/saveCoverPhotos',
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
      navigation.navigate('IndustryOne', { mail: mail, password: password });
    } catch (error) {
      console.error('Error uploading photos:', error);
    } finally {
      setIsLoading(false); // Stop loading
    }
  };

  const renderCoverPhoto = ({ item }) => (
    <Image source={{ uri: item.path }} style={styles.coverPicImage} />
  );

  const { backgroundColor, color } = useContext(ThemeContext);

  return (
    <ScrollView style={[styles.container, { backgroundColor }]}>
      <View style={styles.topbar}>
        <View
          style={styles.box}
        >
          <Image
            style={styles.boxImg}
            source={Images.FH_logos}
            resizeMode="stretch"
          />
          <Image
            style={styles.boxImg2}
            source={Images.Film_hook_name}
            resizeMode="stretch"
          />
          <View
            style={styles.boxText}
          >
            <Text style={styles.userType}>Industry User</Text>
          </View>
        </View>
      </View>

      <View style={styles.heading}>
        <View style={styles.headingLeft}>
          <Text style={styles.headingLeftText}>Set your Profile & Cover Pic</Text>
        </View>
        <TouchableOpacity
          style={styles.headingRight}
          onPress={() => navigation.navigate('IndustryOne', { mail: mail, password: password })}
        >
          <Text style={styles.headingRightText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.profilePicContainer, { borderColor: color }]}>
        <TouchableOpacity style={styles.profilePic} onPress={selectProfilePhoto}>
          {profilePic ? (
            <Image source={{ uri: profilePic }} style={styles.profilepicImage} />
          ) : (
            <View style={styles.profilepicImageContainer}>
              <Image source={Images.photos3d} style={styles.profilePlaceholder} />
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
              <Image source={Images.photos3d} style={styles.profilePlaceholder} />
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
        <TouchableOpacity
          onPress={uploadPhotos}
          disabled={isLoading} // Prevent multiple presses while uploading
        >
          <View
            style={[
              styles.nextBtn,
              isLoading ? styles.nextBtnLoading : styles.nextBtnIdle,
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
  topbar: {
    height: responsiveHeight(10),
  },
  box: {
    height: responsiveHeight(7),
    width: responsiveWidth(60),
    marginBottom: responsiveHeight(3),
    flexDirection: 'row',
    position: 'relative',
  },
  nextBtn: {
    padding: responsiveWidth(1),
    width: responsiveWidth(18),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: responsiveWidth(2),
  },
  nextBtnLoading: {
    padding: responsiveWidth(1),
    width: responsiveWidth(18),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: responsiveWidth(2),
    backgroundColor: '#7DCFE8',
  },
  nextBtnIdle: {
    padding: responsiveWidth(1),
    width: responsiveWidth(18),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: responsiveWidth(2),
    backgroundColor: '#00A2E8',
  },
  userType: {
    color: '#00A2E8',
    fontWeight: 'bold'
  },
  profilePlaceholder: {
    height: '70%',
    width: '70%'
  },
  boxImg: {
    height: responsiveHeight(6.9),
    width: responsiveWidth(16),
    alignSelf: 'center',
    bottom: responsiveHeight(0.3),
  },
  boxImg2: {
    height: responsiveHeight(4),
    width: responsiveWidth(45),
    position: 'absolute',
    left: responsiveWidth(11),
    top: responsiveHeight(2.5),
  },
  boxText: {
    width: responsiveWidth(22),
    position: 'absolute',
    top: responsiveHeight(6),
    left: responsiveWidth(33),
    alignItems: 'flex-end',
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
    marginTop: responsiveHeight(4.5),
  },
  nextText: {
    color: 'white',
    fontSize: responsiveFontSize(2.8),
    fontWeight: '800',
  },
});
