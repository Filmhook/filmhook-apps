import FastImage from '@d11/react-native-fast-image';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useRoute } from '@react-navigation/native';
import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Linking,
  Modal,
  StyleSheet,
  ToastAndroid,
} from 'react-native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { ThemeContext } from '../../theme/ThemeProvider';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { launchImageLibrary } from 'react-native-image-picker';
import { shootingLocationServices } from '../../../src/hooks/services';
import { getUserId } from '../../../src/utils/utils';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';

const RatingOverview = ({ reviewsData, ratingDistribution, renderStars }) => (
  <View style={styles.ratingOverview}>
    <View style={styles.ratingLeft}>
      <Text style={styles.ratingScore}>{reviewsData.averageRating}</Text>
      <View style={styles.starsOverview}>{renderStars(4)}</View>
      <Text style={styles.reviewTotal}>({reviewsData.totalReviews})</Text>
    </View>

    <View style={styles.ratingRight}>
      {ratingDistribution.map((item, index) => (
        <View key={index} style={styles.ratingBar}>
          <View style={styles.barBackground}>
            <View style={[styles.barFill, { width: `${item.percentage * 100}%` }]} />
          </View>
        </View>
      ))}
    </View>
  </View>
);

const Section = ({ title, data }) => {
  const visibleItems = data.filter(item => {
    if (Array.isArray(item.value)) {
      return item.value.length > 0;
    }
    return !!item.value;
  });

  if (visibleItems.length === 0) return null;

  return (
    <>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.section}>
        {visibleItems.map((item, index) => (
          <View key={index} style={styles.row}>
            <View style={styles.labelContainer}>
              <MaterialIcons name={item.icon} size={18} color="#00A2E8" style={styles.icon} />
              <Text style={styles.label}>{item.label}</Text>
            </View>
            <Text style={styles.value}>
              {Array.isArray(item.value) ? item.value.join(', ') : String(item.value)}
            </Text>
          </View>
        ))}
      </View>
    </>
  );
};

