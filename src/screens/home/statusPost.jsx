import { useEffect, useState } from 'react';
import {
  Alert,
  StyleSheet,
} from 'react-native';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';

import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import ImagePicker from 'react-native-image-crop-picker';
import Modal from 'react-native-modal';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import eventEmitter from '../../legacy/Screens/EventEmitter';
import { getUserId } from '../../utils/utils';
import { MediaUploadModal } from './../home/handle_img_picker';
import Postinputnew from './postinputnew';

const getAvatarColor = (name = '') => {
  const colors = [
    '#eae4e4', '#e91e63', '#9c27b0', '#572f9c',
    '#6674c5', '#2196f3', '#03a9f4', '#00bcd4',
    '#009688', '#4caf50', '#8bc34a', '#cddc39',
    '#ffc107', '#ff9800', '#ff5722'
  ];

  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }

  return colors[sum % colors.length];
};

const getTextColor = (bgColor) => {
  const color = bgColor.replace('#', '');
  const r = parseInt(color.substring(0, 2), 16);
  const g = parseInt(color.substring(2, 4), 16);
  const b = parseInt(color.substring(4, 6), 16);

  const darken = (val) => Math.max(0, val - 80);

  return `rgb(${darken(r)}, ${darken(g)}, ${darken(b)})`;
};

const getInitial = (name) => {
  if (!name || name.trim() === '') return '?';
  return name.trim().charAt(0).toUpperCase();
};

