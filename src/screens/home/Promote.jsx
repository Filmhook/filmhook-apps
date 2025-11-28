import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  StyleSheet,
  TextInput,
  ScrollView,
  Share,
  useColorScheme,
} from 'react-native';
import React, { useState, useEffect } from 'react';
import Modal from 'react-native-modal';
import ImagePicker from 'react-native-image-crop-picker';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateApi from '../../../api/privateAPI';
import Video from 'react-native-video';
import { DefaultTheme, DarkTheme, Provider as PaperProvider, useTheme } from 'react-native-paper';
import { useSafeAreaFrame } from 'react-native-safe-area-context';
import { error } from 'console';
import { useNavigation } from '@react-navigation/native';
import privateAPI from '../../../api/privateAPI';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Swiper from 'react-native-swiper';
import RenderVideo from '../../RenderVideo';
import ImageCropPicker from 'react-native-image-crop-picker';

export default function Promote() {
  const navigation = useNavigation();
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? DarkTheme : DefaultTheme;

  // Ensure theme object exists and has colors property
  const { colors } = theme || {};

  // If theme or colors is undefined, provide default values
  const backgroundColor = colors ? colors.background : 'white';
  const color = colors ? colors.text : 'black';
  const [userPost, setUserPost] = useState([]);

  const fetchUserPost = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const posts = await privateApi.get(`promote/getPromoteByUserId?userId=${userId}`);
      setUserPost(posts.data.data);
      console.log('Fetched User Post');
      console.log('post dataaa', posts.data);
    } catch (e) {
      console.log('Fetching Failed in user post', e);
    }
  };

  useEffect(() => {
    // Fetch data initially
    fetchUserPost();
  }, []);

  //renderitem lists
  const Datas = ({ item }) => {
    const [imageUrls, setImageUrls] = useState([]);

    // Initialize likes with the value from the item
    // const [hitlike, setHitlike] = useState(false);

    handleDeletePromote = async () => {
      try {
        const response = await privateAPI.post(`promote/deletePromoteByUserId`, {
          postId: postId,
        });
        fetchUserPost();
        console.log('delete response', response.data);
      } catch (error) {
        console.log('error on delete api', error);
      }
    };

    const options = {
      notation: 'compact',
      compactDisplay: 'short',
    };

    const [paused, setPaused] = useState(true);

    const [postId, setPostId] = useState(null); // Add postId state
    const [userId, setUserId] = useState(null);

    const promoteEdit = () => {
      navigation.navigate('PromoteEdit', {
        imageUrls,
        id: postId,
      });
      console.log('Image URLs', imageUrls);
      console.log('ID passed', postId);
    };

    const selectMedia = async type => {
      const requestCameraPermission = async () => {
        const result = await request(
          Platform.OS === 'ios' ? PERMISSIONS.IOS.CAMERA : PERMISSIONS.ANDROID.CAMERA,
        );

        if (result === RESULTS.GRANTED) {
          openCamera();
        } else {
          Alert.alert(
            'Camera Permission Required',
            'This app needs access to your camera to take photos and videos.',
            [{ text: 'OK' }],
          );
        }
      };

      const openCamera = () => {
        ImageCropPicker.openCamera({
          mediaType: 'any', // Allowing any media type
          freeStyleCropEnabled: true,
          hideBottomControls: true,
        })
          .then(media => {
            handleMedia(media); // Handle media (image or video)
          })
          .catch(error => {
            if (error.code === 'E_PICKER_CANCELLED') {
              console.log('Camera operation was cancelled.');
            } else {
              console.log('Camera Error: ', error);
            }
          });
      };

      const openGallery = () => {
        ImageCropPicker.openPicker({
          mediaType: 'any', // Allowing any media type
          multiple: false,
          freeStyleCropEnabled: true,
          hideBottomControls: true,
        })
          .then(media => {
            handleMedia(media); // Handle media (image or video)
          })
          .catch(error => {
            if (error.code === 'E_PICKER_CANCELLED') {
              console.log('ImagePicker operation was cancelled.');
            } else {
              console.log('ImagePicker Error: ', error);
            }
          });
      };

      const handleMedia = media => {
        if (media.mime.startsWith('image/')) {
          cropImage(media);
        } else {
          // Handle video directly without cropping
          const formattedMedia = {
            uri: media.path,
            type: media.mime,
            name: media.path.split('/').pop(),
          };
          setSelectedMedia(formattedMedia);
          setIsModalVisible(true);
        }
      };

      const cropImage = media => {
        ImageCropPicker.openCropper({
          path: media.path,
          freeStyleCropEnabled: true,
          hideBottomControls: false,
          cropperActiveWidgetColor: '#25D366',
        })
          .then(croppedMedia => {
            const formattedMedia = {
              uri: croppedMedia.path,
              type: croppedMedia.mime,
              name: croppedMedia.path.split('/').pop(),
            };
            setSelectedMedia(formattedMedia);
            setIsModalVisible(true);
          })
          .catch(error => {
            if (error.code === 'E_PICKER_CANCELLED') {
              console.log('Cropping operation was cancelled.');
            } else {
              console.log('Cropping Error: ', error);
            }
          });
      };

      if (type === 'camera') {
        requestCameraPermission();
      } else if (type === 'gallery') {
        openGallery();
      }
    };
    return (
      <View>
        <View style={{}}>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={{
                  width: responsiveWidth(18),
                  justifyContent: 'center',
                  alignContent: 'center',
                  paddingHorizontal: responsiveWidth(1),
                }}
              ></View>

              <View
                style={{
                  width: responsiveWidth(43),
                  bottom: responsiveHeight(1.5),
                }}
              >
                <TouchableOpacity onPress={() => navigation.navigate('UserProfile', { userId })}>
                  <Text
                    style={{
                      fontSize: responsiveFontSize(1.8),
                      fontWeight: '900',
                      color: '#000000',
                      letterSpacing: 0.5,
                    }}
                  >
                    {/* {name} */}
                    {/* {item.userName} */}
                  </Text>
                </TouchableOpacity>

                <Text
                  style={{
                    fontWeight: '500',
                    color: 'black',
                    fontSize: responsiveFontSize(1.4),
                    top: 2,
                  }}
                >
                  {/* {profession} */}
                  {/* {item.professionNames} */}
                </Text>
                <View
                  style={{
                    width: responsiveWidth(30),
                    height: responsiveHeight(2),
                    top: responsiveHeight(0.6),
                    flexDirection: 'row',
                    right: responsiveWidth(1),
                  }}
                >
                  <Text
                    style={{
                      fontSize: responsiveFontSize(1.4),
                      color: 'black',
                      fontWeight: '500',
                    }}
                  >
                    {/* {place} */}
                    {/* {item.locationName} */}
                  </Text>
                </View>
              </View>
              <View
                style={{
                  width: responsiveWidth(6),
                  height: responsiveWidth(6),
                  borderRadius: responsiveWidth(5),
                  overflow: 'hidden', // This ensures the image respects the border radius
                  justifyContent: 'center', // This centers the image
                  alignItems: 'center', // This centers the image
                  right: responsiveWidth(4),
                  bottom: responsiveHeight(1.8),
                }}
              >
                {/* {pinStatus === true && (
                  <Image
                    source={require('../../../Assets/Home_Icon_And_Fonts/pin_icon.png')}
                    style={{ width: '90%', height: '90%' }}
                    resizeMode='stretch'
                  />
                )} */}
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  width: responsiveWidth(32),
                  justifyContent: 'space-evenly',
                  alignItems: 'center',
                  bottom: responsiveHeight(2),
                }}
              >
                <Text style={{ fontWeight: 'bold', color: '#000000' }}></Text>
                {/* <View
                  style={{ width: responsiveWidth(5), height: responsiveWidth(5), borderRadius: responsiveWidth(5) }}>
                  {privateOrPublic === true ?
                    <Image source={require('../../../Assets/Home_Icon_And_Fonts/lock_icon.png')} style={{ width: "90%", height: '90%' }} resizeMode='stretch' />
                    :
                    <Image source={require('../../../../components/Assets/Home_Icon_And_Fonts/public_earth.png')} style={{ width: "90%", height: '90%' }} resizeMode='stretch' />
                  }
                </View> */}
                <View>
                  <Text
                    style={{
                      fontWeight: '900',
                      color: '#000000',
                      width: responsiveWidth(3),
                      fontSize: responsiveFontSize(2),
                    }}
                  ></Text>
                </View>
              </View>
            </View>

            <View
              style={{
                flexDirection: 'row',
                width: responsiveWidth(32),
                justifyContent: 'space-evenly',
                marginLeft: responsiveWidth(1),
                bottom: responsiveHeight(1),
                marginTop: responsiveWidth(1),
              }}
            >
              <Text style={{}}>
                {/* <LongTextComponent > */}
                <Text style={{ color: color }}></Text>
                {/* </LongTextComponent> */}
              </Text>
            </View>

            <TouchableOpacity onPress={() => setPaused(!paused)}>
              <View
                style={{
                  borderColor: 'grey',
                  width: responsiveWidth(100),
                  height: responsiveHeight(50),
                  paddingLeft: responsiveWidth(3),
                  paddingRight: responsiveWidth(3),
                }}
              >
                <Swiper style={styles.wrapper} showsButtons loop={true}>
                  {item.postFiles.map(file => (
                    <View style={styles.slide} key={file.id}>
                      {file.filePath.endsWith('.mp4') || file.filePath.endsWith('.mov') ? (
                        <View
                          style={{
                            position: 'relative',
                            width: '100%',
                            height: '100%',
                          }}
                        >
                          <RenderVideo
                            itemFile={file}
                            style={{ width: '100%', height: '100%' }}
                            resizeMode="cover"
                            repeat={true}
                          />
                        </View>
                      ) : (
                        <Image
                          source={{ uri: file.filePath }}
                          style={{ height: '100%', width: '100%' }}
                        />
                      )}
                    </View>
                  ))}
                </Swiper>
              </View>
            </TouchableOpacity>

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
              {/* shares button */}
              <View>
                <TouchableOpacity
                  onPress={promoteEdit}
                  style={{
                    width: responsiveWidth(12),
                    height: responsiveHeight(3.9),
                    borderWidth: 1,
                    borderRadius: responsiveWidth(4),
                    flexDirection: 'row',
                    justifyContent: 'center',
                    alignItems: 'center',
                    left: responsiveWidth(4),
                    backgroundColor: 'black',
                    bottom: responsiveHeight(6),
                  }}
                >
                  <Text
                    style={{
                      fontSize: responsiveFontSize(2.2),
                      fontWeight: '500',
                      color: 'white',
                    }}
                  >
                    Edit
                  </Text>
                </TouchableOpacity>
              </View>

              {/* promate button */}
              <View style={{ margin: responsiveHeight(2), left: responsiveWidth(3) }}>
                <TouchableOpacity
                  style={{
                    width: responsiveWidth(18),
                    height: responsiveHeight(3.9),
                    borderWidth: 1,
                    borderRadius: responsiveHeight(1),
                    backgroundColor: 'black',
                  }}
                  onPress={handleDeletePromote}
                >
                  <Text
                    style={{
                      alignSelf: 'center',
                      top: responsiveHeight(0.5),
                      fontSize: responsiveFontSize(1.9),
                      fontWeight: '500',
                      color: 'white',
                    }}
                  >
                    Delete
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
          {/* Comment Modal */}

          {/* Comment Modal */}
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
  //renderitem lists
  return (
    <>
      <View
        style={{
          marginTop: responsiveHeight(1),
          marginBottom: responsiveHeight(1),
          left: responsiveWidth(1.5),
        }}
      >
        <Text
          style={{
            color: 'black',
            fontWeight: '900',
            fontStyle: 'normal',
            fontSize: responsiveHeight(3),
          }}
        >
          Promote :
        </Text>
      </View>
      <FlatList
        data={userPost}
        style={{ padding: 0, margin: 0 }}
        renderItem={({ item }) => <Datas item={item} />}
        keyExtractor={(item, index) => index.toString()} // Use index as the key since there are no unique IDs in the data
      />
    </>
  );
}

