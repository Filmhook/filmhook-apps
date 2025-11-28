import { useContext, useEffect, useState } from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import FastImage from '@d11/react-native-fast-image';
import ImagePicker from 'react-native-image-crop-picker';
import Modal from 'react-native-modal';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Images } from '../../../src/constants/assetsImports';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';
import eventEmitter from '../EventEmitter';
import Handle_img_picker from './homepage_functions/handle_img_picker';
import Postinputnew from './homepage_functions/postinputnew';
import { getUserId } from '../../../src/utils/utils';

export default function StatusPost() {
  const { t } = useTranslation();
  // console.log('Translation for "Live":', t('Live'));
  const navigation = useNavigation();
  const [imagePickerModalVisible, setImagePickerModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null); // State to store selected image URI
  const [userId, setUserId] = useState();

  const handleImageOption = async option => {
    try {
      let image;
      if (option === 'camera') {
        image = await ImagePicker.openCamera({
          multiple: true,
          cropping: true,
        });
      } else if (option === 'gallery') {
        image = await ImagePicker.openPicker({
          cropping: true,
          multiple: true,
        });
      }

      // Set the selected image in state
      setSelectedImage(image.path);
    } catch (error) {
      console.log('Image picker operation canceled or failed:', error);
    } finally {
      setImagePickerModalVisible(false);
    }
  };
  const [visible, setVisible] = useState(false);
  const [linkstory, setLinkstory] = useState('');
  const [link, setLink] = useState('');
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const [linkVisibility, setLinkVisibility] = useState('public');
  const { backgroundColor, color } = useContext(ThemeContext); // Access theme colors

  const handleFocus = () => {
    navigation.navigate('LinkPost');
  };

  const handlePost = () => {
    const isValidLink = text => {
      // Regular expression to check if the text is a valid link
      const urlRegex = /^(ftp|http|https):\/\/|^www\.[a-zA-Z0-9-]+(\.[a-zA-Z]{2,})+/;
      return urlRegex.test(text);
    };

    const trimmedPost = linkstory.trim();

    // Validate if the entered text is a valid link
    if (!isValidLink(trimmedPost)) {
      alert('Please enter a valid link.');
      return;
    }

    // Set the link immediately and navigate, no need to use setLink here
    navigation.navigate('Postcontainer', {
      linkStory: trimmedPost,
    });

    // Clear the input field
    setLinkstory('');
    // Close the modal
    setVisible(!visible);
  };

  const hideDropdown = () => {
    setIsDropdownVisible(false);
  };

  const selectVisibility = value => {
    setLinkVisibility(value);
    hideDropdown();
  };

  //====== for Link icon (link post) ==========
  //=====
  const handleGoLive = () => {
    // Implement logic to go live
    navigation.navigate('GoLive');
  };

  const handlePromote = () => {
    // Implement logic to add a link DemoPromote
    navigation.navigate('PromoteAgreement');
  };

  const [userType, setUserType] = useState(null);
  const [review, setReview] = useState(null);
  const [filePath, setFilePath] = useState(undefined);

  useEffect(() => {
    const fetchProfilePicture = async () => {
      try {
        const id = await getUserId();
        setUserId(id);
        const userType = await AsyncStorage.getItem('userType');
        const review = await AsyncStorage.getItem('review');

        setReview(review);
        if (userType !== null) {
          setUserType(userType);
        }

        if (id) {
          const response = await privateAPI.post('/user/getProfilePic', {
            userId: Number(id),
          });

          const responseData = response.data;

          if (responseData.status === 1 && responseData.data?.filePath) {
            setFilePath(responseData.data.filePath);
          } else {
            console.log('No profile picture found from API.');
            setFilePath(null);
          }
        }
      } catch (error) {
        console.log('Error fetching profile picture from API:', error);
        setFilePath(null);
      }
    };

    fetchProfilePicture();

    // Listen for profile pic update via eventEmitter
    const handleProfilePicUpdate = newProfilePic => {
      console.log('Profile picture updated via event:', newProfilePic);
      setFilePath(newProfilePic);
    };

    eventEmitter.on('updateProfilePic', handleProfilePicUpdate);

    // Cleanup listener
    return () => {
      eventEmitter.removeListener('updateProfilePic', handleProfilePicUpdate);
    };
  }, []);

  return (
    <>
      <View
        style={{
          backgroundColor: backgroundColor,
          color: color,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            padding: responsiveWidth(2),
            width: '100%',
            columnGap: responsiveWidth(2),
            color: color, // Use theme text color
          }}
        >
          {/* User Profile Section */}
          <View
            style={{
              width: responsiveWidth(13),
              height: responsiveHeight(5.9),
              borderRadius: responsiveWidth(3),
              marginTop: responsiveHeight(0.4),
            }}
          >
            {filePath !== undefined ? (
              <TouchableOpacity
                style={{ width: '100%', height: '100%', borderRadius: 10 }}
                onPress={() => navigation.navigate('ProfileRoot', { userId })}
              >
                <FastImage
                  source={
                    filePath
                      ? { uri: filePath } // Show fetched profile picture
                      : Images.profile3d // Fallback image
                  }
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: 10,
                  }}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            ) : (
              <View
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: responsiveWidth(3),
                  backgroundColor: '#ccc',
                }}
              />
            )}
          </View>

          {userType === 'Industry User' && (
            <View
              style={{
                width: responsiveWidth(9.5),
                height: responsiveHeight(2.4),
                borderRadius: responsiveWidth(2),
                borderWidth: 1,
                backgroundColor: '#000000',
                top: responsiveHeight(6),
                position: 'absolute',
                left: responsiveWidth(4),
              }}
            >
              <Text
                style={{
                  color: '#ffffff',
                  fontSize: responsiveFontSize(1.4),
                  fontWeight: '800',
                  marginLeft: responsiveWidth(0.9),
                }}
              >
                {parseFloat(review).toFixed(1)}
              </Text>
              <View
                style={{
                  width: responsiveWidth(2.5),
                  height: responsiveHeight(1.5),
                  left: responsiveWidth(5.3),
                  bottom: responsiveHeight(1.7),
                }}
              >
                <FastImage
                  source={Images.star}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="stretch"
                />
              </View>
            </View>
          )}

          <View style={{ width: responsiveWidth(82) }}>
            <Postinputnew />
          </View>
        </View>

        <Modal
          isVisible={visible}
          onBackdropPress={() => setVisible(false)}
          backdropTransitionInTiming={500}
          //backdropTransitionOutTiming={0}
          animationIn={'fadeIn'}
          animationOut={'fadeOut'}
          backdropOpacity={0.5}
        >
          <View
            style={{
              backgroundColor: '#ffffff',
              // height: responsiveHeight(14),
              borderRadius: responsiveWidth(3),
              width: responsiveWidth(85),
              marginLeft: responsiveWidth(3),
              alignItems: 'center',
            }}
          >
            <View style={{ alignItems: 'center', marginTop: responsiveHeight(2) }}>
              <TextInput
                value={linkstory}
                placeholder="Add Your Link"
                color="black"
                placeholderTextColor={'black'}
                multiline={true}
                onChangeText={e => setLinkstory(e)}
                style={{
                  borderWidth: responsiveWidth(0.3),
                  width: responsiveWidth(70),
                  borderRadius: responsiveWidth(3),
                  // height: responsiveHeight(5),
                  overflow: 'scroll',
                }}
              />
            </View>
            <View
              style={{
                width: responsiveWidth(75),
                marginTop: responsiveHeight(2),
                flexDirection: 'row',
                justifyContent: 'space-around',
                marginBottom: responsiveHeight(1),
              }}
            >
              <TouchableOpacity
                onPress={() => setVisible(!visible)}
                style={{
                  width: responsiveWidth(18),
                  height: responsiveHeight(3.8),
                  backgroundColor: '#00A2E8',
                  borderRadius: responsiveWidth(2),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: '#ffffff', fontWeight: 600 }}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handlePost}
                //  onPress={() => navigation.navigate('Postcontainer', {
                //  linkstory
                // })}
                style={{
                  width: responsiveWidth(18),
                  height: responsiveHeight(3.8),
                  backgroundColor: '#00A2E8',
                  borderRadius: responsiveWidth(2),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: '#ffffff', fontWeight: 600 }}>Post</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        {/* -------- */}
        <View
          style={{
            flexDirection: 'row',
            padding: responsiveWidth(3),
            justifyContent: 'space-between',
            height: responsiveHeight(11),
            left: responsiveWidth(6),
            backgroundColor: backgroundColor, // Use theme background color
          }}
        >
          {/* <TouchableOpacity  style={{
            width: responsiveWidth(12), height: responsiveWidth(12), borderRadius: responsiveWidth(12), backgroundColor: "#ffffff",
          }}>
            <Image source={require('../../Assets/Home_Icon_And_Fonts/add_icon.png')} style={{ width: "97%", height: "100%", marginLeft: responsiveWidth(0.3) }} resizeMode='stretch' />
            <Text style={{ textAlign: "center", fontSize: responsiveFontSize(1.6), letterSpacing: 0.5, color: "#000000", fontWeight: '500' }}>New</Text>
          </TouchableOpacity> */}

          <Handle_img_picker />

          <TouchableOpacity
            onPress={handleGoLive}
            style={{
              width: responsiveWidth(12),
              height: responsiveWidth(12),
              borderRadius: responsiveWidth(12),
              backgroundColor: '#ffffff',
              right: responsiveWidth(35),
            }}
          >
            <FastImage
              source={Images.livelight}
              style={{ width: '87%', height: '95%', marginLeft: 5 }}
              resizeMode="stretch"
            />
            <Text
              style={{
                textAlign: 'center',
                fontSize: responsiveFontSize(1.6),
                letterSpacing: 0.5,
                color: color,
                fontWeight: 500,
              }}
            >
              {t('Live')}
            </Text>
          </TouchableOpacity>
          {/* <View><Text style={{color:"black"}} onPress={()=>navigation.navigate('postinputnew')}>new</Text></View> */}
          <TouchableOpacity
            onPress={handlePromote}
            style={{
              width: responsiveWidth(12),
              height: responsiveWidth(12),
              borderRadius: responsiveWidth(12),
              backgroundColor: '#ffffff',
              right: responsiveWidth(22),
              top: responsiveHeight(0.1),
            }}
          >
            <FastImage
              source={Images.promotelight}
              style={{ width: '87%', height: '90%', marginLeft: 2 }}
              resizeMode="stretch"
            />
            <View style={{ width: '120%' }}>
              <Text
                style={{
                  width: '120%',
                  textAlign: 'center',
                  fontSize: responsiveFontSize(1.6),
                  letterSpacing: 0.3,
                  color: color,
                  fontWeight: 500,
                  right: responsiveWidth(2.5),
                  top: responsiveHeight(0.2),
                }}
              >
                {t('Promote')}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleFocus}
            style={{
              width: responsiveWidth(12),
              height: responsiveWidth(12),
              borderRadius: responsiveWidth(12),
              backgroundColor: '#ffffff',
              right: responsiveWidth(10),
            }}
          >
            <FastImage
              source={Images.linklight}
              style={{
                width: '87%',
                height: '93%',
                left: responsiveWidth(0.7),
                top: responsiveHeight(0.4),
              }}
              resizeMode="stretch"
            />
            <Text
              style={{
                textAlign: 'center',
                fontSize: responsiveFontSize(1.6),
                letterSpacing: 0.5,
                color: color,
                fontWeight: 500,
              }}
            >
              {t('Link')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      <Modal
        isVisible={imagePickerModalVisible}
        onBackdropPress={() => setImagePickerModalVisible(false)}
      >
        <View style={{ backgroundColor: '#ffffff', padding: 10, borderRadius: 10 }}>
          <TouchableOpacity style={{ padding: 10 }} onPress={() => handleImageOption('camera')}>
            <Text>Open Camera</Text>
          </TouchableOpacity>
          <TouchableOpacity style={{ padding: 10 }} onPress={() => handleImageOption('gallery')}>
            <Text>Choose from Gallery</Text>
          </TouchableOpacity>
          {/* <TouchableOpacity style={{ padding: 10 }} onPress={() => handleImageOption('gallery')}>
            <Text>Choose from Gallery</Text>
          </TouchableOpacity> */}
          <TouchableOpacity
            style={{ padding: 10 }}
            onPress={() => setImagePickerModalVisible(false)}
          >
            <Text>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
}
