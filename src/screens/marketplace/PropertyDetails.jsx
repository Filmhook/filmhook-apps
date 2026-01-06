import React, { useState, useEffect, useRef, useContext } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  FlatList,
  Alert,
  ActivityIndicator,
  Pressable,
} from 'react-native';
// import Carousel from 'react-native-snap-carousel';
import { Dimensions } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import StepIndicator from 'react-native-step-indicator';
import { useDispatch, useSelector } from 'react-redux';
import { nextStep } from '../../state/redux/stepSlice'; // adjust path
import { setStep } from '../../state/redux/stepSlice';
import { useCallback } from 'react';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { ThemeContext } from '../../theme/ThemeProvider';
import { setEntireStepData } from '../../state/redux/formSlice'; // adjust path if needed
import Video from 'react-native-video';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import privateAPI from '../../api/privateAPI';
import axios from 'axios';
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
      <Text numberOfLines={2} style={[styles.label, isCurrent && styles.currentLabel]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};
const { width } = Dimensions.get('window');

const PropertyDetails = () => {
  const navigation = useNavigation();

  const propertyInfo = useSelector(state => state.form.propertyInfo);
  const describeService = useSelector(state => state.form.describeService);
  const facilities = useSelector(state => state.form.facilities);
  const filmingRequirements = useSelector(state => state.form.filmingRequirements);
  const accessibilityRequirements = useSelector(state => state.form.accessibilityRequirements);
  const pricingRequirements = useSelector(state => state.form.pricingRequirements);
  const photoVideoStep = useSelector(state => state.form.photoVideoStep);

  const images = photoVideoStep.selectedMedia?.map(file => ({ url: file.uri || file.url })) || [];

  const [modalVisible, setModalVisible] = useState(false);
  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector(state => state.step.currentStep);
  const { backgroundColor, color, borderColor } = useContext(ThemeContext);

  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(9)); // Reset step to 0 when this screen comes into focus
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
    dispatch(setStep(index));
    navigation.navigate(screens[index]);
  };
  const formState = useSelector(state => state.form);
  const [isLoading, setIsLoading] = useState(false);
  const handleSubmit = async () => {
    try {
      setIsLoading(true); // Show loading
      const storedUserId = await AsyncStorage.getItem('userId');
      const userId = storedUserId ? parseInt(storedUserId, 10) : null;
      if (!userId) throw new Error('User ID not found in AsyncStorage');

      const propertyDetails = {
        // Property Info
        firstName: formState.propertyInfo.firstName,
        middleName: formState.propertyInfo.middleName,
        lastName: formState.propertyInfo.lastName,
        dateOfBirth: formState.propertyInfo.dob,
        citizenship: formState.propertyInfo.citizenship,
        placeOfBirth: formState.propertyInfo.placeOfBirth,
        proofOfIdentity: formState.propertyInfo.proofOfIdentity,
        countryOfIssued: formState.propertyInfo.countryOfIssued,
        propertyName: formState.propertyInfo.propertyName,
        location: formState.propertyInfo.propertyAddress,
        industryId: formState.propertyInfo.industryId,

        // Describe Service
        numberOfPeopleAllowed: parseInt(formState.describeService.crewSize || 0),
        totalArea: formState.describeService.totalArea || '',
        selectedUnit: formState.describeService.selectedUnit || '',
        numberOfFloor: formState.describeService.numberOfFloor || '',
        ceilingHeight: formState.describeService.ceiling || '',
        outdoorFeatures: formState.describeService.selectedFeatures || [],
        architecturalStyle: formState.describeService.modernStyles || [],
        vintage: formState.describeService.vintageStyles || [],
        industrial: formState.describeService.industrialStyles || [],
        traditional: formState.describeService.traditionalStyles || [],
        numberOfRooms: formState.describeService.selectedNumber || '',
        // Facilities
        powerSupply: formState.facilities.powerSupply || '',
        airConditionAndHeating: formState.facilities.Conditioning || '',
        wifi: formState.facilities.Internet || '',
        numberOfWashrooms: parseInt(formState.facilities.numWashrooms || 0),
        bakupGeneratorsAndVoltage: formState.facilities.bakupGeneratorsAndVoltage || [],
        restrooms: Object.entries(formState.facilities.checkedItems || {})
          .filter(([_, v]) => v)
          .map(([k]) => k),
        waterSupply: formState.facilities.selectedWaterSupply || [],
        changingRooms: formState.facilities.selectedChangingRooms || [],
        kitchen: formState.facilities.selectedKitchen || [],
        furnitureAndProps: formState.facilities.selectedFurniture || [],
        neutralLightingConditions: formState.facilities.selectedNetural || [],
        artificialLightingAvailability: formState.facilities.selectedArtificial || [],
        parkingCapacity: formState.facilities.selectedCapacity || [],

        // Filming Requirements
        droneUsage: formState.filmingRequirements.droneUsage || '',
        firearms: formState.filmingRequirements.firearms || '',
        actionScenes: formState.filmingRequirements.actionScenes || '',
        security: formState.filmingRequirements.security || '',
        structuralModification: formState.filmingRequirements.structuralModification || [],
        temporary: formState.filmingRequirements.temporary || '',
        dressing: formState.filmingRequirements.dressing || '',
        permissions: formState.filmingRequirements.permissions || [],
        noiseRestrictions: formState.filmingRequirements.noiseRestrictions || [],
        shootingTiming: formState.filmingRequirements.shootingTiming || [],
        insuranceRequired: formState.filmingRequirements.insuranceRequired || [],
        legalAgreements: formState.filmingRequirements.legalAgreements || [],

        // Accessibility Requirements
        roadAccessAndCondition: formState.accessibilityRequirements.roadAccessAndCondition || [],
        publicTransport: formState.accessibilityRequirements.publicTransport || [],
        nearestAirportOrRailway: formState.accessibilityRequirements.nearestAirportOrRailway || [],
        accommodationNearby: formState.accessibilityRequirements.accommodationNearby || [],
        foodAndCatering: formState.accessibilityRequirements.foodAndCatering || [],
        emergencyServicesNearby: formState.accessibilityRequirements.emergencyServicesNearby || [],

        // Pricing Requirements
        rentalCost: formState.pricingRequirements.rentalCost || [],
        securityDeposit: formState.pricingRequirements.securityDeposit || [],
        additionalCharges: formState.pricingRequirements.additionalCharges || [],
        paymentModelsAccepted: formState.pricingRequirements.paymentModelsAccepted || [],
        cancellationPolicy: formState.pricingRequirements.cancellationPolicy || [],

        // Photo/Video Step
        description: formState.photoVideoStep.description,
        priceCustomerPay: parseFloat(formState.photoVideoStep.price || 0),
        discount20Percent: formState.photoVideoStep.discount20Percent,
        businessOwner: formState.photoVideoStep.businessOwner,
        highQualityPhotos: formState.photoVideoStep.highQualityPhotos || [],
        videoWalkthrough: formState.photoVideoStep.videoWalkthrough || [],

        // Business Information
        businessInformation: {
          businessLocation: formState.businessForm.location,
          businessType: formState.businessForm.selectedType,
          businessName: formState.businessForm.description,
          panOrGSTNumber: formState.businessForm.panOrGSTNumber || '',
          location: formState.businessForm.location,
          addressLine1: formState.businessForm.address1,
          addressLine2: formState.businessForm.address2,
          addressLine3: formState.businessForm.address3,
          state: formState.businessForm.state,
          postalCode: formState.businessForm.postalCode,
        },

        // Bank Details
        bankDetailsDTO: {
          ...formState.verifyBankDetails,
        },

        // Shooting Location Details
        subcategorySelectionDTO: {
          subcategoryId: formState.shootingLocationDetails.subcategoryId,
          entireProperty: formState.shootingLocationDetails.entireProperty,
          singleProperty: formState.shootingLocationDetails.singleProperty,
        },

        categoryId: formState.shootingLocation.categoryId,
        subCategoryId: formState.shootingLocationDetails.subcategoryId,
        typesId: formState.shootingLocationType.selectedTypeId,
        userId,
      };

      // Create FormData
      const formData = new FormData();

      formData.append('propertyDetails', {
        name: 'propertyDetails',
        type: 'application/json',
        string: JSON.stringify(propertyDetails),
      });
      console.log('Sending propertyDetails:', propertyDetails);

      // Append media files
      (formState.photoVideoStep.selectedMedia || []).forEach((file, index) => {
        if (!file?.uri || !file?.type) return;
        const extension = file.type.split('/')[1] || 'jpg';
        const fileName = file.name || `media_${index}.${extension}`;

        formData.append('images', {
          uri: Platform.OS === 'ios' ? file.uri.replace('file://', '') : file.uri,
          name: fileName,
          type: file.type,
        });
      });

      // Append government ID
      const doc = formState.propertyInfo.selectedDoc;
      if (doc?.uri && doc?.type) {
        formData.append('govermentId', {
          uri: Platform.OS === 'ios' ? doc.uri.replace('file://', '') : doc.uri,
          name: doc.name || 'gov_id.jpg',
          type: doc.type,
        });
      }

      // (Optional) Debug log
      formData._parts?.forEach(([key, value]) => {
        if (typeof value === 'object' && value?.uri) {
          console.log(`📦 File ${key}:`, value.uri);
        } else {
          console.log(`📌 Field ${key}:`, value);
        }
      });

      // Submit
      const response = await privateAPI.post(
        '/api/shooting-location/savePropertyDetails',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );

      console.log('✅ Success:', response.data);
      Alert.alert('Success', 'Property details uploaded successfully!', [
        {
          text: 'OK',
          onPress: () =>
            navigation.navigate('ShootingLocationList', {
              selectedIndIds: formState.propertyInfo.industryId,
            }),
        },
      ]);
    } catch (error) {
      console.error('❌ Submission failed:', error);

      if (error?.response) {
        const msg = error.response.data?.message || `Server Error: ${error.response.status}`;
        Alert.alert('Error', msg);
      } else if (error?.request) {
        Alert.alert('Error', 'No response from server. Please check your internet or try again.');
      } else {
        Alert.alert('Error', error.message || 'Unexpected error occurred.');
      }
    } finally {
      // ✅ This runs no matter what (success or error) ./gradlew assembeRelease
      setIsLoading(false);
    }
  };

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
      <ScrollView style={{ flex: 1, backgroundColor }}>
        {/* Image Slider */}
        <View>
          {/* <Carousel
            data={images}
            renderItem={({ item }) => {
              const isVideo = item.type === 'video' || item.url?.match(/\.(mp4|mov|mkv|webm)$/);

              return (
                <View style={{ width, height: 400 }}>
                  {isVideo ? (
                    <Video
                      source={{ uri: item.url }}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode="cover"
                      repeat
                      muted={false}
                      paused={false} // Auto play
                    />
                  ) : (
                    <Image
                      source={{ uri: item.url }}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode="cover"
                    />
                  )}
                </View>
              );
            }}
            sliderWidth={width}
            itemWidth={width}
            loop
            autoplay
          /> */}
          {/* Instagram-style Options Button */}
          <TouchableOpacity style={styles.optionsButton} onPress={() => setModalVisible(true)}>
            <Ionicons name="ellipsis-horizontal" size={24} color="white" />
          </TouchableOpacity>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Public Visible Details</Text>

          {/* Property Info */}
          {/* <View style={styles.infoRow}><Text style={styles.labelText}>Name:</Text><Text style={styles.valueText}>{propertyInfo.firstName} {propertyInfo.middleName} {propertyInfo.lastName}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>DOB:</Text><Text style={styles.valueText}>{propertyInfo.dob || 'N/A'}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Citizenship:</Text><Text style={styles.valueText}>{propertyInfo.citizenship}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Place of Birth:</Text><Text style={styles.valueText}>{propertyInfo.placeOfBirth}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Proof of Identity:</Text><Text style={styles.valueText}>{propertyInfo.proofOfIdentity}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Country of Issued:</Text><Text style={styles.valueText}>{propertyInfo.countryOfIssued}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Selected Document:</Text><Text style={styles.valueText}>{propertyInfo.selectedDoc?.name || 'N/A'}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Search Text:</Text><Text style={styles.valueText}>{propertyInfo.searchText}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Industry ID:</Text><Text style={styles.valueText}>{propertyInfo.industryId}</Text></View> */}
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Property:</Text>
            <Text style={styles.valueText}>{propertyInfo.propertyName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Address:</Text>
            <Text style={styles.valueText}>{propertyInfo.propertyAddress}</Text>
          </View>

          {/* <View style={styles.infoRow}>
            <Text style={styles.labelText}>Category ID:</Text>
            <Text style={styles.valueText}>
              {formState.shootingLocation.categoryId || 'N/A'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Subcategory ID:</Text>
            <Text style={styles.valueText}>
              {formState.shootingLocationDetails.subcategoryId || 'N/A'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Type ID:</Text>
            <Text style={styles.valueText}>
              {formState.shootingLocationType.selectedTypeId || 'N/A'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Entire Property:</Text>
            <Text style={styles.valueText}>
              {formState.shootingLocationDetails.entireProperty ? 'Yes' : 'No'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Single Property:</Text>
            <Text style={styles.valueText}>
              {formState.shootingLocationDetails.singleProperty ? 'Yes' : 'No'}
            </Text>
          </View> */}

          {/* Describe Service */}
          <Text style={styles.sectionSubTitle}>Describe Service</Text>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Crew Size:</Text>
            <Text style={styles.valueText}>{describeService.crewSize}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Total Area:</Text>
            <Text style={styles.valueText}>{describeService.totalArea}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Number of Floor:</Text>
            <Text style={styles.valueText}>{describeService.numberOfFloor}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Ceiling:</Text>
            <Text style={styles.valueText}>{describeService.ceiling}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Selected Unit:</Text>
            <Text style={styles.valueText}>{describeService.selectedUnit}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Features:</Text>
            <Text style={styles.valueText}>
              {(describeService.selectedFeatures || []).join(', ')}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Modern Styles:</Text>
            <Text style={styles.valueText}>{(describeService.modernStyles || []).join(', ')}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Vintage Styles:</Text>
            <Text style={styles.valueText}>{(describeService.vintageStyles || []).join(', ')}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Industrial Styles:</Text>
            <Text style={styles.valueText}>
              {(describeService.industrialStyles || []).join(', ')}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Traditional Styles:</Text>
            <Text style={styles.valueText}>
              {(describeService.traditionalStyles || []).join(', ')}
            </Text>
          </View>

          {/* Facilities */}
          <Text style={styles.sectionSubTitle}>Facilities</Text>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Power Supply:</Text>
            <Text style={styles.valueText}>{facilities.powerSupply}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Conditioning:</Text>
            <Text style={styles.valueText}>{facilities.Conditioning}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Internet:</Text>
            <Text style={styles.valueText}>{facilities.Internet}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Washrooms:</Text>
            <Text style={styles.valueText}>{facilities.numWashrooms}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Backup Generators and Voltage:</Text>
            <Text style={styles.valueText}>
              {(facilities.bakupGeneratorsAndVoltage || []).join(', ')}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Gender Specific:</Text>
            <Text style={styles.valueText}>
              {facilities.checkedItems.genderSpecific ? 'Yes' : 'No'}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Hygiene Status:</Text>
            <Text style={styles.valueText}>
              {facilities.checkedItems.hygieneStatus ? 'Yes' : 'No'}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Water Supply:</Text>
            <Text style={styles.valueText}>
              {(facilities.selectedWaterSupply || []).join(', ')}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Changing Rooms:</Text>
            <Text style={styles.valueText}>
              {(facilities.selectedChangingRooms || []).join(', ')}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Kitchen:</Text>
            <Text style={styles.valueText}>{(facilities.selectedKitchen || []).join(', ')}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Furniture:</Text>
            <Text style={styles.valueText}>{(facilities.selectedFurniture || []).join(', ')}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Neutral Lighting:</Text>
            <Text style={styles.valueText}>{(facilities.selectedNetural || []).join(', ')}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Artificial Lighting:</Text>
            <Text style={styles.valueText}>{(facilities.selectedArtificial || []).join(', ')}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Capacity:</Text>
            <Text style={styles.valueText}>{(facilities.selectedCapacity || []).join(', ')}</Text>
          </View>

          <Text style={styles.sectionSubTitle}>Filming Requirements</Text>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Drone Usage:</Text>
            <Text style={styles.valueText}>{filmingRequirements.droneUsage}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Firearms:</Text>
            <Text style={styles.valueText}>{filmingRequirements.firearms}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Action Scenes:</Text>
            <Text style={styles.valueText}>{filmingRequirements.actionScenes}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Security:</Text>
            <Text style={styles.valueText}>{filmingRequirements.security}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Structural Modification:</Text>
            <Text style={styles.valueText}>
              {(filmingRequirements.structuralModification || []).join(', ')}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Temporary:</Text>
            <Text style={styles.valueText}>{filmingRequirements.temporary}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Dressing:</Text>
            <Text style={styles.valueText}>{filmingRequirements.dressing}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Permissions:</Text>
            <Text style={styles.valueText}>
              {(filmingRequirements.permissions || []).join(', ')}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Noise Restrictions:</Text>
            <Text style={styles.valueText}>
              {(filmingRequirements.noiseRestrictions || []).join(', ')}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Shooting Timing:</Text>
            <Text style={styles.valueText}>
              {(filmingRequirements.shootingTiming || []).join(', ')}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Insurance Required:</Text>
            <Text style={styles.valueText}>
              {(filmingRequirements.insuranceRequired || []).join(', ')}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Legal Agreements:</Text>
            <Text style={styles.valueText}>
              {(filmingRequirements.legalAgreements || []).join(', ')}
            </Text>
          </View>

          <Text style={styles.sectionSubTitle}>Accessibility Requirements</Text>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Road Access and Condition:</Text>
            <Text style={styles.valueText}>
              {(accessibilityRequirements.roadAccessAndCondition || []).join(', ')}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Public Transport:</Text>
            <Text style={styles.valueText}>
              {(accessibilityRequirements.publicTransport || []).join(', ')}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Nearest Airport or Railway:</Text>
            <Text style={styles.valueText}>
              {(accessibilityRequirements.nearestAirportOrRailway || []).join(', ')}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Accommodation Nearby:</Text>
            <Text style={styles.valueText}>
              {(accessibilityRequirements.accommodationNearby || []).join(', ')}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Food and Catering:</Text>
            <Text style={styles.valueText}>
              {(accessibilityRequirements.foodAndCatering || []).join(', ')}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Emergency Services Nearby:</Text>
            <Text style={styles.valueText}>
              {(accessibilityRequirements.emergencyServicesNearby || []).join(', ')}
            </Text>
          </View>
          <Text style={styles.sectionSubTitle}>Pricing Requirements</Text>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Rental Cost:</Text>
            <Text style={styles.valueText}>
              {(pricingRequirements.rentalCost || []).join(', ')}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Security Deposit:</Text>
            <Text style={styles.valueText}>
              {(pricingRequirements.securityDeposit || []).join(', ')}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Additional Charges:</Text>
            <Text style={styles.valueText}>
              {(pricingRequirements.additionalCharges || []).join(', ')}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Payment Models Accepted:</Text>
            <Text style={styles.valueText}>
              {(pricingRequirements.paymentModelsAccepted || []).join(', ')}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Cancellation Policy:</Text>
            <Text style={styles.valueText}>
              {(pricingRequirements.cancellationPolicy || []).join(', ')}
            </Text>
          </View>

          {/* Photo & Video Step */}
          <Text style={styles.sectionSubTitle}>Photo & Video</Text>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Description:</Text>
            <Text style={styles.valueText}>{photoVideoStep.description}</Text>
          </View>
          {/* <View style={styles.infoRow}><Text style={styles.labelText}>Price:</Text><Text style={styles.valueText}>₹{photoVideoStep.price}</Text></View> */}
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Discount 20%:</Text>
            <Text style={styles.valueText}>{photoVideoStep.discount20Percent ? 'Yes' : 'No'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Business Owner:</Text>
            <Text style={styles.valueText}>{photoVideoStep.businessOwner ? 'Yes' : 'No'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={{ color: 'black', fontWeight: '600' }}>High Quality Photos:</Text>
            <Text style={{ color: 'black' }}>
              {(photoVideoStep.highQualityPhotos || []).join(', ')}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Video Walkthrough:</Text>
            <Text style={styles.valueText}>
              {(photoVideoStep.videoWalkthrough || []).join(', ')}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end', // aligns to the right
              marginTop: 12,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                backgroundColor: '#000',
                borderRadius: 12,
                overflow: 'hidden',
              }}
            >
              {/* Left column: Book / Now */}
              <View
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderRightWidth: 1,
                  borderRightColor: '#333',
                }}
              >
                <Text
                  style={{
                    color: '#fff',
                    fontSize: 16,
                    fontWeight: 'bold',
                  }}
                >
                  Book
                </Text>
                <Text
                  style={{
                    color: '#fff',
                    fontSize: 16,
                    fontWeight: 'bold',
                  }}
                >
                  Now
                </Text>
              </View>

              {/* Right column: Price & GST */}
              <View
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 14,
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{
                    color: '#fff',
                    fontSize: 16,
                    fontWeight: 'bold',
                  }}
                >
                  Rs.{photoVideoStep?.price || '0'}/-
                </Text>
                <Text
                  style={{
                    color: '#fff',
                    fontSize: 12,
                    marginTop: 2,
                  }}
                >
                  + Rs.899 GST tax fee
                </Text>
              </View>
            </View>
          </View>
        </View>
        {isLoading && <ActivityIndicator size="large" color="#00A2E8" style={{ marginTop: 10 }} />}
        {/* <View style={styles.bottomContainer}>
          <TouchableOpacity style={styles.bookNowButton} onPress={handleSubmit}>
            <Text style={styles.bookNowText}>Post</Text>
          </TouchableOpacity>
          <View>
            <Text style={[styles.price, { color }]}>₹{photoVideoStep.price || '0'}</Text>
            <Text style={{ fontSize: 10, color: '#00A2E8' }}>+ GST Including fees</Text>
          </View>
        </View> */}
        <Pressable
          style={{
            backgroundColor: '#00A2E8',
            margin: 10,
            borderRadius: 8,
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onPress={handleSubmit}
        >
          <Text
            style={{
              color: '#fff',
              fontSize: 12,
              textAlign: 'center',
            }}
          >
            This information is visible only to you and your referrals. It will not be visible to
            the public.
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 10,
    padding: 10,
  },
  dateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: 'gray',
    marginBottom: 5,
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
  sectionContainer: {
    padding: 16,
    backgroundColor: '#fff',
    margin: 10,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 6,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
    color: '#1A1A1A',
    textAlign: 'center',
  },
  sectionSubTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 12,
    color: '#333',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingBottom: 6,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    paddingBottom: 6,
  },
  labelText: {
    fontWeight: '600',
    color: 'black',
    flex: 1,
    fontSize: 14,
  },

  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
    textAlign: 'center',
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
  label: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 4,
  },
  currentLabel: {
    color: '#00A2E8',
    fontWeight: 'bold',
  },
  valueText: {
    color: 'black',
  },
});

export default PropertyDetails;
