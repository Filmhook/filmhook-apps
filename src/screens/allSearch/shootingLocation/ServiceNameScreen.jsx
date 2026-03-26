import DateTimePicker from '@react-native-community/datetimepicker';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Dimensions, FlatList, Image, KeyboardAvoidingView, PermissionsAndroid, Platform, Pressable, StyleSheet } from 'react-native';
import { createThumbnail } from 'react-native-create-thumbnail';
import { launchImageLibrary } from 'react-native-image-picker';
import { TextInput } from 'react-native-paper';
import RNPickerSelect from 'react-native-picker-select';
import { responsiveHeight } from 'react-native-responsive-dimensions';
import Toast from 'react-native-toast-message';
import { useDispatch, useSelector } from 'react-redux';
import privateAPI from '../../../api/privateAPI';
import { ScrollView, Text, TouchableOpacity, View } from '../../../components/themed';
import { Images } from '../../../constants/assetsImports';
import { setEntireStepData } from '../../../state/redux/formSlice';
import { setMaxCompletedStep, setStep } from '../../../state/redux/stepSlice';
import { ThemeContext } from '../../../theme/ThemeProvider';

const labels = [
  "Property Information",
  "Property Overview Tab",
  "Facilities & Amenities",
  "Shoot Conditions & Rules",
  "Pricing & Payment Info",
  "Payout Account Details",
  "Completion Confirmed"
];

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
      <Text numberOfLines={2} style={[styles.label2, isCurrent && styles.currentLabel]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};
const screenWidth = Dimensions.get('window').width;
const STEP_WIDTH = 100;

