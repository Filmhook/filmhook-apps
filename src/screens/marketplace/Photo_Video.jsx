import React, { useState, useEffect, useRef, useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  FlatList,
  Button,
  Switch,
} from 'react-native';
import Icon from '@react-native-vector-icons/material-design-icons';

import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import FastImage from '@d11/react-native-fast-image';
import ImagePicker from 'react-native-image-crop-picker';
import Video from 'react-native-video';
import { createThumbnail } from 'react-native-create-thumbnail';
const { width } = Dimensions.get('window');
import { Image } from 'react-native';
const features = {
  'High-Quality Photos *': ['Day and Night Views', 'Indoor and Outdoor Shots'],
  'Video Walkthrough *': ['360-Degree Virtual Tour', 'Drone Footage'],
};
import { Alert } from 'react-native';
import StepIndicator from 'react-native-step-indicator';
import { useDispatch, useSelector } from 'react-redux';
import { nextStep } from '../../redux/stepSlice'; // adjust path
import { setStep } from '../../redux/stepSlice';
import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { TextInput } from 'react-native-paper';
import { ThemeContext } from '../../theme/ThemeProvider';
import { setEntireStepData } from '../../redux/slices/formSlice'; // adjust path if needed
const labels = [
  'Property Information',
  'Property Overview Tab',
  'Facilities & Amenities',
  'Shoot Conditions & Rules',
  'Transport Accessibility ',
  'Pricing & Payment Terms',
  'Photo & Video References',
  'Business Information',
  'Payout Account Details',
  'Completion Confirmed',
];
// import PhotoEditor from '@baronha/react-native-photo-editor';
import { pick, types } from '@react-native-documents/picker';
import Icons from '@react-native-vector-icons/material-design-icons';
const screenWidth = Dimensions.get('window').width;
const STEP_WIDTH = 100; // Approximate width per step (adjust as needed
const StepItem = ({ label, index, isCurrent, isFinished, isLast, onPress }) => {
  return (
    <TouchableOpacity style={styles.stepItem} onPress={() => onPress(index)}>
      <View style={styles.stepWrapper}>
        <View
          style={[
            styles.circle,
            isFinished && styles.finishedCircle,
            isCurrent && styles.currentCircle,
          ]}
        >
          <Text style={styles.circleText}>{isFinished ? '✓' : index + 1}</Text>
        </View>
      </View>
      <Text numberOfLines={2} style={[styles.label1, isCurrent && styles.currentLabel]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const Photo_Video = ({ navigation }) => {
  const [selectedFeatures, setSelectedFeatures] = useState({
    highQualityPhotos: [],
    videoWalkthrough: [],
  });
  const [isNextDisabled, setIsNextDisabled] = useState(true);
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');

  const [isBusiness, setIsBusiness] = useState(false);

  const commissionRate = 0.15; // 15%

  const calculateEarnings = () => {
    const numericPrice = parseFloat(price);
    if (isNaN(numericPrice)) return 0;
    return (numericPrice * (1 - commissionRate)).toFixed(2);
  };
  const isPriceEntered = price.trim() !== '' && !isNaN(price);
  const toggleFeature = (categoryKey, feature) => {
    setSelectedFeatures(prev => {
      const prevArray = prev[categoryKey] || [];
      if (prevArray.includes(feature)) {
        return {
          ...prev,
          [categoryKey]: prevArray.filter(item => item !== feature),
        };
      } else {
        return {
          ...prev,
          [categoryKey]: [...prevArray, feature],
        };
      }
    });
  };
  const [isChecked, setIsChecked] = useState(false);

  const toggleCheckbox = () => {
    setIsChecked(!isChecked);
  };

  useEffect(() => {
    const isCategorySelected = (categoryOptions, categoryKey) =>
      Array.isArray(categoryOptions) &&
      categoryOptions.some(option => selectedFeatures[categoryKey]?.includes(option));

    const highQualitySelected = isCategorySelected(
      features['High-Quality Photos *'],
      'highQualityPhotos',
    );
    const videoWalkthroughSelected = isCategorySelected(
      features['Video Walkthrough *'],
      'videoWalkthrough',
    );

    const isDescriptionValid = description.trim() !== '';
    const isPriceValid = price.trim() !== '';
    const hasMediaFiles = Array.isArray(selectedMedia) && selectedMedia.length > 0;

    const allConditionsMet =
      highQualitySelected &&
      videoWalkthroughSelected &&
      isDescriptionValid &&
      isPriceValid &&
      hasMediaFiles;

    console.log('▶️ useEffect triggered');
    console.log({
      highQualitySelected,
      videoWalkthroughSelected,
      isDescriptionValid,
      isPriceValid,
      hasMediaFiles,
    });

    setIsNextDisabled(!allConditionsMet);
  }, [selectedFeatures, description, price, selectedMedia]);

  const featureCategoryMapping = {
    'High-Quality Photos *': 'highQualityPhotos',
    'Video Walkthrough *': 'videoWalkthrough',
  };
  const RenderFeatureSection = ({ title, options, categoryKey }) => (
    <>
      <Text style={[styles.label, { color }]}>{title}</Text>
      {options.map((feature, index) => (
        <TouchableOpacity
          key={index}
          style={styles.optionContainer}
          onPress={() => toggleFeature(categoryKey, feature)}
        >
          <Icon
            name={
              selectedFeatures[categoryKey]?.includes(feature)
                ? 'check-box'
                : 'check-box-outline-blank'
            }
            size={24}
            color="#00A2E8"
          />
          <Text style={[styles.optionText, { color }]}>{feature}</Text>
        </TouchableOpacity>
      ))}
    </>
  );

  const [selectedMedia, setSelectedMedia] = useState([]);
  const [playingIndex, setPlayingIndex] = useState(null);

  const selectFromGallery = async () => {
    try {
      const res = await pick({
        type: [types.images, types.video],
        allowMultiSelection: true,
      });

      if (res) {
        const mediaWithThumbnails = await Promise.all(
          res.map(async item => {
            if (item.type.includes('video')) {
              // Generate thumbnail for the video
              try {
                const thumbnail = await createThumbnail({ url: item.uri });
                return { ...item, thumbnail: thumbnail.path };
              } catch (error) {
                console.log('Failed to generate thumbnail:', error);
                return item;
              }
            } else {
              return item;
            }
          }),
        );
        setSelectedMedia(mediaWithThumbnails);
      }
    } catch (err) {
      if (err?.code === 'DOCUMENT_PICKER_CANCELED') {
        // User canceled the picker, no problem
      } else {
        console.log('Error picking media file:', err);
      }
    }
  };

  const openCamera = () => {
    ImagePicker.openCamera({
      mediaType: 'photo',
      compressImageQuality: 1,
    })
      .then(image => {
        let generateName = image.path.split('/')[image.path.split('/')?.length - 1];
        setSelectedMedia(prevMedia => [
          ...prevMedia,
          { uri: 'file://' + image.path, type: image.mime, name: generateName },
        ]);
        console.log('images', {
          uri: 'file://' + image.path,
          type: image.mime,
          name: generateName,
        });
      })
      .catch(error => {
        console.log('ImagePicker Error: ', error);
      });
  };

  const handleRemoveImage = index => {
    const updatedMedia = selectedMedia.filter((_, i) => i !== index);
    setSelectedMedia(updatedMedia);
    // Immediately disable next button if media list is now empty
    if (updatedMedia.length === 0) {
      setIsNextDisabled(true);
    }
  };

  const handleCropFirst = async imagePath => {
    const cropped = await ImagePicker.openCropper({
      path: imagePath,
      freeStyleCropEnabled: true,
      hideBottomControls: false,
      cropperActiveWidgetColor: '#25D366',
    });
    return cropped.path;
  };

  // const handleEditImage = async (index) => {
  //   try {
  //     const originalPath = selectedMedia[index].uri.replace("file://", "");
  //     const croppedPath = await handleCropFirst(originalPath);

  //     const result = await PhotoEditor.open({
  //       path: croppedPath,
  //       colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00'],
  //     });

  //     if (result) {
  //       console.log("Edited image:", result);
  //       const updatedMedia = [...selectedMedia];
  //       updatedMedia[index] = {
  //         ...updatedMedia[index],
  //         uri: "file://" + result, // keep consistent
  //       };
  //       setSelectedMedia(updatedMedia);
  //     }
  //   } catch (e) {
  //     console.log("Edit cancelled or failed:", e);
  //   }
  // };

  const handleVideoToggle = index => {
    setPlayingIndex(prev => (prev === index ? null : index));
  };

  const renderItem = ({ item, index }) => {
    if (!item.uri) {
      return null; // Do not render anything if there's no image or video
    }

    const isVideo = item.type.includes('video'); // Check if the item is a video
    const isPlaying = playingIndex === index;
    return (
      <View style={styles.postImageFullView}>
        {isVideo ? (
          <TouchableOpacity
            style={styles.thumbnailContainer}
            onPress={() => handleVideoToggle(index)}
            activeOpacity={1}
          >
            {isPlaying ? (
              <Video
                source={{ uri: item.uri }}
                style={styles.postImageFull}
                resizeMode="cover"
                paused={false}
                repeat
                controls={true}
              />
            ) : (
              <>
                {item.thumbnail ? (
                  <FastImage
                    source={{ uri: item.thumbnail }}
                    style={styles.postImageFull}
                    resizeMode="cover"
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
                    <Text>Loading thumbnail...</Text>
                  </View>
                )}
                <View style={styles.playIconContainer}>
                  <Icons name="play-arrow" size={50} color="#fff" />
                </View>
              </>
            )}
          </TouchableOpacity>
        ) : (
          <FastImage source={{ uri: item.uri }} style={styles.postImageFull} />
        )}

        <View style={styles.topIcons}>
          {!isVideo && (
            <TouchableOpacity
              // onPress={() => handleEditImage(index)}
              style={styles.editImageIcon}
            >
              <Text style={{ color: 'white' }}>Edit</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => handleRemoveImage(index)} style={styles.removeImageIcon}>
            <Text style={{ color: 'white' }}>X</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector(state => state.step.currentStep);

  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(6)); // Reset step to 0 when this screen comes into focus
    }, [dispatch]),
  );

  useEffect(() => {
    if (flatListRef.current) {
      flatListRef.current.scrollToIndex({
        index: currentStep,
        animated: true,
        viewPosition: 0.5,
      });
    }
  }, [currentStep]);
  const screens = [
    'ServiceNameScreen',
    'DescribeServiceScreen',
    'FacilitiesScreen',
    'FilmingRequirementsForm',
    'Accessibility',
    'Pricing',
    'Photo_Video',
    'BusinessForm_Sh',
    'VerifyBankDetailsScreen',
    'PropertyDetails',
  ];

  const handleStepPress = index => {
    console.log('Step clicked:', index);
    console.log('Navigating to screen:', screens[index]);

    // Recompute validation logic
    const isCategorySelected = (categoryOptions, categoryKey) =>
      Array.isArray(categoryOptions) &&
      categoryOptions.some(option => selectedFeatures[categoryKey]?.includes(option));

    const highQualitySelected = isCategorySelected(
      features['High-Quality Photos *'],
      'highQualityPhotos',
    );
    const videoWalkthroughSelected = isCategorySelected(
      features['Video Walkthrough *'],
      'videoWalkthrough',
    );

    const isDescriptionValid = description.trim() !== '';
    const isPriceValid = price.trim() !== '';
    const hasMediaFiles = Array.isArray(selectedMedia) && selectedMedia.length > 0;

    const allConditionsMet =
      highQualitySelected &&
      videoWalkthroughSelected &&
      isDescriptionValid &&
      isPriceValid &&
      hasMediaFiles;

    console.log('Photo/Video form valid?', allConditionsMet);

    if (!allConditionsMet) {
      console.warn('Please fill all required fields before navigating.');
      return;
    }

    // Save data to Redux if needed
    dispatch(
      setEntireStepData({
        step: 'photoVideo',
        data: {
          selectedFeatures,
          description,
          price,
          selectedMedia,
        },
      }),
    );

    // 🚩 If isBusiness is FALSE, always go to VerifyBankDetailsScreen
    if (!isBusiness) {
      navigation.navigate('VerifyBankDetailsScreen');
      return;
    }

    // Otherwise, proceed normally
    const isLastStep = index === screens.length - 1;

    if (isLastStep) {
      navigation.navigate('BusinessForm_Sh');
    } else {
      dispatch(setStep(index));
      navigation.navigate(screens[index]);
    }
  };

  const { backgroundColor, color } = useContext(ThemeContext);
  return (
    <View style={{ flex: 1, backgroundColor }}>
      <View style={{ paddingVertical: 10 }}>
        <FlatList
          ref={flatListRef}
          horizontal
          data={labels}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item, index }) => (
            <StepItem
              label={item}
              index={index}
              isCurrent={index === currentStep}
              isFinished={index < currentStep}
              isLast={index === labels.length - 1}
              onPress={handleStepPress}
            />
          )}
          showsHorizontalScrollIndicator={false}
          getItemLayout={(_, index) => ({
            length: STEP_WIDTH,
            offset: STEP_WIDTH * index,
            index,
          })}
          initialScrollIndex={currentStep}
          contentContainerStyle={{ paddingHorizontal: screenWidth / 2 - STEP_WIDTH / 2 }}
        />
      </View>
      <ScrollView style={[styles.container, { backgroundColor }]}>
        {/* Header */}
        {/* <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Property Details</Text>
      </View> */}

        {/* Title & Description */}
        <Text style={[styles.title, { color }]}>Photo & Video References *</Text>
        <View style={styles.textBox}>
          <Text style={[styles.description, { color }]}>
            High-quality photos and videos help showcase the property's best features. Capture clear
            day and night views, indoor and outdoor shots, and use 360-degree tours or drone footage
            for a better experience.
          </Text>
        </View>

        <View style={styles.subcontainer}>
          {selectedMedia.length > 0 && (
            <View style={styles.imageContainer}>
              {selectedMedia.length === 1 ? (
                renderItem({ item: selectedMedia[0], index: 0 })
              ) : (
                <FlatList
                  data={selectedMedia}
                  renderItem={renderItem}
                  keyExtractor={(item, index) => item.uri || index.toString()}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                />
              )}
            </View>
          )}

          <View style={styles.buttonContainer}>
            <TouchableOpacity onPress={openCamera} style={styles.iconWrapper}>
              <Icon name="camera-alt" size={30} color="#00A2E8" />
            </TouchableOpacity>

            <TouchableOpacity onPress={selectFromGallery} style={styles.iconWrapper}>
              <Icon name="photo-library" size={30} color="#00A2E8" />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={[styles.label, { color }]}>Write Description *</Text>
        <TextInput
          mode="outlined"
          label="Description *"
          value={description}
          onChangeText={setDescription}
          multiline={true}
          // numberOfLines={4} // optional: controls initial height
          activeOutlineColor="#00A2E8"
          style={{
            marginTop: 8,
            marginBottom: 12,
            width: responsiveWidth(80),
            backgroundColor: 'lightgray',
            textAlignVertical: 'top', // ensures text starts at the top
          }}
        />

        <View style={styles.container1}>
          <Text style={[styles.heading1, { color }]}>
            How much do you want to charge per night?
          </Text>

          <Text style={[styles.label1, { color }]}>Price Customer Pay</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            mode="outlined"
            label="Enter amount Per Day*"
            activeOutlineColor="#00A2E8"
            value={price}
            onChangeText={setPrice}
            left={<TextInput.Affix text="INR" textStyle={{ fontSize: 16, color: '#000' }} />}
          />

          <Text style={[styles.subText, { color }]}>Including taxes, commission, and fees</Text>

          {isPriceEntered && (
            <>
              <View style={styles.commissionSection}>
                <Text style={[styles.commissionText, { color }]}>
                  15.00% Film-hook App Commission
                </Text>

                <View style={styles.bulletRow}>
                  <Text style={styles.tick}>✓</Text>
                  <Text style={[styles.bulletText, { color }]}>
                    Get help anytime, in your own language
                  </Text>
                </View>

                <View style={styles.bulletRow}>
                  <Text style={styles.tick}>✓</Text>
                  <Text style={[styles.bulletText, { color }]}>
                    Bookings are confirmed instantly — no waiting
                  </Text>
                </View>

                <View style={styles.bulletRow}>
                  <Text style={styles.tick}>✓</Text>
                  <Text style={[styles.bulletText, { color }]}>
                    We’ll advertise your place on the Film-hook App
                  </Text>
                </View>
              </View>

              <View style={styles.earningsSection}>
                <Text style={[styles.earningsText, { color }]}>
                  INR {calculateEarnings()} Your earnings (including taxes)
                </Text>
              </View>
            </>
          )}
        </View>

        <View style={styles.container1}>
          {/* Top Section */}
          <TouchableOpacity style={styles.checkboxRow} onPress={toggleCheckbox}>
            <Icon
              name={isChecked ? 'check-box' : 'check-box-outline-blank'}
              size={24}
              color="#00A2E8"
            />
            <Text style={[styles.titleText, { color }]}>
              Get guests’ attention with a 20% discount
            </Text>
          </TouchableOpacity>

          {/* Show these only when checkbox is checked */}
          {isChecked && (
            <>
              <Text style={[styles.descriptionText, { color }]}>
                Give 20% off your first 3 bookings or for 90 days, whichever comes first.
                <Text style={styles.learnMore}> Learn more</Text>
              </Text>

              {/* Price Section */}
              <View style={styles.priceRow}>
                <Text style={[styles.originalPrice, { color }]}>INR999.00</Text>
                <Text style={styles.discountedPrice}>INR799.20 per night</Text>
              </View>

              {/* Rules Box */}
              <View style={[styles.rulesBox, { backgroundColor }]}>
                <View style={styles.rulesHeader}>
                  <Icon name="info-outline" size={20} color={color} />
                  <Text style={[styles.rulesTitle, { color: color }]}>
                    Rules for setting up a promotion
                  </Text>
                  <TouchableOpacity>
                    <Icon name="close" size={20} color={color} />
                  </TouchableOpacity>
                </View>

                <Text style={[styles.rulesText, { color }]}>
                  Make sure you're giving a genuine discount. When you set up a promotion on
                  Booking.com, it must represent a genuine discount for your guests, in accordance
                  with consumer protection regulations.
                </Text>
              </View>
            </>
          )}
        </View>

        <Text style={[styles.label, { color }]}>Are you a business owner?</Text>
        <Switch
          value={isBusiness}
          onValueChange={setIsBusiness}
          thumbColor={isBusiness ? '#00A2E8' : '#ccc'}
        />

        {Object.entries(features).map(([title, options]) => (
          <RenderFeatureSection
            key={title}
            title={title}
            options={options}
            categoryKey={featureCategoryMapping[title]}
          />
        ))}

        {/* Next Button */}
        <TouchableOpacity
          style={[styles.nextButton, isNextDisabled && styles.disabledButton]}
          onPress={() => {
            dispatch(
              setEntireStepData({
                step: 'photoVideoStep',
                data: {
                  description: description.trim(),
                  price: parseFloat(price),
                  discount20Percent: isChecked,
                  businessOwner: isBusiness,
                  highQualityPhotos: selectedFeatures.highQualityPhotos,
                  videoWalkthrough: selectedFeatures.videoWalkthrough,
                  selectedMedia,
                },
              }),
            );

            if (isBusiness) {
              dispatch(nextStep());
              navigation.navigate('BusinessForm_Sh');
            } else {
              navigation.navigate('VerifyBankDetailsScreen');
            }
          }}
          disabled={isNextDisabled}
        >
          <Text style={styles.nextButtonText}>NEXT</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', marginTop: 15, marginBottom: 20 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', marginLeft: 10, color: 'black' },
  title: { fontSize: 16, fontWeight: 'bold', marginBottom: 5, color: 'black' },
  textBox: { padding: 10, borderRadius: 8, marginBottom: 20 },
  description: { fontSize: 13, color: 'gray' },
  label: {
    marginTop: 12,
    fontWeight: 'bold',
  },
  optionContainer: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  optionText: { fontSize: 16, marginLeft: 8, color: 'gray' },
  nextButton: {
    backgroundColor: '#00A2E8',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  nextButtonText: { fontSize: 16, fontWeight: 'bold', color: 'white' },
  disabledButton: { backgroundColor: '#ccc' }, // Style for disabled button
  subcontainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(2),
  },
  imageContainer: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
    borderRadius: responsiveWidth(2),
    // borderWidth: 1,
    borderColor: '#ccc',
    overflow: 'hidden',
  },
  postImageFullView: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
  },
  thumbnailContainer: {
    position: 'relative',
  },
  postImageFull: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
  },
  playIconContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -25 }, { translateY: -25 }],
  },
  topIcons: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
  },
  editImageIcon: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 5,
    borderRadius: 5,
    marginRight: 10,
  },
  removeImageIcon: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 5,
    borderRadius: 5,
  },
  uploadContainer: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    marginBottom: responsiveHeight(2),
  },
  iconWrapper: {
    padding: responsiveHeight(1),
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: responsiveWidth(5),
  },
  video: {
    width: responsiveWidth(90),
    height: responsiveHeight(30),
    // backgroundColor: 'black',
  },
  playPauseOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -20 }, { translateY: -20 }],
    zIndex: 2,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 30,
    padding: 10,
  },

  playPauseIcon: {
    fontSize: 24,
    color: 'white',
  },
  stepItem: {
    width: STEP_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  circle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#aaa',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  finishedCircle: {
    backgroundColor: '#00A2E8',
    borderColor: 'black',
  },
  currentCircle: {
    borderColor: '#00A2E8',
    borderWidth: 3,
  },
  circleText: {
    color: '#000',
    fontWeight: 'bold',
  },

  currentLabel: {
    color: '#00A2E8',
    fontWeight: 'bold',
  },

  text: { fontSize: 16, marginVertical: 4, color: 'black' },
  container1: {
    flex: 1,

    // backgroundColor: '#fff',
  },
  heading1: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: 'black',
  },
  label1: {
    fontSize: 12,
    color: 'black',
    textAlign: 'left',
    marginTop: 4,
  },

  input: {
    // flex: 1,
    fontSize: 16,

    width: responsiveWidth(80),
    backgroundColor: 'lightgray',
    marginBottom: 8,
  },
  subText: {
    color: 'gray',
    marginBottom: 10,
  },
  commissionSection: {
    marginVertical: 20,
  },
  commissionText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: 'black',
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 2,
  },
  tick: {
    color: 'green',
    fontSize: 16,
  },
  bulletText: {
    fontSize: 14,
    marginLeft: 6,
  },
  earningsSection: {
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    paddingTop: 10,
    marginBottom: 20,
  },
  earningsText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
    flex: 1,
    flexWrap: 'wrap',
  },
  descriptionText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 12,
  },
  learnMore: {
    color: '#00A2E8',
    fontWeight: 'bold',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  originalPrice: {
    fontSize: 16,
    textDecorationLine: 'line-through',
    color: '#888',
    marginRight: 8,
  },
  discountedPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00A651', // green color for discounted price
  },
  rulesBox: {
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
    padding: 12,
    borderColor: '#ddd',
    borderWidth: 1,
  },
  rulesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    justifyContent: 'space-between',
  },
  rulesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    marginLeft: 8,
  },
  rulesText: {
    fontSize: 14,
    color: '#555',
  },
});

export default Photo_Video;