const styles = StyleSheet.create({
  // container: {
  //   flex: 1,
  //   justifyContent: 'center',
  //   alignItems: 'center',
  // },
  modal: {
    margin: 0,
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    // justifyContent: 'center',
    // alignItems: 'center',
    height: 500,
    borderWidth: 1,
  },
  playButton: {
    position: 'absolute',
    width: 50,
    height: 50,
    top: '50%', // Position the button at the vertical center of the container
    left: '50%', // Position the button at the horizontal center of the container
    marginLeft: -25, // Adjust for half of the button width to center it precisely
    marginTop: -25, // Adjust for half of the button height to center it precisely
  },
  commentInput: {
    height: 50,

    width: responsiveWidth(63.5),
    position: 'absolute',
    top: responsiveHeight(50),
    marginLeft: responsiveWidth(13),

    //left: 40,
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 10,
    padding: 10,
    color: 'black',
  },
  submitButton: {
    backgroundColor: '#000000',
    position: 'absolute',
    left: responsiveWidth(78),
    //  top: 58,
    top: responsiveHeight(51),
    borderRadius: 10,
    width: responsiveWidth(20),
    padding: 7,
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'grey',
  },
  submitButtonText: {
    color: 'white',
  },
  commentsSection: {
    width: responsiveWidth(90),

    // borderWidth:1
  },
  // commentsTitle: {
  //   fontSize: 16,
  //   fontWeight: 'bold',
  //   marginBottom: 10,
  // },
  commentsScrollView: {
    maxHeight: 380,
    //  borderWidth:3
  },
  commentItem: {
    marginBottom: 10,
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  iconContainer: {
    backgroundColor: 'white',
    height: responsiveHeight(4),
    width: responsiveWidth(9.5),
    borderRadius: responsiveHeight(3),
    // justifyContent: "center", // Center vertically
    alignItems: 'center', // Center horizontally
  },
  touchableIcon: {
    // justifyContent: "center", // Center vertically
    alignItems: 'center', // Center horizontally
    width: '100%', // Ensure the TouchableOpacity takes up the full width
    height: '100%', // Ensure the TouchableOpacity takes up the full height
  },
});
