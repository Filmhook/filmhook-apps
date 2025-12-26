import { useContext, useEffect, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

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
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';
import Handle_img_picker from './../home/handle_img_picker';
import Postinputnew from './postinputnew';


export default function StatusPost() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [imagePickerModalVisible, setImagePickerModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [userId, setUserId] = useState()
  const [userType, setUserType] = useState(null);
  const [review, setReview] = useState(null);
  const [filePath, setFilePath] = useState(undefined);
  const [visible, setVisible] = useState(false);
  const [linkstory, setLinkstory] = useState('');

  const { backgroundColor, color } = useContext(ThemeContext);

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

  const handleFocus = () => {
    navigation.navigate("LinkPost")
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
    navigation.navigate('PromoteAgreement');
  };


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
    const handleProfilePicUpdate = (newProfilePic) => {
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
                <FastImage
                  source={
                    filePath
                      ? { uri: filePath }
                      : Images.profile3d
                  }
                  style={styles.profileImage}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            ) : (
              <View
                style={styles.borderSpaced}
              />
            )}
          </View>

          {userType === 'Industry User' && (
            <View style={styles.ratingContainer}>
              <Text style={styles.ratingText}>
                {parseFloat(review).toFixed(1)}
              </Text>

              <View style={styles.starWrapper}>
                <FastImage
                  source={Images.star}
                  style={styles.starImage}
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

        <View style={[styles.actionRowContainer, { backgroundColor }]}>
          <Handle_img_picker />

          <TouchableOpacity
            onPress={handleGoLive}
            style={styles.liveButton}
          >
            <FastImage
              source={Images.livelight}
              style={styles.liveImage}
              resizeMode="stretch"
            />
            <Text style={[styles.liveText, { color }]}>
              {t('Live')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handlePromote}
            style={styles.promoteButton}
          >
            <FastImage
              source={Images.promotelight}
              style={styles.promoteImage}
              resizeMode="stretch"
            />
            <View style={styles.promoteTextWrapper}>
              <Text style={[styles.promoteText, { color }]}>
                {t('Promote')}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleFocus}
            style={styles.focusButton}
          >
            <FastImage
              source={Images.linklight}
              style={styles.focusImage}
              resizeMode="stretch"
            />
            <Text style={[styles.focusText, { color }]}>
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

    </>
  );
}


const styles = StyleSheet.create({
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
    backgroundColor: "white", color: "black"
  },
  ratingContainer: {
    width: responsiveWidth(9.5),
    height: responsiveHeight(2.4),
    borderRadius: responsiveWidth(2),
    borderWidth: 1,
    backgroundColor: '#000000',
    top: responsiveHeight(6),
    position: 'absolute',
    left: responsiveWidth(4),
  },

  ratingText: {
    color: '#ffffff',
    fontSize: responsiveFontSize(1.4),
    fontWeight: '800',
    marginLeft: responsiveWidth(0.9),
  },

  starWrapper: {
    width: responsiveWidth(2.5),
    height: responsiveHeight(1.5),
    left: responsiveWidth(5.3),
    bottom: responsiveHeight(1.7),
  },

  starImage: {
    width: '100%',
    height: '100%',
  },
  linkModalContainer: {
    backgroundColor: '#ffffff',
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
    color: '#ffffff',
    fontWeight: '600',
  },
  actionRowContainer: {
    flexDirection: 'row',
    padding: responsiveWidth(3),
    justifyContent: 'space-between',
    height: responsiveHeight(11),
    left: responsiveWidth(6),
  },

  liveButton: {
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    borderRadius: responsiveWidth(12),
    backgroundColor: '#ffffff',
    right: responsiveWidth(35),
  },

  liveImage: {
    width: '87%',
    height: '95%',
    marginLeft: 5,
  },

  liveText: {
    textAlign: 'center',
    fontSize: responsiveFontSize(1.6),
    letterSpacing: 0.5,
    fontWeight: '500',
  },

  promoteButton: {
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    borderRadius: responsiveWidth(12),
    backgroundColor: '#ffffff',
    right: responsiveWidth(22),
    top: responsiveHeight(0.1),
  },

  promoteImage: {
    width: '87%',
    height: '90%',
    marginLeft: 2,
  },

  promoteTextWrapper: {
    width: '120%',
  },

  promoteText: {
    width: '120%',
    textAlign: 'center',
    fontSize: responsiveFontSize(1.6),
    letterSpacing: 0.3,
    fontWeight: '500',
    right: responsiveWidth(2.5),
    top: responsiveHeight(0.2),
  },

  focusButton: {
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    borderRadius: responsiveWidth(12),
    backgroundColor: '#ffffff',
    right: responsiveWidth(10),
  },

  focusImage: {
    width: '87%',
    height: '93%',
    left: responsiveWidth(0.7),
    top: responsiveHeight(0.4),
  },

  focusText: {
    textAlign: 'center',
    fontSize: responsiveFontSize(1.6),
    letterSpacing: 0.5,
    fontWeight: '500',
  },
  imagePickerModalContainer: {
    backgroundColor: '#ffffff',
    padding: 10,
    borderRadius: 10,
  },

  imagePickerOption: {
    padding: 10,
  },

})