const idProofs = [
  { label: 'Driving License', value: 'Driving License' },
  { label: 'Passport', value: 'Passport' },
  { label: 'Aadhar Card', value: 'Aadhar Card' },
  { label: 'PAN Card', value: 'PAN Card' },
];
const countryAdjectives = [
  { label: "Afghan", value: "Afghan" },
  { label: "Albanian", value: "Albanian" },
  { label: "Algerian", value: "Algerian" },
  { label: "Andorran", value: "Andorran" },
  { label: "Angolan", value: "Angolan" },
  { label: "Antiguan", value: "Antiguan" },
  { label: "Argentine", value: "Argentine" },
  { label: "Armenian", value: "Armenian" },
  { label: "Australian", value: "Australian" },
  { label: "Austrian", value: "Austrian" },
  { label: "Azerbaijani", value: "Azerbaijani" },
  { label: "Bahamian", value: "Bahamian" },
  { label: "Bahraini", value: "Bahraini" },
  { label: "Bangladeshi", value: "Bangladeshi" },
  { label: "Barbadian", value: "Barbadian" },
  { label: "Belarusian", value: "Belarusian" },
  { label: "Belgian", value: "Belgian" },
  { label: "Belizean", value: "Belizean" },
  { label: "Beninese", value: "Beninese" },
  { label: "Bhutanese", value: "Bhutanese" },
  { label: "Bolivian", value: "Bolivian" },
  { label: "Bosnian", value: "Bosnian" },
  { label: "Botswanan", value: "Botswanan" },
  { label: "Brazilian", value: "Brazilian" },
  { label: "Bruneian", value: "Bruneian" },
  { label: "Bulgarian", value: "Bulgarian" },
  { label: "Burkinabé", value: "Burkinabé" },
  { label: "Burundian", value: "Burundian" },
  { label: "Cambodian", value: "Cambodian" },
  { label: "Cameroonian", value: "Cameroonian" },
  { label: "Canadian", value: "Canadian" },
  { label: "Cape Verdean", value: "Cape Verdean" },
  { label: "Central African", value: "Central African" },
  { label: "Chadian", value: "Chadian" },
  { label: "Chilean", value: "Chilean" },
  { label: "Chinese", value: "Chinese" },
  { label: "Colombian", value: "Colombian" },
  { label: "Comoran", value: "Comoran" },
  { label: "Congolese", value: "Congolese" },
  { label: "Costa Rican", value: "Costa Rican" },
  { label: "Croatian", value: "Croatian" },
  { label: "Cuban", value: "Cuban" },
  { label: "Cypriot", value: "Cypriot" },
  { label: "Czech", value: "Czech" },
  { label: "Danish", value: "Danish" },
  { label: "Djiboutian", value: "Djiboutian" },
  { label: "Dominican", value: "Dominican" },
  { label: "Ecuadorian", value: "Ecuadorian" },
  { label: "Egyptian", value: "Egyptian" },
  { label: "Salvadoran", value: "Salvadoran" },
  { label: "Equatorial Guinean", value: "Equatorial Guinean" },
  { label: "Eritrean", value: "Eritrean" },
  { label: "Estonian", value: "Estonian" },
  { label: "Eswatini", value: "Eswatini" },
  { label: "Ethiopian", value: "Ethiopian" },
  { label: "Fijian", value: "Fijian" },
  { label: "Finnish", value: "Finnish" },
  { label: "French", value: "French" },
  { label: "Gabonese", value: "Gabonese" },
  { label: "Gambian", value: "Gambian" },
  { label: "Georgian", value: "Georgian" },
  { label: "German", value: "German" },
  { label: "Ghanaian", value: "Ghanaian" },
  { label: "Greek", value: "Greek" },
  { label: "Grenadian", value: "Grenadian" },
  { label: "Guatemalan", value: "Guatemalan" },
  { label: "Guinean", value: "Guinean" },
  { label: "Guyanese", value: "Guyanese" },
  { label: "Haitian", value: "Haitian" },
  { label: "Honduran", value: "Honduran" },
  { label: "Hungarian", value: "Hungarian" },
  { label: "Icelandic", value: "Icelandic" },
  { label: "Indian", value: "Indian" },
  { label: "Indonesian", value: "Indonesian" },
  { label: "Iranian", value: "Iranian" },
  { label: "Iraqi", value: "Iraqi" },
  { label: "Irish", value: "Irish" },
  { label: "Israeli", value: "Israeli" },
  { label: "Italian", value: "Italian" },
  { label: "Jamaican", value: "Jamaican" },
  { label: "Japanese", value: "Japanese" },
  { label: "Jordanian", value: "Jordanian" },
  { label: "Kazakh", value: "Kazakh" },
  { label: "Kenyan", value: "Kenyan" },
  { label: "Kiribati", value: "Kiribati" },
  { label: "Kuwaiti", value: "Kuwaiti" },
  { label: "Kyrgyz", value: "Kyrgyz" },
  { label: "Lao", value: "Lao" },
  { label: "Latvian", value: "Latvian" },
  { label: "Lebanese", value: "Lebanese" },
  { label: "Lesotho", value: "Lesotho" },
  { label: "Liberian", value: "Liberian" },
  { label: "Libyan", value: "Libyan" },
  { label: "Liechtensteiner", value: "Liechtensteiner" },
  { label: "Lithuanian", value: "Lithuanian" },
  { label: "Luxembourgish", value: "Luxembourgish" },
  { label: "Malagasy", value: "Malagasy" },
  { label: "Malawian", value: "Malawian" },
  { label: "Malaysian", value: "Malaysian" },
  { label: "Maldivian", value: "Maldivian" },
  { label: "Malian", value: "Malian" },
  { label: "Maltese", value: "Maltese" },
  { label: "Marshallese", value: "Marshallese" },
  { label: "Mauritanian", value: "Mauritanian" },
  { label: "Mauritian", value: "Mauritian" },
  { label: "Mexican", value: "Mexican" },
  { label: "Micronesian", value: "Micronesian" },
  { label: "Moldovan", value: "Moldovan" },
  { label: "Monégasque", value: "Monégasque" },
  { label: "Mongolian", value: "Mongolian" },
  { label: "Montenegrin", value: "Montenegrin" },
  { label: "Moroccan", value: "Moroccan" },
  { label: "Mozambican", value: "Mozambican" },
  { label: "Burmese", value: "Burmese" },
  { label: "Namibian", value: "Namibian" },
  { label: "Nauruan", value: "Nauruan" },
  { label: "Nepalese", value: "Nepalese" },
  { label: "Dutch", value: "Dutch" },
  { label: "New Zealander", value: "New Zealander" },
  { label: "Nicaraguan", value: "Nicaraguan" },
  { label: "Nigerien", value: "Nigerien" },
  { label: "Nigerian", value: "Nigerian" },
  { label: "North Korean", value: "North Korean" },
  { label: "Macedonian", value: "Macedonian" },
  { label: "Norwegian", value: "Norwegian" },
  { label: "Omani", value: "Omani" },
  { label: "Pakistani", value: "Pakistani" },
  { label: "Palauan", value: "Palauan" },
  { label: "Palestinian", value: "Palestinian" },
  { label: "Panamanian", value: "Panamanian" },
  { label: "Papua New Guinean", value: "Papua New Guinean" },
  { label: "Paraguayan", value: "Paraguayan" },
  { label: "Peruvian", value: "Peruvian" },
  { label: "Filipino", value: "Filipino" },
  { label: "Polish", value: "Polish" },
  { label: "Portuguese", value: "Portuguese" },
  { label: "Qatari", value: "Qatari" },
  { label: "Romanian", value: "Romanian" },
  { label: "Russian", value: "Russian" },
  { label: "Rwandan", value: "Rwandan" },
  { label: "Kittitian", value: "Kittitian" },
  { label: "Saint Lucian", value: "Saint Lucian" },
  { label: "Vincentian", value: "Vincentian" },
  { label: "Samoan", value: "Samoan" },
  { label: "San Marinese", value: "San Marinese" },
  { label: "Saudi", value: "Saudi" },
  { label: "Senegalese", value: "Senegalese" },
  { label: "Serbian", value: "Serbian" },
  { label: "Seychellois", value: "Seychellois" },
  { label: "Sierra Leonean", value: "Sierra Leonean" },
  { label: "Singaporean", value: "Singaporean" },
  { label: "Slovak", value: "Slovak" },
  { label: "Slovenian", value: "Slovenian" },
  { label: "Solomon Islander", value: "Solomon Islander" },
  { label: "Somali", value: "Somali" },
  { label: "South African", value: "South African" },
  { label: "South Korean", value: "South Korean" },
  { label: "South Sudanese", value: "South Sudanese" },
  { label: "Spanish", value: "Spanish" },
  { label: "Sri Lankan", value: "Sri Lankan" },
  { label: "Sudanese", value: "Sudanese" },
  { label: "Surinamese", value: "Surinamese" },
  { label: "Swedish", value: "Swedish" },
  { label: "Swiss", value: "Swiss" },
  { label: "Syrian", value: "Syrian" },
  { label: "Taiwanese", value: "Taiwanese" },
  { label: "Tajik", value: "Tajik" },
  { label: "Tanzanian", value: "Tanzanian" },
  { label: "Thai", value: "Thai" },
  { label: "Timorese", value: "Timorese" },
  { label: "Togolese", value: "Togolese" },
  { label: "Tongan", value: "Tongan" },
  { label: "Trinidadian", value: "Trinidadian" },
  { label: "Tunisian", value: "Tunisian" },
  { label: "Turkish", value: "Turkish" },
  { label: "Turkmen", value: "Turkmen" },
  { label: "Tuvaluan", value: "Tuvaluan" },
  { label: "Ugandan", value: "Ugandan" },
  { label: "Ukrainian", value: "Ukrainian" },
  { label: "Emirati", value: "Emirati" },
  { label: "British", value: "British" },
  { label: "American", value: "American" },
  { label: "Uruguayan", value: "Uruguayan" },
  { label: "Uzbek", value: "Uzbek" },
  { label: "Vanuatuan", value: "Vanuatuan" },
  { label: "Vatican", value: "Vatican" },
  { label: "Venezuelan", value: "Venezuelan" },
  { label: "Vietnamese", value: "Vietnamese" },
  { label: "Yemeni", value: "Yemeni" },
  { label: "Zambian", value: "Zambian" },
  { label: "Zimbabwean", value: "Zimbabwean" }
];

