import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Alert, Dimensions, FlatList, Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Calendar } from 'react-native-calendars';
// import DocumentPicker from 'react-native-document-picker';
// import FileViewer from 'react-native-file-viewer';
import RNFS from 'react-native-fs';
import RNPickerSelect from "react-native-picker-select";
import { responsiveWidth } from "react-native-responsive-dimensions";
import Toast from "react-native-toast-message";
import { useDispatch, useSelector } from 'react-redux';
import { Images } from '../../../constants/assetsImports';
import { setEntireStepData } from '../../../state/redux/formSlice';
import { nextStep, setStep } from '../../../state/redux/stepSlice';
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
const STEP_WIDTH = 100;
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
      <Text numberOfLines={2} style={[styles.label1, isCurrent && styles.currentLabel]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const PermissionsRequired = [
  "Local Authorities",
  "Government",
];


const Insurance = [
  "Property Damage",
  "Crew Accident Liability",
];


const FilmingRequirementsForm = ({ navigation }) => {
  const [petSize, setPetSize] = useState("");
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [Drone, setDrone] = useState("");
  const [localAuthorities, setLocalAuthorities] = useState('');
  const [government, setGovernment] = useState('');
  const [selectedFeatures, setSelectedFeatures] = useState([]);
  const [imagePreviewVisible, setImagePreviewVisible] = useState(false);
  const [insuranceImages, setInsuranceImages] = useState({});
  const [insurancePreview, setInsurancePreview] = useState(null);
  const [insurancePreviewName, setInsurancePreviewName] = useState(null);
  const [insuranceModalVisible, setInsuranceModalVisible] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true); // Toggle for 'Available Booking' / 'Pause Bookings'


  // const uploadInsuranceImage = async (feature) => {
  //   try {
  //     const result = await DocumentPicker.pick({
  //       type: [DocumentPicker.types.pdf],
  //       allowMultiSelection: false,
  //     });

  //     if (result && result.length > 0) {
  //       const doc = result[0];

  //       // ⭐ convert content:// → file://
  //       const fileObject = await copyToLocalFile(doc);

  //       if (fileObject) {
  //         setInsuranceImages((prev) => ({
  //           ...prev,
  //           [feature]: fileObject,
  //         }));
  //       }
  //     }
  //   } catch (error) {
  //     if (!DocumentPicker.isCancel(error)) {
  //       console.error("Error selecting insurance document:", error);
  //     }
  //   }
  // };

  const removeInsuranceImage = (feature) => {
    setInsuranceImages((prev) => {
      const updated = { ...prev };
      delete updated[feature];
      return updated;
    });
  };

  const [mortgageDoc, setMortgageDoc] = useState(null);
  const [firearms, setFirearms] = useState("");
  const [ownerDoc, setOwnerDoc] = useState(null);

  const [rentalPreviewVisible, setRentalPreviewVisible] = useState(false);
  const [rentalPreviewImage, setRentalPreviewImage] = useState(null);
  const [rentalPreviewName, setRentalPreviewName] = useState(null);

  const uploadMortgage = () => openRentalPicker(setMortgageDoc);
  const uploadOwner = () => openRentalPicker(setOwnerDoc);
  const [mode, setMode] = useState("Available");
  const [markedDates, setMarkedDates] = useState({});
  const [range, setRange] = useState({ start: null, end: null });
  const [selectedPauseDates, setSelectedPauseDates] = useState([]);
  const [finalAvailableDates, setFinalAvailableDates] = useState([]);

  const rangeStart = range.start;
  const rangeEnd = range.end;


  const handleDayPress = (day) => {
    const date = day.dateString;

    if (mode === "Available") {
      handleAvailablePress(date);
    } else if (mode === "Pause") {
      if (!markedDates[date]) {
        return;
      }

      handlePausePress(date);
    }
  };


  const handleSave = () => {
    if (!range.start || !range.end) {
      Alert.alert("Select Available Dates", "Please select a date range first.");
      return;
    }
    const allDates = Object.keys(markedDates);
    const finalDates = allDates.filter(date => !selectedPauseDates.includes(date));

    setFinalAvailableDates(finalDates);


    // navigation.navigate("NextScreen");
  };


  const handleAvailablePress = (date) => {
    const color = "#caebfa";

    // If selecting fresh
    if (!range.start || (range.start && range.end)) {
      setRange({ start: date, end: null });
      setMarkedDates({
        [date]: {
          startingDay: true,
          endingDay: true,
          color,
          textColor: "#000",
        },
      });
      return;
    }

    // Select end date
    if (!range.end) {
      let startDate = range.start;
      let endDate = date;

      // Make sure in correct order
      if (endDate < startDate) {
        [startDate, endDate] = [endDate, startDate];
      }

      setRange({ start: startDate, end: endDate });

      let newMarks = {};
      let current = new Date(startDate);
      const last = new Date(endDate);

      while (current <= last) {
        const f = current.toISOString().split("T")[0];
        newMarks[f] = { color, textColor: "#000" };
        current.setDate(current.getDate() + 1);
      }

      newMarks[startDate].startingDay = true;
      newMarks[endDate].endingDay = true;

      setMarkedDates(newMarks);
    }
  };

  const handlePausePress = (date) => {
    // Only toggle if date is in available range
    if (!markedDates[date]) return;

    let updated = [...selectedPauseDates];

    if (updated.includes(date)) {
      updated = updated.filter(d => d !== date);
    } else {
      updated.push(date);
    }

    updated.sort();
    setSelectedPauseDates(updated);

    buildPausePeriods(updated);
  };

  const buildPausePeriods = (pauseDates) => {
    const colorAvailable = "#caebfa";
    const colorPause = "#c3c3c3";
    if (!range.start || !range.end) return;
    let marks = {};
    let current = new Date(range.start);
    const last = new Date(range.end);

    while (current <= last) {
      const f = current.toISOString().split("T")[0];
      marks[f] = { color: colorAvailable, textColor: "#000" };
      current.setDate(current.getDate() + 1);
    }
    marks[range.start].startingDay = true;
    marks[range.end].endingDay = true;
    pauseDates.forEach(date => {
      if (marks[date]) {
        marks[date] = { color: colorPause, textColor: "#000" };
      }
    });

    setMarkedDates(marks);
  };


  // const openRentalPicker = async (setDoc) => {
  //   try {
  //     const result = await DocumentPicker.pick({
  //       type: [DocumentPicker.types.pdf],
  //       allowMultiSelection: false,
  //     });

  //     const doc = result[0];
  //     const fileObj = await copyToLocalFile(doc);

  //     if (fileObj) setDoc(fileObj);

  //   } catch (err) {
  //     if (!DocumentPicker.isCancel(err)) {
  //       console.error("DocumentPicker Error: ", err);
  //     }
  //   }
  // };


  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const options = { month: "short", day: "numeric", year: "numeric" };
    return date.toLocaleDateString("en-US", options); // e.g., "Nov 1, 2025"
  };

  const formatPausedDates = (dates) => {
    if (!dates.length) return "None";

    // Sort dates
    const sorted = [...dates].sort();

    const formatDate = (d) => {
      const date = new Date(d);
      const options = { month: "short", day: "numeric" };
      return date.toLocaleDateString("en-US", options); // e.g., "Dec 18"
    };

    // Group consecutive dates
    const ranges = [];
    let start = sorted[0];
    let prev = sorted[0];

    for (let i = 1; i <= sorted.length; i++) {
      const cur = sorted[i];
      const diff = cur ? (new Date(cur) - new Date(prev)) / (1000 * 60 * 60 * 24) : 2;

      if (diff > 1) {
        // Break range
        ranges.push(start === prev ? formatDate(start) : `${formatDate(start)}–${new Date(prev).getDate()}`);
        start = cur;
      }
      prev = cur;
    }

    return ranges.join(", ");
  };

  const { backgroundColor, color } = useContext(ThemeContext)
  const toggleFeature = (feature) => {
    setSelectedFeatures((prevSelected) =>
      prevSelected.includes(feature)
        ? prevSelected.filter((item) => item !== feature)
        : [...prevSelected, feature]
    );
  };
  const Noise = ["Temporary Construction", "Set Dressing Allowed"];
  const [pickerValues, setPickerValues] = useState({});
  const updatePickerValue = (feature, value) => {
    setPickerValues({ ...pickerValues, [feature]: value });
  };

  const PROPERTY_OPTIONS = {
    SELF_OWNED: 'Self Owned Property',
    RENTAL: 'Rental Property',
  };


  // const uploadPhoto = async () => {
  //   try {
  //     const res = await DocumentPicker.pick({
  //       type: [DocumentPicker.types.pdf],
  //     });

  //     const doc = res[0];
  //     const fileObj = await copyToLocalFile(doc);

  //     if (fileObj) setSelectedDoc(fileObj);

  //   } catch (err) {
  //     if (!DocumentPicker.isCancel(err)) {
  //       console.error("DocumentPicker Error:", err);
  //     }
  //   }
  // };



  const removeDocument = () => {
    setSelectedDoc(null);
  };


  const [selectedProperty, setSelectedProperty] = useState(null);
  const [rulesDescriptions, setRulesDescriptions] = useState({});

  const updateDescription = (feature, text) => {
    if (typeof text === 'string' && text.length > 0) {
      const capitalizedText = text.charAt(0).toUpperCase() + text.slice(1);

      setRulesDescriptions(prevDescriptions => ({
        ...prevDescriptions,
        [feature]: capitalizedText
      }));
    } else {
      setRulesDescriptions(prevDescriptions => ({
        ...prevDescriptions,
        [feature]: text
      }));
    }
  };

  const copyToLocalFile = async (doc) => {
    try {
      const localPath = `${RNFS.CachesDirectoryPath}/${doc.name}`;

      await RNFS.copyFile(doc.uri, localPath);

      return {
        uri: 'file://' + localPath,
        type: doc.type,
        name: doc.name,
        size: doc.size,
      };
    } catch (err) {
      console.log("Copy failed:", err);
      return null;
    }
  };


  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector((state) => state.step.currentStep);

  const INSURANCE_OPTIONS = [
    'Property Damage',
    'Crew Accident Liability',
  ];


  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(3));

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

  const [errors, setErrors] = useState({});
  let insuranceError = false;

  const validateFilmingRequirements = () => {
    const newErrors = {};
    let permissionError = false;

    if (!Drone) newErrors.Drone = true;
    if (!firearms) newErrors.CrewSize = true;
    if (!petSize) newErrors.petSize = true;
    if (!selectedFeatures.includes("Temporary Construction")) newErrors.temporary = true;
    if (!selectedFeatures.includes("Set Dressing Allowed")) newErrors.dressing = true;
    if (!pickerValues["Temporary Construction"]) newErrors.temporaryPicker = true;
    if (!pickerValues["Set Dressing Allowed"]) newErrors.dressingPicker = true;

    PermissionsRequired.forEach(feature => {
      const pickerValue = pickerValues[feature];
      if (!pickerValue) {  // Only error if NO selection (null/undefined)
        if (feature === 'Government') newErrors.govtPicker = true;
        if (feature === 'Local Authorities') newErrors.localAuthPicker = true;
        permissionError = true;
      }
    });

    if (permissionError) {
      newErrors.permissions = true;
    }

    if (!selectedProperty) {
      newErrors.ownerPermission = true;
    }


    if (selectedProperty === PROPERTY_OPTIONS.SELF_OWNED && !selectedDoc) {
      newErrors.ownerPermission = true;
      newErrors.ownerDoc = true;
    }


    if (selectedProperty === PROPERTY_OPTIONS.RENTAL) {
      if (!ownerDoc || !mortgageDoc) {
        newErrors.ownerPermission = true;
        if (!ownerDoc) newErrors.ownerDoc = true;
        if (!mortgageDoc) newErrors.mortgageDoc = true;
      }
    }


    if (!rangeStart || !rangeEnd) {
      newErrors.bookingRange = true;
    }

    INSURANCE_OPTIONS.forEach((feature) => {
      const desc = rulesDescriptions?.[feature]?.description || rulesDescriptions?.[feature] || '';
      const hasDescription = typeof desc === 'string' && desc.trim().length > 0;
      const hasDocument = !!insuranceImages?.[feature];

      if (!hasDescription && !hasDocument) {
        insuranceError = true;
        newErrors[feature] = true;
      }
    });



    if (insuranceError) {
      newErrors.insurance = true;
    }

    console.log("Validation Errors:", newErrors);

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const saveToRedux = () => {
    const allAvailableDates = Object.keys(markedDates);
    const computedAvailableDates = allAvailableDates.filter(
      date => !selectedPauseDates.includes(date)
    );
    dispatch(
      setEntireStepData({
        step: "filmingRequirements",
        data: {
          droneUsage: Drone,
          actionScenes: petSize,
          firearms: firearms,

          temporary: {
            selected: selectedFeatures?.includes("Temporary Construction") || false,
            value: pickerValues?.["Temporary Construction"] || "",
          },
          dressing: {
            selected: selectedFeatures?.includes("Set Dressing Allowed") || false,
            value: pickerValues?.["Set Dressing Allowed"] || "",
          },

          localAuthorities: pickerValues["Local Authorities"] || "",
          government: pickerValues["Government"] || "",
          ownerPermission: selectedProperty || "",
          selfOwnedPropertyDocument:
            selectedProperty === PROPERTY_OPTIONS.SELF_OWNED ? selectedDoc : null,

          ownerDoc:
            selectedProperty === PROPERTY_OPTIONS.RENTAL ? ownerDoc : null,

          mortgageDoc:
            selectedProperty === PROPERTY_OPTIONS.RENTAL ? mortgageDoc : null,


          insurance: INSURANCE_OPTIONS.reduce((acc, feature) => {
            acc[feature] = {
              selected: selectedFeatures.includes(feature),
              description: rulesDescriptions[feature] || "",
              file: insuranceImages[feature] || null,
            };
            return acc;
          }, {}),

          availableDates: computedAvailableDates,
          pauseDates: selectedPauseDates || [],
        },
      })
    );
  };

  const maxCompleted = useSelector((state) => state.step.maxCompletedStep);

  const handleStepPress = (index) => {
    saveToRedux();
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

  const filmingRequirements = useSelector(
    (state) => state.form.filmingRequirements
  );
  useFocusEffect(
    useCallback(() => {
      if (!filmingRequirements) return;

      // Basic fields
      setDrone(filmingRequirements.droneUsage || '');
      // setCrewSize(filmingRequirements.security || ''); // Uncomment if needed
      setPetSize(filmingRequirements.actionScenes || '');
      setFirearms(filmingRequirements.firearms || '');

      // Property documents & permission
      setSelectedProperty(filmingRequirements.ownerPermission || null);
      setSelectedDoc(filmingRequirements.selfOwnedPropertyDocument || null);
      setOwnerDoc(filmingRequirements.ownerDoc || null);
      setMortgageDoc(filmingRequirements.mortgageDoc || null);

      // Picker values (object structure)
      setPickerValues({
        'Temporary Construction': filmingRequirements.temporary?.value || '',
        'Set Dressing Allowed': filmingRequirements.dressing?.value || '',
        'Local Authorities': filmingRequirements.localAuthorities || '',
        'Government': filmingRequirements.government || '',
      });

      // Selected features
      setSelectedFeatures([
        ...(filmingRequirements.temporary?.selected ? ['Temporary Construction'] : []),
        ...(filmingRequirements.dressing?.selected ? ['Set Dressing Allowed'] : []),
        ...(filmingRequirements.structuralModification || []),
        ...(filmingRequirements.permissions || []),
        ...(filmingRequirements.noiseRestrictions || []),
        ...(filmingRequirements.shootingTiming || []),
        ...Object.keys(filmingRequirements.insurance || {}).filter(
          key => filmingRequirements.insurance[key]?.selected,
        ),
        ...(filmingRequirements.legalAgreements || []),
      ]);

      const insuranceDescriptions = {};
      const insuranceFiles = {};

      INSURANCE_OPTIONS.forEach((feature) => {
        const existing = filmingRequirements.insurance?.[feature];

        insuranceDescriptions[feature] = existing?.description || "";
        insuranceFiles[feature] = existing?.file || null;
      });

      setRulesDescriptions(insuranceDescriptions);
      setInsuranceImages(insuranceFiles);

      // ---- Calendar restore from Redux ----
      const savedAvailable = [...(filmingRequirements.availableDates || [])].sort();
      const savedPause = [...(filmingRequirements.pauseDates || [])].sort();

      setFinalAvailableDates(savedAvailable);
      setSelectedPauseDates(savedPause);

      if (savedAvailable.length === 0) {
        // nothing saved, clear calendar state
        setRange({ start: null, end: null });
        setMarkedDates({});
        return;
      }

      const start = savedAvailable[0];
      const end = savedAvailable[savedAvailable.length - 1];
      setRange({ start, end });

      const colorAvailable = '#caebfa';
      const colorPause = '#c3c3c3';
      const marks = {};

      let current = new Date(start);
      const last = new Date(end);

      while (current <= last) {
        const d = current.toISOString().split('T')[0];
        marks[d] = { color: colorAvailable, textColor: '#000' };
        current.setDate(current.getDate() + 1);
      }

      marks[start].startingDay = true;
      marks[end].endingDay = true;

      savedPause.forEach(date => {
        if (marks[date]) {
          marks[date] = { ...marks[date], color: colorPause, textColor: '#000' };
        }
      });

      setMarkedDates(marks);
    }, [filmingRequirements])
  );


  return (
    <View style={{ flex: 1, backgroundColor }}>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitletext}>Shoot Locations</Text>

        <TouchableOpacity>
          <Text style={styles.headerLink}>All Search</Text>
        </TouchableOpacity>
      </View>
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

        <Text style={[styles.title, { color }]}>Filming Requirement & Restrictions</Text>
        <View style={styles.textBox}>
          <Text style={[styles.description, { color }]}>
            When planning a film shoot, get the needed permits and follow local rules on noise, drones, and public access. Keep the crew safe, protect equipment, and respect the environment to avoid issues.
          </Text>
        </View>

        {/* Crew Size */}
        <Text style={[styles.label, { color }]}>Drone Usage Allowed *</Text>
        <View style={[
          styles.pickerContainer,
          errors.Drone && styles.errorStyle
        ]}>
          <RNPickerSelect
            onValueChange={(value) => setDrone(value)}
            value={Drone}
            placeholder={{
              label: 'Select *',
              value: '',
            }}
            items={[
              { label: 'Allowed', value: 'Allowed' },
              { label: 'Not Allowed', value: 'Not Allowed' },
            ]}
            style={pickerSelectStyles}
          />
        </View>
        <Text style={[styles.label, { color }]}>Firearms & Explosives *</Text>
        {/* Picker */}
        <View style={[
          styles.pickerContainer,
          errors.CrewSize && styles.errorStyle
        ]}>
          <RNPickerSelect
            onValueChange={(value) => setFirearms(value)}
            value={firearms}
            placeholder={{
              label: 'Select *',
              value: '',
            }}
            items={[
              { label: 'Available', value: 'Available' },
              { label: 'Not Available', value: 'Not Available' },
            ]}
            style={pickerSelectStyles}
          />
        </View>

        {/* Pet Size */}
        <Text style={[styles.label, { color }]}>Stunt/Action Scene Permission *</Text>
        <View style={[
          styles.pickerContainer,
          errors.petSize && styles.errorStyle
        ]}>
          <RNPickerSelect
            onValueChange={(value) => setPetSize(value)}
            value={petSize}
            placeholder={{
              label: 'Select *',
              value: '',
            }}
            items={[
              { label: 'Available', value: 'Available' },
              { label: 'Not Available', value: 'Not Available' },
            ]}
            style={pickerSelectStyles}
          />
        </View>

        <Text
          style={[
            styles.label,
            { color },
            (errors.temporary || errors.dressing || errors.temporaryPicker || errors.dressingPicker) && { color: "red" }
          ]}
        >Structural Modifications Allowed *</Text>
        {Noise.map((feature, index) => (
          <View key={index} style={styles.row}>
            <TouchableOpacity
              style={styles.optionContainers}
              onPress={() => toggleFeature(feature)}
            >
              <MaterialIcons
                name={selectedFeatures.includes(feature) ? "check-box" : "check-box-outline-blank"}
                size={24}
                color="#00A2E8"
              />
              <Text style={[styles.optionTexts, { color }]}>{feature}</Text>
            </TouchableOpacity>

            {selectedFeatures.includes(feature) && (
              <View
                style={[
                  styles.pickerContainers,
                  (feature === "Temporary Construction" && errors.temporaryPicker) && styles.errorStyle,
                  (feature === "Set Dressing Allowed" && errors.dressingPicker) && styles.errorStyle,
                ]}
              >
                <RNPickerSelect
                  onValueChange={(value) => updatePickerValue(feature, value)}
                  value={pickerValues[feature] || ""}
                  placeholder={{ label: "Select *", value: "" }}
                  items={[
                    { label: "Allow", value: "Allowed" },
                    { label: "Not Allow", value: "Not Allowed" }
                  ]}
                  style={pickerSelectStyles}
                />
              </View>
            )}

          </View>
        ))}

        <Text
          style={[
            styles.label,
            { color: 'black' },
            errors.permissions && { color: "red" }
          ]}
        >
          Permission Required
        </Text>

        {PermissionsRequired.map((feature) => {
          let pickerError = null;
          if (feature === "Local Authorities" && errors.localAuthPicker) {
            pickerError = styles.errorStyle;
          } else if (feature === "Government" && errors.govtPicker) {
            pickerError = styles.errorStyle;
          }

          return (

            <View key={feature} style={styles.row}>


              <Text
                style={[
                  styles.optionTexts,
                  {
                    marginRight: 10,
                    flex: 1,
                  }, { color }
                ]}
              >
                {feature}
              </Text>


              <View
                style={[
                  styles.pickerContainers,
                  pickerError,
                ]}
              >
                <RNPickerSelect
                  onValueChange={(value) =>
                    updatePickerValue(feature, value)
                  }
                  value={pickerValues[feature] || ""}
                  placeholder={{ label: "Select *", value: "" }}
                  items={[
                    { label: "Allow", value: "Allowed" },
                    { label: "Not Allow", value: "Not Allowed" }
                  ]}
                  style={pickerSelectStyles}
                />
              </View>

            </View>
          );
        })}

        <View>
          <Text style={[styles.optionText, errors.ownerPermission && { color: "red" }]}>Owner Permission</Text>

          <View style={styles.row}>

            <View style={styles.radioGroup}>
              {Object.values(PROPERTY_OPTIONS).map((option) => (
                <TouchableOpacity
                  key={option}
                  style={styles.radioOption}
                  onPress={() => setSelectedProperty(option)}
                >
                  <MaterialIcons
                    name={selectedProperty === option ? 'radio-button-checked' : 'radio-button-unchecked'}
                    size={24}
                    color={selectedProperty === option ? '#00A2E8' : '#666'}
                  />
                  <Text style={styles.radioLabel}>{option}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {selectedProperty === PROPERTY_OPTIONS.SELF_OWNED && (
              <View>

                {!selectedDoc && (
                  <TouchableOpacity
                    style={styles.uploadContainer}
                    onPress={uploadPhoto}
                  >
                    <Image
                      source={Images.pixelcut_export}
                      style={{ height: 28, width: 28 }}
                    />
                    <Text style={styles.uploadText}>Upload</Text>
                    <Text style={styles.uploadHint}>(For Example: Electric Bill)</Text>
                  </TouchableOpacity>
                )}

                {selectedDoc && (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginTop: 10,
                      paddingHorizontal: 5,
                    }}
                  >
                    <TouchableOpacity
                      onPress={() => setImagePreviewVisible(true)}
                      style={{ flexDirection: 'row', alignItems: 'center', marginRight: 10 }}
                    >
                      {/* Display a document icon */}
                      <MaterialIcons
                        name="insert-drive-file"
                        size={30}
                        color="#00A2E8"
                        style={{ marginRight: 5 }}
                      />
                      {/* Display the file name */}
                      <Text style={{
                        color: '#333',
                        maxWidth: 150,
                      }}>
                        {selectedDoc.name}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={removeDocument}>
                      <Text
                        style={{
                          fontSize: 20,
                          fontWeight: "bold",
                          color: "red",
                        }}
                      >
                        X
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                <Modal
                  visible={imagePreviewVisible}
                  transparent={true}
                  animationType="fade"
                >
                  <View
                    style={{
                      flex: 1,
                      backgroundColor: "rgba(0,0,0,0.9)",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <View style={{
                      backgroundColor: 'white',
                      padding: 20,
                      borderRadius: 10,
                      alignItems: 'center',
                      width: '80%',
                    }}>
                      {/* Document Icon and File Name (as implemented previously) */}
                      <MaterialIcons name="description" size={50} color="#00A2E8" style={{ marginBottom: 10 }} />
                      <Text style={{ fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 }}>
                        {selectedDoc?.name || "Document Preview"}
                      </Text>

                      <TouchableOpacity
                        onPress={async () => {
                          if (!selectedDoc?.uri) return;

                          try {
                            // Directly open the already-copied file
                            // await FileViewer.open(selectedDoc.uri);

                          } catch (error) {
                            console.error('FileViewer Error:', error);
                            Alert.alert(
                              "Error",
                              "Could not open document. Please check the file's integrity."
                            );
                          }
                        }}
                        style={{
                          backgroundColor: "#00A2E8",
                          paddingVertical: 10,
                          paddingHorizontal: 20,
                          borderRadius: 5,
                          marginBottom: 10,
                        }}
                      >
                        <Text style={{ color: "white", fontSize: 16, fontWeight: 'bold' }}>
                          Open Document
                        </Text>
                      </TouchableOpacity>

                      {/* ... (Close button logic) ... */}
                      <TouchableOpacity
                        onPress={() => setImagePreviewVisible(false)}
                        style={{
                          backgroundColor: "#f0f0f0",
                          paddingVertical: 8,
                          paddingHorizontal: 15,
                          borderRadius: 5,
                        }}
                      >
                        <Text style={{ fontSize: 16 }}>Close</Text>
                      </TouchableOpacity>
                    </View>

                    {/* ... (Fullscreen X button logic) ... */}
                    <TouchableOpacity
                      onPress={() => setImagePreviewVisible(false)}
                      style={{ position: "absolute", top: 40, right: 20 }}
                    >
                      <Text style={{ color: "white", fontSize: 32, fontWeight: "bold" }}>✕</Text>
                    </TouchableOpacity>
                  </View>
                </Modal>


              </View>
            )}


            {selectedProperty === PROPERTY_OPTIONS.RENTAL && (
              <View style={styles.uploadPlaceholder} />
            )}
          </View>


          {selectedProperty === PROPERTY_OPTIONS.RENTAL && (
            <View>
              <View style={styles.bottomRow}>

                {/* -------------------- 1. MORTGAGE PROPERTY COLUMN -------------------- */}
                <View style={styles.bottomUploadColumn}>
                  <Text style={styles.bottomLabel}>Mortgage Property</Text>

                  {/* Upload Button */}
                  {!mortgageDoc && (
                    <TouchableOpacity style={styles.uploadContainer} onPress={uploadMortgage}>
                      <Image source={Images.pixelcut_export} style={{ height: 28, width: 28 }} />
                      <Text style={styles.uploadText}>Upload</Text>
                      <Text style={styles.uploadHint}>(10MB)</Text>
                    </TouchableOpacity>
                  )}

                  {/* Document Preview (Uses Icon/Text) */}
                  {mortgageDoc && (
                    <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10 }}>
                      <TouchableOpacity
                        onPress={() => {
                          // Set the URI and the Name for the unified modal
                          setRentalPreviewImage(mortgageDoc.uri);
                          setRentalPreviewName(mortgageDoc.name);
                          setRentalPreviewVisible(true);
                        }}
                        style={{ flexDirection: 'row', alignItems: 'center', marginRight: 10 }}
                      >
                        {/* Document Icon and Name */}
                        <MaterialIcons name="insert-drive-file" size={30} color="#00A2E8" style={{ marginRight: 5 }} />
                        <Text style={{ color: '#333', maxWidth: 100 }}>{mortgageDoc.name}</Text>
                      </TouchableOpacity>

                      <TouchableOpacity onPress={() => setMortgageDoc(null)}>
                        <Text style={{ fontSize: 20, color: "red", fontWeight: "bold" }}>X</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>

                <View style={styles.verticalDivider} />

                {/* -------------------- 2. OWNER PERMITTED COLUMN -------------------- */}
                <View style={styles.bottomUploadColumn}>
                  <Text style={styles.bottomLabel}>Owner Permitted</Text>

                  {/* Upload Button */}
                  {!ownerDoc && (
                    <TouchableOpacity style={styles.uploadContainer} onPress={uploadOwner}>
                      <Image source={Images.pixelcut_export} style={{ height: 28, width: 28 }} />
                      <Text style={styles.uploadText}>Upload</Text>
                      <Text style={styles.uploadHint}>(10MB)</Text>
                    </TouchableOpacity>
                  )}

                  {/* Document Preview (Uses Icon/Text) */}
                  {ownerDoc && (
                    <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10 }}>
                      <TouchableOpacity
                        onPress={() => {
                          // Set the URI and the Name for the unified modal
                          setRentalPreviewImage(ownerDoc.uri);
                          setRentalPreviewName(ownerDoc.name); // <--- Setting the file name
                          setRentalPreviewVisible(true);
                        }}
                        style={{ flexDirection: 'row', alignItems: 'center', marginRight: 10 }}
                      >
                        {/* Document Icon and Name */}
                        <MaterialIcons name="insert-drive-file" size={30} color="#00A2E8" style={{ marginRight: 5 }} />
                        <Text style={{ color: '#333', maxWidth: 100 }}>{ownerDoc.name}</Text>
                      </TouchableOpacity>

                      <TouchableOpacity onPress={() => setOwnerDoc(null)}>
                        <Text style={{ fontSize: 20, color: "red", fontWeight: "bold" }}>X</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>

              <View style={styles.separator} />

              {/* -------------------- 3. UNIFIED DOCUMENT MODAL (Defined ONCE) -------------------- */}
              <Modal
                visible={rentalPreviewVisible}
                transparent={true}
                animationType="fade"
              >
                <View
                  style={{
                    flex: 1,
                    backgroundColor: "rgba(0,0,0,0.9)",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <View style={{
                    backgroundColor: 'white',
                    padding: 20,
                    borderRadius: 10,
                    alignItems: 'center',
                    width: '80%',
                  }}>

                    {/* Display the Name of the document */}
                    <MaterialIcons name="description" size={50} color="#00A2E8" style={{ marginBottom: 10 }} />
                    <Text style={{ fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 }}>
                      {rentalPreviewName || "Document Preview"}
                    </Text>

                    <TouchableOpacity
                      onPress={async () => {
                        if (!rentalPreviewImage) return;

                        try {
                          // await FileViewer.open(rentalPreviewImage);
                        } catch (error) {
                          console.error('FileViewer Error:', error);
                          Alert.alert(
                            "Error",
                            "Could not open document. Check the file or file viewer app."
                          );
                        }
                      }}
                      style={{
                        backgroundColor: "#00A2E8",
                        paddingVertical: 10,
                        paddingHorizontal: 20,
                        borderRadius: 5,
                        marginBottom: 10,
                      }}
                    >
                      <Text style={{ color: "white", fontSize: 16, fontWeight: 'bold' }}>
                        Open Document
                      </Text>
                    </TouchableOpacity>


                    {/* CLOSE BUTTON */}
                    <TouchableOpacity
                      onPress={() => setRentalPreviewVisible(false)}
                      style={{
                        backgroundColor: "#f0f0f0",
                        paddingVertical: 8,
                        paddingHorizontal: 15,
                        borderRadius: 5,
                      }}
                    >
                      <Text style={{ fontSize: 16 }}>Close</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Fullscreen X button */}
                  <TouchableOpacity
                    onPress={() => setRentalPreviewVisible(false)}
                    style={{ position: "absolute", top: 40, right: 20 }}
                  >
                    <Text style={{ color: "white", fontSize: 32, fontWeight: "bold" }}>✕</Text>
                  </TouchableOpacity>
                </View>
              </Modal>

            </View>
          )}
        </View>


        <View>
          <Text style={[
            styles.label,
            errors.insurance && { color: "red" }
          ]}>Insurance Coverage Needed *</Text>

          {INSURANCE_OPTIONS.map((feature, index) => {
            const isSelected = selectedFeatures.includes(feature);
            const selectedImage = insuranceImages[feature];

            return (
              <View key={index}>

                {/* Checkbox Row */}
                <TouchableOpacity
                  style={styles.optionContainer}
                  onPress={() => toggleFeature(feature)}
                >
                  <MaterialIcons
                    name={isSelected ? "check-box" : "check-box-outline-blank"}
                    size={24}
                    color="#00A2E8"
                  />
                  <Text style={[styles.optionText, { color }]}>{feature}</Text>
                </TouchableOpacity>

                {/* If selected → show description + uploader */}
                {isSelected && (
                  <View style={styles.inputRow}>

                    {/* Description Field */}
                    <TextInput
                      style={styles.textInput}
                      placeholder="Describe Rules do's and don'ts"
                      placeholderTextColor="#999"
                      multiline
                      value={rulesDescriptions[feature] || ""}
                      onChangeText={(text) => updateDescription(feature, text)}
                    />

                    {/* If NO document uploaded → show upload button */}
                    {!selectedImage ? (
                      <TouchableOpacity
                        style={styles.uploadContainer}
                        onPress={() => uploadInsuranceImage(feature)}
                      >
                        <Image
                          source={Images.pixelcut_export}
                          style={{ height: 28, width: 28 }}
                        />
                        <Text style={styles.uploadLimit}>Upload (10MB)</Text>
                      </TouchableOpacity>
                    ) : (
                      /* If document selected → show document name/icon + delete */
                      <View style={{ marginLeft: 10, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                        <TouchableOpacity
                          onPress={() => {
                            // ⚠️ UPDATED: Set both URI and NAME for the unified modal
                            setInsurancePreview(selectedImage.uri);
                            setInsurancePreviewName(selectedImage.name);
                            setInsuranceModalVisible(true);
                          }}
                          style={{ flexDirection: 'row', alignItems: 'center', marginRight: 10 }}
                        >
                          <MaterialIcons
                            name="insert-drive-file"
                            size={30}
                            color="#00A2E8"
                            style={{ marginRight: 5 }}
                          />
                          <Text style={{ color: '#333', maxWidth: 100 }}>
                            {selectedImage.name}
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={() => removeInsuranceImage(feature)}>
                          <Text style={{ fontSize: 20, color: "red", fontWeight: "bold", marginLeft: 10 }}>X</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                )}

                {/* --- UNIFIED INSURANCE DOCUMENT MODAL (Defined ONCE) --- */}
                <Modal
                  visible={insuranceModalVisible}
                  transparent
                  onRequestClose={() => setInsuranceModalVisible(false)}
                >
                  <View
                    style={{
                      flex: 1,
                      backgroundColor: "rgba(0,0,0,0.9)",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <View style={{
                      backgroundColor: 'white',
                      padding: 20,
                      borderRadius: 10,
                      alignItems: 'center',
                      width: '80%',
                    }}>

                      {/* Document Icon and File Name */}
                      <MaterialIcons name="description" size={50} color="#00A2E8" style={{ marginBottom: 10 }} />
                      <Text style={{ fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 }}>
                        {insurancePreviewName || "Document Preview"}
                      </Text>

                      {/* OPEN DOCUMENT BUTTON */}
                      <TouchableOpacity
                        onPress={async () => {
                          const uri = insurancePreview;
                          const name = insurancePreviewName;

                          if (!uri || !name) return;

                          try {
                            // await FileViewer.open(uri);
                          } catch (error) {
                            console.error('FileViewer Error:', error);
                            Alert.alert(
                              "Error",
                              "Could not open document. Check the file viewer app."
                            );
                          }
                        }}
                        style={{
                          backgroundColor: "#00A2E8",
                          paddingVertical: 10,
                          paddingHorizontal: 20,
                          borderRadius: 5,
                          marginBottom: 10,
                        }}
                      >
                        <Text style={{ color: "white", fontSize: 16, fontWeight: 'bold' }}>
                          Open Document
                        </Text>
                      </TouchableOpacity>

                      {/* CLOSE BUTTON */}
                      <TouchableOpacity
                        onPress={() => setInsuranceModalVisible(false)}
                        style={{
                          backgroundColor: "#f0f0f0",
                          paddingVertical: 8,
                          paddingHorizontal: 15,
                          borderRadius: 5,
                        }}
                      >
                        <Text style={{ fontSize: 16 }}>Close</Text>
                      </TouchableOpacity>
                    </View>

                    {/* Fullscreen X button */}
                    <TouchableOpacity
                      onPress={() => setInsuranceModalVisible(false)}
                      style={{ position: "absolute", top: 40, right: 20 }}
                    >
                      <Text style={{ color: "white", fontSize: 32, fontWeight: "bold" }}>✕</Text>
                    </TouchableOpacity>
                  </View>
                </Modal>

              </View>
            );
          })}

        </View>

        <View>
          <Text
            style={[
              styles.label,
              { marginTop: 20, marginBottom: 15, textAlign: 'center' },
              errors.bookingRange && { color: 'red' } // turns red if user hasn't selected booking dates
            ]}
          >
            Pick the dates you want to allow bookings
          </Text>

          {/* Toggle Buttons */}
          <View style={styles.toggleContainer}>
            <TouchableOpacity
              style={[styles.toggleButton, mode === "Available" && styles.activeButton]}
              onPress={() => setMode("Available")}
            >
              <Text style={[styles.toggleText, mode === "Available" && styles.activeText]}>
                Available Bookings
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              disabled={!rangeStart || !rangeEnd}
              style={[
                styles.toggleButton,
                mode === "Pause" && styles.activeButton,
                (!rangeStart || !rangeEnd) && { opacity: 0.4 }
              ]}
              onPress={() => {
                if (rangeStart && rangeEnd) setMode("Pause");
              }}
            >
              <Text
                style={[
                  styles.toggleText,
                  mode === "Pause" && styles.activeText,
                  (!rangeStart || !rangeEnd) && { color: "#999" }
                ]}
              >
                Pause Bookings
              </Text>
            </TouchableOpacity>
          </View>

          {mode === "Pause" && (
            <Text style={styles.pauseText}>
              Select the dates you are unavailablle for bookings
            </Text>
          )}

          {/* Calendar */}
          <Calendar
            onDayPress={handleDayPress}
            markedDates={markedDates}
            markingType={"period"}
            minDate={new Date().toISOString().split("T")[0]}
            style={styles.calendar}
            theme={{
              textMonthFontSize: 20,
              arrowColor: "#00a2e8",
              textDisabledColor: "#d3d3d3",
            }}
          />

          {/* Legend */}
          <View style={styles.legendWrapper}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: "#c9eaf9" }]} />
              <Text>Available</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: "#c3c3c3" }]} />
              <Text>Pause</Text>
            </View>
          </View>

          {/* Info */}
          <Text style={styles.infoText}>
            Booking Available from {formatDate(range.start)} to {formatDate(range.end)}{"\n"}
            Paused Dates: {formatPausedDates(selectedPauseDates)}
          </Text>

          {/* <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>SAVE & CONTINUE</Text>
          </TouchableOpacity> */}
        </View>


        {/* Next Button insurance*/}
        <View style={{ display: 'flex', width: '100%', alignItems: 'flex-end', marginTop: 15 }}>
          <TouchableOpacity
            style={styles.nextButton}
            onPress={() => {
              if (!validateFilmingRequirements()) {
                Toast.show({
                  type: "info",
                  text1: "Please fill all required fields marked in red.",
                  position: "bottom",
                });
                return;
              }

              saveToRedux();
              // dispatch(setMaxCompletedStep(3));
              dispatch(nextStep());
              navigation.navigate("Pricing");

            }}
          >
            <Text style={styles.nextButtonText}>NEXT</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    paddingHorizontal: 20,
  },
  headerRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    padding: 5,
    paddingHorizontal: 20,
  },
  headerTitletext: {
    fontSize: 20,
    fontWeight: "700",
    color: "#555",
  },
  headerLink: {
    fontSize: 13,
    fontWeight: "600",
    color: "#00A2E8",
    paddingHorizontal: 10
  },
  pauseText: {
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#000',
    fontSize: 15,
    marginBottom: 20
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 15,
    marginBottom: 20,
  },
  icon: {
    width: 35,
    height: 35,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  textInput: {
    flex: 1,
    height: 50,
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 14,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 10,
    color: "black"
  },
  radioGroup: {
    flexDirection: 'column',
    justifyContent: 'flex-start',
    minWidth: 180,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  radioLabel: {
    marginLeft: 8,
    fontSize: 16,
    color: '#333',
  },
  uploadContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 100,
  },
  uploadPlaceholder: {
    width: 100,
    height: 100,
  },
  uploadText: {
    fontSize: 14,
    color: '#000',
    marginTop: 4,
  },
  uploadHint: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    maxWidth: 100,
  },
  separator: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginBottom: 20,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20
  },
  bottomUploadColumn: {
    alignItems: 'center',
    flex: 1,
  },
  bottomLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 10,
    color: '#333',
  },
  verticalDivider: {
    width: 1,
    backgroundColor: '#ccc',
    height: 100,
    marginHorizontal: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
    color: "black"
  },
  textBox: {
    borderRadius: 8,
    marginBottom: 20,
  },
  description: {
    fontSize: 13,
    textAlign: 'left',
    color: "gray",
  },
  tooltipContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },

  pickerContainer: {
    borderWidth: 0.5,
    width: '100%',
    borderRadius: 3,
    backgroundColor: '#eee',
    marginTop: 5,
    marginBottom: 15,

  },
  nextButton: {
    backgroundColor: "#00A2E8",
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 20,
    width: 130
  },
  disabledButton: {
    backgroundColor: "#B0C4DE",
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
  },
  tooltipText: {
    fontSize: 14,
    color: "black",
    padding: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
    color: "black"
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    minHeight: 55,
  },
  areaContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    overflow: "hidden",
  },
  areaInput: {
    flex: 1,
    padding: 10,
    fontSize: 16,
  },
  pickerWrapper: {
    width: 150,
    // backgroundColor: "#EFEFEF",
    borderLeftWidth: 1,
    borderLeftColor: "#ccc",
  },
  picker: {
    width: "100%",
    height: 50,
  },
  categoryContainer: {
    marginBottom: 10,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "gray",
    marginBottom: 5,
  },
  optionContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    color: "gray"
  },
  optionText: {
    fontSize: 16,
    marginLeft: 8,
    color: "gray"
  },
  checkboxContainer: {
    marginTop: 10,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
  },
  checkboxLabel: {
    fontSize: 14,
    marginLeft: 8,
  },
  checkboxWrapper: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  optionContainers: {
    flexDirection: "row",
    alignItems: "center",
    width: "35%"
  },
  optionTexts: {
    fontSize: 14,
    marginLeft: 8,
    color: "gray"
  },
  pickerContainers: {
    borderWidth: 0.5,
    width: responsiveWidth(40),
    borderRadius: 3,
    backgroundColor: '#eee',
    // width: 120,
  },
  pickers: {
    height: 40,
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
  label1: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 4,
  },
  currentLabel: {
    color: '#00A2E8',
    fontWeight: 'bold',
  },
  errorStyle: {
    borderColor: "red", borderWidth: 1
  },
  saveText: { color: '#fff', fontWeight: '600' },
  toggleContainer: { flexDirection: "row", marginBottom: 20 },
  toggleButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#00a2e8",
    padding: 10,
    borderRadius: 5,
    marginRight: 5,
  },
  toggleText: { textAlign: "center", color: "#00a2e8" },
  activeButton: { backgroundColor: "#00a2e8" },
  activeText: { color: "#fff" },

  calendar: {
    borderRadius: 10,
    elevation: 3,
    marginBottom: 20,
  },

  legendWrapper: {
    flexDirection: "row",
    marginBottom: 10,
    alignItems: "center",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 20,
  },
  legendDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 5,
  },

  infoText: { fontSize: 13, color: "#555", marginBottom: 20 },

  saveButton: {
    backgroundColor: "#00a2e8",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  saveButtonText: { color: "#fff", fontSize: 15, fontWeight: "600" },
});

const pickerSelectStyles = {
  inputIOS: {
    fontSize: 16,
    padding: 10,
    color: "black",
  },
  inputAndroid: {
    fontSize: 16,
    padding: 10,
    color: "black",
  },
  placeholder: {
    color: "black",
  },
};



export default FilmingRequirementsForm;