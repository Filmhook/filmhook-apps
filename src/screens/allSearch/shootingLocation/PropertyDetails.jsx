import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, FlatList, Image, Linking, StyleSheet } from 'react-native';
import FileViewer from 'react-native-file-viewer';
import RNFS from "react-native-fs";
import Carousel from 'react-native-reanimated-carousel';
import Toast from 'react-native-toast-message';
import Video from 'react-native-video';
import { useDispatch, useSelector } from 'react-redux';
import privateAPI from '../../../api/privateAPI';
import { Pressable, ScrollView, Text, TouchableOpacity, View } from '../../../components/themed';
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

const PricingRow = ({ label, hours, discount, value }) => (
  <View style={styles.priceRow}>
    <Text style={styles.priceLabel}>{label}</Text>
    <Text style={styles.priceDiscount}>{hours}</Text>
    <Text style={styles.priceDiscount}>{discount ? `${discount}%` : "-"}</Text>
    <Text style={styles.priceValue}>₹ {value || "0"}</Text>
  </View>
);



const PropertyDetails = () => {

  const navigation = useNavigation()

  const propertyInfo = useSelector(state => state.form.propertyInfo || {});
  console.log("Property Info: ", propertyInfo)
  const describeService = useSelector(state => state.form.describeService);
  const facilities = useSelector(state => state.form.facilities);
  const filmingRequirements = useSelector(state => state.form.filmingRequirements);

  // const accessibilityRequirements = useSelector(state => state.form.accessibilityRequirements);
  const pricingRequirements = useSelector(state => state.form.pricingRequirements);
  console.log("filmingRequirements ==========", filmingRequirements)
  const [selectedMedia, setSelectedMedia] = useState([]);
  console.log("facilities.selectedNetural", propertyInfo.description)
  const extractPdfFile = (fileObj) => {
    if (!fileObj) return null;

    // Case 1: fileObj is the correct file
    if (fileObj.name && fileObj.uri) return fileObj;

    // Case 2: nested recursion (your case)
    if (fileObj.file) return extractPdfFile(fileObj.file);

    return null;
  };
  const propertyDamage = Object.entries(filmingRequirements?.insurance || {})
    .find(([key]) => key.includes("Property Damage"))?.[1]?.file;

  const crewAccident = Object.entries(filmingRequirements?.insurance || {})
    .find(([key]) => key.includes("Crew Accident Liability"))?.[1]?.file;

  const openDocument = async (fileObj) => {
    if (!fileObj?.uri) {
      Alert.alert("No File", "Document not available.");
      return;
    }

    try {
      let uri = fileObj.uri;

      if (uri.startsWith("content://")) {
        const dest = `${RNFS.CachesDirectoryPath}/${Date.now()}_${fileObj.name}`;
        await RNFS.copyFile(uri, dest);
        uri = "file://" + dest;
      }

      await FileViewer.open(uri);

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

  // ✅ Merge into one
  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(6));

      const convertMedia = async () => {
        let media = [];
        for (let file of mediaFromRedux || []) {
          const fixedUri = await convertContentUri(file.uri || file.url);
          media.push({ ...file, uri: fixedUri });
        }
        setSelectedMedia(media);
      };

      convertMedia();
    }, [dispatch, mediaFromRedux])
  );

  const images = selectedMedia.map(item => ({
    url: item.uri || item.url,
  }));

  console.log("images", images)


  const [, setModalVisible] = useState(false);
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

  const maxCompleted = useSelector((state) => state.step.maxCompletedStep);

  const handleStepPress = (index) => {
    if (index > maxCompleted) {
      Toast.show({
        type: "info",
        text1: `You can only access steps 0 to ${maxCompleted}.`,
        position: "bottom",
      });
      return;
    }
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
      console.log("userId =============",)

      const availableDates = [...(formState.filmingRequirements.availableDates || [])]
        .sort((a, b) => new Date(a) - new Date(b));

      const availabilityStartDate =
        availableDates.length ? availableDates[0] : null;

      const availabilityEndDate =
        availableDates.length ? availableDates[availableDates.length - 1] : null;

      const pausedDates = formState.filmingRequirements.pauseDates || [];
      console.log("formState.propertyInfo=======", formState.filmingRequirements.ownerDoc)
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
        numberOfWashrooms: parseInt(formState.facilities.numWashrooms || '0', 10),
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
          formState.filmingRequirements.insurance?.["Property Damage "]?.description ||
          formState.filmingRequirements.insurance?.["Property Damage"]?.description || "",
        crewAccidentLiabilityDescription:
          formState.filmingRequirements.insurance?.["Crew Accident Liability "]?.description ||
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

      const formData = new FormData();

      formData.append('propertyDetails', {
        name: 'propertyDetails',
        type: 'application/json',
        string: JSON.stringify(propertyDetails),
      });
      console.log('Sending propertyDetails:', propertyDetails);

      // Append media files
      // (formState.propertyInfo.media || []).forEach((file, index) => {
      //   if (!file?.uri || !file?.type) return;
      //   const extension = file.type.split('/')[1] || 'jpg';
      //   const fileName = file.name || `media_${index}.${extension}`;

      //   formData.append('images', {
      //     uri: Platform.OS === 'ios' ? file.uri.replace('file://', '') : file.uri,
      //     name: fileName,
      //     type: file.type,
      //   });
      // });
      // const fixUri = (u) => Platform.OS === "ios" ? u.replace("file://", "") : u;

      // const prepareFile = (file, defaultName = "document.pdf") => {
      //   if (!file?.uri) return null;

      //   const fileName = file.name || defaultName;

      //   const fileType =
      //     file.type ||
      //     (fileName.toLowerCase().endsWith(".pdf")
      //       ? "application/pdf"
      //       : "application/octet-stream");

      //   const fileUri =
      //     Platform.OS === "ios"
      //       ? file.uri.replace("file://", "")
      //       : file.uri.startsWith("file://")
      //         ? file.uri
      //         : "file://" + file.uri;

      //   return {
      //     uri: fileUri,
      //     name: fileName,
      //     type: fileType,
      //   };
      // };

      // // 1️⃣ SELF OWNED PROPERTY DOCUMENT
      // const selfOwned = prepareFile(
      //   formState.filmingRequirements.selfOwnedPropertyDocument,
      //   "self_owned_property.pdf"
      // );

      // if (selfOwned) {
      //   formData.append("selfOwnedPropertyDocument", selfOwned);
      // }

      // // 2️⃣ OWNER PERMITTED DOCUMENT
      // const ownerPermitted = prepareFile(
      //   formState.filmingRequirements.ownerDoc,
      //   "owner_permission.pdf"
      // );

      // if (ownerPermitted) {
      //   formData.append("ownerPermittedDocument", ownerPermitted);
      // }

      // // 3️⃣ MORTGAGE PROPERTY DOCUMENT
      // const mortgage = prepareFile(
      //   formState.filmingRequirements.mortgageDoc,
      //   "mortgage_property.pdf"
      // );

      // if (mortgage) {
      //   formData.append("mortgagePropertyDocument", mortgage);
      // }

      // // 4️⃣ PROPERTY DAMAGE DOCUMENT
      // const propertyDamage = prepareFile(
      //   formState.filmingRequirements.insurance?.["Property Damage "]?.file ||
      //   formState.filmingRequirements.insurance?.["Property Damage"]?.file,
      //   "property_damage.pdf"
      // );

      // if (propertyDamage) {
      //   formData.append("propertyDamageDocument", propertyDamage);
      // }

      // // 5️⃣ CREW ACCIDENT DOCUMENT
      // const crewAccident = prepareFile(
      //   formState.filmingRequirements.insurance?.["Crew Accident Liability "]?.file ||
      //   formState.filmingRequirements.insurance?.["Crew Accident Liability"]?.file,
      //   "crew_accident.pdf"
      // );
      // if (crewAccident) {
      //   formData.append("crewAccidentDocument", crewAccident);
      // }

      // const front = formState.propertyInfo.idCardDocs?.front;
      // const back = formState.propertyInfo.idCardDocs?.back;

      // if (front?.uri) {
      //   formData.append("govermentId", {
      //     uri: fixUri(front.uri),
      //     name: front.name || "gov_id_front.jpg",
      //     type: front.type || "application/pdf",
      //   });
      // }

      // if (back?.uri) {
      //   formData.append("govermentId", {
      //     uri: fixUri(back.uri),
      //     name: back.name || "gov_id_back.jpg",
      //     type: back.type || "application/pdf",
      //   });
      // }
      // formData._parts?.forEach(([key, value]) => {
      //   if (typeof value === 'object' && value?.uri) {
      //     console.log(`📦 File ${key}:`, value.uri);
      //   } else {
      //     console.log(`📌 Field ${key}:`, value);
      //   }
      // });
      const response = await privateAPI.post(
        '/api/shooting-location/savePropertyDetails',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      // dispatch(resetForm());
      // dispatch(resetStep());
      console.log('✅ Success:', response.data);
      Alert.alert('Success', 'Property details uploaded successfully!'
        , [
          {
            text: 'OK',
            // onPress: () => {
            //   navigation.reset({
            //     index: 1,
            //     routes: [
            //       { name: "Search" },
            //       {
            //         name: "ShootingLocation",
            //         params: {
            //           selectedIndIds: formState.propertyInfo.industryId,
            //         },
            //       },
            //     ],
            //   });
            // }
            onPress: () => navigation.navigate("ShootingLocation", {
              selectedIndIds: formState.propertyInfo.industryId,
              fromPropertyDetails: true, // ✅ IMPORTANT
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




  return (
    <View style={[styles.container, backgroundColor]}>
      <View style={styles.container2}>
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
      <ScrollView style={[styles.container, backgroundColor]}>
        {/* Image Slider */}
        <View>
          <Carousel
            width={width}
            height={250}
            data={images}
            renderItem={({ item }) => {
              const isVideo =
                item.type?.includes("video") ||
                item.url?.match(/\.(mp4|mov|mkv|webm)$/);

              return (
                <View style={{ width: '100%', height: '100%' }}>
                  {isVideo ? (
                    <Video
                      source={{ uri: item.url }}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode="cover"
                      repeat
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
            loop
            autoPlay
          />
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
              <Text style={styles.valueText2}>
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

            {propertyDamage ? (
              <TouchableOpacity
                onPress={() => openDocument(propertyDamage)}
                style={styles.requirementDocIcon}
              >
                <Ionicons name="document-text-outline" size={22} color="#e53935" />
              </TouchableOpacity>
            ) : (
              <Text style={styles.requirementNA}>N/A</Text>
            )}
          </View>

          {/* CREW ACCIDENT LIABILITY */}
          <View style={styles.requirementRow}>
            <Text style={styles.requirementLabel}>Crew Accident Liability:</Text>

            {crewAccident ? (
              <TouchableOpacity
                onPress={() => openDocument(crewAccident)}
                style={styles.requirementDocIcon}
              >
                <Ionicons name="document-text-outline" size={22} color="#e53935" />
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
                  !pricingRequirements.entireProperty && styles.tabBtn,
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
                  !pricingRequirements.singleProperty && styles.tabBtn,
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
        {isLoading && <ActivityIndicator size="large" color="#00A2E8" style={styles.activityLoading} />}

        <Pressable
          style={styles.liveBtn}
          onPress={handleSubmit}
        >
          <Text
            style={styles.liveText}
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
    flex: 1
  },
  container2: {
    paddingVertical: 10
  },
  label: {
    fontSize: 12,
    color: 'gray',
    marginBottom: 5,
  },
  liveBtn: {
    backgroundColor: '#00A2E8',
    margin: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  liveText: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: "800"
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
  activityLoading: {
    marginTop: 10
  },
  sectionContainer: {
    padding: 16,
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
    backgroundColor: 'transparent'
  },
  labelText: {
    fontWeight: '600',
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
    backgroundColor: 'transparent'
  },

  requirementLabel: {
    width: 150,
    fontSize: 14,
    fontWeight: "600"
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
    paddingHorizontal: 12,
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
  valueText: {
    width: 200
  },
  valueText2: {
    color: "blue",
    width: 200,
    textDecorationLine: 'underline'
  },
  pricingCard: {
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
    backgroundColor: 'transparent'
  },

  pricingTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "white",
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
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
    opacity: 0.4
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
    textAlign: 'left',
    fontWeight: "700",
    fontSize: 12,
  },
  priceHeaderLabelhr: {
    fontWeight: "700",
    fontSize: 12,
    paddingRight: 23
  },
  priceHeaderDiscount: {
    width: 70,
    textAlign: "center",
    fontWeight: "700",
    fontSize: 12,
  },

  priceHeaderRate: {
    width: 70,
    textAlign: "right",
    fontWeight: "700",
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
    fontWeight: "700"
  },

  priceDiscount: {
    width: 70,
    textAlign: "center",
    fontWeight: "600",
    fontSize: 10,
  },

  priceValue: {
    width: 70,
    textAlign: "right",
    fontWeight: "600",
    fontSize: 12,
  },

});

export default PropertyDetails;
