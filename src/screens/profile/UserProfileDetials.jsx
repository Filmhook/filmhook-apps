import React, { useState, useEffect, useRef } from 'react';
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ImageBackground,
  Alert,
  Pressable,
  Button,
  Dimensions,
  useColorScheme,
  ActivityIndicator,
  useWindowDimensions,
  BackHandler,
} from 'react-native';
import Biography from './BioGraphy';
import Bodymeasurement from './BodyMeasurements';
import Professionalinfo from './Professional_Info';
import Education from './Education';
import Profession from './Profession';
import CurrentIndustry from './Current_Industry';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Swiper from 'react--swiper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import ImagePicker from 'react-native-image-crop-picker';
import Myactive from './Myactive';
import privateAPI from '../../../api/privateAPI';
import { TextInput } from 'react-native-paper';
import Modal from 'react-native-modal';
import FastImage from '@d11/react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
// import Carousel from 'react-native-snap-carousel';

const { width: screenWidth } = Dimensions.get('window');
const { width, height } = Dimensions.get('window');
import ImageViewer from 'react-native-image-zoom-viewer';
// import ImageResizer from 'react-native-image-resizer';
import RenderVideo from '../../RenderVideo';
import AndroidDocumentPicker from 'react-native-document-picker';
import { DefaultTheme, DarkTheme } from 'react-native-paper';
// import Sound from 'react-native-sound';
import eventEmitter from '../../EventEmitter';
import { FlatList } from 'react-native';
import { Images } from '../../../../src/constants/assetsImports';

