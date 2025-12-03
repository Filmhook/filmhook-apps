import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Modal from 'react-native-modal';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth
} from 'react-native-responsive-dimensions';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { pick, types } from '@react-native-documents/picker';
import messaging from '@react-native-firebase/messaging';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import axios from 'axios';
import ImagePicker from 'react-native-image-crop-picker';
import { launchCamera } from 'react-native-image-picker';
import Video from 'react-native-video';
import privateAPI from '../../api/privateAPI';
import PublicAPI from '../../api/publicAPI';
import { Images } from '../../constants/assetsImports';
import loginCallInvitation from '../../legacy/callInvitation/loginCallInvitation';
import { ThemeContext } from '../../theme/ThemeProvider';
export default function Industry_S_Two({ route }) {
  const { mail, password } = route.params;
  const [story, setStory] = useState([]);
  const [imagePickerModalVisible, setImagePickerModalVisible] = useState(false);
  const [imagePickerModalVisiblePan, setImagePickerModalVisiblePan] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const [panAadharImg, setPanAadharImg] = useState([]);

  console.log(`selectedImages ${JSON.stringify(selectedImages)}`);
  console.log(`selectedVideo ${JSON.stringify(selectedVideo)}`);
  console.log(`panAadharImg ${JSON.stringify(panAadharImg)}`);

  const handle_storypost = () => {
    setImagePickerModalVisible(true);
  };

  const handleImageOptionPan = () => {
    setImagePickerModalVisiblePan(true);
  };

  //  useEffect(() => {
  //  setSelectedImages([]);
  //  setSelectedVideo([]);
  //  setPanAadharImg([]);
  //  }, [])

  // const handleImageOption = async option => {
  //   try {
  //     if (option === 'camera') {
  //       const image = await ImagePicker.openCamera({
  //         cropping: true,
  //       });
  //       console.log(image);
  //       //        updateStory(image);
  //     } else if (option === 'gallery') {
  //       const image = await AndroidDocumentPicker.pick({
  //         type: [AndroidDocumentPicker.types.allFiles],
  //       });

  //       setSelectedImages(p => {
  //         return [...p, image[0]];
  //       });
  //     }
  //   } catch (error) {
  //     console.log('Image picker operation canceled or failed:', error);
  //   } finally {
  //     setImagePickerModalVisible(false);
  //   }
  // };

  // const handleImageOptionPanAdhar = async option => {
  //   try {
  //     if (option === 'camera') {
  //       const image = await ImagePicker.openCamera({
  //         cropping: true,
  //       });
  //       console.log(image);
  //       //        updateStory(image);
  //     } else if (option === 'gallery') {
  //       const image = await AndroidDocumentPicker.pick({
  //         type: [AndroidDocumentPicker.types.allFiles],
  //       });

  //       setPanAadharImg(p => {
  //         return [...p, image[0]];
  //       });
  //     }
  //   } catch (error) {
  //     console.log('Image picker operation canceled or failed:', error);
  //   } finally {
  //     setImagePickerModalVisiblePan(false);
  //   }
  // };
  const { backgroundColor, color } = useContext(ThemeContext);

  const renderMediaPanAdhar = () => {
    return (
      <View style={styles.mediaContainer}>
        {panAadharImg.length > 0 && <Text style={styles.mediaTitle}>Selected Media:</Text>}

        {/* Render Images */}
        <FlatList
          data={panAadharImg}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item, index }) => (
            <TouchableOpacity onPress={() => openMediaFullViewAdhar(item, index, 'image')}>
              <Image source={{ uri: item.uri }} style={styles.mediaImage} />
            </TouchableOpacity>
          )}
          horizontal
        />
      </View>
    );
  };
  const [modalVisibleAdhar, setModalVisibleAdhar] = useState(false); // Modal visibility state
  const [currentMediaAdhar, setCurrentMediaAdhar] = useState(null); // Currently selected media (image/video)
  const [currentIndexAdhar, setCurrentIndexAdhar] = useState(null); // Index of the selected media
  const openMediaFullViewAdhar = (media, index, type) => {
    setCurrentMediaAdhar({ uri: media.uri, type });
    setCurrentIndexAdhar(index);
    setModalVisibleAdhar(true);
  };
  const renderFullScreenModalAdhar = () => {
    if (!currentMediaAdhar) return null; // Ensure media is selected

    const isImage = currentMediaAdhar.type === 'image';

    return (
      <Modal
        visible={modalVisibleAdhar}
        transparent={false}
        animationType="slide"
        onRequestClose={() => setModalVisibleAdhar(false)}
      >
        <View style={styles.modalContainer}>
          {/* Close Modal Button */}
          <TouchableOpacity
            style={styles.closeIconContainer}
            onPress={() => setModalVisibleAdhar(false)}
          >
            <MaterialDesignIcons name="close" size={30} color="black" />
          </TouchableOpacity>

          {/* Full View of Image or Video */}
          {isImage ? (
            <Image source={{ uri: currentMediaAdhar.uri }} style={styles.fullViewImage} />
          ) : (
            <Video
              source={{ uri: currentMediaAdhar.uri }}
              style={styles.fullViewVideo}
              resizeMode="contain"
              controls
              paused={false} // Video plays in full screen
              fullscreen={true} // Set fullscreen mode for video
            />
          )}

          {/* Edit (Crop) Button for Images */}
          {isImage && (
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => handleEditImageAdhar(currentIndexAdhar)}
            >
              <MaterialDesignIcons name="edit" size={30} color="blue" />
              <Text style={styles.buttonText}>Edit</Text>
            </TouchableOpacity>
          )}

          {/* Delete Button */}
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteMediaAdhar(currentIndexAdhar)}
          >
            <MaterialDesignIcons name="delete" size={30} color="red" />
            <Text style={styles.buttonText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  };
  const handleEditImageAdhar = async index => {
    try {
      const croppedImage = await ImagePicker.openCropper({
        path: panAadharImg[index].uri,
        width: 300,
        height: 300,
      });
      const updatedImages = [...panAadharImg];

      // Ensure the URI has the correct format
      updatedImages[index] = {
        ...croppedImage,
        uri: `file://${croppedImage.path}`, // Add file:// prefix if missing
      };
      setPanAadharImg(updatedImages);
      setModalVisibleAdhar(false); // Close modal after cropping
    } catch (error) {
      console.log('Error cropping image:', error);
    }
  };

  // Delete the selected media (image or video)
  const handleDeleteMediaAdhar = index => {
    if (currentMediaAdhar.type === 'image') {
      const updatedImages = panAadharImg.filter((_, imgIndex) => imgIndex !== index);
      setPanAadharImg(updatedImages);
    } else if (currentMedia.type === 'video') {
      const updatedVideos = selectedVideo.filter((_, vidIndex) => vidIndex !== index);
      setSelectedVideo(updatedVideos);
    }
    setModalVisibleAdhar(false); // Close modal after deleting
  };

  const renderMedia = () => {
    return (
      <View style={styles.mediaContainer}>
        {selectedImages.length > 0 ||
          (selectedVideo.length > 0 && <Text style={styles.mediaTitle}>Selected Media:</Text>)}

        {/* Render Images */}
        <FlatList
          data={selectedImages}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item, index }) => (
            <TouchableOpacity onPress={() => openMediaFullView(item, index, 'image')}>
              <Image source={{ uri: item.uri }} style={styles.mediaImage} />
            </TouchableOpacity>
          )}
          horizontal
        />

        {/* Render Videos */}
        <FlatList
          data={selectedVideo}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item, index }) => (
            <TouchableOpacity onPress={() => openMediaFullView(item, index, 'video')}>
              <View>
                <Video
                  source={{ uri: item.uri }}
                  style={styles.mediaVideo}
                  resizeMode="cover"
                  paused={true} // Video is paused in the thumbnail view
                  muted={true} // Mute in the thumbnail view
                  repeat={true}
                />
                <View style={styles.playButtonOverlay}>
                  <MaterialDesignIcons name="play-circle-outline" size={40} color="white" />
                </View>
              </View>
            </TouchableOpacity>
          )}
          horizontal
        />
      </View>
    );
  };
  const [modalVisible, setModalVisible] = useState(false); // Modal visibility state
  const [currentMedia, setCurrentMedia] = useState(null); // Currently selected media (image/video)
  const [currentIndex, setCurrentIndex] = useState(null); // Index of the selected media

  // Edit (crop) the selected image
  const handleEditImage = async index => {
    try {
      const croppedImage = await ImagePicker.openCropper({
        path: selectedImages[index].uri,
        width: 300,
        height: 300,
      });
      const updatedImages = [...selectedImages];

      // Ensure the URI has the correct format
      updatedImages[index] = {
        ...croppedImage,
        uri: `file://${croppedImage.path}`, // Add file:// prefix if missing
      };
      setSelectedImages(updatedImages);
      setModalVisible(false); // Close modal after cropping
    } catch (error) {
      console.log('Error cropping image:', error);
    }
  };

  // Delete the selected media (image or video)
  const handleDeleteMedia = index => {
    if (currentMedia.type === 'image') {
      const updatedImages = selectedImages.filter((_, imgIndex) => imgIndex !== index);
      setSelectedImages(updatedImages);
    } else if (currentMedia.type === 'video') {
      const updatedVideos = selectedVideo.filter((_, vidIndex) => vidIndex !== index);
      setSelectedVideo(updatedVideos);
    }
    setModalVisible(false); // Close modal after deleting
  };
  const openMediaFullView = (media, index, type) => {
    setCurrentMedia({ uri: media.uri, type });
    setCurrentIndex(index);
    setModalVisible(true);
  };

  const renderFullScreenModal = () => {
    if (!currentMedia) return null; // Ensure media is selected

    const isImage = currentMedia.type === 'image';

    return (
      <Modal
        visible={modalVisible}
        transparent={false}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          {/* Close Modal Button */}
          <TouchableOpacity
            style={styles.closeIconContainer}
            onPress={() => setModalVisible(false)}
          >
            <MaterialDesignIcons name="close" size={30} color="black" />
          </TouchableOpacity>

          {/* Full View of Image or Video */}
          {isImage ? (
            <Image source={{ uri: currentMedia.uri }} style={styles.fullViewImage} />
          ) : (
            <Video
              source={{ uri: currentMedia.uri }}
              style={styles.fullViewVideo}
              resizeMode="contain"
              controls={true}
              paused={false} // Video plays in full screen
              fullscreen={true} // Set fullscreen mode for video
            />
          )}

          {/* Edit (Crop) Button for Images */}
          {isImage && (
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => handleEditImage(currentIndex)}
            >
              <MaterialDesignIcons name="edit" size={30} color="blue" />
              <Text style={styles.buttonText}>Edit</Text>
            </TouchableOpacity>
          )}

          {/* Delete Button */}
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteMedia(currentIndex)}
          >
            <MaterialDesignIcons name="delete" size={30} color="red" />
            <Text style={styles.buttonText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  };

  const pickVideo = async () => {
    try {
      const res = await pick({
        type: [types.video],
        allowMultiSelection: false, // single pick implied
      });
      // 'res' is an array, so we take the first item
      setSelectedVideo(v => [...v, res[0]]);
    } catch (err) {
      if (err?.code === 'DOCUMENT_PICKER_CANCELED') {
        // User cancelled the picker
        console.log('User cancelled');
      } else {
        Alert.alert('Error', 'Error picking video file');
      }
    }
  };
  const [isLoading, setIsLoading] = useState(false);
  const loginUser = async () => {
    console.log('Triigger 1....');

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

      setIsLoading(false);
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

  const navigation = useNavigation();
  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const id = await AsyncStorage.getItem('userId');
      let formData = new FormData();
      formData.append('userId', id);
      [...selectedImages].forEach(img => {
        formData.append('images', img);
      });
      //formData.append("images" , selectedImages[0]);
      [...selectedVideo].forEach(vid => {
        formData.append('videos', vid);
      });
      //formData.append("videos", selectedVideo[0]);
      formData.append('panCard', panAadharImg[0]);
      formData.append('adharCard', panAadharImg[0]);

      console.log('Data being posted:', JSON.stringify(formData));
      const myHeaders = new Headers();
      const jwt = await AsyncStorage.getItem('jwt');
      //      myHeaders.append("Authorization", "Bearer " + jwt);
      // Define requestOptions with method, headers, body, and redirect options
      const requestOptions = {
        method: 'POST',
        headers: myHeaders,
        body: formData,
        redirect: 'follow',
      };
      console.log(`Posted Data - ${JSON.stringify(formData)}`);

      // Make a POST request using fetch
      fetch('https://filmhookapps.com/industryUser/saveIndustryUserFiles', requestOptions)
        .then(response => response.json()) // Parse response JSON
        .then(data => {
          console.log('Response data:', data);
          if (data.status === 1) {
            // Handle successful response
            const fileId = data.data.fileId;
            const fileName = data.data.fileName;
            const filePath = data.data.filePath;
            // Use fileId, fileName, filePath, etc. as needed
            Alert.alert('Posted Success', `File saved successfully.`);
            loginUser();
          } else {
            // Handle unsuccessful response
            Alert.alert('Posted Error', data.message);
          }
        })
        .catch(error => {
          console.log(error);
          Alert.alert('Posted Error', 'Failed to post image.');
        });

      //  Alert.alert('Success');
    } catch (error) {
      console.log('Registration failed:', error);
    }
  };

  //FilmhookIdmailSend
  const [filmHookCode, setFilmHookCode] = useState('');
  const sendFilmHookCode = async () => {
    if (!filmHookCode.trim()) {
      Alert.alert('Error', 'Enter Filmhook code');
      return;
    }

    const url = 'industryUser/emailSendFilmHookCode';
    const payload = { filmHookCode: filmHookCode };

    try {
      const res = await privateAPI.post(url, payload, {});
      Alert.alert('Success', res.data);

      console.log('Response:', res.data);
    } catch (error) {
      console.log('Error:', error);
    }
  };
  //VerifyOtp
  const [filmHookOtp, setFilmHookOtp] = useState('');
  const sendFilmHookOtpCode = async () => {
    if (!filmHookOtp.trim()) {
      Alert.alert('Error', 'Enter Referal Code');
      return;
    }

    const url = 'industryUser/verifyFilmHookCode';
    const payload = {
      filmHookOtp: filmHookOtp,
    };

    try {
      const res = await privateAPI.post(url, payload, {});
      Alert.alert('Success', res.data.message);
      console.log('Response:', res.data);
    } catch (error) {
      console.log('Error:', error);
    }
  };

  const [referralCode, setReferralCode] = useState('');
  const [videoUri, setVideoUri] = useState(null);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sampleVideoVisible, setSampleVideoVisible] = useState(false);
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const sampleVideoUrl = 'https://www.w3schools.com/html/mov_bbb.mp4';
  const [otp, setOtp] = useState('');

  const [ID, setID] = useState(null);
  const [GovtIdModalVisible, setGovtIdModalVisible] = useState(false);

  const openCamera = () => {
    setModalVisible(false);
    ImagePicker.openCamera({
      width: 300,
      height: 400,
      cropping: true,
      mediaType: 'photo',
    })
      .then(handleImageUpload)
      .catch(() => {});
  };

  const openGallery = () => {
    setModalVisible(false);
    ImagePicker.openPicker({
      width: 300,
      height: 400,
      cropping: true,
      mediaType: 'photo',
    })
      .then(handleImageUpload)
      .catch(() => {});
  };

  useEffect(() => {
    const fetchID = async () => {
      try {
        const Id = await AsyncStorage.getItem('userId');
        if (Id !== null) {
          setID(Id);
        }
      } catch (error) {
        console.error('Failed to load ID from AsyncStorage', error);
      }
    };

    fetchID();
  }, []);

  const fetchReferralCode = async () => {
    try {
      const response = await axios.post('https://filmhookapps.com/user/updateRerferrralcode', {
        userId: ID,
      });

      if (response.status === 200) {
        const message = response?.data || '';
        const match = message.match(/\d{4}/); // Extract 4-digit code
        setOtpModalVisible(true);
        if (match) {
          setReferralCode(match[0]);
        }
      } else {
        console.warn('Server responded with non-200 status:', response.status);
      }
    } catch (error) {
      console.error('Error fetching referral code:', error.message);
    }
  };

  const openCameraAndUpload = () => {
    launchCamera(
      {
        mediaType: 'video',
        cameraType: 'front',
        videoQuality: 'high',
        durationLimit: 60, // Max 60 seconds
      },
      async response => {
        if (response.didCancel) {
          return;
        }

        if (response.errorCode) {
          Alert.alert('Camera Error', response.errorMessage || 'Something went wrong');
          return;
        }

        const video = response.assets?.[0];

        if (!video || !video.uri) {
          Alert.alert('Error', 'No video selected');
          return;
        }

        const formData = new FormData();
        formData.append('userId', ID); // Replace with dynamic user ID
        formData.append('oneMinuteVideos', {
          uri: video.uri,
          name: video.fileName || 'video.mp4',
          type: video.type || 'video/mp4',
        });

        try {
          setUploading(true);

          const res = await axios.post(
            'https://filmhookapps.com/industryUser/saveOneMinuteVideo',
            formData,
            {
              headers: {
                Authorization: `Bearer eyJhbGciOiJIUzUxMiJ9.eyJ1c2VyTmFtZSI6Implc3VyYWozMDQwQGdtYWlsLmNvbSIsInVzZXJUeXBlIjoiSW5kdXN0cnkgVXNlciIsImlhdCI6MTc0NDk3MzkwNCwiZXhwIjoxNzQ0OTc1MTA0fQ.FLfxtxjAjPapubefncIFQW1U7tEzSgFN_DHuxIjMdXW-lqcwHOb8M-GK5KptPC_ZedltrJjQWPnFasXEXtEnKw`, // Replace with real token
                'Content-Type': 'multipart/form-data',
              },
            },
          );

          setUploading(false);

          if (res.status === 200) {
            Alert.alert('Success', 'Video uploaded successfully');

            setOtpModalVisible(false);
            setVideoUri(null);
            setOtp('');
          } else {
            Alert.alert('Failed', `Server returned status: ${res.status}`);
          }
        } catch (err) {
          setUploading(false);
          Alert.alert('Upload Error', err.message);
        }
      },
    );
  };

  return (
    <ScrollView style={{ backgroundColor }}>
      <View style={[styles.container, { backgroundColor }]}>
        <View style={[styles.formContainer, { backgroundColor }]}>
          <View
            style={{
              height: responsiveHeight(10),
              width: responsiveWidth(100),
              flexDirection: 'row',
              bottom: responsiveHeight(1),
              // borderWidth:2
            }}
          >
            <Image
              style={{
                height: responsiveHeight(9),
                width: responsiveWidth(75),
              }}
              source={Images.FH_Logo}
            />

            <Text
              style={{
                color: '#00A2E8',
                fontWeight: 'bold',
                position: 'absolute',
                left: responsiveWidth(52),
                top: responsiveHeight(9),
              }}
            >
              Industry User
            </Text>
          </View>

          <View
            style={{
              paddingVertical: responsiveWidth(0.1),
              backgroundColor: 'black',
              borderWidth: 1,
              width: responsiveWidth(100),
            }}
          ></View>

          <Text
            style={{
              fontWeight: 'bold',
              fontSize: responsiveFontSize(2.5),
              color: color,
              top: responsiveHeight(0.8),
            }}
          >
            To get verified, clear the Steps
          </Text>

          <View style={{ margin: responsiveHeight(2) }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: responsiveHeight(0.8),
                marginLeft: responsiveWidth(9),
                marginBottom: responsiveHeight(2),
              }}
            >
              <Text
                style={{
                  fontWeight: 'bold',
                  fontSize: responsiveFontSize(2),
                  color: color,
                }}
              >
                Step 1:
              </Text>
              <Text
                style={{
                  marginLeft: responsiveWidth(0.8),
                  fontSize: responsiveFontSize(1.8),
                  color: color,
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  width: '80%',
                  top: responsiveWidth(2),
                }}
              >
                We take this information to know you're the Industrialist.
              </Text>
            </View>

            <View
              style={{
                flexDirection: 'row',
                columnGap: responsiveWidth(4),
                paddingHorizontal: responsiveWidth(18),
              }}
            >
              <View
                style={{
                  height: responsiveHeight(8),
                  width: responsiveWidth(40),
                  backgroundColor: 'black',
                  borderRadius: responsiveWidth(3),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    color: 'white',
                    lineHeight: responsiveHeight(2.5),
                    fontSize: responsiveFontSize(1.2),
                    fontWeight: '800',
                  }}
                >
                  1. Upload your 3 Working Stills{'\n'}2. 3 Working Video{'\n'}3. Valid Union Card
                </Text>
              </View>
              <View
                style={{
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  paddingHorizontal: responsiveWidth(6),
                  left: responsiveWidth(10),
                  rowGap: responsiveHeight(0.5),
                }}
              >
                <TouchableOpacity
                  onPress={handle_storypost}
                  style={{
                    backgroundColor: '#424242',
                    height: responsiveHeight(3),
                    width: responsiveWidth(18),
                    borderRadius: responsiveWidth(2),
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderWidth: responsiveWidth(0.5),
                    borderColor: 'black',
                  }}
                >
                  <Image
                    style={{
                      height: responsiveHeight(1.5),
                      width: responsiveWidth(3.5),
                      position: 'absolute',
                      left: responsiveWidth(2),
                    }}
                    source={Images.FH_Upload}
                  ></Image>
                  <Text
                    style={{
                      color: 'white',
                      fontWeight: '700',
                      fontSize: responsiveFontSize(1.5),
                      left: responsiveWidth(2.5),
                    }}
                  >
                    Upload
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={pickVideo}
                  style={{
                    backgroundColor: '#424242',
                    height: responsiveHeight(3),
                    width: responsiveWidth(25),
                    borderRadius: responsiveWidth(2),
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderWidth: responsiveWidth(0.5),
                    borderColor: 'black',
                  }}
                >
                  <Image
                    style={{
                      height: responsiveHeight(1.5),
                      width: responsiveWidth(3.5),
                      position: 'absolute',
                      left: responsiveWidth(2),
                    }}
                    source={Images.FH_Upload}
                  ></Image>
                  <Text
                    style={{
                      color: 'white',
                      fontWeight: '700',
                      fontSize: responsiveFontSize(1.5),
                      left: responsiveWidth(3),
                    }}
                  >
                    Upload video
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handle_storypost}
                  style={{
                    backgroundColor: '#424242',
                    height: responsiveHeight(3),
                    width: responsiveWidth(18),
                    borderRadius: responsiveWidth(2),
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderWidth: responsiveWidth(0.5),
                    borderColor: 'black',
                  }}
                >
                  <Image
                    style={{
                      height: responsiveHeight(1.5),
                      width: responsiveWidth(3.5),
                      position: 'absolute',
                      left: responsiveWidth(2),
                    }}
                    source={Images.FH_Upload}
                  ></Image>
                  <Text
                    style={{
                      color: 'white',
                      fontWeight: '700',
                      fontSize: responsiveFontSize(1.5),
                      left: responsiveWidth(2.5),
                    }}
                  >
                    Upload
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {renderMedia()}
            </View>

            {renderFullScreenModal()}

            {selectedImages == 0 && selectedVideo == 0 && (
              <View
                style={{
                  flexDirection: 'row',
                  height: responsiveHeight(11),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <View
                  style={{
                    width: responsiveWidth(60),
                    flexDirection: 'row',
                    left: responsiveWidth(2),
                    columnGap: responsiveWidth(2),
                  }}
                >
                  <Image
                    source={Images.video_shooting}
                    style={{
                      height: responsiveHeight(10),
                      width: responsiveWidth(17),
                      borderColor: 'black',
                      borderWidth: responsiveWidth(0.4),
                    }}
                  ></Image>
                  <Image
                    source={Images.Img_shooting_dont}
                    style={{
                      height: responsiveHeight(10),
                      width: responsiveWidth(17),
                      borderColor: 'black',
                      borderWidth: responsiveWidth(0.4),
                    }}
                  ></Image>
                  <Image
                    source={Images.FH_UnionSample}
                    style={{
                      height: responsiveHeight(10),
                      width: responsiveWidth(20),
                      borderColor: 'black',
                      borderWidth: responsiveWidth(0.4),
                    }}
                  ></Image>

                  <Image
                    source={Images.tickMark}
                    style={{
                      height: responsiveHeight(2),
                      width: responsiveWidth(8),
                      position: 'absolute',
                      left: responsiveWidth(10),
                      top: responsiveHeight(0.3),
                    }}
                  ></Image>
                </View>
              </View>
            )}
          </View>

          <View style={{ bottom: responsiveWidth(4) }}>
            <View style={{ flexDirection: 'row', marginBottom: responsiveHeight(2) }}>
              <Text
                style={{
                  fontWeight: 'bold',
                  fontSize: responsiveFontSize(2),
                  color: color,
                }}
              >
                Step 2:
              </Text>
              <Text
                style={{
                  top: responsiveHeight(0.3),
                  left: responsiveWidth(0.8),
                  color: color,
                }}
              >
                We required your Govt. ID to confim that its you or not.
              </Text>
            </View>
            <View
              style={{
                flexDirection: 'row',
                columnGap: responsiveWidth(4),
                paddingHorizontal: responsiveWidth(18),
              }}
            >
              <View
                style={{
                  height: responsiveHeight(7.3),
                  width: responsiveWidth(40),
                  backgroundColor: 'black',
                  borderRadius: responsiveWidth(3),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    color: 'white',
                    lineHeight: responsiveHeight(2.5),
                    fontSize: responsiveFontSize(1.5),
                    fontWeight: '800',
                  }}
                >
                  Upload Your valid Document Proof of Govt Approved
                </Text>
              </View>

              <TouchableOpacity
                onPress={handleImageOptionPan}
                style={{
                  backgroundColor: '#424242',
                  height: responsiveHeight(3),
                  width: responsiveWidth(18),
                  borderRadius: responsiveWidth(2),
                  justifyContent: 'center',
                  alignItems: 'center',
                  top: responsiveHeight(4),
                  left: responsiveWidth(8.9),
                  borderWidth: responsiveWidth(0.5),
                  borderColor: 'black',
                }}
              >
                <Image
                  style={{
                    height: responsiveHeight(1.5),
                    width: responsiveWidth(3.5),
                    position: 'absolute',
                    right: responsiveWidth(13),
                  }}
                  source={Images.FH_Upload}
                ></Image>

                <Text
                  style={{
                    color: 'white',
                    fontWeight: '700',
                    fontSize: responsiveFontSize(1.5),
                    left: responsiveWidth(1),
                  }}
                >
                  Upload
                </Text>
              </TouchableOpacity>
            </View>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {renderMediaPanAdhar()}
            </View>

            {renderFullScreenModalAdhar()}
            {panAadharImg == 0 && (
              <View
                style={{
                  flexDirection: 'row',
                  height: responsiveHeight(11),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <View
                  style={{
                    width: responsiveWidth(60),
                    flexDirection: 'row',
                    justifyContent: 'center',
                  }}
                >
                  <Image
                    source={Images.IdCard}
                    style={{
                      height: responsiveHeight(9),
                      width: responsiveWidth(30),
                      top: responsiveHeight(1.5),
                    }}
                  ></Image>
                </View>
              </View>
            )}

            {/* for modal */}
            <Modal
              isVisible={imagePickerModalVisible}
              onBackdropPress={() => setImagePickerModalVisible(false)}
            >
              <View
                style={{
                  backgroundColor: '#ffffff',
                  padding: 10,
                  borderRadius: 10,
                }}
              >
                <TouchableOpacity
                  style={{ padding: 10 }}
                  onPress={() => handleImageOption('gallery')}
                >
                  <Text style={{ color: 'black' }}>Choose from Gallery</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{ padding: 10 }}
                  onPress={() => setImagePickerModalVisible(false)}
                >
                  <Text style={{ color: 'black' }}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </Modal>

            <Modal
              isVisible={imagePickerModalVisiblePan}
              onBackdropPress={() => setImagePickerModalVisiblePan(false)}
            >
              <View
                style={{
                  backgroundColor: '#ffffff',
                  padding: 10,
                  borderRadius: 10,
                }}
              >
                <TouchableOpacity
                  style={{ padding: 10 }}
                  onPress={() => handleImageOptionPanAdhar('gallery')}
                >
                  <Text style={{ color: 'black' }}>Choose from Gallery</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{ padding: 10 }}
                  onPress={() => setImagePickerModalVisiblePan(false)}
                >
                  <Text style={{ color: 'black' }}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </Modal>
          </View>
          <View
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: responsiveHeight(3),
            }}
          >
            <Text style={{ color: color, fontSize: responsiveFontSize(1.4), fontWeight: '500' }}>
              (EX:Passport,ID card,Driving Licence,Ete..)
            </Text>
          </View>
          {panAadharImg == 0 && (
            <>
              <Text
                style={{
                  marginTop: responsiveHeight(2),
                  marginBottom: responsiveHeight(1),
                  color: 'black',
                  fontWeight: '700',
                  fontSize: responsiveFontSize(2),
                  textAlign: 'center',
                }}
              >
                OR
              </Text>

              <Text
                style={{
                  fontSize: responsiveFontSize(1.5),
                  color: 'black',
                  textAlign: 'center',
                  marginHorizontal: responsiveWidth(5),
                  marginBottom: responsiveHeight(2),
                }}
              >
                If in case your name differs from your Govt. ID, ask your friend for their Filmhook
                ID and referral code, then enter it below.
              </Text>

              {/* Filmhook ID Input Row */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginHorizontal: responsiveWidth(5),
                  marginBottom: responsiveHeight(1.5),
                }}
              >
                <TextInput
                  placeholder="Friend's Filmhook ID"
                  placeholderTextColor="#666"
                  value={filmHookCode}
                  mode="outlined"
                  onChangeText={setFilmHookCode}
                  style={{
                    flex: 1,
                    backgroundColor: '#F9F9F9',
                    fontSize: responsiveFontSize(1.4),
                    borderRadius: responsiveWidth(1),
                  }}
                />
                <TouchableOpacity
                  onPress={sendFilmHookCode}
                  style={{
                    marginLeft: responsiveWidth(2),
                    padding: responsiveWidth(2),
                    backgroundColor: '#00A2E8',
                    borderRadius: responsiveWidth(1),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Image
                    source={Images.send}
                    style={{
                      width: responsiveWidth(5),
                      height: responsiveWidth(5),
                      tintColor: '#fff',
                    }}
                  />
                </TouchableOpacity>
              </View>

              {/* Referral Code Input Row */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginHorizontal: responsiveWidth(5),
                  marginBottom: responsiveHeight(2),
                }}
              >
                <TextInput
                  placeholder="Referral Code"
                  placeholderTextColor="#666"
                  value={filmHookOtp}
                  mode="outlined"
                  keyboardType="numeric"
                  onChangeText={setFilmHookOtp}
                  style={{
                    flex: 1,
                    backgroundColor: '#F9F9F9',
                    fontSize: responsiveFontSize(1.4),
                    borderRadius: responsiveWidth(1),
                  }}
                />
                <TouchableOpacity
                  onPress={sendFilmHookOtpCode}
                  style={{
                    marginLeft: responsiveWidth(2),
                    paddingVertical: responsiveHeight(1),
                    paddingHorizontal: responsiveWidth(4),
                    backgroundColor: '#00A2E8',
                    borderRadius: responsiveWidth(1),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{
                      color: 'white',
                      fontSize: responsiveFontSize(1.4),
                      fontWeight: 'bold',
                    }}
                  >
                    Submit
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          <View style={{ flexDirection: 'row' }}>
            <Text
              style={{
                fontWeight: 'bold',
                fontSize: responsiveFontSize(2),
                color: 'black',
              }}
            >
              Step 3:
            </Text>
            <Text
              style={{
                top: responsiveHeight(0.3),
                left: responsiveWidth(0.8),
                color: 'black',
                flexDirection: 'row',
                flexWrap: 'wrap',
                width: '90%',
              }}
            >
              Introduce yourself by saying I am _____, My code is 5222
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              columnGap: responsiveWidth(4),
              paddingHorizontal: responsiveWidth(18),
              top: responsiveHeight(1),
            }}
          >
            <View
              style={{
                height: responsiveHeight(3),
                width: responsiveWidth(40),
                backgroundColor: 'black',
                borderRadius: responsiveWidth(3),
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: 'white',
                  lineHeight: responsiveHeight(2.5),
                  fontSize: responsiveFontSize(1.2),
                  fontWeight: '800',
                }}
              >
                Upload your 1 min Video
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => fetchReferralCode()}
              style={{
                backgroundColor: '#424242',
                height: responsiveHeight(3),
                width: responsiveWidth(18),
                borderRadius: responsiveWidth(2),
                justifyContent: 'center',
                alignItems: 'center',
                left: responsiveWidth(8.6),
                borderWidth: responsiveWidth(0.5),
                borderColor: 'black',
              }}
            >
              <Image
                style={{
                  height: responsiveHeight(1.5),
                  width: responsiveWidth(3.5),
                  position: 'absolute',
                  right: responsiveWidth(13),
                }}
                source={Images.FH_Upload}
              ></Image>

              <Text
                style={{
                  color: 'white',
                  fontWeight: '700',
                  fontSize: responsiveFontSize(1.5),
                  left: responsiveWidth(1),
                }}
              >
                OTP
              </Text>
            </TouchableOpacity>
          </View>
          <View
            style={{
              flexDirection: 'row',
              left: responsiveWidth(1),
              top: responsiveHeight(2.8),
            }}
          >
            <Text
              style={{
                fontWeight: 'bold',
                fontSize: responsiveFontSize(2),
                color: color,
              }}
            >
              Note:
            </Text>
            <Text
              style={{
                top: responsiveHeight(0.3),
                left: responsiveWidth(0.8),
                color: color,
                width: responsiveWidth(85),
                fontSize: responsiveFontSize(1.7),
              }}
            >
              Your Profile will get verified within 24 hrs. Incase the profile doesn't match any of
              these, then your profile will be visible as a Public User{' '}
            </Text>
          </View>
          <View style={{ flex: 1, marginBottom: responsiveHeight(6) }}>
            <TouchableOpacity
              onPress={handleSubmit}
              style={{
                width: responsiveWidth(40),
                backgroundColor: '#00A2E8',
                height: responsiveHeight(4),
                justifyContent: 'center',
                alignItems: 'center',
                top: responsiveHeight(4),
                left: responsiveWidth(25),
                borderWidth: responsiveWidth(0.5),
                borderColor: 'black',
                borderRadius: responsiveWidth(2),
                opacity: 0.7,
              }}
            >
              {isLoading ? ( // Conditional rendering of activity indicator
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text style={{ color: 'white' }}>Apply for Verification</Text>
              )}
            </TouchableOpacity>
          </View>
          <>
            {/* OTP Modal */}
            <Modal isVisible={otpModalVisible} onBackdropPress={() => setOtpModalVisible(false)}>
              <View style={styles.modalContainersub}>
                <Text style={styles.otpText}>
                  Your OTP is : <Text style={styles.otpCode}>{referralCode}</Text>
                </Text>

                <TouchableOpacity
                  style={[styles.button, { backgroundColor: '#34C759' }]}
                  onPress={() => setSampleVideoVisible(true)}
                >
                  <Text style={styles.buttonText}>Watch Sample Video</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.button} onPress={openCameraAndUpload}>
                  <Text style={styles.buttonTextsub}>
                    {uploading ? <ActivityIndicator size={'small'} color={'white'} /> : 'Upload'}
                  </Text>
                </TouchableOpacity>
              </View>
            </Modal>

            {/* Sample Video Modal */}
            <Modal
              isVisible={sampleVideoVisible}
              onBackdropPress={() => setSampleVideoVisible(false)}
              style={styles.fullscreenModal}
            >
              <View style={styles.fullscreenModalContent}>
                <Video
                  source={{ uri: sampleVideoUrl }}
                  style={styles.video}
                  controls
                  resizeMode="contain"
                />
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setSampleVideoVisible(false)}
                >
                  <Text style={styles.closeButtonText}>Back</Text>
                </TouchableOpacity>
              </View>
            </Modal>

            {/* Video Review Modal */}
            <Modal
              isVisible={reviewModalVisible}
              onBackdropPress={() => setReviewModalVisible(false)}
              style={styles.fullscreenModal}
            >
              <View style={styles.fullscreenModalContent}>
                {videoUri && (
                  <>
                    <Video
                      source={{ uri: videoUri }}
                      style={styles.video}
                      controls
                      resizeMode="contain"
                    />
                    <View style={styles.actionButtons}>
                      <TouchableOpacity
                        style={[styles.modalButton, { backgroundColor: '#FF3B30' }]}
                        onPress={openCamera}
                      >
                        <Text style={styles.modalButtonText}>Retry</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.modalButton, { backgroundColor: '#34C759' }]}
                        onPress={openCameraAndUpload}
                      >
                        <Text style={styles.modalButtonText}>Upload</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </View>
            </Modal>

            {/* Govt ID Modal */}
            <Modal
              isVisible={GovtIdModalVisible}
              onBackdropPress={() => setGovtIdModalVisible(false)}
            >
              <View style={styles.sheet}>
                <Text style={styles.sheetTitle}>Profile photo</Text>

                <View style={styles.optionsRow}>
                  <TouchableOpacity style={styles.optionItem} onPress={openCamera}>
                    <MaterialDesignIcons name="photo-camera" size={30} color="#34a853" />
                    <Text style={styles.optionText}>Camera</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.optionItem} onPress={openGallery}>
                    <MaterialDesignIcons name="photo-library" size={30} color="#34a853" />
                    <Text style={styles.optionText}>Gallery</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
          </>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderWidth: 3,
    // justifyContent: 'center',
    alignItems: 'center',
    //  padding: responsiveWidth(3),
    backgroundColor: '#f5f5f5',

    width: '100%',
    height: '100%',
  },
  formContainer: {
    width: '100%',

    padding: responsiveWidth(3),
    backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    // marginTop: responsiveHeight(1),
    // borderWidth:1
  },
  countryPickerContainer: {
    height: 46,
    borderWidth: 2,
    borderRadius: 10,
    marginTop: 15,
    padding: 8,
    width: 295,
  },

  nextButton: {
    backgroundColor: 'blue',
    //  padding: responsiveWidth(2),
    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    width: responsiveWidth(34),
    left: responsiveWidth(42),
    marginTop: responsiveHeight(4),
    height: responsiveHeight(6),
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: 'black',
  },
  buttonText: {
    color: 'black',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  input: {
    flexDirection: 'row',
    // justifyContent:'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),

    borderWidth: responsiveWidth(0.5),
    paddingHorizontal: responsiveWidth(4),
    borderRadius: responsiveWidth(2),
    height: responsiveHeight(8.2),
    width: responsiveWidth(86),
    borderColor: 'black',
    margin: responsiveWidth(1),
    fontSize: responsiveFontSize(2),
  },
  backButton: {
    backgroundColor: 'black',
    // padding: responsiveWidth(2.5),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    // alignSelf: 'center',
    height: responsiveHeight(6),
    width: responsiveWidth(30),
  },
  nextButton: {
    backgroundColor: '#616161',
    // padding: responsiveWidth(2.5),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    // alignSelf: 'center',
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    //bottom: responsiveHeight(1.5)
  },
  header: {
    fontSize: responsiveFontSize(3),
    fontWeight: 'bold',
    top: responsiveHeight(2),
    marginBottom: responsiveHeight(5),
    color: '#1e1ff5',
    // left:70,
    fontFamily: 'ArianaVioleta-dz2K',
    textAlign: 'center',
  },

  container1: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image1: {
    width: 200,
    height: 200,
    borderRadius: 10,
    marginVertical: 20,
  },
  button1: {
    backgroundColor: 'blue',
    padding: 10,
    borderRadius: 5,
  },
  buttonText1: {
    color: 'white',
  },
  mediaContainer: {
    marginTop: 20,
    width: responsiveWidth(100),
    padding: responsiveWidth(2),
  },
  mediaTitle: {
    fontSize: responsiveFontSize(2),
    marginBottom: 10,
  },
  mediaImage: {
    width: 100,
    height: 100,
    marginRight: 10,
  },
  mediaVideo: {
    width: 100,
    height: 100,
    marginRight: 10,
    backgroundColor: '#000',
  },
  playButtonOverlay: {
    position: 'absolute',
    top: 30,
    left: 30,
    zIndex: 1,
  },
  submitButton: {
    backgroundColor: 'blue',
    padding: 15,
    marginVertical: 20,
    borderRadius: 5,
  },
  submitButtonText: {
    color: 'white',
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullViewImage: {
    width: '90%',
    height: '70%',
  },
  fullViewVideo: {
    width: '90%',
    height: '70%',
  },
  closeIconContainer: {
    position: 'absolute',
    top: 20,
    right: 20,
  },
  editButton: {
    position: 'absolute',
    bottom: 80,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteButton: {
    position: 'absolute',
    bottom: 80,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalContainersub: {
    backgroundColor: 'white',
    padding: responsiveWidth(5),
    borderRadius: 10,
    alignItems: 'center',
  },
  otpText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '700',
    color: 'black',
    marginBottom: responsiveHeight(2),
    textAlign: 'center',
  },
  otpCode: {
    backgroundColor: 'black',
    color: 'white',
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(0.5),
    borderRadius: 5,
  },
  button: {
    width: '100%',
    backgroundColor: '#001adc',
    paddingVertical: responsiveHeight(1.2),
    borderRadius: 8,
    alignItems: 'center',
    marginTop: responsiveHeight(1.5),
  },
  buttonTextsub: {
    color: 'white',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
  },
  fullscreenModal: {
    margin: 0,
    justifyContent: 'center',
  },
  fullscreenModalContent: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
  },
  video: {
    width: '100%',
    height: '80%',
  },
  closeButton: {
    alignSelf: 'center',
    marginTop: responsiveHeight(2),
    backgroundColor: 'white',
    paddingHorizontal: responsiveWidth(5),
    paddingVertical: responsiveHeight(1),
    borderRadius: 8,
  },
  closeButtonText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: responsiveWidth(4),
  },
  modalButton: {
    paddingHorizontal: responsiveWidth(6),
    paddingVertical: responsiveHeight(1.5),
    borderRadius: 6,
  },
  modalButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
  },
  sheet: {
    backgroundColor: 'white',
    padding: responsiveWidth(5),
    borderRadius: 10,
    alignItems: 'center',
  },
  sheetTitle: {
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
    marginBottom: responsiveHeight(2),
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  optionItem: {
    alignItems: 'center',
  },
  optionText: {
    marginTop: responsiveHeight(1),
    fontSize: responsiveFontSize(1.6),
    fontWeight: '500',
  },
});
