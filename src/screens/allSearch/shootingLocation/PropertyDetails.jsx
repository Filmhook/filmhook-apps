import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, FlatList, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
// import FileViewer from 'react-native-file-viewer';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import RNFS from "react-native-fs";
// import Carousel from 'react-native-snap-carousel';
import { useDispatch, useSelector } from 'react-redux';
import privateAPI from '../../../api/privateAPI';
import { resetForm } from '../../../state/redux/formSlice';
import { resetStep, setStep } from '../../../state/redux/stepSlice';
import { ThemeContext } from '../../../theme/ThemeProvider';

const labels = [

  "Property Information",
  "Property Overview Tab",
  "Facilities & Amenities",
  "Shoot Conditions & Rules",
  "Pricing & Payment Terms",
  "Payout Account Details",
  "Completion Confirmed"
];

const screenWidth = Dimensions.get('window').width;
const STEP_WIDTH = 100; // Approximate width per step (adjust as needed
const StepItem = ({ label, index, isCurrent, isFinished, isLast, onPress }) => {
  return (
    <TouchableOpacity style={styles.stepItem} onPress={() => onPress(index)}>
      <View style={styles.stepWrapper}>
        <View style={[
          styles.circle,
          isFinished && styles.finishedCircle,
          isCurrent && styles.currentCircle,
        ]}>
          <Text style={styles.circleText}>
            {isFinished ? '✓' : index + 1}
          </Text>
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

  const navigation = useNavigation()

  const propertyInfo = useSelector(state => state.form.propertyInfo);
  const describeService = useSelector(state => state.form.describeService);
  const facilities = useSelector(state => state.form.facilities);
  const filmingRequirements = useSelector(state => state.form.filmingRequirements);
  const accessibilityRequirements = useSelector(state => state.form.accessibilityRequirements);
  const pricingRequirements = useSelector(state => state.form.pricingRequirements);
  const [selectedMedia, setSelectedMedia] = useState([]);
  console.log("facilities.selectedNetural",propertyInfo.description)
  const extractPdfFile = (fileObj) => {
    if (!fileObj) return null;

    // Case 1: fileObj is the correct file
    if (fileObj.name && fileObj.uri) return fileObj;

    // Case 2: nested recursion (your case)
    if (fileObj.file) return extractPdfFile(fileObj.file);

    return null;
  };
  const pdf1 = extractPdfFile(filmingRequirements.insurance?.["Property Damage"]?.file);
  const pdf2 = extractPdfFile(filmingRequirements.insurance?.["Crew Accident Liability"]?.file);

  const openDocument = async (fileObj) => {
    if (!fileObj?.uri) {
      Alert.alert("No File", "Document not available.");
      return;
    }

    try {
      let uri = fileObj.uri;

      // If content:// → must convert to file://
      if (uri.startsWith("content://")) {
        const dest = `${RNFS.CachesDirectoryPath}/${Date.now()}_${fileObj.name}`;
        await RNFS.copyFile(uri, dest);
        uri = "file://" + dest;
      }

      // await FileViewer.open(uri);

    } catch (err) {
      console.log("Open PDF error:", err);
      Alert.alert("Cannot open file", err.message);
    }
  };


  const mediaFromRedux = useSelector(state => state.form.propertyInfo.media);
  async function convertContentUri(uri) {
    if (!uri.startsWith("content://")) return uri;

    const destPath = `${RNFS.CachesDirectoryPath}/${Date.now()}.jpg`;

    try {
      await RNFS.copyFile(uri, destPath);
      return "file://" + destPath;
    } catch (e) {
      console.log("URI convert fail:", e);
      return uri;
    }
  }


  useFocusEffect(
    useCallback(async () => {
      let media = [];

      for (let file of mediaFromRedux || []) {
        const fixedUri = await convertContentUri(file.uri || file.url);

        media.push({
          ...file,
          uri: fixedUri,
        });
      }

      setSelectedMedia(media);
    }, [mediaFromRedux])
  );



  // Use local state for image zoom or preview
  const images = selectedMedia.map(item => ({
    url: item.uri || item.url,
  }));

  console.log("images", images)

  const [modalVisible, setModalVisible] = useState(false);
  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector((state) => state.step.currentStep);
  const { backgroundColor, } = useContext(ThemeContext)

  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(6));

    }, [dispatch])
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
    'Pricing',
    'VerifyBankDetailsScreen',
    'PropertyDetails',
  ];

  const handleStepPress = (index) => {
    dispatch(setStep(index));
    navigation.navigate(screens[index]);
  };
  const formState = useSelector(state => state.form);
  console.log("formState.propertyInfo.industryId", formState.propertyInfo.industryId)
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      setIsLoading(true); // Show loading
      const storedUserId = await AsyncStorage.getItem('userId');
      const userId = storedUserId ? parseInt(storedUserId, 10) : null;
      if (!userId) throw new Error('User ID not found in AsyncStorage');

      const availableDates = [...(formState.filmingRequirements.availableDates || [])]
        .sort((a, b) => new Date(a) - new Date(b));

      const availabilityStartDate =
        availableDates.length ? availableDates[0] : null;

      const availabilityEndDate =
        availableDates.length ? availableDates[availableDates.length - 1] : null;

      const pausedDates = formState.filmingRequirements.pauseDates || [];