const UserProfileDetials = () => {
  const [userData, setUserData] = useState(null);
  const [imageURL, setImageURL] = useState(null);

  const [userName, setUserName] = useState('');
  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const navigation = useNavigation();

  useEffect(() => {
    const fetchUserName = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        const response = await privateAPI.post('user/getUserId', {
          userId: userId,
        });
        data = response.data.data;
        const firstname = data.firstName;
        const lastname = data.lastName;
        const username = data.userName;

        setUserName(username);
        setFirstName(firstname);
        setLastName(lastname);
        console.log('username fectched successfully', data.firstName);
      } catch (err) {
        console.log('error fetching username ', err);
      }
    };
    fetchUserName();
  }, []);
  const editUserName = async () => {
    setEditing(true);
  };
  const openEditModal = () => setEditing(true);
  const closeEditModal = () => setEditing(false);

  const updateUserName = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const updateResponse = await privateAPI.put(`user/updateUserName`, {
        userId: userId,
        firstName: firstName,
        lastName: lastName,
      });
      const name = updateResponse.data.data.name;
      setUserName(name);
      setEditing(false); // Close editing mode after successful update
    } catch (error) {
      console.log('Error updating the name', error);
    }
  };

  // const [selectedImage, setSelectedImage] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  const handleImage1Press = () => {
    // Function to navigate or perform action for image 1
    console.log('Image 1 pressed');
    setModalVisible(false);
  };

  const handleImage2Press = () => {
    // Function to navigate or perform action for image 2
    console.log('Image 2 pressed');
    setModalVisible(false);
  };

  const [showGallery, setShowGallery] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const openGallery = () => {
    ImagePicker.openPicker({
      cropping: true,
      hideBottomControls: false,
      freeStyleCropEnabled: true,
      showCropGuidelines: true,
      cropperToolbarTitle: 'Crop Image',
      cropperActiveWidgetColor: '#25D366',
      cropperToolbarColor: '#075E54',
      cropperStatusBarColor: '#075E54',
      cropperToolbarWidgetColor: '#FFFFFF',
      enableCenterCrop: true,
    })
      .then(image => {
        let generateName = image.path.split('/').pop();
        setSelectedImage({
          uri: image.path,
          type: image.mime,
          name: generateName,
        });
        setShowGallery(false);
      })
      .catch(error => {
        console.log('ImagePicker Error: ', error);
      });
  };

  const openCamera = () => {
    ImagePicker.openCamera({
      cropping: true,
      hideBottomControls: false,
      freeStyleCropEnabled: true,
      showCropGuidelines: true,
      cropperToolbarTitle: 'Crop Image',
      cropperActiveWidgetColor: '#25D366',
      cropperToolbarColor: '#075E54',
      cropperStatusBarColor: '#075E54',
      cropperToolbarWidgetColor: '#FFFFFF',
      enableCenterCrop: true,
    })
      .then(image => {
        let generateName = image.path.split('/').pop();
        setSelectedImage({
          uri: image.path,
          type: image.mime,
          name: generateName,
        });
      })
      .catch(error => {
        console.log('ImagePicker Error: ', error);
      });
  };

  useEffect(() => {
    if (selectedImage) {
      handleUpload();
    }
  }, [selectedImage]);

  const handleUpload = async () => {
    try {
      if (!selectedImage) return;

      const id = await AsyncStorage.getItem('userId');
      const jwt = await AsyncStorage.getItem('jwt');

      const formData = new FormData();
      formData.append('userId', id);
      const imageUriParts = selectedImage.uri.split('.');
      const fileType = imageUriParts[imageUriParts.length - 1];
      formData.append('profilePhoto.files', {
        uri: selectedImage.uri,
        type: `image/${fileType}`,
        name: `image.${fileType}`,
      });
      formData.append('profilePhoto.description', 'Profile Pic');

      const response = await privateAPI.post('user/saveProfilePhoto', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('Profile pic upload response:', response.data);

      if (response.data && response.data.status === 1) {
        console.log('Profile pic uploaded successfully.');
        Alert.alert('Success', 'Profile picture updated successfully.');
      }
    } catch (error) {
      console.log('Error uploading profile picture:', error);
      Alert.alert('Error', 'There was an error uploading the profile picture. Please try again.');
    }
  };
  const handleDeleteProfile = async () => {
    try {
      const id = await AsyncStorage.getItem('userId');

      const response = await privateAPI.post(`user/deleteProfilePic`, {
        userId: id,
      });
      fetchProfilePicture();
      Alert.alert('Deleted', 'ProfilePic deleted');
      console.log('delete response ', response.data);
    } catch (error) {
      console.log('delete profile error', error);
    }
  };

  const fetchProfilePicture = async () => {
    try {
      const jwt = await AsyncStorage.getItem('jwt');
      const id = await AsyncStorage.getItem('userId');

      const myHeaders = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${jwt}`,
      };

      const requestData = {
        userId: id,
      };

      const response = await privateAPI.post('user/getProfilePic', requestData);

      const data = response.data;

      if (data.status === 1) {
        const profilePicUrl = data.data.filePath;
        setImageURL(profilePicUrl);
      } else {
        setImageURL(null);
        console.log('Profile pic not found:', data.message);
      }
    } catch (error) {
      console.log('Error fetching profile picture:', error);
    }
  };

  const [selectedImageCover, setSelectedImageCover] = useState(null);
  const [coverPicture, setCoverPicture] = useState(null);

  const [showGalleryCover, setShowGalleryCover] = useState(false);
  const [selectedImagesCover, setSelectedImagesCover] = useState([]);

  const openGalleryCover = () => {
    setShowGalleryCover(true);
  };

  const openCameraCover = () => {
    ImagePicker.openCamera({
      cropping: true, // Enable cropping
      hideBottomControls: false, // Show bottom controls for flexibility
      freeStyleCropEnabled: true, // Allow free-style cropping like WhatsApp
      showCropGuidelines: true, // Show guidelines for better alignment
      cropperToolbarTitle: 'Crop Image', // Title for the toolbar
      cropperActiveWidgetColor: '#25D366', // WhatsApp-like green for active widget color
      cropperToolbarColor: '#075E54', // Toolbar background color similar to WhatsApp
      cropperStatusBarColor: '#075E54', // Status bar color to match the toolbar
      cropperToolbarWidgetColor: '#FFFFFF', // White toolbar text color
      enableCenterCrop: true, // Custom logic to handle center crop (you need to manage this manually)
    })
      .then(image => {
        let generateName = image.path.split('/')[image.path.split('/')?.length - 1];
        setSelectedImage({
          uri: image.path,
          type: image.mime,
          name: generateName,
        });
        console.log('images', {
          uri: image.path,
          type: image.mime,
          name: generateName,
        });
        setShowGallery(false);
      })
      .catch(error => {
        console.log('ImagePicker Error: ', error);
      });
  };

  const openGalleryCovernew = () => {
    ImagePicker.openPicker({
      multiple: true,
      cropping: true,
      width: 400,
      height: 500,
      compressImageQuality: 1,
      hideBottomControls: true,
      freeStyleCropEnabled: true,
    })
      .then(images => {
        const formattedImages = images.map(image => {
          let generateName = image.path.split('/')[image.path.split('/')?.length - 1];
          return { uri: image.path, type: image.mime, name: generateName };
        });

        setSelectedImagesCover(formattedImages);
        console.log('Selected images:', formattedImages);
        setShowGalleryCover(false);
      })
      .catch(error => {
        console.log('ImagePicker Error: ', error);
      });
  };

  const handleUploadCover = async image => {
    try {
      if (!image) return; // No image provided

      const id = await AsyncStorage.getItem('userId');
      const jwt = await AsyncStorage.getItem('jwt');

      const formData = new FormData();
      formData.append('userId', id);
      const imageUriParts = image.uri.split('.');
      const fileType = imageUriParts[imageUriParts.length - 1];
      formData.append('coverPhoto.files', {
        uri: image.uri,
        type: `image/${fileType}`,
        name: `image.${fileType}`,
      });
      formData.append('coverPhoto.description', 'Cover Pic');

      const response = await privateAPI.post('user/saveCoverPhoto', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${jwt}`,
        },
      });

      console.log('Cover pic upload response:', response);

      // Ensure `response.data` is defined
      if (response?.data && response.data.status === 1) {
        console.log('Image uploaded successfully:', image.name);
        return true; // Indicate successful upload
      } else {
        const errorMessage = response?.data?.message || 'Unknown error occurred.';
        console.log('Image upload failed:', image.name, errorMessage);
        return false; // Indicate failed upload
      }
    } catch (error) {
      console.log('Error uploading image:', image.name, error);
      return false; // Indicate failed upload
    }
  };

  // Handle multiple image uploads
  useEffect(() => {
    const uploadAllImages = async () => {
      if (selectedImagesCover.length > 0) {
        let allSuccess = true;

        for (const image of selectedImagesCover) {
          const success = await handleUploadCover(image);
          if (!success) {
            allSuccess = false; // Mark as false if any upload fails
          }
        }

        if (allSuccess) {
          Alert.alert('Success', 'All images uploaded successfully.');
          fetchCover(); // Fetch updated data only after all uploads succeed
        } else {
          Alert.alert(
            'Partial Success',
            'Some images failed to upload. Please try again for those images.',
          );
        }
      }
    };

    uploadAllImages();
  }, [selectedImagesCover]);

  const [coverPics, setCoverPics] = useState([]);

  const handleDeleteCover = async () => {
    try {
      const id = await AsyncStorage.getItem('userId');

      const response = await privateAPI.post(`user/deleteCoverPic`, {
        userId: id,
      });
      fetchCover();
      console.log('delete response ', response.data);
    } catch (error) {
      console.log('delete cover error', error);
    }
  };
  const fetchCover = async () => {
    try {
      const id = await AsyncStorage.getItem('userId');
      const response = await privateAPI.post(`user/getCoverPic`, {
        userId: id,
      });
      const responseData = response.data;
      if (responseData && responseData.data && Array.isArray(responseData.data)) {
        const coverPicsData = responseData.data;
        setCoverPics(coverPicsData);
      } else {
        console.log('Invalid data format in API response.');
      }
    } catch (error) {
      console.log(error);
    }
  };

  const [followingCount, setFollowingCount] = useState(0);
  const [followerCount, setFollowerCount] = useState(0);
  useEffect(() => {
    const followingCount = async () => {
      try {
        const id = await AsyncStorage.getItem('userId');
        const response = await privateAPI.get(`friendRequest/getFriendRequest?userId=${id}`);
        const data = response.data.data;
        if (data && data.followingList) {
          setFollowingCount(data.followingList.length); // Set the count of following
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
        const id = await AsyncStorage.getItem('userId');
        const response = await privateAPI.get(`friendRequest/getFriendRequest?userId=${id}`);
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

  useEffect(() => {
    fetchCover();
    fetchProfilePicture();
  }, []);

  const bio = () => {
    if (userType === 'Industry User') {
      return (
        <>
          <CurrentIndustry />

          <Profession />
        </>
      );
    }
  };

  const [userType, setuserType] = useState('');
  const [loginUserReview, setloginUserReview] = useState('');

  console.log('profileroot usertype', userType);

  useEffect(() => {
    fetchData();
  }, []);
  const fetchData = async () => {
    try {
      const value = await AsyncStorage.getItem('usertype');
      const review = await AsyncStorage.getItem('review');
      console.log('profileroot review', parseFloat(loginUserReview));
      setloginUserReview(review);

      setuserType(value);
    } catch (error) {
      const customError = 'usertype not get from AsyncStorage';

      console.log('Error', customError);
    }
  };

  const [isModalVisibles, setModalVisibles] = useState(false);

  const toggleModal = () => {
    setModalVisible(!isModalVisibles);
  };

  const [activeIndex, setActiveIndex] = useState(0);
  const carouselRef = useRef(null);

  const renderItem = ({ item }) => {
    return (
      <Pressable onPress={() => navigation.navigate('coverpicfullview')}>
        <View style={styles.bgprofilePic}>
          <FastImage
            source={{ uri: item.filePath }}
            style={styles.coverimage}
            resizeMode={FastImage.resizeMode.cover} // Or try contain
          />
        </View>
      </Pressable>
    );
  };
  return (
    <>
      <ScrollView style={styles.container}>
        {/* <Carousel
                    ref={carouselRef}
                    data={coverPics}
                    renderItem={renderItem}
                    sliderWidth={screenWidth}
                    itemWidth={screenWidth}
                    onSnapToItem={(index) => {
                        console.log('Snapped to item:', index);
                        setActiveIndex(index);
                    }}
                    containerCustomStyle={styles.bgprofile}

                    paginationStyle={styles.pagination}
                    autoplay={true}
                    autoplayInterval={5000} // Change the interval as per your requirement
                    loop={true} // Enable looping
                /> */}
        {/* <TouchableOpacity
              style={{padding: responsiveWidth(2)}}
              onPress={handleDeleteCover}>
              <Text style={{color: 'black'}}>Delete</Text>
            </TouchableOpacity> */}
        <Modal visible={showGalleryCover} animationType="slide">
          <View
            style={{
              backgroundColor: '#ffffff',
              padding: responsiveWidth(2),
              borderRadius: responsiveWidth(2),
            }}
          >
            <TouchableOpacity style={{ padding: responsiveWidth(2) }} onPress={openCameraCover}>
              <Text style={{ color: 'black' }}>Open Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity style={{ padding: responsiveWidth(2) }} onPress={openGalleryCovernew}>
              <Text style={{ color: 'black' }}>Upload your Image</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowGalleryCover(false)}
              style={{ padding: responsiveWidth(2) }}
            >
              <Text style={{ color: 'black' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </Modal>
        <TouchableOpacity
          onPress={openGalleryCovernew} // Opens gallery on single press
          onLongPress={openCameraCover} // Opens camera on long press
          style={{
            width: responsiveWidth(10),
            position: 'absolute',
            height: responsiveHeight(5),
            left: responsiveWidth(90),
            justifyContent: 'center',
            alignItems: 'center',
            top: responsiveHeight(26),
          }}
        >
          <Icon name="camera" size={18} color="#fff" style={styles.cameraIconC} />
        </TouchableOpacity>

        <View style={styles.profilPic}>
          <Pressable
            onPress={() => navigation.navigate('ProfilePicFullView')}
            style={{
              height: responsiveHeight(21),
              width: responsiveWidth(35),

              borderRadius: responsiveWidth(5),
            }}
          >
            {imageURL ? (
              <FastImage
                source={{ uri: imageURL }}
                style={styles.profileImage}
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

          {/* <TouchableOpacity
                style={{padding: responsiveWidth(2)}}
                onPress={handleDeleteProfile}>
                <Text style={{color: 'black'}}>Delete</Text>
              </TouchableOpacity> */}

          <Modal visible={showGallery} animationType="slide">
            <View
              style={{
                backgroundColor: '#ffffff',
                padding: responsiveWidth(2),
                borderRadius: responsiveWidth(2),
              }}
            >
              <TouchableOpacity style={{ padding: responsiveWidth(2) }} onPress={openCamera}>
                <Text style={{ color: 'black' }}>Open Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity style={{ padding: responsiveWidth(2) }} onPress={openGallery}>
                <Text style={{ color: 'black' }}>Upload your Image</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setShowGallery(false)}
                style={{ padding: responsiveWidth(2) }}
              >
                <Text style={{ color: 'black' }}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </Modal>
        </View>
        <TouchableOpacity
          onPress={openGallery}
          onLongPress={openCamera}
          style={{
            width: responsiveWidth(8),
            height: responsiveWidth(8),
            borderRadius: responsiveWidth(8),
            position: 'absolute',
            top: responsiveHeight(37),
            left: responsiveWidth(30),
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Icon name="camera" size={15} color="#fff" style={styles.cameraIcon} />
        </TouchableOpacity>
        <View
          style={{
            marginTop: responsiveHeight(-18),
            marginLeft: responsiveWidth(44),
          }}
        >
          {editing ? (
            <Modal
              animationType="slide"
              transparent={true}
              visible={editing}
              onRequestClose={closeEditModal}
            >
              <View style={styles.modalContainer}>
                <View style={styles.modalView}>
                  <TextInput
                    style={styles.input}
                    placeholder="First Name"
                    onChangeText={setFirstName}
                    value={firstName}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Last Name"
                    onChangeText={setLastName}
                    value={lastName}
                  />
                  <View style={styles.buttonContainer}>
                    <TouchableOpacity onPress={updateUserName} style={styles.saveButton}>
                      <Text style={styles.buttonText}>Save</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={closeEditModal} style={styles.cancelButton}>
                      <Text style={styles.buttonText}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>
          ) : (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                columnGap: responsiveWidth(3),
                width: responsiveWidth(50),
              }}
            >
              <Text style={styles.profile_name}>{userName}</Text>
              {/* <TouchableOpacity onPress={editUserName}>
                <Icon name="edit" size={responsiveWidth(5)} color="#000" />
              </TouchableOpacity> */}
            </View>
          )}

          <View style={{ flexDirection: 'row' }}>
            <TouchableOpacity style={styles.followers}>
              <Text style={styles.followers_text}>{followerCount} Followers</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.followings}>
              <Text style={styles.followings_text}>{followingCount} Followings</Text>
            </TouchableOpacity>
          </View>
          {/* //////////////////////////////////////////////////////*/}

          {userType === 'Industry User' && (
            <View
              style={{
                flexDirection: 'row',
                right: responsiveWidth(40),
                bottom: responsiveHeight(1),
              }}
            >
              <Text style={styles.review}>Reviews </Text>
              <View style={styles.review_box}>
                <Text style={styles.review_num}>{parseFloat(loginUserReview).toFixed(1)}</Text>
                <FastImage source={Images.star} style={styles.review_img} />
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </>
  );
};

export default UserProfileDetials;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: '100%',
    width: '100%',
  },
  bgprofilePic: {
    width: '100%',
    height: responsiveHeight(30), // Adjust as per your layout
    overflow: 'hidden', // Prevents content from overflowing
  },
  coverimage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover', // Ensures the image covers the entire container
  },

  pagination: {
    bottom: 7,
    left: 10,
  },
  bgprofile: {
    height: responsiveHeight(30),
    width: '100%',

    backgroundColor: '#F4EEE8',
  },
  profilPic: {
    height: responsiveHeight(20),
    width: responsiveWidth(35),
    borderRadius: responsiveWidth(6),
    top: responsiveHeight(-8),
    alignItems: 'center',
    justifyContent: 'center',
  },

  noProfileText: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    top: responsiveHeight(1),
  },
  noProfileText: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    top: responsiveHeight(1),
  },
  modalContainer: {
    // flex: 1,
    // padding:30,
    margin: 50,
    justifyContent: 'space-evenly',
    flexWrap: 'wrap',
    columnGap: responsiveWidth(3),
    rowGap: responsiveHeight(2),
    position: 'absolute',
    alignItems: 'center',
    //backgroundColor: 'rgba(0, 0, 0, 0.5)',
    backgroundColor: 'gray',
    flexDirection: 'row',
    width: responsiveWidth(40),
    height: responsiveHeight(20),
    top: responsiveHeight(40),
    left: responsiveWidth(1),
    elevation: 2,
  },

  cameraIconC: {
    //top: responsiveHeight(2),
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 8,
    borderRadius: 15,
  },

  profile_name: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(3.5),
    color: '#323232',
  },
  review: {
    fontSize: responsiveFontSize(2.3),
    color: '#323232',
    marginTop: responsiveHeight(0.7),
    fontFamily: 'Quicksand-Medium',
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
  cameraIcon: {
    top: responsiveHeight(2),
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 8,
    borderRadius: 15,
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
  followers_text: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: 'bold',
    color: '#001AD9',
  },
  followings_text: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: 'bold',
    color: '#E4E4E4',
  },

  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: responsiveWidth(5),
    borderColor: 'black',
    borderWidth: responsiveWidth(0.7),
  },
  modalContainerP: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: responsiveFontSize(3),
    fontWeight: 'bold',
    marginBottom: 20,
  },
  selectButton: {
    backgroundColor: '#007bff',
    padding: responsiveWidth(2),
    width: responsiveWidth(60),
    marginBottom: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: responsiveWidth(3),
  },
  selectButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
  },
  cancelButton: {
    backgroundColor: '#dc3545',
    padding: responsiveWidth(2),
    width: responsiveWidth(60),
    marginBottom: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: responsiveWidth(3),
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalView: {
    width: 300,
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  input: {
    width: '100%',
    padding: 10,
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 5,
    marginBottom: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  saveButton: {
    backgroundColor: 'green',
    padding: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  cancelButton: {
    backgroundColor: 'red',
    padding: 10,
    borderRadius: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    alignItems: 'center',
  },
  button: {
    width: '100%',
    padding: 15,
    marginVertical: 10,
    backgroundColor: '#007BFF',
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
});