const ServiceNameScreen = () => {
  const [middleName, setMiddleName] = useState('');
  const [firstName, setFirstName] = useState('');
  const theme = useContext(ThemeContext);
  const navigation = useNavigation();
  const [citizenship, setCitizenship] = useState('Indian');
  const [countryOfIssued, setCountryOfIssued] = useState('India');
  const [number, setNumber] = useState('');
  const [placeOfBirth, setPlaceOfBirth] = useState('');
  const [proofOfIdentity, setProofOfIdentity] = useState('');
  const [propertyName, setPropertyName] = useState('');
  const [propertyAddress, setPropertyAddress] = useState('');
  const { backgroundColor, color, borderColor } = useContext(ThemeContext);
  const [map, setMap] = useState('');
  const [description, setDescription] = useState('')
  const [dob, setDob] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [dobSelected, setDobSelected] = useState(false);
  const [frontDoc, setFrontDoc] = useState(null);
  const [backDoc, setBackDoc] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const handleFrontUpload = async () => {
    const result = await handleSelectImage();
    if (result) setFrontDoc(result);
  };

  const handleBackUpload = async () => {
    const result = await handleSelectImage();
    if (result) setBackDoc(result);
  };

  const removeFrontDoc = () => {
    setFrontDoc(null);
  };

  const removeBackDoc = () => {
    setBackDoc(null);
  };


  const onChangeDate = (event, selectedDate) => {
    setShowDatePicker(false);

    if (event.type === "dismissed") {
      return; // user closed without choosing
    }

    if (selectedDate && selectedDate <= new Date()) {
      setDob(selectedDate);
      setDobSelected(true);
    }
  };

  const requestGalleryPermissions = async () => {
    if (Platform.OS !== 'android') return true;

    try {
      if (Platform.Version >= 33) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
        );

        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } else {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
        );

        return granted === PermissionsAndroid.RESULTS.GRANTED;
      }
    } catch (e) {
      console.warn('Permission error:', e);
      return false;
    }
  };

  const validateFields = () => {
    const errors = {};
    const isEmpty = val => val === null || val === undefined || String(val).trim() === '';

    if (!firstName.trim()) errors.firstName = true;
    // if (!placeOfBirth.trim()) errors.placeOfBirth = true;
    if (!proofOfIdentity.trim()) errors.proofOfIdentity = true;
    if (!propertyName.trim()) errors.propertyName = true;
    if (!propertyAddress.trim()) errors.propertyAddress = true;
    if (isEmpty(citizenship)) errors.citizenship = true;
    if (!searchText.trim()) errors.searchText = true;
    if (!dobSelected) errors.dob = true;
    // 👇 new: both ID photos required
    if (!frontDoc) errors.frontDoc = true;
    if (!backDoc) errors.backDoc = true;
    if (!map.trim() || !isValidGoogleMapLink(map)) {
      errors.map = true;
    }
    if (!number.trim()) errors.number = true;
    if (!description.trim()) errors.description = true;
    const imageCount = media.filter(item => item.type.includes("image")).length;
    const videoCount = media.filter(item => item.type.includes("video")).length;
    if (imageCount < 5 || videoCount < 2) {
      errors.media = true;
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };
  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector((state) => state.step.currentStep);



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
    saveStepData();

    if (index > maxCompleted) {
      Toast.show({
        type: 'info',
        text1: `You can only access steps 0 to ${maxCompleted}.`,
        position: 'bottom',
      });
      return;
    }

    dispatch(setStep(index));
    navigation.navigate(screens[index]);
  };


  const propertyInfo = useSelector((state) => state.form.propertyInfo);

  useEffect(() => {
    console.log('Redux form data:', propertyInfo);
  }, [propertyInfo]);

  useFocusEffect(
    useCallback(() => {
      setFirstName(propertyInfo.firstName || '');
      setMiddleName(propertyInfo.middleName || '');
      setCitizenship(propertyInfo.citizenship || 'Indian');
      setPlaceOfBirth(propertyInfo.placeOfBirth || '');
      if (propertyInfo.dob) {
        setDob(parseDob(propertyInfo.dob));
        setDobSelected(true);
      } else {
        setDob(new Date());
        setDobSelected(false);
      }
      const docs = propertyInfo.idCardDocs || {};
      setFrontDoc(docs.front || null);
      setBackDoc(docs.back || null);
      setProofOfIdentity(propertyInfo.proofOfIdentity || '');
      setCountryOfIssued(propertyInfo.countryOfIssued || 'India');
      setPropertyName(propertyInfo.propertyName || '');
      setPropertyAddress(propertyInfo.propertyAddress || '');
      setSearchText(propertyInfo.searchText || '');
      setNumber(propertyInfo.number || '');
      setDescription(propertyInfo.description || '');
      setMedia(propertyInfo.media || []);
      setMap(propertyInfo.map || '');
      if (propertyInfo.industryId && industryList.length > 0) {
        const found = industryList.find(i => i.id === propertyInfo.industryId);
        if (found) {
          setSelectedIndustry(found);
          setSearchText(found.industryName);
        }
      }
    }, [propertyInfo, industryList])
  );
  const formatDate = (date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };
  const parseDob = (dobString) => {
    if (!dobString) return new Date();

    const [day, month, year] = dobString.split('-');
    return new Date(Number(year), Number(month) - 1, Number(day));
  };
  const saveStepData = () => {
    dispatch(setEntireStepData({
      step: 'propertyInfo',
      data: {
        firstName,
        middleName,
        citizenship,
        placeOfBirth,
        proofOfIdentity,
        countryOfIssued,
        propertyName,
        propertyAddress,
        searchText,
        industryId: selectedIndustry?.id ?? propertyInfo.industryId,
        map,
        number,
        description,
        media,
        dob: formatDate(dob),
        idCardDocs: {
          front: frontDoc,
          back: backDoc,
        },
      }
    }));
  };


  const handleNext = () => {
    saveStepData();
    dispatch(setMaxCompletedStep(currentStep + 1));
    navigation.navigate('DescribeServiceScreen');
  };

  const handleSelectImage = async () => {
    return new Promise((resolve) => {
      launchImageLibrary(
        {
          mediaType: 'photo',
          quality: 0.8,
          selectionLimit: 1,
        },
        (response) => {
          if (response.didCancel) {
            resolve(null);
          } else if (response.errorCode) {
            console.log('ImagePicker Error: ', response.errorMessage);
            resolve(null);
          } else {
            const asset = response.assets?.[0];
            if (!asset?.uri) return resolve(null);

            resolve({
              uri: asset.uri,
              name: asset.fileName,
              type: asset.type,
            });
          }
        }
      );
    });
  };
  useEffect(() => {
    dispatch(setStep(0));
  }, []);

  const [industryList, setIndustryList] = useState([]);
  const [searchText, setSearchText] = useState('');
  // console.log("searchText", searchText)
  const [filteredList, setFilteredList] = useState([]);
  const [selectedIndustry, setSelectedIndustry] = useState(null);
  useEffect(() => {
    fetchIndustries();
  }, []);

  const fetchIndustries = async () => {
    try {
      const response = await privateAPI.post('/user/getIndustryByCountry', {
        countryIds: [78],
      });

      const industries = response?.data?.data?.[0]?.industryList || [];
      setIndustryList(industries);
    } catch (error) {
      console.error('Failed to fetch industries:', error);
    }
  };

  const handleSearch = (text) => {
    setSearchText(text);
    if (text.length > 0) {
      const filtered = industryList.filter((item) =>
        item.industryName.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredList(filtered);
    } else {
      setFilteredList([]);
    }
  };

  const handleSelect = (item) => {
    setSelectedIndustry(item);
    setSelectedIndustry(item);
    setSearchText(item.industryName);
    setFilteredList([]);
    setFilteredList([]);
  };

  const isValidGoogleMapLink = (url) => {
    if (!url || !url.trim()) return false;
    const trimmedUrl = url.trim();
    const patterns = [
      /^(https?:\/\/)?(www\.)?google\.[a-z.]+\/maps\/.+|maps\.google\.[a-z.]+\/.+/i,
      /^(https?:\/\/)?(www\.)?(maps\.app\.)?goo\.gl\/maps\/.+/i,
      /^(https?:\/\/)?maps\.app\.goo\.gl\/.+/i
    ];
    return patterns.some(pattern => pattern.test(trimmedUrl));
  };

  const [media, setMedia] = useState([]);


  const selectFromGallery = useCallback(async () => {
  try {
    setIsLoading(true);

    let response;

    if (Platform.OS === 'android' && Platform.Version >= 33) {
  
      response = await launchImageLibrary({
        mediaType: 'mixed',
        selectionLimit: 0,
        quality: 0.8,
        videoQuality: 'medium',
      });
    } else {
      const hasPermission = await requestGalleryPermissions();
      if (!hasPermission) return;

      response = await launchImageLibrary({
        mediaType: 'mixed',
        selectionLimit: 0,
        quality: 0.8,
        videoQuality: 'medium',
      });
    }

    if (response.didCancel) return;

    if (response.errorCode) {
      console.error('ImagePicker Error:', response.errorMessage);
      return;
    }

    const assets = response.assets || [];

    const mediaWithThumbnails = await Promise.all(
      assets.map(async (asset) => {
        const isVideo = asset.type?.startsWith('video');

        let thumbnail = null;

        if (isVideo && asset.uri) {
          try {
            const result = await createThumbnail({
              url: asset.uri,
              timeStamp: 0,
              quality: 0.8,
            });
            thumbnail = result.path;
          } catch (e) {
            console.log('Thumbnail error:', e);
          }
        }

        return {
          uri: asset.uri,
          name: asset.fileName,
          type: asset.type,
          size: asset.fileSize,
          thumbnail,
        };
      })
    );

    setMedia((prev) => {
      const newItems = mediaWithThumbnails.filter(
        (newItem) => !prev.some((p) => p.uri === newItem.uri)
      );
      return [...prev, ...newItems];
    });

  } catch (err) {
    console.error('Picker error:', err);
  } finally {
    setIsLoading(false);
  }
}, []);
  const removeMedia = (i) => {
    setMedia((prev) => prev.filter((_, index) => index !== i));
  };
  const [showInfoBox, setShowInfoBox] = useState(true);
  const validateMedia = () => {
    const imageCount = media.filter(item => item.type.includes("image")).length;
    const videoCount = media.filter(item => item.type.includes("video")).length;

    if (imageCount < 5) {
      Toast.show({
        type: "error",
        text1: "At least 5 images required!",
        text2: `You selected only ${imageCount}.`,
      });
      return false;
    }

    if (videoCount < 2) {
      Toast.show({
        type: "error",
        text1: "At least 2 videos required!",
        text2: `You selected only ${videoCount}.`,
      });
      return false;
    }
    return true;
  };

  return (

    <View style={[styles.mainContainer, { backgroundColor }]}>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Shooting Locations</Text>

        <TouchableOpacity>
          <Text style={styles.headerLink}>All Search</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.stepperWrapper}>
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
              isFinished={index <= maxCompleted && index !== currentStep}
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
          snapToInterval={STEP_WIDTH}
          decelerationRate="fast"
          contentContainerStyle={styles.stepperContent}
        />
      </View>
      <KeyboardAvoidingView
        style={styles.flexContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 50}
      >
        <ScrollView contentContainerStyle={[styles.container, { backgroundColor }]} keyboardShouldPersistTaps="handled">

          <Text style={[styles.header, { color }]}>Property Information</Text>
          <Text style={[styles.subtext, { color }]}>
            This information will be used to verify your identity and confirm your eligibility as a seller.
          </Text>
          <Text style={[styles.label, { color }]}>Suggest a name to your Property *</Text>
          <TextInput
            mode="outlined"
            label="Your property name..."
            value={propertyName}
            onChangeText={(text) => {
              setPropertyName(text.charAt(0).toUpperCase() + text.slice(1));
            }}
            activeOutlineColor="#00A2E8"
            outlineColor={validationErrors.propertyName ? "red" : "gray"}
            textColor={theme.color}
            style={[
              styles.textinputstyle,
              { backgroundColor: theme.backgroundColorSecondary }
            ]}
            theme={{
              colors: {
                text: theme.color,
                placeholder: theme.placeholder,
                primary: '#00A2E8',
                onSurfaceVariant: theme.color,
              }
            }}
          />
          <Text style={styles.exampleText}>For Example: "XYZ Shooting House"</Text>
          <Text style={[styles.label, { color }]}>List the full address of your property? *</Text>
          <TextInput
            mode="outlined"
            label="Enter the full address of your property"
            value={propertyAddress}
            onChangeText={(text) => {
              const formatted = text.charAt(0).toUpperCase() + text.slice(1);
              setPropertyAddress(formatted);
            }}
            activeOutlineColor='#00A2E8'
            outlineColor={validationErrors.propertyAddress ? "red" : "gray"}
            textColor={theme.color}
            style={[styles.textinputstyle, { backgroundColor: theme.backgroundColorSecondary }]}
            theme={{
              colors: {
                text: theme.color,
                placeholder: theme.placeholder,
                primary: '#00A2E8',
                onSurfaceVariant: theme.color,
              }
            }}
          />
          <Text style={styles.exampleText}>For Example: "Chennai, Tamil Nadu, India"</Text>
          <Text style={[styles.label, { color }]}>Google Map link *</Text>
          <TextInput
            mode="outlined"
            label="Paste the google map link here *"
            value={map}
            onChangeText={(text) => {
              setMap(text);
              if (text.trim() && isValidGoogleMapLink(text)) {
                setValidationErrors((prev) => {
                  const newErrors = { ...prev };
                  delete newErrors.map;
                  return newErrors;
                });
              }
            }}
            multiline={true}
            activeOutlineColor="#00A2E8"
            outlineColor={validationErrors.map ? "red" : "gray"}
            textColor={theme.color}
            style={[styles.textinputstyle, { backgroundColor: theme.backgroundColorSecondary }]}
            theme={{
              colors: {
                text: theme.color,
                placeholder: theme.placeholder,
                primary: '#00A2E8',
                onSurfaceVariant: theme.color,
              }
            }}
          />
          {validationErrors.map && (
            <Text style={styles.maptext}>
              Please enter a valid Google Maps link (e.g., https://maps.app.goo.gl/abc123 or maps.google.com/...)
            </Text>
          )}
          <Text style={styles.label}>Find the Industry of your property belong to? *</Text>

          <TextInput
            mode="outlined"
            label="Type a letter to search Industry..."
            value={searchText}
            onChangeText={handleSearch}
            activeOutlineColor='#00A2E8'
            outlineColor={validationErrors.searchText ? "red" : "gray"}
            textColor={theme.color}
            style={[
              styles.textinputstyle,
              { backgroundColor: theme.backgroundColorSecondary }
            ]}
            theme={{
              colors: {
                text: theme.color,
                placeholder: theme.placeholder,
                primary: '#00A2E8',
                onSurfaceVariant: theme.color,
              }
            }}
          />
          <Text style={styles.exampleText} >For Example: "Kollywood"</Text>
          {filteredList.length > 0 && (
            <FlatList
              data={filteredList}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.suggestionItem}
                  onPress={() => handleSelect(item)}
                >
                  <Text style={styles.suggestionText}>{item.industryName}</Text>
                </TouchableOpacity>
              )}
            />
          )}

          <Text style={[styles.section, { color }]}>Identity Proof</Text>

          <Text style={[styles.label, { color }]}>Proof of Identity *</Text>
          <View style={[styles.input, { borderColor }, { backgroundColor: theme.backgroundColorSecondary }, validationErrors.proofOfIdentity && styles.redBorder]}>
            <RNPickerSelect
              style={pickerSelectStyles}
              onValueChange={setProofOfIdentity}
              items={idProofs}
              value={proofOfIdentity}
              placeholder={{ label: 'Select ID Proof...', value: null }}
            />
          </View>
          <View style={styles.row}>
            {/* Front Side ID Card */}
            <View
              style={[
                styles.uploadContainer,
                validationErrors.frontDoc && styles.redBoder, {backgroundColor:theme.backgroundColorSecondary}
              ]}
            >
              {frontDoc ? (
                <>
                  <Image
                    source={{ uri: frontDoc.uri }}
                    style={styles.selectedImage}
                    resizeMode="cover"
                  />
                  <TouchableOpacity onPress={removeFrontDoc} style={styles.closeBtn}>
                    <Text style={styles.closeText}>✕</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity
                  onPress={handleFrontUpload}
                  style={[styles.uploadInnerColumn,{backgroundColor:theme.backgroundColorSecondary}]}
                  activeOpacity={0.8} themed={false}

                >
                  <Image
                    source={Images.id_front}
                    style={styles.previewImageLarge}
                    resizeMode="contain"
                  />
                  <View style={styles.uploaddemo} themed={false}>
                    <Image
                      source={Images.frontside}
                      style={styles.uploadIcondemo}
                      resizeMode="contain"
                    />
                  </View>
                  <Text style={styles.labelText}>Front Side ID Card</Text>

                  <View style={styles.uploadButton} themed={false}>
                    <Image
                      source={Images.pixelcut_export}
                      style={styles.uploadIcon}
                      resizeMode="contain"
                    />
                  </View>
                </TouchableOpacity>
              )}
            </View>
            <View
              style={[
                styles.uploadContainer,
                validationErrors.backDoc && styles.redBoder, {backgroundColor:theme.backgroundColorSecondary}
              ]}
            >
              {backDoc ? (
                <>
                  <Image
                    source={{ uri: backDoc.uri }}
                    style={styles.selectedImage}
                    resizeMode="cover"
                  />
                  <TouchableOpacity onPress={removeBackDoc} style={styles.closeBtn}>
                    <Text style={styles.closeText}>✕</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity
                  onPress={handleBackUpload}
                  style={styles.uploadInnerColumn}
                  activeOpacity={0.8}
                >
                  <Image
                    source={Images.id_back}
                    style={styles.previewImageLarge}
                    resizeMode="contain"
                  />
                  <View style={styles.uploaddemo} themed={false}>
                    <Image
                      source={Images.backside}
                      style={styles.uploadIcondemo}
                      resizeMode="contain"
                    />
                  </View>
                  <Text style={styles.labelText}>Back Side ID Card</Text>

                  <View style={styles.uploadButton} themed={false} >
                    <Image
                      source={Images.pixelcut_export}
                      style={styles.uploadIcon}
                      resizeMode="contain"
                    />
                    {/* <Text style={styles.uploadText}>Upload</Text> */}
                  </View>
                </TouchableOpacity>
              )}
            </View>
          </View>


          <Text style={[styles.label, { color }]}>Name *</Text>
          <TextInput
            mode="outlined"
            label="First Name *"
            value={firstName}
            onChangeText={(text) => {
              const formatted = text.charAt(0).toUpperCase() + text.slice(1);
              setFirstName(formatted);
            }}
            activeOutlineColor="#00A2E8"
            outlineColor={validationErrors.firstName ? "red" : "gray"}
            textColor={theme.color}
            style={[styles.textinputstyle, { backgroundColor: theme.backgroundColorSecondary }]}
            theme={{
              colors: {
                text: theme.color,
                placeholder: theme.placeholder,
                primary: '#00A2E8',
                onSurfaceVariant: theme.color,
              }
            }}
          />

          <Text style={[styles.label, { color }]}>Citizen *</Text>
          <View style={[
            styles.input,
            { borderColor },
            { backgroundColor: theme.backgroundColorSecondary },
            validationErrors.citizenship && styles.redBoder,
          ]}>
            <RNPickerSelect
              style={[pickerSelectStyles, { borderColor }]}
              onValueChange={setCitizenship}
              items={countryAdjectives}
              value={citizenship}
              placeholder={{ label: 'Indian', value: 'Indian' }}
            />
          </View>
          <Text style={[styles.label, { color }]}>ID Number *</Text>
          <TextInput
            mode="outlined"
            label="ID Number *"
            onChangeText={(text) => {
              const formatted = text.charAt(0).toUpperCase() + text.slice(1);
              setNumber(formatted);
            }}
            value={number}
            activeOutlineColor="#00A2E8"
            textColor={theme.color}
            outlineColor={validationErrors.number ? "red" : "gray"}
            style={[styles.textinputstyle, { backgroundColor: theme.backgroundColorSecondary }]}
            theme={{
              colors: {
                text: theme.color,
                placeholder: theme.placeholder,
                primary: '#00A2E8',
                onSurfaceVariant: theme.color,
              }
            }}
          />
          <Text style={[styles.label, { color }]}>Date of Birth *</Text>

          <Pressable
            onPress={() => setShowDatePicker(true)}
            style={[styles.calendar, validationErrors.dob && styles.errorCalender, { backgroundColor: theme.backgroundColorSecondary }]}
          >
            <Text style={styles.dobText}>
              {dob ? dob.toLocaleDateString() : "Select Date"}
            </Text>

            <Image source={Images.BookingNew} style={styles.bookingImg} />

          </Pressable>

          {showDatePicker && (
            <DateTimePicker
              value={dob || new Date()}
              mode="date"
              display="default"
              onChange={onChangeDate}
              style={pickerSelectStyles}
              maximumDate={new Date()}
            />
          )}
          <Text style={styles.exampleText} >For Example: "MM/DD/YYYY"</Text>



          <Text style={[styles.label1, validationErrors.media && styles.redText]}>Photo & Video References</Text>
          <Text type="info" style={[styles.subtext, { color }]}>
            High-quality photo and videos help showcase the property's best feature. Capture clear day and night views,indoor and ooutdoor shots, and  use degree tours or drone footage for a better experience
          </Text>

          <TouchableOpacity style={styles.uploadBox} onPress={selectFromGallery}>
            <Text style={styles.uploadTextBtn}>Select Photos/Videos from Albums</Text>
          </TouchableOpacity>

          <Text style={styles.formatText}>jpg/jpeg or png, maximum 15MB each</Text>
          <View style={styles.gridWrapper}>
            {media.map((item, index) => (
              <View key={item.uri + index} style={styles.imageBox}>
                <Image
                  source={{ uri: item.thumbnail || item.uri }}
                  style={styles.image}
                />

                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => removeMedia(index)}
                >
                  <Text style={styles.removeText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}

            {media.length > 0 && media.length < 5 && (
              <TouchableOpacity style={styles.addMoreBox} onPress={selectFromGallery}>
                <Image source={Images.gallary_new_icon} style={styles.galleryImg} />
              </TouchableOpacity>
            )}

          </View>
          {validationErrors.media && (
            <Text style={styles.redText}>
              At least 5 images and 2 videos are required.
            </Text>
          )}

          {showInfoBox && (
            <View style={[styles.infoBox, { backgroundColor }]}>
              <MaterialIcons
                name="lightbulb-outline"
                size={22}
                color="#f5a623"
                style={styles.infoIcon}
              />

              <Text style={styles.infoText}>
                Boost your bookings by adding more Photos and Videos. Guests feel more
                confident and excited when they can clearly see what your property offers.
                Good resolution Photos and Videos also help!
              </Text>

              <TouchableOpacity
                style={styles.infoClose}
                onPress={() => setShowInfoBox(false)}
              >
                <MaterialIcons name="close" size={20} color={color} />
              </TouchableOpacity>
            </View>
          )}
          <Text style={styles.label}>Write Description</Text>

          <View style={styles.textAreaWrapper}>
            <TextInput
              style={[styles.textArea, { backgroundColor: theme.backgroundColorSecondary }]}
              mode="outlined"
              label="Describe about the property"
              multiline
              value={description}
              onChangeText={(text) => {
                const formatted = text.charAt(0).toUpperCase() + text.slice(1);
                setDescription(formatted);
              }}
              textColor={theme.color}
              outlineColor={validationErrors.number ? "red" : "gray"}
              activeOutlineColor='#00A2E8'
              theme={{
                colors: {
                  text: theme.color,
                  placeholder: theme.placeholder,
                  primary: '#00A2E8',
                  onSurfaceVariant: theme.color,
                }
              }}
            />
            <Text style={styles.wordLimit}>(1–7000 words)</Text>
          </View>
          {/* Next Button */}
          <View style={styles.disabledButton}>
            <TouchableOpacity
              style={styles.nextButton}
              onPress={() => {
                if (!validateFields()) {
                  Toast.show({
                    type: "error",
                    text1: "Missing fields",
                    text2: "Please fill all required fields before proceeding.",
                  });
                  return;
                }
                if (!validateMedia()) {
                  return;
                }
                handleNext();
              }}
            >
              <Text style={styles.nextButtonText}>NEXT</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default ServiceNameScreen;

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  headerRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    padding: 5,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  dobText: {
    fontSize: 16
  },
  calendar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 8,
    borderColor: '#999',
    marginBottom: 10,
    width: '100%',
    borderRadius: 3,
    height: responsiveHeight(6),
    backgroundColor: 'transparent',
    borderWidth: 1,
  },

  bookingImg: {
    width: 22, height: 22, resizeMode: "contain"
  },
  errorCalender: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 8,
    borderColor: 'red',
    marginBottom: 10,
    width: '100%',
    borderRadius: 3,
    height: responsiveHeight(6),
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  headerLink: {
    fontSize: 13,
    fontWeight: "600",
    color: "#00A2E8",
    paddingHorizontal: 10
  },
  stepperWrapper: {
    paddingVertical: 10,
  },
  flexContainer: {
    flex: 1
  },

  stepperContent: {
    paddingHorizontal: screenWidth / 2 - STEP_WIDTH / 2,
  },
  container: {
    padding: 16,
    backgroundColor: '#fff',
  },
  header: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtext: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  label: {
    marginTop: 12,
    fontWeight: 'bold',
  },
  exampleText: {
    fontSize: 12, bottom: responsiveHeight(1)
  },
  label1: {
    marginTop: 12,
    fontWeight: 'bold',
    fontSize: 16,
  },
  input: {
    marginTop: 8,
    marginBottom: 12,
    borderWidth: 0.5,
    width: '100%',
    borderRadius: 3,
    backgroundColor: 'transparent'
  },
  redBorder: {
    borderColor: 'red',
    borderWidth: 1
  },
  section: {
    marginTop: 20,
    fontWeight: 'bold',
    fontSize: 16,
    color: "black"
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
    display: 'flex', width: '100%', alignItems: 'flex-end', marginTop: 15
  },
  nextButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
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
  label2: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 4,
    width: "95%",
  },
  currentLabel: {
    color: '#00A2E8',
    fontWeight: 'bold',
  },

  suggestionItem: {
    padding: 10,
    borderBottomWidth: 1,
  },
  suggestionText: {
    fontSize: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 10,
  },

  uploadContainer: {
    borderWidth: 1,
    borderStyle: "dashed",     // single dashed border
    borderColor: "#40A8FF",
    borderRadius: 8,
    width: "48%",              // two boxes side-by-side
    height: 150,
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
    position: "relative",
    backgroundColor: "white",  // optional: makes preview look clean
  },

  redBoder: {
    borderColor: 'red',
    borderWidth: 1
  },

  // vertical layout (centered)
  uploadInnerColumn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    paddingVertical: 6,
  },

  // larger id preview (icon at top)
  previewImageLarge: {
    width: 70,
    height: 50,
    marginBottom: 8,
  },
  uploaddemo: {
    alignItems: "center",
    position: "absolute",
    top: 0,
  },
  // small upload icon + text (below label)
  uploadButton: {
    alignItems: "center",
    marginTop: 6,
  },
  uploadIcondemo: {
    width: 100,
    height: 80,
  },
  uploadIcon: {
    width: 22,
    height: 22,
    marginBottom: 4,
  },

  labelText: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 15,
    textAlign: "center",
  },

  selectedImage: {
    width: "100%",
    height: "100%",
    borderRadius: 8,
  },

  closeBtn: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },

  closeText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  uploadBox: {
    borderWidth: 1,
    borderColor: "#0A8DFF",
    borderRadius: 6,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  uploadTextBtn: {
    color: "#0A8DFF",
    fontWeight: "500",
    fontSize: 15,
  },

  formatText: {
    textAlign: "center",
    color: "gray",
    marginTop: 6,
    fontSize: 12,
  },

  gridWrapper: {
    marginTop: 15,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  imageBox: {
    width: 180,
    height: 160,
    borderRadius: 6,
    overflow: "hidden",
    position: "relative",
  },

  image: {
    width: "100%",
    height: "100%",
    borderRadius: 6,
  },

  removeBtn: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "rgba(0,0,0,0.6)",
    width: 25,
    height: 25,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  removeText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },

  addMoreBox: {
    width: 180,
    height: 160,
    borderWidth: 1,
    borderColor: "#00A2E8",
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
    // borderStyle: "dashed",
    alignSelf: "center"
  },

  galleryImg: {
    width: 40, height: 40
  },

  redText: {
    color: "red", marginTop: 5
  },

  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
    borderRadius: 12,
    marginVertical: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoIcon: {
    marginRight: 10,
    marginTop: 2,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  infoClose: {
    marginLeft: 10,
    padding: 4,
  },
  textAreaWrapper: {
    width: "100%",
    borderColor: "#ddd",
    position: "relative",
    marginBottom: 10
  },
  textArea: {
    minHeight: 120,
    maxHeight: 250,
    fontSize: 14,
    paddingRight: 10,
    backgroundColor: 'transparent'
  },
  wordLimit: {
    position: "absolute",
    bottom: 14,
    right: 14,
    fontSize: 12,
  },
  textinputstyle: {
    marginTop: 8,
    marginBottom: 12,
    width: '100%',
  },
  maptext: {
    color: "red", fontSize: 12, marginTop: 5
  }

});

const pickerSelectStyles = {
  inputIOS: {
    fontSize: 16,
    width: '100%'
  },
  inputAndroid: {
    fontSize: 16,
    width: '100%'
  },

};