console.log("formState.facilities.selectedNetural",formState.facilities.selectedNeutral)
      const propertyDetails = {
        fullName: formState.propertyInfo.firstName,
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
        idNumber: formState.propertyInfo.number,
        description: formState.propertyInfo.description,
        numberOfPeopleAllowed: formState.describeService.crewSize || '',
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
        bakupGenerators: formState.facilities.Generators || '',
        restrooms: Object.entries(formState.facilities.checkedItems || {})
          .filter(([_, v]) => v)
          .map(([k]) => k),
        waterSupply: formState.facilities.selectedWaterSupply || [],
        changingRooms: formState.facilities.selectedChangingRooms || [],
        kitchen: formState.facilities.selectedKitchen || [],
        furnitureAndProps: formState.facilities.selectedFurniture || [],
        neutralLightingConditions: formState.facilities.selectedNeutral || [],
        artificialLightingAvailability: formState.facilities.selectedArtificial || [],
        parkingCapacity: formState.facilities.selectedCapacity || [],
        genderSpecific: formState.facilities.GenderSpecific || [],
        hygienStatus: formState.facilities.HygieneStatus || [],
        voltageCapacity: formState.facilities.VoltageCapacity || [],
        ownerPermission: formState.filmingRequirements.ownerPermission || '',
        localAuthorities: formState.filmingRequirements.localAuthorities || '',
        governmentPermission: formState.filmingRequirements.government || '',
        additionalChargesForOverTime: formState.pricingRequirements.hourRate || '',
        droneUsage: formState.filmingRequirements.droneUsage || '',
        firearms: formState.filmingRequirements.firearms || '',
        actionScenes: formState.filmingRequirements.actionScenes || '',
        security: formState.filmingRequirements.security || '',
        structuralModification: formState.filmingRequirements.structuralModification || [],
        temporary: formState.filmingRequirements.temporary?.value,
        dressing: formState.filmingRequirements.dressing?.value,
        permissions: formState.filmingRequirements.permissions || [],
        noiseRestrictions: formState.filmingRequirements.noiseRestrictions || [],
        shootingTiming: formState.filmingRequirements.shootingTiming || [],
        legalAgreements: formState.filmingRequirements.legalAgreements || [],
        propertyDamageDescription:
          formState.filmingRequirements.insurance?.["Property Damage"]?.description || "",
        crewAccidentLiabilityDescription:
          formState.filmingRequirements.insurance?.["Crew Accident Liability"]?.description || "",

        insuranceRequired: Object.keys(formState.filmingRequirements.insurance || {}),
        businessOwner: formState.pricingRequirements.isBusiness,
        typeLocation: formState.pricingRequirements.location,
        businessInformation: {
          businessName: formState.pricingRequirements.description,
          businessType: formState.pricingRequirements.selectedType,
          businessLocation: formState.pricingRequirements.location,
          panOrGSTNumber: formState.pricingRequirements.panOrGSTNumber,
          addressLine1: formState.pricingRequirements.businessAddress.address1,
          addressLine2: formState.pricingRequirements.businessAddress.address2,
          addressLine3: formState.pricingRequirements.businessAddress.address3,
          state: formState.pricingRequirements.businessAddress.state,
          postalCode: formState.pricingRequirements.businessAddress.postalCode,
        },
        // Bank Details
        bankDetailsDTO: {
          ...formState.verifyBankDetails
        },

        // Shooting Location Details
        subcategorySelectionDTO: {
          subcategoryId: formState.shootingLocationDetails.subcategoryId,

          // NEW FIELD — from pricingRequirements
          entireProperty: formState.pricingRequirements.entireProperty,
          singleProperty: formState.pricingRequirements.singleProperty,

          // ENTIRE PROPERTY PRICES
          entireDayPropertyPrice: formState.pricingRequirements.perDayPrice || 0,
          entireNightPropertyPrice: formState.pricingRequirements.perNightPrice || 0,
          entireFullDayPropertyPrice: formState.pricingRequirements.fullDayPrice || 0,

          // SINGLE PROPERTY PRICES
          singleDayPropertyPrice: formState.pricingRequirements.spPerDayPrice || 0,
          singleNightPropertyPrice: formState.pricingRequirements.spPerNightPrice || 0,
          singleFullDayPropertyPrice: formState.pricingRequirements.spFullDayPrice || 0,

          // ENTIRE PROPERTY DISCOUNTS (%)
          entirePropertyDayDiscountPercent:
            formState.pricingRequirements.perDayDiscountValue || 0,

          entirePropertyNightDiscountPercent:
            formState.pricingRequirements.perNightDiscountValue || 0,

          entirePropertyFullDayDiscountPercent:
            formState.pricingRequirements.fullDayDiscountValue || 0,

          // SINGLE PROPERTY DISCOUNTS (%)
          singlePropertyDayDiscountPercent:
            formState.pricingRequirements.spPerDayDiscountValue || 0,

          singlePropertyNightDiscountPercent:
            formState.pricingRequirements.spPerNightDiscountValue || 0,

          singlePropertyFullDayDiscountPercent:
            formState.pricingRequirements.spFullDayDiscountValue || 0,
        },

        categoryId: formState.shootingLocation.categoryId,
        subCategoryId: formState.shootingLocationDetails.subcategoryId,
        typesId: formState.shootingLocationType.selectedTypeId,
        availabilityStartDate,
        availabilityEndDate,
        pausedDates,
        userId,
        locationLink: formState.propertyInfo.map,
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
      (formState.propertyInfo.media || []).forEach((file, index) => {
        if (!file?.uri || !file?.type) return;
        const extension = file.type.split('/')[1] || 'jpg';
        const fileName = file.name || `media_${index}.${extension}`;

        formData.append('images', {
          uri: Platform.OS === 'ios' ? file.uri.replace('file://', '') : file.uri,
          name: fileName,
          type: file.type,
        });
      });
      const fixUri = (u) => Platform.OS === "ios" ? u.replace("file://", "") : u;

      // 1️⃣ SELF OWNED PROPERTY DOCUMENT
      const selfOwned = formState.filmingRequirements.selfOwnedPropertyDocument;
      if (selfOwned?.uri) {
        formData.append("selfOwnedPropertyDocument", {
          uri: fixUri(selfOwned.uri),
          name: selfOwned.name,
          type: selfOwned.type || "application/pdf",
        });
      }

      // 2️⃣ OWNER PERMITTED DOCUMENT
      const ownerPermitted = formState.filmingRequirements.ownerDoc;
      if (ownerPermitted?.uri) {
        formData.append("ownerPermittedDocument", {
          uri: fixUri(ownerPermitted.uri),
          name: ownerPermitted.name,
          type: ownerPermitted.type || "application/pdf",
        });
      }

      // 3️⃣ MORTGAGE PROPERTY DOCUMENT
      const mortgage = formState.filmingRequirements.mortgageDoc;
      if (mortgage?.uri) {
        formData.append("mortgagePropertyDocument", {
          uri: fixUri(mortgage.uri),
          name: mortgage.name,
          type: mortgage.type || "application/pdf",
        });
      }

      // 4️⃣ PROPERTY DAMAGE
      const propertyDamage = formState.filmingRequirements.insurance?.["Property Damage"]?.file;
      if (propertyDamage?.uri) {
        formData.append("propertyDamageDocument", {
          uri: fixUri(propertyDamage.uri),
          name: propertyDamage.name,
          type: propertyDamage.type || "application/pdf",
        });
      }

      // 5️⃣ CREW ACCIDENT
      const crewAccident = formState.filmingRequirements.insurance?.["Crew Accident Liability"]?.file;
      if (crewAccident?.uri) {
        formData.append("crewAccidentDocument", {
          uri: fixUri(crewAccident.uri),
          name: crewAccident.name,
          type: crewAccident.type || "application/pdf",
        });
      }

      const front = formState.propertyInfo.idCardDocs?.front;
      const back = formState.propertyInfo.idCardDocs?.back;

      if (front?.uri) {
        formData.append("govermentId", {
          uri: fixUri(front.uri),
          name: front.name || "gov_id_front.jpg",
          type: front.type || "application/pdf",
        });
      }

      if (back?.uri) {
        formData.append("govermentId", {
          uri: fixUri(back.uri),
          name: back.name || "gov_id_back.jpg",
          type: back.type || "application/pdf",
        });
      }
      formData._parts?.forEach(([key, value]) => {
        if (typeof value === 'object' && value?.uri) {
          console.log(`📦 File ${key}:`, value.uri);
        } else {
          console.log(`📌 Field ${key}:`, value);
        }
      });

      const response = await privateAPI.post(
        '/api/shooting-location/savePropertyDetails',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      dispatch(resetForm());
      dispatch(resetStep());
      console.log('✅ Success:', response.data);
      Alert.alert('Success', 'Property details uploaded successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.navigate('ShootingLocationPage', {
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

    }
    finally {
      setIsLoading(false);
    }
  };

  const [selectedPricingTab, setSelectedPricingTab] = useState(
    pricingRequirements.entireProperty ? "entire" : "single"
  );

  const PricingRow = ({ label, hours, discount, value }) => (
    <View style={styles.priceRow}>
      <Text style={styles.priceLabel}>{label}</Text>
      <Text style={styles.priceDiscount}>{hours}</Text>
      <Text style={styles.priceDiscount}>{discount ? `${discount}%` : "-"}</Text>
      <Text style={styles.priceValue}>₹ {value || "0"}</Text>
    </View>
  );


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
              const isVideo =
                item.type?.includes("video") ||
                item.url?.match(/\.(mp4|mov|mkv|webm)$/);


              return (
                <View style={{ width, height: 250 }}>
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
          <TouchableOpacity
            style={styles.optionsButton}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="ellipsis-horizontal" size={24} color="white" />
          </TouchableOpacity>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Public Visible Details</Text>
          <View style={styles.infoRow}><Text style={styles.labelText}>Property Name:</Text><Text style={styles.valueText}>{propertyInfo.propertyName}</Text></View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Property Link:</Text>

            <TouchableOpacity
              onPress={() => {
                if (propertyInfo.map) {
                  // Ensure link has https://
                  const url = propertyInfo.map.startsWith("http")
                    ? propertyInfo.map
                    : `https://${propertyInfo.map}`;

                  Linking.openURL(url).catch(err =>
                    console.log("Failed to open URL:", err)
                  );
                }
              }}
            >
              <Text style={[styles.valueText, { color: "blue", textDecorationLine: "underline" }]}>
                {propertyInfo.map}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Address:</Text><Text style={styles.valueText}>{propertyInfo.propertyAddress}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Description:</Text><Text style={styles.valueText}>{propertyInfo.description}</Text></View>
          {/* Describe Service */}
          <Text style={styles.sectionSubTitle}>Describe Service</Text>
          <View style={styles.infoRow}><Text style={styles.labelText}>No of People:</Text><Text style={styles.valueText}>{describeService.crewSize}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Total Area:</Text><Text style={styles.valueText}>{describeService.totalArea}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Number of Floor:</Text><Text style={styles.valueText}>{describeService.numberOfFloor}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Number of Rooms:</Text><Text style={styles.valueText}>{describeService.selectedNumber}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Number of Rooms:</Text><Text style={styles.valueText}>{describeService.selectedNumber}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Ceiling Height:</Text><Text style={styles.valueText}>{describeService.ceiling}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Selected Unit:</Text><Text style={styles.valueText}>{describeService.selectedUnit}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Outdoor Features:</Text><Text style={styles.valueText}>{(describeService.selectedFeatures || []).join(', ')}</Text></View>
          <Text style={styles.sectionSubTitle}>Architectural Style</Text>
          <View style={styles.infoRow}><Text style={styles.labelText}>Modern Styles:</Text><Text style={styles.valueText}>{(describeService.modernStyles || []).join(', ')}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Vintage Styles:</Text><Text style={styles.valueText}>{(describeService.vintageStyles || []).join(', ')}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Industrial Styles:</Text><Text style={styles.valueText}>{(describeService.industrialStyles || []).join(', ')}</Text></View>

          {/* Facilities */}
          <Text style={styles.sectionSubTitle}>Facilities & Amenities</Text>
          <View style={styles.infoRow}><Text style={styles.labelText}>Power Supply:</Text><Text style={styles.valueText}>{facilities.powerSupply}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Air Conditioning & Heating:</Text><Text style={styles.valueText}>{facilities.Conditioning}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Wifi & Internet Access:</Text><Text style={styles.valueText}>{facilities.Internet}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Restrooms:</Text><Text style={styles.valueText}>{facilities.numWashrooms}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Backup Generators:</Text><Text style={styles.valueText}>{facilities.Generators}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Gender Specific:</Text><Text style={styles.valueText}>{(facilities.GenderSpecific || []).join(', ')}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Hygiene Status:</Text><Text style={styles.valueText}>{(facilities.HygieneStatus || []).join(', ')}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Voltage Capacity:</Text><Text style={styles.valueText}>{(facilities.VoltageCapacity || []).join(', ')}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Water Supply:</Text><Text style={styles.valueText}>{(facilities.selectedWaterSupply || []).join(', ')}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Changing/Makeup Rooms:</Text><Text style={styles.valueText}>{(facilities.selectedChangingRooms || []).join(', ')}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Kitchen Availability:</Text><Text style={styles.valueText}>{(facilities.selectedKitchen || []).join(', ')}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Neutral Lighting Conditions:</Text><Text style={styles.valueText}>{(facilities.selectedNeutral || []).join(', ')}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Artificial Lighting Availability:</Text><Text style={styles.valueText}>{(facilities.selectedArtificial || []).join(', ')}</Text></View>
          <View style={styles.infoRow}><Text style={styles.labelText}>Parking Capacity:</Text><Text style={styles.valueText}>{(facilities.selectedCapacity || []).join(', ')}</Text></View>

          <Text style={styles.sectionSubTitle}>Filming Requirements</Text>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Drone Usage:</Text>
            <Text style={styles.valueText}>{filmingRequirements.droneUsage}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Firearms Scenes:</Text>
            <Text style={styles.valueText}>{filmingRequirements.firearms}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Stunt/Action Scene Permission:</Text>
            <Text style={styles.valueText}>{filmingRequirements.actionScenes}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Temporary Construction:</Text>
            <Text style={styles.valueText}>{filmingRequirements.temporary?.value || ''}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Set Dressing Allowed:</Text>
            <Text style={styles.valueText}>{filmingRequirements.dressing?.value || ''}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Local Authorities:</Text>
            <Text style={styles.valueText}>{filmingRequirements.localAuthorities}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Government:</Text>
            <Text style={styles.valueText}>{filmingRequirements.government}</Text>
          </View>

          {/* SELF OWNED PROPERTY */}
          <View style={styles.requirementRow}>
            <Text style={styles.requirementLabel}>Self Owned Property:</Text>

            {filmingRequirements.ownerPermission === "Self Owned Property" &&
              filmingRequirements.selfOwnedPropertyDocument ? (
              <TouchableOpacity
                onPress={() =>
                  openDocument(filmingRequirements.selfOwnedPropertyDocument)
                }
                style={styles.requirementDocIcon}
              >
                <Ionicons
                  name="document-text-outline"
                  size={22}
                  color="#e53935"
                />
              </TouchableOpacity>
            ) : (
              <Text style={styles.requirementNA}>N/A</Text>
            )}
          </View>

          {/* RENTAL PROPERTY */}
          <View style={styles.requirementRow}>
            <Text style={styles.requirementLabel}>Rental Property:</Text>

            {filmingRequirements.ownerPermission === "Rental Property" ? (
              <View style={styles.requirementDocGroup}>
                {filmingRequirements.ownerDoc && (
                  <TouchableOpacity
                    onPress={() => openDocument(filmingRequirements.ownerDoc)}
                    style={styles.requirementDocIcon}
                  >
                    <Ionicons
                      name="document-text-outline"
                      size={22}
                      color="#e53935"
                    />
                  </TouchableOpacity>
                )}

                {filmingRequirements.mortgageDoc && (
                  <TouchableOpacity
                    onPress={() => openDocument(filmingRequirements.mortgageDoc)}
                    style={styles.requirementDocIcon}
                  >
                    <Ionicons
                      name="document-text-outline"
                      size={22}
                      color="#e53935"
                    />
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <Text style={styles.requirementNA}>N/A</Text>
            )}
          </View>

          {/* PROPERTY DAMAGE */}
          <View style={styles.requirementRow}>
            <Text style={styles.requirementLabel}>Property Damage:</Text>

            {pdf1 ? (
              <TouchableOpacity
                onPress={() => openDocument(pdf1)}
                style={styles.requirementDocIcon}
              >
                <Ionicons
                  name="document-text-outline"
                  size={22}
                  color="#e53935"
                />
              </TouchableOpacity>
            ) : (
              <Text style={styles.requirementNA}>N/A</Text>
            )}
          </View>

          {/* CREW ACCIDENT LIABILITY */}
          <View style={styles.requirementRow}>
            <Text style={styles.requirementLabel}>Crew Accident Liability:</Text>

            {pdf2 ? (
              <TouchableOpacity
                onPress={() => openDocument(pdf2)}
                style={styles.requirementDocIcon}
              >
                <Ionicons
                  name="document-text-outline"
                  size={22}
                  color="#e53935"
                />
              </TouchableOpacity>
            ) : (
              <Text style={styles.requirementNA}>N/A</Text>
            )}
          </View>

          <Text style={styles.sectionSubTitle}>Pricing Requirements</Text>

          <View style={styles.infoRow}>
            <Text style={styles.labelText}>Additional Charges:</Text>
            <Text style={styles.valueText}>{pricingRequirements.hourRate}</Text>
          </View>
          <View style={styles.pricingCard}>

            {/* Header */}
            <View style={styles.pricingHeader}>
              <Text style={styles.pricingTitle}>Pricing Details</Text>
            </View>

            <View style={styles.tabContainer}>
              {/* ENTIRE TAB */}
              <TouchableOpacity
                disabled={!pricingRequirements.entireProperty}
                style={[
                  styles.tabButton,
                  !pricingRequirements.entireProperty && { opacity: 0.4 },
                  selectedPricingTab === "entire" && styles.activeTab
                ]}
                onPress={() => pricingRequirements.entireProperty && setSelectedPricingTab("entire")}
              >
                <Text
                  style={[
                    styles.tabText,
                    selectedPricingTab === "entire" && styles.activeTabText
                  ]}
                >
                  Entire Property
                </Text>
              </TouchableOpacity>

              {/* SINGLE TAB */}
              <TouchableOpacity
                disabled={!pricingRequirements.singleProperty}
                style={[
                  styles.tabButton,
                  !pricingRequirements.singleProperty && { opacity: 0.4 },
                  selectedPricingTab === "single" && styles.activeTab
                ]}
                onPress={() => pricingRequirements.singleProperty && setSelectedPricingTab("single")}
              >
                <Text
                  style={[
                    styles.tabText,
                    selectedPricingTab === "single" && styles.activeTabText
                  ]}
                >
                  Single Property
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.priceContent}>

              {/* ⭐ ADD HEADER HERE */}
              <View style={styles.priceHeaderRow}>
                <Text style={styles.priceHeaderLabel}>Shift</Text>
                <Text style={styles.priceHeaderLabelhr}>Hrs</Text>
                <Text style={styles.priceHeaderDiscount}>Discount</Text>
                <Text style={styles.priceHeaderRate}>Rate</Text>
              </View>

              {/* ENTIRE PROPERTY PRICES */}
              {selectedPricingTab === "entire" && pricingRequirements.entireProperty && (
                <>
                  <PricingRow
                    label="Day (6AM - 6 PM)"
                    hours="12"
                    discount={pricingRequirements.perDayDiscount ? pricingRequirements.perDayDiscountValue : null}
                    value={pricingRequirements.perDayPrice}
                  />

                  <PricingRow
                    label="Night (6PM - 6 AM)"
                    hours="12"
                    discount={pricingRequirements.perNightDiscount ? pricingRequirements.perNightDiscountValue : null}
                    value={pricingRequirements.perNightPrice}
                  />

                  <PricingRow
                    label="Full Day (12AM - 11:59PM)"
                    hours="24"
                    discount={pricingRequirements.fullDayDiscount ? pricingRequirements.fullDayDiscountValue : null}
                    value={pricingRequirements.fullDayPrice}
                  />
                </>
              )}

              {/* SINGLE PROPERTY PRICES */}
              {selectedPricingTab === "single" && pricingRequirements.singleProperty && (
                <>
                  <PricingRow
                    label="Day (6AM - 6 PM)"
                    hours="12"
                    discount={pricingRequirements.spPerDayDiscount ? pricingRequirements.spPerDayDiscountValue : null}
                    value={pricingRequirements.spPerDayPrice}
                  />

                  <PricingRow
                    label="Night (6PM - 6 AM)"
                    hours="12"
                    discount={pricingRequirements.spPerNightDiscount ? pricingRequirements.spPerNightDiscountValue : null}
                    value={pricingRequirements.spPerNightPrice}
                  />

                  <PricingRow
                    label="Full Day (12AM - 11:59PM)"
                    hours="24"
                    discount={pricingRequirements.spFullDayDiscount ? pricingRequirements.spFullDayDiscountValue : null}
                    value={pricingRequirements.spFullDayPrice}
                  />
                </>
              )}

            </View>
          </View>


        </View>
        {isLoading && <ActivityIndicator size="large" color="#00A2E8" style={{ marginTop: 10 }} />}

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
              fontSize: 14,
              textAlign: 'center',
              fontWeight: "800"
            }}
          >
            Go Live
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
    color: '#00a2e8',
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
    fontSize: 14,
    width: 120
  },
  requirementRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    paddingBottom: 6,

  },

  requirementLabel: {
    width: 150,
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },

  requirementDocIcon: {
    paddingHorizontal: 12,
    paddingTop: 2,
  },

  requirementDocGroup: {
    flexDirection: "row",
    gap: 12,
  },

  requirementNA: {
    fontSize: 13,
    color: "#999",
    paddingHorizontal: 12,
  },

  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
    textAlign: "center"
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
    color: "black",
    width: 200
  },
  stactural: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginVertical: 8,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  labelLeft: {
    width: 140,
    fontWeight: '600',
    color: 'black',
    fontSize: 14,
  },

  valueRight: {
    flex: 1,
    flexWrap: 'wrap',
    color: 'black',
    fontSize: 14,
  },
  pricingCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginVertical: 16,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  pricingHeader: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  pricingTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
  },

  discountTag: {
    backgroundColor: "#28C76F",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    paddingRight: 10
  },
  discountText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#E8E8E8",
    borderRadius: 10,
    padding: 4,
    marginTop: 12,
  },

  tabButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },

  activeTab: {
    backgroundColor: "#00A2E8",
  },

  tabText: {
    color: "#000",
    fontWeight: "600",
    fontSize: 14,
  },

  activeTabText: {
    color: "#fff",
  },
  priceContent: {
    marginTop: 14,
  },
  priceHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#e6e6e6",
    paddingBottom: 8,
    marginTop: 14,
  },
  priceHeaderLabel: {
    flex: 1,
    fontWeight: "700",
    color: "#000",
    fontSize: 12,
  },
  priceHeaderLabelhr: {
    fontWeight: "700",
    color: "#000",
    fontSize: 12,
    paddingRight: 23
  },
  priceHeaderDiscount: {
    width: 70,
    textAlign: "center",
    fontWeight: "700",
    color: "#000",
    fontSize: 12,
  },

  priceHeaderRate: {
    width: 70,
    textAlign: "right",
    fontWeight: "700",
    color: "#000",
    fontSize: 12,
  },
  priceRow: {
    flexDirection: "row",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f1f1",
  },
  priceLabel: {
    flex: 1,
    fontSize: 10,
    color: "#000",
    fontWeight: "700"
  },

  priceDiscount: {
    width: 70,
    textAlign: "center",
    fontWeight: "600",
    color: "#000",
    fontSize: 10,
  },

  priceValue: {
    width: 70,
    textAlign: "right",
    fontWeight: "600",
    fontSize: 12,
    color: "#000",
  },
  rowContainer: {
    flexDirection: 'row',
    // justifyContent: 'flex-end',
    alignItems: 'flex-start',
    marginVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    paddingBottom: 6,

  },

  rowLabel: {
    fontWeight: '600',
    color: 'black',
    fontSize: 14,
    width: 120,
  },

  rowValueGroup: {
    flexDirection: "column",
    alignItems: "flex-start",
    maxWidth: 200,
    paddingLeft: 41
  },

  documentLink: {
    color: "blue",
    textDecorationLine: "underline",
    marginBottom: 4,
  },

  rowValue: {
    color: "black",
    maxWidth: 200,
  },

});

export default PropertyDetails;