export default function StatusPost() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [imagePickerModalVisible, setImagePickerModalVisible] = useState(false);
  const [userId, setUserId] = useState()
  const [userType, setUserType] = useState(null);
  const [review, setReview] = useState(null);
  const [filePath, setFilePath] = useState(undefined);
  const [visible, setVisible] = useState(false);
  const [linkstory, setLinkstory] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [userName, setUserName] = useState('');
  const selectedMedia = [];
  const bgColor = getAvatarColor(userName);
  const textColor = getTextColor(bgColor);
  const handleImageOption = async option => {
    try {
      if (option === 'camera') {
        await ImagePicker.openCamera({
          multiple: true,
          cropping: true,
        });
      } else if (option === 'gallery') {
        await ImagePicker.openPicker({
          cropping: true,
          multiple: true,
        });
      }
    } catch (error) {
      console.log('Image picker operation canceled or failed:', error);
    } finally {
      setImagePickerModalVisible(false);
    }
  };

  const handleFocus = () => {
    navigation.navigate("LinkPost")
  };

  const handlePost = () => {
    const isValidLink = text => {
      const urlRegex = /^(ftp|http|https):\/\/|^www\.[a-zA-Z0-9-]+(\.[a-zA-Z]{2,})+/;
      return urlRegex.test(text);
    };

    const trimmedPost = linkstory.trim();
    if (!isValidLink(trimmedPost)) {
      Alert.alert('Please enter a valid link.');
      return;
    }
    navigation.navigate('Postcontainer', {
      linkStory: trimmedPost
    });

    setLinkstory('');
    setVisible(!visible);
  };

  const handleGoLive = () => {
    navigation.navigate('GoLive');
  };

  const handlePromote = () => {
    navigation.navigate('PromoteRecentPosts');
  };

  useEffect(() => {
    const fetchProfilePicture = async () => {
      try {
        const id = await getUserId();
        setUserId(id);
        const userType = await AsyncStorage.getItem('userType');
        const review = await AsyncStorage.getItem('review');
        const name = await AsyncStorage.getItem('username');
        setUserName(name || '');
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
    const handleProfilePicUpdate = (newProfilePic) => {
      console.log('Profile picture updated via event:', newProfilePic);
      setFilePath(newProfilePic);
    };
    eventEmitter.on('updateProfilePic', handleProfilePicUpdate);
    return () => {
      eventEmitter.removeListener('updateProfilePic', handleProfilePicUpdate);
    };
  }, []);

  const handleCloseModal = () => {
    setModalVisible(false);
  };
  return (
    <>
      <View style={styles.mainWrapper}>
        <View
          style={styles.container}>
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
                style={styles.btn}
                onPress={() => navigation.navigate('ProfileRoot', { userId })}
              >
                {filePath ? (
                  <FastImage
                    source={{ uri: filePath }}
                    style={styles.profileImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View
                    style={[
                      styles.profileImage,
                      {
                        backgroundColor: bgColor,
                        justifyContent: 'center',
                        alignItems: 'center',
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: textColor,   // ✅ FIXED (same as followers)
                        fontSize: 20,
                        fontWeight: 'bold',
                      }}
                    >
                      {getInitial(userName)}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ) : (
              <View
                style={styles.borderSpaced}
              />
            )}
          </View>

          {/* {userType === 'Industry User' && (
            <View style={styles.ratingContainer}>
              <Text style={styles.ratingText}>
                {parseFloat(review).toFixed(1)}
              </Text>

              <View style={styles.starWrapper} themed={false}>
                <FastImage
                  source={Images.star}
                  style={styles.starImage}
                  resizeMode="cover"
                />
              </View>
            </View>
          )} */}
          <Postinputnew />
        </View>

        <Modal
          isVisible={visible}
          onBackdropPress={() => setVisible(false)}
          backdropTransitionInTiming={500}
          animationIn="fadeIn"
          animationOut="fadeOut"
          backdropOpacity={0.5}
        >
          <View style={styles.linkModalContainer}>
            <View style={styles.linkInputWrapper}>
              <TextInput
                value={linkstory}
                placeholder="Add Your Link"
                color="black"
                placeholderTextColor="black"
                multiline
                onChangeText={e => setLinkstory(e)}
                style={styles.linkInput}
              />
            </View>

            <View style={styles.linkButtonRow}>
              <TouchableOpacity
                onPress={() => setVisible(false)}
                style={styles.linkPrimaryButton}
              >
                <Text style={styles.linkButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handlePost}
                style={styles.linkPrimaryButton}
              >
                <Text style={styles.linkButtonText}>Post</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <View style={styles.actionRowContainer}>
          <TouchableOpacity
            onPress={() => navigation.navigate('Postcontainer')}
            style={styles.buttonContainer}
          >
            <FastImage
              source={Images.postlight}
              style={styles.Icons}
              resizeMode="cover"
            />
            <Text style={styles.liveText}>
              {t('PostNew')}
            </Text>
          </TouchableOpacity>


          <TouchableOpacity
            onPress={handleGoLive}
            style={styles.buttonContainer}

          >
            <FastImage
              source={Images.livelight}
              style={styles.Icons}
              resizeMode="cover"
            />
            <Text style={styles.liveText}>
              {t('Live')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handlePromote}
            style={styles.buttonContainer}

          >
            <FastImage
              source={Images.promotelight}
              style={styles.Icons}
              resizeMode="cover"
            />
            <Text style={styles.liveText}>
              {t('Promote')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleFocus}
            style={styles.buttonContainer}

          >
            <FastImage
              source={Images.linklight}
              style={styles.Icons}
              resizeMode="cover"
            />
            <Text style={styles.liveText}>
              {t('Link')}
            </Text>
          </TouchableOpacity>
        </View>

      </View>
      <Modal
        isVisible={imagePickerModalVisible}
        onBackdropPress={() => setImagePickerModalVisible(false)}
      >
        <View style={styles.imagePickerModalContainer}>
          <TouchableOpacity
            style={styles.imagePickerOption}
            onPress={() => handleImageOption('camera')}
          >
            <Text>Open Camera</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.imagePickerOption}
            onPress={() => handleImageOption('gallery')}
          >
            <Text>Choose from Gallery</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.imagePickerOption}
            onPress={() => setImagePickerModalVisible(false)}
          >
            <Text>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>
      <MediaUploadModal
        visible={modalVisible}
        onClose={handleCloseModal}
        selectedMedia={selectedMedia}
      />
    </>
  );
}


const styles = StyleSheet.create({
  buttonContainer: { flexDirection: "column", alignItems: "center" },
  borderSpaced: {
    width: '100%',
    height: '100%',
    borderRadius: responsiveWidth(3),
    backgroundColor: '#ccc',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  btn: { width: '100%', height: '100%', borderRadius: 10 },
  container: {
    flexDirection: 'row',
    padding: responsiveWidth(2),
    width: '100%',
    columnGap: responsiveWidth(2),
    color: "black",
  },
  mainWrapper: {
    color: "black"

  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#545454",
    borderRadius: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    top: responsiveHeight(6),
    position: 'absolute',
    left: responsiveWidth(3.5),
  },
  ratingText: {
    fontSize: responsiveFontSize(1.4),
    fontWeight: '800',
    marginLeft: responsiveWidth(0.9),
    color: "white"
  },
  starWrapper: {
    width: 10,
    height: 10,
    left: responsiveWidth(0.5),
  },

  starImage: {
    width: '100%',
    height: '100%',
  },
  linkModalContainer: {

    borderRadius: responsiveWidth(3),
    width: responsiveWidth(85),
    marginLeft: responsiveWidth(3),
    alignItems: 'center',
  },

  linkInputWrapper: {
    alignItems: 'center',
    marginTop: responsiveHeight(2),
  },

  linkInput: {
    borderWidth: responsiveWidth(0.3),
    width: responsiveWidth(70),
    borderRadius: responsiveWidth(3),
    overflow: 'scroll',
  },

  linkButtonRow: {
    width: responsiveWidth(75),
    marginTop: responsiveHeight(2),
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: responsiveHeight(1),
  },

  linkPrimaryButton: {
    width: responsiveWidth(18),
    height: responsiveHeight(3.8),
    backgroundColor: '#00A2E8',
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
  },

  linkButtonText: {
    fontWeight: '600',
  },
  actionRowContainer: {
    flexDirection: 'row',
    alignItems: "center",
    padding: 5,
    justifyContent: "space-around"
  },
  Icons: {
    height: 40,
    width: 40,
  },
  liveText: {
    fontSize: 14,
    letterSpacing: 0.5,
    fontWeight: '500',
    textAlign: 'left'
  },
  imagePickerModalContainer: {
    padding: 10,
    borderRadius: 10,
  },

  imagePickerOption: {
    padding: 10,
  },

})