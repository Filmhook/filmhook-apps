import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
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
import { Calendar } from 'react-native-calendars';
import FastImage from '@d11/react-native-fast-image';
import { launchImageLibrary } from 'react-native-image-picker';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { FontAwesome5 } from '@react-native-vector-icons/fontawesome5';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import MaterialIcons from '@react-native-vector-icons/material-design-icons';
import Video from 'react-native-video';
import { Images } from '../../constants/assetsImports';
import { shootingLocationServices } from '../../../src/hooks/services';
import { getUserId } from '../../../src/utils/utils';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';

// const { width } = Dimensions.get('window');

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

const ShootingLocationCardFullView = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { locationDetails } = route.params;
  const {
    imageUrls,
    propertyName,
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
    availabilityDates = [],
  } = locationDetails;

  const [checkInDate, setCheckInDate] = useState(null);
  const [checkOutDate, setCheckOutDate] = useState(null);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showCheckOut, setShowCheckOut] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const [selectedReviewMenu, setSelectedReviewMenu] = useState(null);
  const [menuModalVisible, setMenuModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [existingFiles, setExistingFiles] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [deletingReviewId, setDeletingReviewId] = useState(null);
  const [deletedFileIds, setDeletedFileIds] = useState([]);

  const scrollViewRef = useRef(null);

  const openReviewModal = () => {
    setModalVisible(true);
  };

  // const closeReviewModal = () => {
  //   setIsEditing(false);
  //   setEditingReviewId(null);
  //   setExistingFiles([]);
  //   setRating(0);
  //   setReviewText('');
  //   setSelectedImages([]);
  //   setDeletedFileIds([]);
  // };

  useEffect(() => {
    const getCurrentUser = async () => {
      const userId = await AsyncStorage.getItem('userId');
      setCurrentUserId(userId ? parseInt(userId, 10) : null);
    };
    getCurrentUser();
  }, []);

  useEffect(() => {
    if (availabilityStartDate && availabilityEndDate) {
      setCheckInDate(new Date(availabilityStartDate));
      setCheckOutDate(new Date(availabilityEndDate));
    }
  }, [availabilityStartDate, availabilityEndDate]);

  const [loading, setLoading] = useState(false);
  const generateTransactionId = () => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000000);
    return `TXN${timestamp}${random}`;
  };
  const [totalAmount, setTotalAmount] = useState(0);

  const handleBookingPayment = async () => {
    try {
      setLoading(true);
      const storedUserId = await AsyncStorage.getItem('userId');
      const userId = storedUserId ? parseInt(storedUserId, 10) : null;

      if (!userId) {
        console.warn('User ID not found in AsyncStorage');
        return;
      }

      const firstname = await AsyncStorage.getItem('username');
      const email = await AsyncStorage.getItem('mail');
      const phone = await AsyncStorage.getItem('mobileNumber');

      if (!firstname || !email || !phone) {
        throw new Error('Missing user contact information.');
      }

      const formattedCheckIn = checkInDate ? checkInDate.toISOString().split('T')[0] : null;
      const formattedCheckOut = checkOutDate ? checkOutDate.toISOString().split('T')[0] : null;

      if (!formattedCheckIn || !formattedCheckOut) {
        Alert.alert('Please select both Check-In and Check-Out dates.');
        return;
      }

      const createBookingPayload = {
        propertyId: id,
        clientId: userId,
        shootStartDate: formattedCheckIn,
        shootEndDate: formattedCheckOut,
        bookingMessage: "We'd like to film a short scene in the garden area.",
      };

      const createResponse = await privateAPI.post('/api/booking/create', createBookingPayload);
      console.log('Booking created:', createResponse.data);

      const bookingId = createResponse.data.data?.bookingId;
      if (!bookingId) {
        throw new Error('Booking ID not returned from create API.');
      }

      const txnid = generateTransactionId();

      const baseAmount = parseFloat(createResponse.data.data?.totalAmount);
      setTotalAmount(baseAmount);
      if (isNaN(baseAmount)) {
        throw new Error('Invalid totalAmount from booking response.');
      }
      const productinfo = 'Shooting Location Booking';

      const savePaymentPayload = {
        bookingId: bookingId,
        txnid,
        amount: baseAmount,
        productinfo,
        firstname,
        email,
        phone,
      };

      const paymentResponse = await privateAPI.post('/api/booking/savePayment', savePaymentPayload);
      console.log('Payment saved:', paymentResponse.data);

      const response = await privateAPI.post('/payment/generateHash', {
        txnid,
        amount: baseAmount.toString(),
        productinfo,
        firstname,
        email,
      });

      const hash = response.data.hash;

      if (!hash) {
        throw new Error('Hash not returned from savePayment API.');
      }

      navigation.navigate('PaymentScreen', {
        txnid,
        amount: savePaymentPayload.amount,
        firstname: savePaymentPayload.firstname,
        email: savePaymentPayload.email,
        phone: savePaymentPayload.phone,
        hash,
        productinfo,
      });
    } catch (error) {
      console.error('Booking/payment failed:', error);
      if (error.response) {
        console.log('Server response:', error.response.data);
      }
      Alert.alert('Error', 'There was a problem processing your booking.');
    } finally {
      setLoading(false);
    }
  };

  const [reviews, setReviews] = useState(locationDetails.reviews || []);
  const availabilityStartDate = availabilityDates[0]?.startDate || null;
  const availabilityEndDate = availabilityDates[0]?.endDate || null;

  const formatDate = dateString => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const subCategoryImageUrl = locationDetails.subCategoryImageUrl;
  const isOutdoor = locationDetails?.type === 'Outdoor Shooting Location';

  const imagesArray = imageUrls ? (Array.isArray(imageUrls) ? imageUrls : [imageUrls]) : [];

  // let propertyTypeLabel = '';

  // if (locationDetails.entireProperty && locationDetails.singleProperty) {
  //   propertyTypeLabel = 'Entire Property & Single Property';
  // } else if (locationDetails.entireProperty) {
  //   propertyTypeLabel = 'Entire Property';
  // } else if (locationDetails.singleProperty) {
  //   propertyTypeLabel = 'Single Property';
  // } else {
  //   propertyTypeLabel = 'N/A';
  // }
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

  const [availableDates, setAvailableDates] = useState([]);

  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        const res = await privateAPI.get(`/api/booking/availability/${id}`);
        if (res.data.status === 1) {
          setAvailableDates(res.data.data);
        }
      } catch (error) {
        console.error('Error fetching availability:', error);
      }
    };

    fetchAvailability();
  }, [id]);

  const markedDates = useMemo(() => {
    if (availableDates.length === 0) return {};
    return availableDates.reduce((acc, date) => {
      acc[date] = {
        selected: true,
        selectedColor: '#4CAF50',
        selectedTextColor: '#fff',
      };
      return acc;
    }, {});
  }, [availableDates]);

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

    try {
      setLoadingReview(true);
      const formData = new FormData();

      formData.append('propertyId', id);
      formData.append('userId', userId);
      formData.append('rating', rating);
      formData.append('reviewText', reviewText);

      if (isEditing) {
        formData.append('reviewId', editingReviewId);

        // Send the file paths that should be kept
        const existingFilePaths = existingFiles.map(f => f.filePath);
        formData.append('existingFiles', JSON.stringify(existingFilePaths));

        // ✅ NEW: Send the IDs of files that should be deleted
        if (deletedFileIds.length > 0) {
          deletedFileIds.forEach(fileId => {
            formData.append('deletedFileIds', fileId);
          });
        }

        // Add only NEW images
        selectedImages.forEach((file, index) => {
          formData.append('files', {
            uri: file.uri,
            type: file.type,
            name: file.fileName || `file${index}.${file.type.split('/')[1]}`,
          });
        });
      } else {
        // For new reviews, just add selected images
        selectedImages.forEach((file, index) => {
          formData.append('files', {
            uri: file.uri,
            type: file.type,
            name: file.fileName || `file${index}.${file.type.split('/')[1]}`,
          });
        });
      }

      const endpoint = isEditing
        ? 'api/shooting-location/updateReview'
        : 'api/shooting-location/review';

      await privateAPI({
        method: isEditing ? 'PUT' : 'POST',
        url: endpoint,
        data: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      Alert.alert(
        'Success',
        isEditing ? 'Review updated successfully!' : 'Review submitted successfully!',
      );

      // Reset all states
      setRating(0);
      setReviewText('');
      setSelectedImages([]);
      setIsEditing(false);
      setEditingReviewId(null);
      setExistingFiles([]);
      setDeletedFileIds([]);
      await fetchReviews();
    } catch (error) {
      console.error('Error submitting review:', error);
      if (error.response) {
        console.log('Server response:', error.response.data);
      }
      Alert.alert('Error', 'Failed to submit review. Please try again.');
    } finally {
      setLoadingReview(false);
    }
  };

  // Fixed handleEditReview function
  const handleEditReview = reviewId => {
    const reviewToEdit = reviews.find(r => r.id === reviewId);
    if (reviewToEdit) {
      setRating(reviewToEdit.rating);
      setReviewText(reviewToEdit.reviewText);
      setExistingFiles(reviewToEdit.files ? [...reviewToEdit.files] : []);
      setSelectedImages([]);
      setDeletedFileIds([]);
      setIsEditing(true);
      setEditingReviewId(reviewId);
      openReviewModal();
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

          // Start loading
          setDeletingReviewId(reviewId);

          // Store original reviews for rollback
          const originalReviews = [...reviews];

          // Optimistically update UI
          const updatedReviews = reviews.filter(r => r.id !== reviewId);
          setReviews(updatedReviews);
          try {
            await privateAPI.delete(
              `/api/shooting-location/deleteReview?reviewId=${reviewId}&userId=${userId}`,
            );
            console.log(reviewId, userId, 'Deleted successfully');

            ToastAndroid.show('Review deleted successfully', ToastAndroid.SHORT);
            // Refresh to get updated stats
            await fetchReviews();
          } catch (error) {
            console.error('Error deleting review:', error);

            // Rollback on error
            setReviews(originalReviews);

            Alert.alert('Error', 'Failed to delete review. Please try again.');
          } finally {
            // Stop loading
            setDeletingReviewId(null);
          }
        },
      },
    ]);
  };

  // const { width } = useWindowDimensions();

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
        <FontAwesome
          key={i}
          name={iconName}
          size={size}
          style={styles.starts}
          color="#FFD700"
        />,
      );
    }
    return stars;
  };

  const [showControls, setShowControls] = useState(false);
  const [paused, setPaused] = useState(false);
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
      <View style={[styles.reviewCard, isDeleting && styles.reviewCard2]}>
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

  return (
    <ScrollView style={[styles.container2, backgroundColor]}>
      {/* Image/Video Carousel Section - Keeping your existing code */}
      <View>
        {imagesArray.length > 1 ?
          null : imagesArray[0]?.toLowerCase().endsWith('.webm') ? (
            <View style={styles.videoContainer}>
              <Video
                style={styles.video}
                source={{ uri: imagesArray[0] }}
                resizeMode="cover"
                repeat
                muted={false}
                controls={false}
                paused={paused}
                onPress={() => setShowControls(!showControls)}
              />

              {showControls && (
                <View style={styles.customControls}>
                  <TouchableOpacity onPress={() => setPaused(!paused)} style={styles.playButton}>
                    <FontAwesome5 name={paused ? 'play' : 'pause'} size={30} color="white" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ) : (
            <FastImage
              source={{ uri: imagesArray[0] }}
              style={styles.videoImages}
              resizeMode={FastImage.resizeMode.cover}
            />
          )}

        {imagesArray.length > 1 && (
          <TouchableOpacity style={styles.optionsButton} onPress={() => setModalVisible(true)}>
            <Ionicons name="ellipsis-horizontal" size={24} color="white" />
          </TouchableOpacity>
        )}
      </View>

      {/* Property Info Section - Keeping your existing code */}
      <View
        style={styles.propertyInfoBox}
      >
        <View style={styles.propertyInfoBox2}>
          <Text
            style={[styles.propertyName, color]}
            numberOfLines={2}
          >
            {isOutdoor ? typeLocation : propertyName}
          </Text>

          {!isOutdoor && (
            <View style={styles.outDoorSection}>
              <Text style={[styles.ownerText, color]}>Owner: </Text>
              <Text style={styles.name}>
                {firstName} {middleName} {lastName}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.ratingBox}>
          <Text style={[styles.ratingText, color]}>Rating</Text>
          <View
            style={styles.starDiv}
          >
            <Text style={styles.starText2}>⭐</Text>
          </View>
        </View>
      </View>

      {/* Availability Section - Keeping your existing code */}
      {
        !isOutdoor && (
          <View style={styles.outDoorDiv}>
            <Text
              style={styles.shootingLocationText}
            >
              Shooting Location Availability
            </Text>
            <Text
              style={styles.startDate}
            >
              Start Date: {formatDate(availabilityStartDate)}
            </Text>
            <Text
              style={styles.startDate}
            >
              End Date: {formatDate(availabilityEndDate)}
            </Text>
          </View>
        )
      }

      {/* Date Selection - Keeping your existing code */}
      {
        !isOutdoor && (
          <View style={[styles.container2, { backgroundColor }]}>
            <View style={[styles.dateContainer, { borderColor }]}>
              <TouchableOpacity style={styles.dateBox} onPress={() => setShowCheckIn(true)}>
                <Text style={styles.label}>Check-IN</Text>
                <View style={styles.inputBox}>
                  <FontAwesome5 name="calendar" size={16} color="black" />
                  <Text style={styles.dateText}>
                    {checkInDate ? ` ${checkInDate.toDateString()}` : 'Select Check-IN'}
                  </Text>
                </View>
              </TouchableOpacity>

              <View style={styles.separator} />

              <TouchableOpacity style={styles.dateBox} onPress={() => setShowCheckOut(true)}>
                <Text style={styles.label}>Check-OUT</Text>
                <View style={styles.inputBox}>
                  <FontAwesome5 name="calendar" size={16} color="black" />
                  <Text style={styles.dateText}>
                    {checkOutDate ? ` ${checkOutDate.toDateString()}` : 'Select Check-OUT'}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            <Modal
              visible={showCheckIn}
              transparent
              animationType="slide"
              onRequestClose={() => setShowCheckIn(false)}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  <Calendar
                    markedDates={markedDates}
                    onDayPress={day => {
                      const dateStr = day.dateString;
                      if (availableDates.includes(dateStr)) {
                        setCheckInDate(new Date(dateStr));
                        setShowCheckIn(false);
                        if (checkOutDate && new Date(dateStr) > checkOutDate) {
                          setCheckOutDate(new Date(dateStr));
                        }
                      } else {
                        Alert.alert(
                          'Information',
                          'The shooting location availability has not been updated by the owner yet.',
                        );
                      }
                    }}
                  />
                  <TouchableOpacity onPress={() => setShowCheckIn(false)} style={styles.closeButton}>
                    <Text style={styles.closeButtonText}>Close</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>

            <Modal
              visible={showCheckOut}
              transparent
              animationType="slide"
              onRequestClose={() => setShowCheckOut(false)}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  <Calendar
                    markedDates={markedDates}
                    minDate={checkInDate ? checkInDate.toISOString().split('T')[0] : undefined}
                    onDayPress={day => {
                      const dateStr = day.dateString;
                      if (availableDates.includes(dateStr)) {
                        setCheckOutDate(new Date(dateStr));
                        setShowCheckOut(false);
                      } else {
                        Alert.alert('Unavailable', 'This date is already booked.');
                      }
                    }}
                  />
                  <TouchableOpacity onPress={() => setShowCheckOut(false)} style={styles.closeButton}>
                    <Text style={styles.closeButtonText}>Close</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
          </View>
        )
      }

      {/* Property Details - Keeping your existing code */}
      <View style={styles.propertyDetailsBox}>
        <View style={styles.locationBox}>
          <Text style={styles.locationText}>
            Location Type
          </Text>
        </View>

        {isOutdoor && locationLink && (
          <TouchableOpacity
            onPress={() => Linking.openURL(locationLink)}
            style={styles.outdoorTouch}
          >
            <FontAwesome5 name="link" size={16} color="#00A2E8" style={styles.locationIcon} />
            <Text style={styles.viewLocationText}>View Location</Text>
          </TouchableOpacity>
        )}

        {govtLicenseAndPermissions ? (
          <View
            style={styles.licenseContainer}
          >
            <Text
              style={styles.licenseText}
            >
              Govt License & Permissions:
            </Text>
            <Text
              style={styles.licenseText2}
            >
              {govtLicenseAndPermissions}
            </Text>
          </View>
        ) : null}

        {!isOutdoor && (
          <View
            style={styles.outdoorBox}
          >
            <FastImage
              source={subCategoryImageUrl ? { uri: subCategoryImageUrl } : Images.Caves}
              style={styles.fastImg}
            />

            <Text style={[styles.subCategoryName, color]}>{subCategoryName}</Text>
          </View>
        )}
      </View>

      <View style={styles.locationOn}>
        <MaterialIcons name="location-on" size={16} color="#4A80F0" />
        <Text style={styles.location}>
          {location ? location.charAt(0).toUpperCase() + location.slice(1) : ''}
        </Text>
      </View>

      {/* Sections - Keeping your existing code */}
      <View style={styles.sectionBox}>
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
        <FontAwesome5 name="chevron-right" size={20} color="white" />
      </TouchableOpacity>

      {/* Reviews Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setModalVisible(false)}
            >
              <Ionicons name="close" size={28} color="#999" />
            </TouchableOpacity>

            <FlatList
              ref={scrollViewRef}
              data={reviews}
              renderItem={renderReview}
              keyExtractor={item => item.id.toString()}
              ListHeaderComponent={
                <>
                  <RatingOverviewComponent reviewsData={reviewsData} renderStars={renderStars} ratingDistribution={ratingDistribution} />

                  <View style={styles.writeReviewContainer}>
                    <Text style={styles.modalTitle}>
                      {isEditing ? 'Edit Your Review' : 'Write a Review'}
                    </Text>

                    <View style={styles.ratingStarsContainer}>
                      {[1, 2, 3, 4, 5].map(star => (
                        <TouchableOpacity key={star} onPress={() => handleRating(star)}>
                          <FontAwesome
                            name={star <= rating ? 'star' : 'star-o'}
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
                                  // ✅ NEW: Track the deleted file ID
                                  if (file.id) {
                                    setDeletedFileIds(prev => [...prev, file.id]);
                                  }
                                  // Remove from existing files display
                                  const updated = existingFiles.filter((_, i) => i !== index);
                                  setExistingFiles(updated);
                                }}
                              >
                                <FontAwesome5 name="times" size={12} color="#fff" />
                              </TouchableOpacity>
                            </View>
                          ))}
                        </ScrollView>
                      </View>
                    )}

                    <TouchableOpacity style={styles.imagePickerButton} onPress={handleImagePicker}>
                      <FontAwesome5 name="image" size={20} color="#00A2E8" />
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

                    <TouchableOpacity style={styles.submitButton} onPress={submitReview}>
                      <Text style={styles.submitText}>
                        {loadingReview && (
                          <>
                            <ActivityIndicator color="white" />{' '}
                          </>
                        )}

                        {isEditing
                          ? loadingReview
                            ? 'Updating...'
                            : 'Update Review'
                          : loadingReview
                            ? 'Submitting...'
                            : 'Submit Review'}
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

      {/* Bottom Booking Section */}
      {
        !isOutdoor && (
          <View style={styles.bottomContainer}>
            <View>
              <Text style={[styles.price, { color }]}>₹{totalAmount || priceCustomerPay}</Text>
              <Text style={styles.taxText}>+18% Tax</Text>
            </View>
            <TouchableOpacity
              style={styles.bookNowButton}
              onPress={handleBookingPayment}
              disabled={loading}
            >
              <Text style={styles.bookNowText}>{loading ? 'Processing...' : 'Book Now!'}</Text>
            </TouchableOpacity>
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
              <FontAwesome5 name="edit" size={20} color="#00A2E8" />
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
              <FontAwesome5 name="trash" size={20} color="#FF3B30" />
              <Text style={styles.menuOptionText}>Delete Review</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </ScrollView >
  );
};

const styles = StyleSheet.create({
  container2: {
    flex: 1
  },
  videoContainer: {
    position: 'relative'
  },
  video: {
    height: 250
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 10,
    padding: 10,
  },
  shootingLocationText: {
    color: '#333',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  startDate: {
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  locationIcon: {
    marginRight: 6
  },
  licenseContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    flexWrap: 'wrap',
  },
  licenseText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'black',
  },
  licenseText2: {
    fontSize: 16,
    marginLeft: 6,
    flexShrink: 1,
  },
  outdoorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
    justifyContent: 'flex-start',
  },
  fastImg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 8,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ddd',
    padding: 8,
    borderRadius: 5,
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  subCategoryName: {
    fontSize: 18,
    fontWeight: '900'
  },
  locationOn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16
  },
  ratingText: {
    fontSize: 16,
    fontWeight: 'bold'
  },
  starDiv: {
    backgroundColor: 'black',
    borderRadius: 15,
    width: responsiveWidth(15),
    height: responsiveHeight(3),
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  starText2: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white'
  },
  outDoorDiv: {
    paddingHorizontal: 16
  },
  separator: {
    height: 40,
    width: 1,
    backgroundColor: 'gray',
    marginHorizontal: 10,
  },
  taxText: {
    fontSize: 15,
    color: '#00A2E8'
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
  bookNowButton: {
    backgroundColor: 'black',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  bookNowText: {
    color: 'white',
    fontWeight: 'bold',
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'black',
    textAlign: 'center',
  },
  section: {
    marginBottom: 20,
    backgroundColor: '#fff',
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
    color: '#333',
  },
  value: {
    fontSize: 14,
    color: '#555',
    marginLeft: 24,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '90%',
    elevation: 5,
  },
  closeButton: {
    marginTop: 10,
    alignSelf: 'flex-end',
  },
  propertyDetailsBox: {
    paddingHorizontal: 16
  },
  locationBox: {
    marginTop: 8
  },
  locationText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00A2E8',
    padding: 11
  },
  outdoorTouch: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8
  },
  viewLocationText: {
    color: '#00A2E8',
    fontSize: 14
  },
  closeButtonText: {
    color: '#007BFF',
    fontWeight: 'bold',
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
  customControls: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingVertical: 10,
  },
  videoImages: {
    height: 250
  },
  playButton: {
    padding: 15,
  },
  name: {
    fontSize: 14,
    color: '#00A2E8'
  },
  ownerText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  location: {
    fontSize: 14,
    color: '#555',
    marginLeft: 4
  },
  sectionBox: {
    padding: 18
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
    backgroundColor: '#1a1a1a',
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
  submitText: {
    color: '#fff',
    fontSize: moderateScale(15),
    fontWeight: 'bold',
  },
  reviewCard: {
    backgroundColor: '#1a1a1a',
    marginBottom: 8,
    padding: 16,
  },
  reviewCard2: {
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
  starts: {
    marginHorizontal: 2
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
  propertyInfoBox: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  propertyInfoBox2: {
    flex: 1,
    paddingRight: 8
  },
  propertyName: {
    fontSize: 22,
    fontWeight: 'bold',
    flexShrink: 1,
  },
  outDoorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4
  },
});

const RatingOverviewComponent = ({ reviewsData, renderStars, ratingDistribution }) => (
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

export default ShootingLocationCardFullView;