const ShootingLocationUseridCardFullView = () => {
  const route = useRoute();
  const { locationDetails } = route.params;
  const {
    imageUrls = [],
    propertyName,
    averageRating,
    priceCustomerPay,
    typeLocation,
    firstName,
    middleName,
    lastName,
    numberOfPeopleAllowed,
    totalArea,
    selectedUnit,
    numberOfRooms,
    ceilingHeight,
    numberOfFloor,
    outdoorFeatures = [],
    architecturalStyle = [],
    vintage = [],
    industrial = [],
    traditional = [],
    powerSupply,
    bakupGeneratorsAndVoltage = [],
    wifi,
    airConditionAndHeating,
    numberOfWashrooms,
    restrooms = [],
    waterSupply = [],
    changingRooms = [],
    kitchen = [],
    furnitureAndProps = [],
    neutralLightingConditions = [],
    artificialLightingAvailability = [],
    parkingCapacity = [],
    droneUsage,
    firearms,
    actionScenes,
    security,
    structuralModification = [],
    temporary,
    dressing,
    permissions = [],
    noiseRestrictions = [],
    shootingTiming = [],
    insuranceRequired = [],
    legalAgreements = [],
    roadAccessAndCondition = [],
    publicTransport = [],
    nearestAirportOrRailway = [],
    accommodationNearby = [],
    foodAndCatering = [],
    emergencyServicesNearby = [],
    rentalCost = [],
    securityDeposit = [],
    additionalCharges = [],
    paymentModelsAccepted = [],
    cancellationPolicy = [],
    description,
    highQualityPhotos = [],
    videoWalkthrough = [],
    subCategoryName,
    location,
    locationLink,
    govtLicenseAndPermissions,
    id,
  } = locationDetails;
  console.log('id', id);

  const subCategoryImageUrl = locationDetails.subCategoryImageUrl;

  const isOutdoor = locationDetails?.type === 'Outdoor Shooting Location';
  const activeImages = imageUrls.filter(img => img.status === true);
  const imageFiles = activeImages.filter(img =>
    img.fileType === '.webp' || img.fileType === '.jpg' || img.fileType === '.png'
  );
  const videoFiles = activeImages.filter(img =>
    img.fileType === '.webm' || img.fileType === '.mp4'
  );
  const allMediaFiles = [...imageFiles, ...videoFiles];

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const flatListRef = useRef(null);

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;


  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentImageIndex(viewableItems[0].index || 0);
    }
  }).current;

  const renderMediaItem = ({ item }) => {
    const isVideo = item.fileType === '.webm' || item.fileType === '.mp4';

    return (
      <View style={styles.carouselItem}>
        <FastImage
          source={{ uri: isVideo ? (item.thumbnailPath || item.filePath) : item.filePath }}
          style={styles.carouselImage}
          resizeMode='cover'
        />
        {isVideo && (
          <View style={styles.videoOverlay}>
            <Ionicons name="play-circle" size={60} color="white" />
          </View>
        )}
      </View>
    );
  };

  const [reviews, setReviews] = useState(locationDetails.reviews || []);
  const [modalVisible, setModalVisible] = useState(false);
  const { backgroundColor, color, borderColor } = useContext(ThemeContext);

  const facilities = [
    { label: 'Power Supply', value: powerSupply, icon: 'bolt' },
    { label: 'Backup Generators and Voltage', value: bakupGeneratorsAndVoltage, icon: 'power' },
    { label: 'Wi-Fi & Internet Access', value: wifi, icon: 'wifi' },
    { label: 'Air Conditioning & Heating', value: airConditionAndHeating, icon: 'ac-unit' },
    { label: 'Number Of Washrooms', value: numberOfWashrooms, icon: 'bathtub' },
    { label: 'Restrooms', value: restrooms, icon: 'wc' },
    { label: 'Water Supply', value: waterSupply, icon: 'opacity' },
    { label: 'Changing Rooms', value: changingRooms, icon: 'checkroom' },
    { label: 'Kitchen Availability', value: kitchen, icon: 'kitchen' },
    { label: 'Furniture & Props', value: furnitureAndProps, icon: 'weekend' },
    { label: 'Neutral Lighting Conditions', value: neutralLightingConditions, icon: 'light-mode' },
    {
      label: 'Artificial Lighting Availability',
      value: artificialLightingAvailability,
      icon: 'highlight',
    },
    { label: 'Parking Capacity', value: parkingCapacity, icon: 'airport-shuttle' },
  ];

  const filmingRequirements = [
    { label: 'Drone Usage Allowed', value: droneUsage, icon: 'flight' },
    { label: 'Firearms & Explosive', value: firearms, icon: 'security' },
    { label: 'Stunt & Action Scenes Permission', value: actionScenes, icon: 'theaters' },
    { label: 'Security Personnel Permission', value: security, icon: 'shield' },
    { label: 'Structural Modifications Allowed', value: structuralModification, icon: 'build' },
    { label: 'Temporary Construction', value: temporary, icon: 'construction' },
    { label: 'Set Dressing Allowed', value: dressing, icon: 'wardrobe' },
    { label: 'Permissions Required', value: permissions, icon: 'assignment' },
    { label: 'Noise Restrictions', value: noiseRestrictions, icon: 'volume-off' },
    { label: 'Shooting Timing', value: shootingTiming, icon: 'schedule' },
    { label: 'Insurance Coverage Needed', value: insuranceRequired, icon: 'policy' },
    { label: 'Legal Agreements Needed', value: legalAgreements, icon: 'gavel' },
  ];

  const accessibility = [
    { label: 'Road Access & Condition', value: roadAccessAndCondition, icon: 'directions-car' },
    { label: 'Public Transport Availability', value: publicTransport, icon: 'directions-bus' },
    {
      label: 'Nearest Airport/Railway Station',
      value: nearestAirportOrRailway,
      icon: 'flight-takeoff',
    },
    { label: 'Accommodation Nearby', value: accommodationNearby, icon: 'hotel' },
    { label: 'Food & Catering Services Nearby', value: foodAndCatering, icon: 'restaurant' },
    { label: 'Emergency Services Nearby', value: emergencyServicesNearby, icon: 'local-hospital' },
  ];

  const pricing = [
    { label: 'Rental Cost', value: rentalCost, icon: 'attach-money' },
    { label: 'Security Deposit Required', value: securityDeposit, icon: 'verified' },
    { label: 'Additional Charges', value: additionalCharges, icon: 'receipt' },
    { label: 'Payment Models Accepted', value: paymentModelsAccepted, icon: 'payment' },
    { label: 'Cancellation Policy', value: cancellationPolicy, icon: 'cancel' },
  ];

  const media = [
    { label: 'Description', value: description, icon: 'info' },
    { label: 'High-Quality Photos', value: highQualityPhotos, icon: 'photo-library' },
    { label: 'Video Walkthrough', value: videoWalkthrough, icon: 'videocam' },
  ];

  const describeService = [
    { label: 'Max People Allowed', value: numberOfPeopleAllowed, icon: 'group' },
    {
      label: 'Total Area',
      value: totalArea ? `${totalArea} ${selectedUnit}` : '',
      icon: 'square-foot',
    },
    { label: 'Number of Rooms', value: numberOfRooms, icon: 'meeting-room' },
    { label: 'Number of Floors', value: numberOfFloor, icon: 'stairs' },
    { label: 'Ceiling Height', value: ceilingHeight, icon: 'height' },
    { label: 'Outdoor Features', value: outdoorFeatures, icon: 'park' },
    { label: 'Architectural Style', value: architecturalStyle, icon: 'architecture' },
    { label: 'Vintage Style', value: vintage, icon: 'style' },
    { label: 'Industrial Style', value: industrial, icon: 'factory' },
    { label: 'Traditional Style', value: traditional, icon: 'house' },
  ];


  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const [selectedReviewMenu, setSelectedReviewMenu] = useState(null);
  const [menuModalVisible, setMenuModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [existingFiles, setExistingFiles] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [deletingReviewId, setDeletingReviewId] = useState(null);

  const scrollViewRef = useRef(null);

  const openReviewModal = () => {
    setModalVisible(true);
  };

  const closeReviewModal = () => {
    setModalVisible(false);
    setIsEditing(false);
    setEditingReviewId(null);
    setExistingFiles([]);
    setRating(0);
    setReviewText('');
    setSelectedImages([]);
  };

  useEffect(() => {
    const getCurrentUser = async () => {
      const userId = await AsyncStorage.getItem('userId');
      setCurrentUserId(userId ? parseInt(userId, 10) : null);
    };
    getCurrentUser();
  }, []);

  const formatDate = date => {
    return date.toISOString().split('T')[0];
  };

  const handleSaveDates = async () => {
    if (endDate < startDate) {
      Alert.alert('Validation Error', 'End date must be after start date.');
      return;
    }

    setIsLoading(true);

    try {
      const payload = {
        propertyId: id,
        startDate: formatDate(startDate),
        endDate: formatDate(endDate),
      };

      const response = await privateAPI.post(
        '/api/shooting-location/save/availabilityDates',
        payload,
      );

      if (response.status === 200) {
        Alert.alert('Success', 'Availability dates saved successfully!');
      } else {
        Alert.alert('Error', 'Unexpected response status.');
      }
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Failed to save availability dates.');
    } finally {
      setIsLoading(false);
    }
  };

  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');

  const handleRating = star => {
    setRating(star);
  };
  const [loadingReview, setLoadingReview] = useState(false);

  const handleImagePicker = () => {
    const options = {
      mediaType: 'mixed',
      quality: 0.8,
      selectionLimit: 5,
      includeBase64: false,
    };

    launchImageLibrary(options, response => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorCode) {
        console.log('ImagePicker Error: ', response.errorMessage);
        Alert.alert('Error', 'Failed to select images');
      } else if (response.assets) {
        setSelectedImages(response.assets);
      }
    });
  };

  const fetchReviews = async () => {
    try {
      const response = await shootingLocationServices.getReviews(id);
      setReviewsData(response);
      setReviews(response.reviews || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const submitReview = async () => {
    const userId = await AsyncStorage.getItem('userId');

    if (!userId) {
      Alert.alert('Error', 'User ID not found. Please log in again.');
      return;
    }

    if (rating === 0) {
      Alert.alert('Error', 'Please select a rating');
      return;
    }

    if (!reviewText.trim()) {
      Alert.alert('Error', 'Please write a review');
      return;
    }

    try {
      setLoadingReview(true);
      const formData = new FormData();

      if (isEditing) {
        formData.append('reviewId', editingReviewId);
      }

      formData.append('propertyId', id);
      formData.append('userId', userId);
      formData.append('rating', rating);
      formData.append('reviewText', reviewText);

      selectedImages.forEach((file, index) => {
        formData.append('files', {
          uri: file.uri,
          type: file.type,
          name: file.fileName || `file_${index}.${file.type.split('/')[1]}`,
        });
      });

      Alert.alert(
        'Success',
        isEditing ? 'Review updated successfully!' : 'Review submitted successfully!',
      );

      setRating(0);
      setReviewText('');
      setSelectedImages([]);
      setIsEditing(false);
      setEditingReviewId(null);
      setExistingFiles([]);

      await fetchReviews();
    } catch (error) {
      console.error('Error submitting review:', error);
      Alert.alert('Error', 'Failed to submit review. Please try again.');
    } finally {
      setLoadingReview(false);
    }
  };

  const handleEditReview = reviewId => {
    const reviewToEdit = reviews.find(r => r.id === reviewId);
    if (reviewToEdit) {
      setRating(reviewToEdit.rating);
      setReviewText(reviewToEdit.reviewText);
      setExistingFiles(reviewToEdit.files || []);
      setSelectedImages([]);
      setIsEditing(true);
      setEditingReviewId(reviewId);
    }
  };

  const handleDeleteReview = async reviewId => {
    Alert.alert('Delete Review', 'Are you sure you want to delete this review?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const userId = await getUserId();

          setDeletingReviewId(reviewId);

          const originalReviews = [...reviews];

          const updatedReviews = reviews.filter(r => r.id !== reviewId);
          setReviews(updatedReviews);
          try {
            await privateAPI.delete(
              `/api/shooting-location/deleteReview?reviewId=${reviewId}&userId=${userId}`,
            );
            console.log(reviewId, userId, 'Deleted successfully');

            ToastAndroid.show('Review deleted successfully', ToastAndroid.SHORT);
            await fetchReviews();
          } catch (error) {
            console.error('Error deleting review:', error);

            setReviews(originalReviews);

            Alert.alert('Error', 'Failed to delete review. Please try again.');
          } finally {
            setDeletingReviewId(null);
          }
        },
      },
    ]);
  };


  const renderStars = (rating, size) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 1; i <= 5; i++) {
      let iconName = 'star-o';
      if (i <= fullStars) {
        iconName = 'star';
      } else if (i === fullStars + 1 && hasHalfStar) {
        iconName = 'star-half-empty';
      }

      stars.push(
        <Ionicons
          key={i}
          name={iconName}
          size={size}
          color="#FFD700"
          style={styles.starIcons}
        />,
      );
    }
    return stars;
  };

  const [reviewsData, setReviewsData] = useState([]);

  useEffect(() => {
    const getReviews = async id => {
      const response = await shootingLocationServices.getReviews(id);
      setReviewsData(response);
      setReviews(response.reviews || []);
    };
    getReviews(id);
  });

  const ratingDistribution = [
    { stars: 5, percentage: reviewsData.fiveStarPercentage / 100 },
    { stars: 4, percentage: reviewsData.fourStarPercentage / 100 },
    { stars: 3, percentage: reviewsData.threeStarPercentage / 100 },
    { stars: 2, percentage: reviewsData.twoStarPercentage / 100 },
    { stars: 1, percentage: reviewsData.oneStarPercentage / 100 },
  ];

  const renderReview = ({ item }) => {
    const isOwnReview = currentUserId && item.userId === currentUserId;
    const isDeleting = deletingReviewId === item.id;

    return (
      <View style={[styles.reviewCard, isDeleting && styles.reviewCardDelete]}>
        <View style={styles.reviewCardHeader}>
          <View style={styles.userInfoRow}>
            <View style={styles.avatarContainer}>
              <Image
                source={item.profilePicUrl ? { uri: item.profilePicUrl } : Images.profile3d}
                style={styles.avatar}
              />
            </View>
            <View style={styles.userDetails}>
              <Text style={styles.reviewUserName}>{item.userName}</Text>
            </View>
          </View>

          {isOwnReview && (
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => {
                setSelectedReviewMenu(item.id);
                setMenuModalVisible(true);
              }}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <ActivityIndicator size="small" color="#00A2E8" />
              ) : (
                <Ionicons name="ellipsis-vertical" size={20} color="#666" />
              )}
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.ratingTimeRow}>
          <View style={styles.starsRow}>{renderStars(item.rating, 16)}</View>
          <Text style={styles.reviewTime}>{item.time}</Text>
        </View>

        <Text style={styles.reviewTextContent}>{item.reviewText}</Text>

        {item.files && item.files.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.imagesScrollView}
          >
            {item.files.map((filePath, index) => (
              <FastImage
                key={index}
                source={{ uri: filePath.filePath }}
                style={styles.reviewImageItem}
              />
            ))}
          </ScrollView>
        )}

        {isDeleting && (
          <View style={styles.deletingOverlay}>
            <ActivityIndicator size="large" color="#00A2E8" />
            <Text style={styles.deletingText}>Deleting...</Text>
          </View>
        )}
      </View>
    );
  };

  console.log('=== IMAGE DEBUG ===');
  console.log('imageUrls length:', imageUrls.length);
  console.log('activeImages length:', activeImages.length);
  console.log('imageFiles length:', imageFiles.length);
  console.log('allMediaFiles length:', allMediaFiles.length);
  console.log('allMediaFiles data:', JSON.stringify(allMediaFiles, null, 2));
  console.log('==================');

  return (
    <ScrollView style={[styles.container2, { backgroundColor }]}>
      <View>
        {allMediaFiles.length > 0 ? (
          <>
            <FlatList
              ref={flatListRef}
              data={allMediaFiles}
              renderItem={renderMediaItem}
              keyExtractor={(item) => item.id.toString()}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onViewableItemsChanged={onViewableItemsChanged}
              viewabilityConfig={viewabilityConfig}
              style={styles.carousel}
            />

            {/* ✅ Image Counter */}
            <View style={styles.imageCounter}>
              <Text style={styles.imageCounterText}>
                {currentImageIndex + 1}/{allMediaFiles.length}
              </Text>
            </View>
          </>
        ) : (
          <FastImage
            source={Images.Caves}
            style={styles.imageFastImg}
            resizeMode='contain'
          />
        )}

        {allMediaFiles.length > 1 && (
          <TouchableOpacity style={styles.optionsButton} onPress={() => setModalVisible(true)}>
            <Ionicons name="ellipsis-horizontal" size={24} color="white" />
          </TouchableOpacity>
        )}
      </View>
      <View
        style={styles.container3}
      >
        <View style={styles.Box}>

          <Text
            style={[styles.outDoor, { color }]}
            numberOfLines={2}
          >
            {isOutdoor ? typeLocation : propertyName}
          </Text>

          {!isOutdoor && (
            <View style={styles.nameSection}>
              <Text style={[styles.ownerText, { color }]} >Owner: </Text>
              <Text style={styles.name}>
                {firstName} {middleName} {lastName}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.ratingDiv}>
          <Text style={[styles.ratingText, { color }]}>Rating</Text>
          <View
            style={styles.averageRating}
          >
            <Text style={styles.averageRatingText}>
              {averageRating}⭐
            </Text>
          </View>
        </View>
      </View>

      <View style={[styles.container, { backgroundColor }]}>
        <View style={[styles.dateContainer, { borderColor }]}>
          {/* Check-IN Section */}
          <TouchableOpacity style={styles.dateBox} onPress={() => setShowStartPicker(true)}>
            <Text style={styles.label}>Select Start Date</Text>
            <View style={styles.inputBox}>
              <MaterialIcons name="calendar-month" size={16} color="black" />
              <Text style={styles.dateText}>{startDate.toDateString()}</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.separator} />

          {/* Check-OUT Section */}
          <TouchableOpacity style={styles.dateBox} onPress={() => setShowEndPicker(true)}>
            <Text style={styles.label}>Select End Date</Text>
            <View style={styles.inputBox}>
              <MaterialIcons name="calendar-month" size={16} color="black" />
              <Text style={styles.dateText}>{endDate.toDateString()}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {showStartPicker && (
          <DateTimePicker
            value={startDate}
            mode="date"
            display="default"
            onChange={(event, selectedDate) => {
              setShowStartPicker(false);
              if (selectedDate) {
                setStartDate(selectedDate);
                setEndDate(selectedDate);
                setShowEndPicker(true);
              }
            }}
          />
        )}

        {showEndPicker && (
          <DateTimePicker
            value={endDate}
            mode="date"
            display="default"
            minimumDate={startDate}
            onChange={(event, selectedDate) => {
              setShowEndPicker(false);
              if (selectedDate) setEndDate(selectedDate);
            }}
          />
        )}
        <TouchableOpacity
          onPress={handleSaveDates}
          disabled={isLoading}
          activeOpacity={0.7}
          style={[styles.saveTouch, isLoading ? styles.buttonLoading : styles.buttonIdle]}
        >
          <Text style={styles.loadingText}>
            {isLoading ? 'Saving...' : 'Save Availability Dates'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Property Info */}
      <View style={styles.propertyDiv}>
        <View style={styles.locationDiv}>
          <Text style={styles.locationText}>
            Location Type
          </Text>
        </View>

        {isOutdoor && locationLink && (
          <TouchableOpacity
            onPress={() => Linking.openURL(locationLink)}
            style={styles.viewLocationDiv}
          >
            <MaterialIcons name="link" size={16} color="#00A2E8" style={styles.linkIcon} />
            <Text style={styles.viewLocationText}>View Location</Text>
          </TouchableOpacity>
        )}

        {govtLicenseAndPermissions ? (
          <View
            style={styles.govtBox}
          >
            <Text
              style={styles.govtText}
            >
              Govt License & Permissions:
            </Text>
            <Text
              style={styles.govntPermissionText}
            >
              {govtLicenseAndPermissions}
            </Text>
          </View>
        ) : null}

        {!isOutdoor && (
          <View
            style={styles.subCategorySection}
          >
            <FastImage
              source={
                subCategoryImageUrl ? { uri: subCategoryImageUrl } : Images.Caves
              }
              style={styles.subCategoryImg}
            />
            <Text style={[styles.subCategoryText, { color }]}>{subCategoryName}</Text>
          </View>
        )}
      </View>
      <View style={styles.locationSection}>
        <MaterialIcons name="location-on" size={16} color="#4A80F0" />
        <Text style={[styles.locationText2, { color }]}>
          {location ? location.charAt(0).toUpperCase() + location.slice(1) : ''}
        </Text>
      </View>
      <View style={styles.sectionText}>
        <Section title="Describe Service" data={describeService} />
        <Section title="Facilities" data={facilities} />
        <Section title="Filming Requirements" data={filmingRequirements} />
        <Section title="Accessibility Requirements" data={accessibility} />
        <Section title="Pricing Requirements" data={pricing} />
        <Section title="Photo / Video" data={media} />
      </View>

      {/* Write Review Button */}
      <TouchableOpacity style={styles.containerforreview} onPress={openReviewModal}>
        <Text style={styles.heading}>Reviews</Text>
        <MaterialIcons name="chevron-right" size={20} color="white" />
      </TouchableOpacity>

      {/* Reviews Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeReviewModal}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <TouchableOpacity style={styles.modalCloseButton} onPress={closeReviewModal}>
              <Ionicons name="close" size={28} color="#999" />
            </TouchableOpacity>

            <FlatList
              ref={scrollViewRef}
              data={reviews}
              renderItem={renderReview}
              keyExtractor={item => item.id.toString()}
              ListHeaderComponent={
                <>
                  <RatingOverview reviewsData={reviewsData} ratingDistribution={ratingDistribution} renderStars={renderStars} />

                  <View style={styles.writeReviewContainer}>
                    <Text style={styles.modalTitle}>
                      {isEditing ? 'Edit Your Review' : 'Write a Review'}
                    </Text>

                    <View style={styles.ratingStarsContainer}>
                      {[1, 2, 3, 4, 5].map(star => (
                        <TouchableOpacity key={star} onPress={() => handleRating(star)}>
                          <Ionicons
                            name={star <= rating ? 'star' : 'star-outline'}
                            size={moderateScale(28)}
                            color={star <= rating ? '#FFD700' : '#D3D3D3'}
                            style={styles.starIcon}
                          />
                        </TouchableOpacity>
                      ))}
                    </View>

                    <TextInput
                      style={styles.textInput}
                      placeholder="Write your review..."
                      placeholderTextColor="#999"
                      multiline
                      value={reviewText}
                      onChangeText={setReviewText}
                    />

                    {isEditing && existingFiles.length > 0 && (
                      <View style={styles.existingFilesContainer}>
                        <Text style={styles.existingFilesLabel}>Current Images/Videos:</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                          {existingFiles.map((file, index) => (
                            <View key={index} style={styles.existingFileItem}>
                              <FastImage
                                source={{ uri: file.filePath }}
                                style={styles.existingFileThumbnail}
                              />
                              <TouchableOpacity
                                style={styles.removeExistingFileButton}
                                onPress={() => {
                                  const updated = existingFiles.filter((_, i) => i !== index);
                                  setExistingFiles(updated);
                                }}
                              >
                                <MaterialIcons name="times" size={12} color="#fff" />
                              </TouchableOpacity>
                            </View>
                          ))}
                        </ScrollView>
                      </View>
                    )}

                    <TouchableOpacity style={styles.imagePickerButton} onPress={handleImagePicker}>
                      <MaterialIcons name="image" size={20} color="#00A2E8" />
                      <Text style={styles.imagePickerText}>
                        Add Photos ({selectedImages.length}/5)
                      </Text>
                    </TouchableOpacity>

                    {selectedImages.length > 0 && (
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.imagePreviewContainer}
                      >
                        {selectedImages.map((image, index) => (
                          <View key={index} style={styles.imagePreviewWrapper}>
                            <Image source={{ uri: image.uri }} style={styles.previewImage} />
                            <TouchableOpacity
                              style={styles.removeImageButton}
                              onPress={() => {
                                setSelectedImages(prev => prev.filter((_, i) => i !== index));
                              }}
                            >
                              <Ionicons name="close-circle" size={24} color="#FF3B30" />
                            </TouchableOpacity>
                          </View>
                        ))}
                      </ScrollView>
                    )}

                    <TouchableOpacity
                      style={[styles.submitButton, { opacity: loadingReview ? styles.submitOpacityLow : styles.submitOpacityHigh }]}
                      onPress={submitReview}
                      disabled={loadingReview}
                    >
                      <Text style={styles.submitText}>
                        {isEditing ? 'Update Review' : 'Submit Review'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </>
              }
              contentContainerStyle={styles.listContainer}
            />
          </View>
        </View>
      </Modal>

      {/* Bottom Section */}
      {
        !isOutdoor && (
          <View style={styles.bottomContainer}>
            <View>
              <Text style={[styles.price, { color }]}>₹{priceCustomerPay}</Text>
              <Text style={styles.feeText}>+899 GST Including fees</Text>
            </View>
          </View>
        )
      }

      {/* Menu Modal for Edit/Delete */}
      <Modal
        visible={menuModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.menuModalOverlay}
          activeOpacity={1}
          onPress={() => setMenuModalVisible(false)}
        >
          <View style={styles.menuModalContent}>
            <TouchableOpacity
              style={styles.menuOption}
              onPress={() => {
                setMenuModalVisible(false);
                handleEditReview(selectedReviewMenu);
                setTimeout(() => {
                  scrollViewRef.current?.scrollToOffset({ offset: 0, animated: true });
                }, 300);
              }}
            >
              <MaterialIcons name="edit" size={20} color="#00A2E8" />
              <Text style={styles.menuOptionText}>Edit Review</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity
              style={styles.menuOption}
              onPress={() => {
                setMenuModalVisible(false);
                handleDeleteReview(selectedReviewMenu);
              }}
            >
              <MaterialIcons name="trash" size={20} color="#FF3B30" />
              <Text style={styles.menuOptionText2}>Delete Review</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </ScrollView >
  );
};
const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center',
  },
  container2: {
    flex: 1
  },
  imageFastImg: {
    height: 400
  },
  reviewCardDelete: {
    opacity: 0.5
  },
  saveTouch: {
    alignSelf: 'flex-end',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    top: 8,
  },
  loadingText: {
    color: '#fff',
    fontWeight: 'bold'
  },
  propertyDiv: {
    paddingHorizontal: 16
  },
  locationDiv: {
    marginTop: 8
  },
  locationText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00A2E8',
    padding: 11
  },
  viewLocationDiv: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8
  },
  linkIcon: {
    marginRight: 6
  },
  viewLocationText: {
    color: '#00A2E8',
    fontSize: 14
  },
  govtBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    flexWrap: 'wrap',
  },
  govtText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'black',
  },
  govntPermissionText: {
    fontSize: 16,
    marginLeft: 6,
    flexShrink: 1,
  },
  subCategorySection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
    justifyContent: 'flex-start',
  },
  subCategoryImg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 8,
  },
  subCategoryText: {
    fontSize: 18,
    fontWeight: '900'
  },
  locationSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16
  },
  locationText2: {
    marginLeft: 4,
    fontSize: 15,
    fontWeight: '700'
  },
  sectionText: {
    padding: 18
  },
  buttonLoading: {
    // backgroundColor: '#ccc',
    opacity: 0.7,
  },
  buttonIdle: {
    backgroundColor: '#00A2E8',
    opacity: 1,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 10,
    padding: 10,
  },
  ratingDiv: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  ratingText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  averageRating: {
    backgroundColor: 'black',
    borderRadius: 15,
    width: responsiveWidth(15),
    height: responsiveHeight(3),
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  averageRatingText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white'
  },
  starIcons: {
    marginHorizontal: 2
  },
  container3: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  Box: {
    flex: 1,
    paddingRight: 8
  },
  dateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  nameSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4
  },
  ownerText: {
    fontSize: 14,
    fontWeight: 'bold'
  },
  name: {
    fontSize: 14,
    color: '#00A2E8'
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ddd',
    padding: 8,
    borderRadius: 5,
  },
  separator: {
    height: 40,
    width: 1,
    backgroundColor: 'gray',
    marginHorizontal: 10,
  },
  dateText: {
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 5,
    color: 'gray',
  },
  optionsButton: {
    position: 'absolute',
    bottom: 10,
    left: '50%',
    transform: [{ translateX: -12 }],
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 10,
    borderRadius: 50,
  },
  bottomContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderTopWidth: 1,
    borderColor: 'lightgray',
  },
  outDoor: {
    fontSize: 22,
    fontWeight: 'bold',
    flexShrink: 1,
  },
  feeText: {
    fontSize: 10,
    color: '#00A2E8'
  },
  price: { fontSize: 18, fontWeight: 'bold', color: 'black', textAlign: 'center' },
  section: {
    marginBottom: 20,
    // backgroundColor: '#fff',
    borderRadius: 8,
    elevation: 1,
    padding: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00A2E8',
    marginVertical: 10,
    marginLeft: 6,
  },
  row: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingVertical: 10,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  icon: {
    marginRight: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  value: {
    fontSize: 14,
    // color: '#555',
    marginLeft: 24, // indent to align with icon
  },
  containerforreview: {
    backgroundColor: '#00a2e8',
    borderRadius: moderateScale(10),
    padding: scale(15),
    margin: scale(10),
    elevation: 3,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#000',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '95%',
    paddingTop: 15,
  },
  modalCloseButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    zIndex: 100,
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
  },
  listContainer: {
    paddingBottom: 30,
  },
  ratingOverview: {
    backgroundColor: '#1a1a1a',
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingLeft: {
    alignItems: 'center',
    marginRight: 24,
  },
  ratingScore: {
    color: '#fff',
    fontSize: 56,
    fontWeight: 'bold',
  },
  starsOverview: {
    flexDirection: 'row',
    marginVertical: 8,
  },
  reviewTotal: {
    color: '#999',
    fontSize: 15,
  },
  ratingRight: {
    flex: 1,
    justifyContent: 'center',
  },
  ratingBar: {
    marginVertical: 4,
  },
  barBackground: {
    height: 8,
    backgroundColor: '#333',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#FFA500',
    borderRadius: 4,
  },
  writeReviewContainer: {
    // backgroundColor: '#1a1a1a',
    padding: 20,
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  ratingStarsContainer: {
    flexDirection: 'row',
    marginBottom: 15,
    justifyContent: 'flex-start',
  },
  starIcon: {
    marginHorizontal: scale(4),
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#333',
    backgroundColor: '#0a0a0a',
    borderRadius: 8,
    minHeight: verticalScale(100),
    textAlignVertical: 'top',
    padding: scale(12),
    fontSize: moderateScale(14),
    color: '#fff',
    marginBottom: verticalScale(15),
  },
  submitButton: {
    backgroundColor: '#00A2E8',
    borderRadius: 12,
    paddingVertical: verticalScale(15),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    elevation: 3,
    shadowColor: '#00A2E8',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    marginTop: 8,
  },

  submitOpacityLow: {
    opacity: 0.6,
  },
  submitOpacityHigh: {
    opacity: 1,
  },
  submitText: {
    color: '#fff',
    fontSize: moderateScale(15),
    fontWeight: 'bold',
  },
  reviewCard: {
    backgroundColor: '#1a1a1a',
    marginBottom: 8,
    padding: 16,
    opacity: 0.5
  },
  reviewCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  userDetails: {
    flex: 1,
  },
  reviewUserName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  menuButton: {
    padding: 4,
  },
  ratingTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  starsRow: {
    flexDirection: 'row',
  },
  reviewTime: {
    color: '#999',
    fontSize: 13,
    marginLeft: 10,
  },
  reviewTextContent: {
    color: '#fff',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
  },
  imagesScrollView: {
    marginTop: 12,
    marginBottom: 12,
  },
  reviewImageItem: {
    width: 220,
    height: 180,
    borderRadius: 12,
    marginRight: 8,
  },
  imagePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F0F0',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#00A2E8',
    borderStyle: 'dashed',
  },
  imagePickerText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#00A2E8',
    fontWeight: '600',
  },
  imagePreviewContainer: {
    marginTop: 12,
    marginBottom: 8,
    paddingTop: 10
  },
  imagePreviewWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  previewImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  menuModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
  },
  menuModalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    width: '100%',
    overflow: 'hidden',
    elevation: 5,
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  menuOptionText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  menuOptionText2: {
    marginLeft: 12,
    fontSize: 16,
    color: '#FF3B30',
    fontWeight: '500',
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  existingFilesContainer: {
    marginBottom: 15,
    marginTop: 10,
  },
  existingFilesLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#fff',
  },
  existingFileItem: {
    marginRight: 10,
    position: 'relative',
  },
  existingFileThumbnail: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  removeExistingFileButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deletingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  deletingText: {
    color: '#fff',
    marginTop: 8,
    fontSize: 14,
    fontWeight: '600',
  },

  carousel: {
    height: 380,
  },
  carouselItem: {
    width: responsiveWidth(100),
    height: '100%',
    position: 'relative',
  },
  carouselImage: {
    width: '100%',
    height: '100%'
  },
  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  imageCounter: {
    position: 'absolute',
    top: 15,
    right: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  imageCounterText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
});
export default ShootingLocationUseridCardFullView;
