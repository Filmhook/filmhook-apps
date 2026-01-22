import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import Ionicons from '@react-native-vector-icons/ionicons';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  StyleSheet
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { ActivityIndicator, Checkbox, RadioButton, Switch } from 'react-native-paper';
import RNPicker from '../../../src/components/RNPicker';
import { AuditionServices } from '../../../src/hooks/services';
import { options } from '../../../src/utils/data';
import { getUserId } from '../../../src/utils/utils';
import privateAPI from '../../api/privateAPI';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
<<<<<<< HEAD


import { Picker } from '@react-native-picker/picker';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
=======
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
>>>>>>> d7ba0e1 (audtion module completed)

const ProjectDetailsForm = () => {
  const [selectedItems, setSelectedItems] = useState([]);
  const [subMovieTypes, setSubMovieTypes] = useState([]);
  const [checkbox1, setCheckbox1] = useState(false);
  const [checkbox2, setCheckbox2] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectingStartDate, setSelectingStartDate] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [finalGroupedArray, setFinalGroupedArray] = useState([]);
  const [professionStates, setProfessionStates] = useState({});
  const [movies, setMovies] = useState();
  const [subMovies, setSubMovies] = useState();
  const [productionCompanyName, setProductionCompanyName] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [shootLocations, setShootLocations] = useState('');
  const [actorGender, setActorGender] = useState('');
  const [actorEthnicity, setActorEthnicity] = useState('');
  const [actorBodyType, setActorBodyType] = useState('');
  const [sameAsPreviousStates, setSameAsPreviousStates] = useState({});
  const [activeTab, setActiveTab] = useState('PROJECT_DETAIL');
  const [liveDays, setLiveDays] = useState(1);
  const [savedProjectId, setSavedProjectId] = useState(null);
  const [userId, setUserId] = useState();
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [billData, setBillData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [nationalLocations, setNationalLocations] = useState('');
  const [internationalLocations, setInternationalLocations] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [googleMapsLink, setGoogleMapsLink] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [validationTriggered, setValidationTriggered] = useState(false);
  const [teamNeed, setTeamNeed] = useState();
  // Add AuditionPayment 
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentData, setPaymentData] = useState(null);
  const [completedTabs, setCompletedTabs] = useState(new Set(['PROJECT_DETAIL']));
  const [postPaymentLoading, setPostPaymentLoading] = useState(false);
  const [isProjectSaved, setIsProjectSaved] = useState(false);
  const [debouncedDays, setDebouncedDays] = useState('');

  const debounceTimeoutRef = useRef(null);
  const theme = useContext(ThemeContext);

  const navigation = useNavigation();
  const route = useRoute();
  useEffect(() => {
    setActiveTab('PROJECT_DETAIL');
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedDays(liveDays);
    }, 1000);

    return () => {
      clearTimeout(handler);
    };
  }, [liveDays]);

  useEffect(() => {
    const fetchBillData = async () => {
      if (debouncedDays === '') {
        setBillData(null);
        return;
      }
      if (/^[0-9\b]+$/.test(debouncedDays)) {
        if (savedProjectId && userId) {
          try {
            setLoading(true);
            const data = await AuditionServices.billPayment(savedProjectId, userId, debouncedDays);
            setBillData(data);
          } catch (error) {
            console.error('Error updating bill', error);
          } finally {
            setLoading(false);
          }
        }
      }
    };
    fetchBillData();
  }, [debouncedDays, savedProjectId, userId]);

  useEffect(() => {
    const getUid = async () => {
      const UID = await getUserId();
      setUserId(parseInt(UID, 10));
    };

    getUid();
  }, []);

  const validateCurrentTab = () => {
    const errors = {};

    // ADD THIS DEBUG CODE
    console.log('=== VALIDATION DEBUG ===');
    console.log('Active Tab:', activeTab);
    console.log('Available State Keys:', Object.keys(professionStates));

    if (activeTab === 'PROJECT_DETAIL') {
      // Project Details validation (ONLY THIS TAB)
      if (!projectTitle.trim()) {
        errors.projectTitle = 'Project Title is required';
      }
      if (!selectedItems || selectedItems.length === 0) {
        errors.movieType = 'Movie Type selection is required';
      }
      if (!subMovieTypes || subMovieTypes.length === 0) {
        errors.subMovieType = 'Sub Movie Type selection is required';
      }
      if (!startDate) {
        errors.startDate = 'Start Date is required';
      }
      if (!endDate) {
        errors.endDate = 'End Date is required';
      }
      if (!projectDescription.trim()) {
        errors.projectDescription = 'Project Description is required';
      }
      if (!nationalLocations.trim()) {
        errors.nationalLocations = 'National shoot locations are required';
      }
      if (!internationalLocations.trim()) {
        errors.internationalLocations = 'International shoot locations are required';
      }
      if (!fullAddress.trim()) {
        errors.fullAddress = 'Full audition address is required';
      }
      if (!googleMapsLink.trim()) {
        errors.googleMapsLink = 'Google Maps link is required';
      }
    } else {
      // Validate ONLY the current profession tab
      const currentGroup = finalGroupedArray.find(group => group.professionName === activeTab);

      if (currentGroup) {
        currentGroup.subProfessions.forEach(subProf => {
          const count = subProf.count || 1;

          for (let instanceIndex = 1; instanceIndex <= count; instanceIndex++) {
            const key = `${currentGroup.professionName}_${subProf.subProfessionId}_${instanceIndex}`;
            const state = professionStates[key] || {};
            const errorKey = `${key}_`;

            // Common validations for all professions
            if (!state.opportunity) {
              errors[errorKey + 'opportunity'] = 'Opportunity selection is required';
            }
            if (!state.rolesDescription?.trim()) {
              errors[errorKey + 'rolesDescription'] =
                'Roles & Responsibilities description is required';
            }

            // Salary validation with numeric check
            if (!state.salaryAmount?.trim()) {
              errors[errorKey + 'salaryAmount'] = 'Salary amount is required';
            } else if (isNaN(parseFloat(state.salaryAmount))) {
              errors[errorKey + 'salaryAmount'] = 'Salary must be a valid number';
            } else if (parseFloat(state.salaryAmount) < 0) {
              errors[errorKey + 'salaryAmount'] = 'Salary must be positive';
            }

            // Working days validation with numeric check
            if (!state.workingDays?.trim()) {
              errors[errorKey + 'workingDays'] = 'Working days is required';
            } else if (isNaN(parseInt(state.workingDays, 10))) {
              errors[errorKey + 'workingDays'] = 'Working days must be a valid number';
            } else if (parseInt(state.workingDays, 10) < 1) {
              errors[errorKey + 'workingDays'] = 'Working days must be at least 1';
            }

            if (!state.facilities?.trim()) {
              errors[errorKey + 'facilities'] = 'Facilities description is required';
            }

            // Actor-specific validations
            if (currentGroup.professionName.toUpperCase() === 'ACTOR') {
              if (!state.characterName?.trim()) {
                errors[errorKey + 'characterName'] = 'Character Name is required';
              }

              // Gender validation
              if (!state.gender || state.gender.length === 0) {
                errors[errorKey + 'gender'] = 'Gender selection is required';
              }

              // Age validations with numeric check and range validation
              if (!state.minAge?.trim()) {
                errors[errorKey + 'minAge'] = 'Minimum Age is required';
              } else if (isNaN(parseInt(state.minAge, 10))) {
                errors[errorKey + 'minAge'] = 'Minimum Age must be a valid number';
              } else if (parseInt(state.minAge, 10) < 0) {
                errors[errorKey + 'minAge'] = 'Minimum Age must be positive';
              } else if (parseInt(state.minAge, 10) > 120) {
                errors[errorKey + 'minAge'] = 'Minimum Age must be realistic';
              }

              if (!state.maxAge?.trim()) {
                errors[errorKey + 'maxAge'] = 'Maximum Age is required';
              } else if (isNaN(parseInt(state.maxAge, 10))) {
                errors[errorKey + 'maxAge'] = 'Maximum Age must be a valid number';
              } else if (parseInt(state.maxAge, 10) < parseInt(state.minAge, 10)) {
                errors[errorKey + 'maxAge'] = 'Maximum Age must be greater than Minimum Age';
              } else if (parseInt(state.maxAge, 10) > 120) {
                errors[errorKey + 'maxAge'] = 'Maximum Age must be realistic';
              }

              // Ethnicity validation
              if (!state.ethnicity || state.ethnicity.length === 0) {
                errors[errorKey + 'ethnicity'] = 'Ethnicity selection is required';
              }

              // Height validations with numeric check and range validation
              if (!state.minHeight?.trim()) {
                errors[errorKey + 'minHeight'] = 'Minimum Height is required';
              } else if (isNaN(parseFloat(state.minHeight))) {
                errors[errorKey + 'minHeight'] = 'Minimum Height must be a valid number';
              } else if (parseFloat(state.minHeight) < 0) {
                errors[errorKey + 'minHeight'] = 'Minimum Height must be positive';
              } else if (parseFloat(state.minHeight) > 300) {
                errors[errorKey + 'minHeight'] = 'Minimum Height must be realistic (in cm)';
              }

              if (!state.maxHeight?.trim()) {
                errors[errorKey + 'maxHeight'] = 'Maximum Height is required';
              } else if (isNaN(parseFloat(state.maxHeight))) {
                errors[errorKey + 'maxHeight'] = 'Maximum Height must be a valid number';
              } else if (parseFloat(state.maxHeight) < parseFloat(state.minHeight)) {
                errors[errorKey + 'maxHeight'] =
                  'Maximum Height must be greater than Minimum Height';
              } else if (parseFloat(state.maxHeight) > 300) {
                errors[errorKey + 'maxHeight'] = 'Maximum Height must be realistic (in cm)';
              }

              // Body type validation
              if (!state.bodyType || state.bodyType.length === 0) {
                errors[errorKey + 'bodyType'] = 'Body Type selection is required';
              }

              if (!state.regionalDescription?.trim()) {
                errors[errorKey + 'regionalDescription'] = 'Regional Description is required';
              }
            }

            // Non-Actor validations
            if (currentGroup.professionName.toUpperCase() !== 'ACTOR') {
              if (!state.experienceYears?.trim()) {
                errors[errorKey + 'experienceYears'] = 'Experience Years is required';
              } else if (isNaN(parseInt(state.experienceYears, 10))) {
                errors[errorKey + 'experienceYears'] = 'Experience Years must be a valid number';
              } else if (parseInt(state.experienceYears, 10) < 0) {
                errors[errorKey + 'experienceYears'] = 'Experience Years must be positive';
              }
            }
          }
        });
      }
    }

    return errors;
  };

  const moveToNextTab = () => {
    const errors = validateCurrentTab();

    if (Object.keys(errors).length > 0) {
      setValidationTriggered(true);
      setFieldErrors(errors);
      const errorMessages = Object.values(errors).slice(0, 3);
      Alert.alert(
        'Incomplete Information',
        `Please fill the following fields:\n\n${errorMessages.join('\n')}`,
        [{ text: 'OK' }],
      );
      return;
    }
    setValidationTriggered(false);
    setFieldErrors({});
    if (activeTab === 'PROJECT_DETAIL') {
      if (finalGroupedArray.length > 0) {
        const nextTab = finalGroupedArray[0].professionName;
        setCompletedTabs(prev => new Set([...prev, nextTab]));
        setActiveTab(nextTab);
      }
    } else {
      const currentIndex = finalGroupedArray.findIndex(group => group.professionName === activeTab);

      if (currentIndex < finalGroupedArray.length - 1) {
        const nextTab = finalGroupedArray[currentIndex + 1].professionName;
        setCompletedTabs(prev => new Set([...prev, nextTab]));
        setActiveTab(nextTab);
      } else {
        // Last tab - call saveAudition
        saveAudition();
      }
    }
  };

  const handleTabClick = tabName => {
    if (tabName === 'PROJECT_DETAIL') {
      setActiveTab(tabName);
      return;
    }

    // Check if tab is in completed set
    if (completedTabs.has(tabName)) {
      setActiveTab(tabName);
    } else {
      Alert.alert(
        'Cannot Skip Tabs',
        'Please complete the previous tabs first before accessing this one.',
        [{ text: 'OK' }],
      );
    }
  };

  const FORM_DATA_KEY = 'PROJECT_FORM_DATA';

  const saveFormDataToStorage = useCallback(async () => {
    try {
      const formData = {
        projectTitle,
        projectDescription,
        shootLocations,
        startDate,
        endDate,
        selectedItems,
        subMovieTypes,
        checkbox1,
        checkbox2,
        selectedImage,
        nationalLocations,
        internationalLocations,
        fullAddress,
        googleMapsLink,
        actorGender,
        actorEthnicity,
        actorBodyType,
        professionStates,
        activeTab,
        sameAsPreviousStates,
        savedAt: new Date().toISOString(),
      };

      await AsyncStorage.setItem(
        FORM_DATA_KEY,
        JSON.stringify(formData)
      );
    } catch (error) {
      console.error('Error saving form data:', error);
    }
  }, [
    projectTitle,
    projectDescription,
    shootLocations,
    startDate,
    endDate,
    selectedItems,
    subMovieTypes,
    checkbox1,
    checkbox2,
    selectedImage,
    nationalLocations,
    internationalLocations,
    fullAddress,
    googleMapsLink,
    actorGender,
    actorEthnicity,
    actorBodyType,
    professionStates,
    activeTab,
    sameAsPreviousStates,
  ]);

  useEffect(() => {
    const loadAndCheckFormData = async () => {
      try {
        const savedData = await AsyncStorage.getItem(FORM_DATA_KEY);

        console.log('📂 Checking saved form data:', savedData ? 'EXISTS' : 'EMPTY');

        if (!savedData) {
          console.log('✅ No saved data - starting fresh');
          return;
        }

        const parsedData = JSON.parse(savedData);

        // Check if data is not too old (24 hours)
        const savedAt = new Date(parsedData.savedAt);
        const now = new Date();
        const hoursDiff = (now - savedAt) / (1000 * 60 * 60);

        if (hoursDiff > 24) {
          console.log('⏰ Saved data is too old, clearing it');
          await AsyncStorage.removeItem(FORM_DATA_KEY);
          return;
        }

        console.log('📥 Restoring form data from storage');

        // Restore form data
        if (parsedData.projectTitle) setProjectTitle(parsedData.projectTitle);
        if (parsedData.projectDescription) setProjectDescription(parsedData.projectDescription);
        if (parsedData.shootLocations) setShootLocations(parsedData.shootLocations);
        if (parsedData.startDate) setStartDate(parsedData.startDate);
        if (parsedData.endDate) setEndDate(parsedData.endDate);
        if (parsedData.selectedItems) setSelectedItems(parsedData.selectedItems);
        if (parsedData.subMovieTypes) setSubMovieTypes(parsedData.subMovieTypes);
        if (parsedData.checkbox1 !== undefined) setCheckbox1(parsedData.checkbox1);
        if (parsedData.checkbox2 !== undefined) setCheckbox2(parsedData.checkbox2);
        if (parsedData.selectedImage) setSelectedImage(parsedData.selectedImage);
        if (parsedData.actorGender) setActorGender(parsedData.actorGender);
        if (parsedData.actorEthnicity) setActorEthnicity(parsedData.actorEthnicity);
        if (parsedData.actorBodyType) setActorBodyType(parsedData.actorBodyType);
        if (parsedData.professionStates) setProfessionStates(parsedData.professionStates);
        if (parsedData.sameAsPreviousStates) setSameAsPreviousStates(parsedData.sameAsPreviousStates);
        if (parsedData.activeTab) setActiveTab(parsedData.activeTab);
        if (parsedData.nationalLocations) setNationalLocations(parsedData.nationalLocations);
        if (parsedData.internationalLocations) setInternationalLocations(parsedData.internationalLocations);
        if (parsedData.fullAddress) setFullAddress(parsedData.fullAddress);
        if (parsedData.googleMapsLink) setGoogleMapsLink(parsedData.googleMapsLink);

        console.log('✅ Form data restored successfully');
      } catch (error) {
        console.error('❌ Error loading form data:', error);
      }
    };

    loadAndCheckFormData();
  }, []); // Run only once on mount

  // REMOVE the old useEffect for paymentStatus completely and replace with this:
  useEffect(() => {
    const handlePaymentFailure = async () => {
      const { paymentStatus, errorMessage } = route.params || {};

      if (paymentStatus === 'failed') {
        console.log('❌ Payment failed - form data should be preserved');

        Alert.alert(
          'Payment Failed',
          errorMessage || 'Your form data has been preserved. You can try payment again.',
          [{ text: 'OK' }]
        );

        // Clear the params
        navigation.setParams({
          paymentStatus: undefined,
          errorMessage: undefined
        });
      }
    };

    handlePaymentFailure();
  }, [route.params?.paymentStatus]);

  useEffect(() => {
    if (!projectTitle && !projectDescription) return;

    saveFormDataToStorage();
  }, [projectTitle, projectDescription, saveFormDataToStorage]);

  // Add this after your imports
  const ethnicityData = [
    { id: 'indian', role: 'Indian' },
    { id: 'american', role: 'American' },
    { id: 'british', role: 'British' },
    { id: 'european', role: 'European' },
    { id: 'asian', role: 'Asian' },
    { id: 'african', role: 'African' },
    { id: 'middle_eastern', role: 'Middle Eastern' },
    { id: 'hispanic', role: 'Hispanic' },
    { id: 'chinese', role: 'Chinese' },
    { id: 'japanese', role: 'Japanese' },
    { id: 'korean', role: 'Korean' },
    { id: 'russian', role: 'Russian' },
    { id: 'french', role: 'French' },
    { id: 'german', role: 'German' },
    { id: 'italian', role: 'Italian' },
  ];

  const bodyTypeData = [
    { id: 'slim', role: 'Slim' },
    { id: 'athletic', role: 'Athletic' },
    { id: 'muscular', role: 'Muscular' },
    { id: 'average', role: 'Average' },
    { id: 'curvy', role: 'Curvy' },
    { id: 'plus_size', role: 'Plus Size' },
    { id: 'petite', role: 'Petite' },
    { id: 'tall', role: 'Tall' },
    { id: 'lean', role: 'Lean' },
    { id: 'stocky', role: 'Stocky' },
    { id: 'heavy', role: 'Heavy' },
    { id: 'fit', role: 'Fit' },
  ];

  // Create a function to check form validity and update button state
  const checkFormValidity = useCallback(() => {
    const isValid = validateForm();
  }, [validateForm]);

  // Add useEffect to validate form whenever relevant fields change
  useEffect(() => {
    checkFormValidity();
  }, [checkFormValidity]);

  useEffect(() => {
    const roles = route?.params?.roles || [];
    console.log('=== ROLES FROM PARAMS ===');
    console.log(JSON.stringify(roles, null, 2));

    // Group using Map
    const groupedMap = new Map();

    roles.forEach(role => {
      const professionName = role.professionName;

      if (!groupedMap.has(professionName)) {
        groupedMap.set(professionName, []);
      }
      groupedMap.get(professionName).push(role);
    });

    // Convert to final array
    const finalGroupedArray = Array.from(groupedMap.entries()).map(
      ([professionName, rolesInGroup], index) => {
        const firstRole = rolesInGroup[0];
        return {
          professionName: professionName,
          filmProfessionId: firstRole.filmProfessionId,
          iconFilePath: firstRole.iconFilePath,
          shortCharacters: firstRole.shortCharacters,
          subProfessions: rolesInGroup.map(role => ({
            ...role, // Spread all properties to ensure subProfessionId is included
            id: role.subProfessionId, // Add this for backwards compatibility if needed
          })),
          sortIndex: index,
        };
      },
    );

    setFinalGroupedArray(finalGroupedArray);
    // UPDATED: Initialize states for multiple instances based on count
    const initialStates = {};
    const initialSameAsStates = {};

    finalGroupedArray.forEach(group => {
      group.subProfessions.forEach(subProf => {
        const count = subProf.count || 1; // Use count from subProf

        // Create multiple instances based on count
        for (let instanceIndex = 1; instanceIndex <= count; instanceIndex++) {
          const key = `${group.professionName}_${subProf.subProfessionId}_${instanceIndex}`;

          initialStates[key] = {
            selectedRoles: [],
            salaryAmount: '',
            salaryPeriod: 'daily',
            paymentMode: '',
            workingDays: '',
            characterName: '',
            gender: '',
            minAge: '',
            maxAge: '',
            ethnicity: '',
            minHeight: '',
            maxHeight: '',
            bodyType: '',
            regionalDescription: '',
            facilities: '',
            rolesDescription: '',
            experienceYears: '',
            opportunity: '',
          };

          // Initialize "Same as Previous" for instances > 1
          if (instanceIndex > 1) {
            initialSameAsStates[key] = false;
          }
        }
      });
    });

    setProfessionStates(initialStates);
    setSameAsPreviousStates(initialSameAsStates);
  }, [route?.params?.roles]);

  useEffect(() => {
    if (startDate && endDate) {
    }
  }, [startDate, endDate]);

  const formatDate = dateString => {
    const date = new Date(dateString);
    const options = {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    };
    return date.toLocaleDateString('en-US', options);
  };

  const onDayPress = day => {
    if (!day || !day.dateString) return;

    if (selectingStartDate) {
      setStartDate(day.dateString);
      setEndDate(''); // Reset end date
      setSelectingStartDate(false);
    } else {
      // Only allow end date after start date
      if (new Date(day.dateString) >= new Date(startDate)) {
        setEndDate(day.dateString);
        setShowCalendar(false);
        setSelectingStartDate(true);
      } else {
        Alert.alert('Invalid', 'End date must be after start date');
      }
    }
  };

  const markedDates = () => {
    if (!startDate) return {};
    const marked = {};
    marked[startDate] = {
      startingDay: true,
      color: '#007AFF',
      selected: true,
    };
    if (endDate && endDate !== startDate) {
      marked[endDate] = {
        endingDay: true,
        color: '#007AFF',
        selected: true,
      };
      // Mark in-between dates
      let current = new Date(startDate);
      const end = new Date(endDate);
      current.setDate(current.getDate() + 1);
      while (current < end) {
        const d = current.toISOString().split('T')[0];
        marked[d] = {
          color: '#e3f2fd',
          textColor: '#007AFF',
          selected: true,
        };
        current.setDate(current.getDate() + 1);
      }
    }
    return marked;
  };

  const openCalendar = () => {
    setShowCalendar(true);
    setSelectingStartDate(true);
  };

  const handleSubMovieSelection = selected => {
    setSubMovieTypes(selected);
  };

  const imagePickerOptions = {
    mediaType: 'photo',
    includeBase64: false,
    maxHeight: 2000,
    maxWidth: 2000,
    quality: 0.8,
  };

  const captureFromCamera = () => {
    launchCamera(imagePickerOptions, response => {
      if (response.didCancel || response.errorMessage) {
        return;
      }

      if (response.assets && response.assets[0]) {
        setSelectedImage(response.assets);
      }
    });
  };

  const handleImagePicker = () => {
    Alert.alert('Select Image', 'Choose an option', [
      {
        text: 'Gallery',
        onPress: () => {
          launchImageLibrary(imagePickerOptions, response => {
            if (response.didCancel || response.errorMessage) {
              return;
            }
            if (response.assets && response.assets.length > 0) {
              setSelectedImage(response.assets);
            }
          });
        },
      },
      {
        text: 'Camera',
        onPress: () => {
          launchCamera(imagePickerOptions, response => {
            if (response.didCancel || response.errorMessage) {
              return;
            }
            if (response.assets && response.assets.length > 0) {
              setSelectedImage(response.assets);
            }
          });
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleLongPress = () => {
    captureFromCamera();
  };

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const response = await AuditionServices.getMoviesByCategories();
      setMovies(response);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error('Error fetching movies:', error);
    }
  };

  const fetchMoviesBySubCategory = async selectedMovie => {
    try {
      setLoading(true);
      if (selectedMovie && selectedMovie.id) {
        const response = await AuditionServices.getMoviesBySubcategories(selectedMovie.id);
        setSubMovies(response); // Set the subcategories data
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error('Error fetching subcategories:', error);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  useEffect(() => {
    if (selectedItems && selectedItems.length > 0) {
      fetchMoviesBySubCategory(selectedItems[0]); // Use the first selected item
    } else {
      setSubMovieTypes([]); // Clear subcategories when no movie is selected
    }
  }, [selectedItems]); // This will trigger when selectedItems changes

  // Update the handleSelectionChange function
  const handleSelection = newSelectedItems => {
    setSelectedItems(newSelectedItems);
    // Clear subcategories when movie selection changes
    setSubMovieTypes([]);
  };

  // UPDATED: Handler for field changes with instance support
  const handleDirectorFieldChange = (
    professionName,
    subProfessionId,
    instanceIndex,
    field,
    value,
  ) => {
    const key = `${professionName}_${subProfessionId}_${instanceIndex}`;

    setProfessionStates(prev => {
      const newState = {
        ...prev,
        [key]: {
          ...prev[key],
          [field]: value,
        },
      };
      return newState;
    });
  };

  // UPDATED: Handler for same as previous toggle with instance support
  const handleSameAsPreviousToggle = (professionName, subProfessionId, instanceIndex) => {
    const key = `${professionName}_${subProfessionId}_${instanceIndex}`;
    const previousKey = `${professionName}_${subProfessionId}_${instanceIndex - 1}`;

    setSameAsPreviousStates(prev => {
      const newToggleState = !prev[key];

      // If toggling ON, copy values from previous instance
      if (newToggleState && instanceIndex > 1) {
        const previousValues = professionStates[previousKey];
        if (previousValues) {
          setProfessionStates(prevStates => ({
            ...prevStates,
            [key]: { ...previousValues },
          }));
        }
      } else if (!newToggleState) {
        // If toggling OFF, clear the copied values
        setProfessionStates(prevStates => ({
          ...prevStates,
          [key]: {
            selectedRoles: [],
            salaryAmount: '',
            salaryPeriod: 'daily',
            paymentMode: 'cash',
            workingDays: '',
            characterName: '',
            gender: '',
            minAge: '',
            maxAge: '',
            ethnicity: '',
            minHeight: '',
            maxHeight: '',
            bodyType: '',
            regionalDescription: '',
            facilities: '',
            rolesDescription: '',
            experienceYears: '',
            opportunity: '',
          },
        }));
      }

      return {
        ...prev,
        [key]: newToggleState,
      };
    });
  };

  // UPDATED: Function to get field values with instance support
  const getFieldValue = (professionName, subProfessionId, instanceIndex, field) => {
    const key = `${professionName}_${subProfessionId}_${instanceIndex}`;
    return professionStates[key]?.[field] || '';
  };

  const validateForm = useCallback(() => {
    const newErrors = {};

    if (!projectTitle.trim()) {
      newErrors.projectTitle = 'Project Title is required';
    }

    if (!selectedItems || selectedItems.length === 0) {
      newErrors.movieType = 'Movie Type selection is required';
    }

    if (!subMovieTypes || subMovieTypes.length === 0) {
      newErrors.subMovieType = 'Sub Movie Type selection is required';
    }

    if (!startDate) {
      newErrors.startDate = 'Start Date is required';
    }

    if (!endDate) {
      newErrors.endDate = 'End Date is required';
    }

    if (!projectDescription.trim()) {
      newErrors.projectDescription = 'Project Description is required';
    }

    if (!nationalLocations.trim()) {
      newErrors.nationalLocations = 'National shoot locations are required';
    }

    if (!internationalLocations.trim()) {
      newErrors.internationalLocations = 'International shoot locations are required';
    }

    if (!fullAddress.trim()) {
      newErrors.fullAddress = 'Full audition address is required';
    }

    if (!googleMapsLink.trim()) {
      newErrors.googleMapsLink = 'Google Maps link is required';
    }

    finalGroupedArray.forEach(group => {
      const professionName = group.professionName;

      group.subProfessions.forEach(subProf => {
        const count = subProf.count || 1;

        for (let i = 1; i <= count; i++) {
          const key = `${professionName}_${subProf.subProfessionId}_${i}`;
          const state = professionStates[key] || {};
          const errorKey = `${key}_`;

          if (!state.opportunity) {
            newErrors[errorKey + 'opportunity'] = 'Opportunity selection is required';
          }

          if (!state.rolesDescription?.trim()) {
            newErrors[errorKey + 'rolesDescription'] =
              'Roles & Responsibilities description is required';
          }

          if (!state.salaryAmount?.trim()) {
            newErrors[errorKey + 'salaryAmount'] = 'Salary amount is required';
          }

          if (!state.workingDays?.trim()) {
            newErrors[errorKey + 'workingDays'] = 'Working days is required';
          }

          if (!state.facilities?.trim()) {
            newErrors[errorKey + 'facilities'] = 'Facilities description is required';
          }

          if (professionName.toUpperCase() === 'ACTOR') {
            if (!state.characterName?.trim()) {
              newErrors[errorKey + 'characterName'] = 'Character Name is required';
            }
            if (!state.gender) {
              newErrors[errorKey + 'gender'] = 'Gender selection is required';
            }
            if (!state.minAge?.trim()) {
              newErrors[errorKey + 'minAge'] = 'Minimum Age is required';
            }
            if (!state.maxAge?.trim()) {
              newErrors[errorKey + 'maxAge'] = 'Maximum Age is required';
            }
            if (!state.ethnicity) {
              newErrors[errorKey + 'ethnicity'] = 'Ethnicity selection is required';
            }
            if (!state.minHeight?.trim()) {
              newErrors[errorKey + 'minHeight'] = 'Minimum Height is required';
            }
            if (!state.maxHeight?.trim()) {
              newErrors[errorKey + 'maxHeight'] = 'Maximum Height is required';
            }
            if (!state.bodyType) {
              newErrors[errorKey + 'bodyType'] = 'Body Type selection is required';
            }
            if (!state.regionalDescription?.trim()) {
              newErrors[errorKey + 'regionalDescription'] =
                'Regional Description is required';
            }
          } else {
            if (!state.experienceYears?.trim()) {
              newErrors[errorKey + 'experienceYears'] =
                'Experience Years is required';
            }
          }
        }
      });
    });

    setFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [
    projectTitle,
    selectedItems,
    subMovieTypes,
    startDate,
    endDate,
    projectDescription,
    nationalLocations,
    internationalLocations,
    fullAddress,
    googleMapsLink,
    finalGroupedArray,
    professionStates,
  ]);


  const clearError = fieldName => {
    setFieldErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[fieldName];
      return newErrors;
    });
  };

  // Add this function to check if form is valid

  // Add this function to show validation errors
  const clearFormDataFromStorage = async () => {
    try {
      await AsyncStorage.removeItem(FORM_DATA_KEY);
      await AsyncStorage.removeItem('PROJECTFORMDATA');
      await AsyncStorage.removeItem('projectFormData');
      console.log('🗑️ Form data cleared from AsyncStorage');
    } catch (error) {
      console.error('❌ Error clearing form data:', error);
    }
  };
  // Clear all form fields and reset to initial state
  const clearAllFormFields = useCallback(async () => {
    console.log('🧹 FORCE CLEARING all form fields...');

    // Reset ALL project details
    setProjectTitle('');
    setProjectDescription('');
    setShootLocations('');
    setStartDate('');
    setEndDate('');
    setSelectedItems([]);
    setSubMovieTypes([]);
    setCheckbox1(false);
    setCheckbox2(false);
    setSelectedImage(null);
    setNationalLocations('');
    setInternationalLocations('');
    setFullAddress('');
    setGoogleMapsLink('');
    setActorGender('');
    setActorEthnicity('');
    setActorBodyType('');

    // Reset profession states
    const initialStates = {};
    const initialSameAsStates = {};

    finalGroupedArray.forEach(group => {
      group.subProfessions.forEach(subProf => {
        const count = subProf.count || 1;

        for (let instanceIndex = 1; instanceIndex <= count; instanceIndex++) {
          const key = `${group.professionName}_${subProf.subProfessionId}_${instanceIndex}`;

          initialStates[key] = {
            selectedRoles: [],
            salaryAmount: '',
            salaryPeriod: 'daily',
            paymentMode: 'cash',
            workingDays: '',
            characterName: '',
            gender: '',
            minAge: '',
            maxAge: '',
            ethnicity: '',
            minHeight: '',
            maxHeight: '',
            bodyType: '',
            regionalDescription: '',
            facilities: '',
            rolesDescription: '',
            experienceYears: '',
            opportunity: '',
          };

          if (instanceIndex > 1) {
            initialSameAsStates[key] = false;
          }
        }
      });
    });

    setProfessionStates(initialStates);
    setSameAsPreviousStates(initialSameAsStates);

    // Reset tab and validation states
    setActiveTab('PROJECT_DETAIL');
    setValidationTriggered(false);
    setFieldErrors({});
    setCompletedTabs(new Set(['PROJECT_DETAIL']));

    // Reset payment-related states
    setIsProjectSaved(false);
    setSavedProjectId(null);
    setBillData(null);
    setLiveDays(1);
    setShowSummaryModal(false);
    setPaymentLoading(false);
    setPostPaymentLoading(false);

    // Clear AsyncStorage
    try {
      await AsyncStorage.removeItem(FORM_DATA_KEY);
      await AsyncStorage.removeItem('PROJECTFORMDATA');
      await AsyncStorage.removeItem('projectFormData');
      console.log('✅ All form fields and storage cleared');
    } catch (error) {
      console.error('❌ Error clearing storage:', error);
    }
  }, [finalGroupedArray]);



  useEffect(() => {
    if (showSummaryModal && !liveDays) {
      setLiveDays(''); // Set default value when modal opens
    }
  }, [liveDays, showSummaryModal]);

  const saveAudition = async () => {
    if (isProjectSaved && savedProjectId && billData) {
      setShowSummaryModal(true);
      return;
    }
    setValidationTriggered(true);
    const errors = validateForm();

    if (!errors) {
      // Collect all empty field names for display
      const emptyFields = [];

      // Project Details validation
      if (!productionCompanyName.trim()) {
        emptyFields.push('Production Company Name');
      }
      if (!projectTitle.trim()) {
        emptyFields.push('Project Title');
      }
      if (!selectedItems || selectedItems.length === 0) {
        emptyFields.push('Movie Type');
      }
      if (!subMovieTypes || subMovieTypes.length === 0) {
        emptyFields.push('Sub Movie Type');
      }
      if (!startDate) {
        emptyFields.push('Start Date');
      }
      if (!endDate) {
        emptyFields.push('End Date');
      }
      if (!projectDescription.trim()) {
        emptyFields.push('Project Description');
      }
      if (!nationalLocations.trim()) {
        emptyFields.push('National Locations');
      }
      if (!internationalLocations.trim()) {
        emptyFields.push('International Locations');
      }
      if (!fullAddress.trim()) {
        emptyFields.push('Full Address');
      }
      if (!googleMapsLink.trim()) {
        emptyFields.push('Google Maps Link');
      }

      // Check profession forms for empty fields
      finalGroupedArray.forEach(group => {
        const professionName = group.professionName;

        group.subProfessions.forEach(subProf => {
          const count = subProf.count || 1;

          for (let instanceIndex = 1; instanceIndex <= count; instanceIndex++) {
            const key = `${professionName}_${subProf.subProfessionId}_${instanceIndex}`;
            const state = professionStates[key] || {};

            if (!state.opportunity) {
              emptyFields.push(`${subProf.subProfessionName} ${instanceIndex} - Opportunity`);
            }
            if (!state.rolesDescription?.trim()) {
              emptyFields.push(
                `${subProf.subProfessionName} ${instanceIndex} - Roles & Responsibilities`,
              );
            }
            if (!state.salaryAmount?.trim()) {
              emptyFields.push(`${subProf.subProfessionName} ${instanceIndex} - Salary Amount`);
            }
            if (!state.workingDays?.trim()) {
              emptyFields.push(`${subProf.subProfessionName} ${instanceIndex} - Working Days`);
            }
            if (!state.facilities?.trim()) {
              emptyFields.push(`${subProf.subProfessionName} ${instanceIndex} - Facilities`);
            }

            // Actor-specific validations
            if (professionName.toUpperCase() === 'ACTOR') {
              if (!state.characterName?.trim()) {
                emptyFields.push(`${subProf.subProfessionName} ${instanceIndex} - Character Name`);
              }
              if (!state.gender) {
                emptyFields.push(`${subProf.subProfessionName} ${instanceIndex} - Gender`);
              }
              if (!state.minAge?.trim()) {
                emptyFields.push(`${subProf.subProfessionName} ${instanceIndex} - Minimum Age`);
              }
              if (!state.maxAge?.trim()) {
                emptyFields.push(`${subProf.subProfessionName} ${instanceIndex} - Maximum Age`);
              }
              if (!state.ethnicity) {
                emptyFields.push(`${subProf.subProfessionName} ${instanceIndex} - Ethnicity`);
              }
              if (!state.minHeight?.trim()) {
                emptyFields.push(`${subProf.subProfessionName} ${instanceIndex} - Minimum Height`);
              }
              if (!state.maxHeight?.trim()) {
                emptyFields.push(`${subProf.subProfessionName} ${instanceIndex} - Maximum Height`);
              }
              if (!state.bodyType) {
                emptyFields.push(`${subProf.subProfessionName} ${instanceIndex} - Body Type`);
              }
              if (!state.regionalDescription?.trim()) {
                emptyFields.push(
                  `${subProf.subProfessionName} ${instanceIndex} - Regional Description`,
                );
              }
            }

            // Director and other profession validations
            if (professionName.toUpperCase() !== 'ACTOR') {
              if (!state.experienceYears?.trim()) {
                emptyFields.push(
                  `${subProf.subProfessionName} ${instanceIndex} - Experience Years`,
                );
              }
            }
          }
        });
      });

      return; // Exit early if validation fails
    }

    try {
      setLoading(true);
      const teamNeeds = [];

      // ADDED: Debug log before processing
      console.log('\n========================================');
      console.log('🚀 STARTING TEAM NEEDS CONSTRUCTION');
      console.log('========================================\n');

      finalGroupedArray.forEach((group, groupIndex) => {
        console.log(`\n📋 Group ${groupIndex + 1}: ${group.professionName}`);
        console.log('─────────────────────────────────────');

        group.subProfessions.forEach((subProf, subIndex) => {
          const count = subProf.count || 1;
          console.log(`  ├─ SubProfession: ${subProf.subProfessionName}`);
          console.log(`  ├─ Count: ${count}`);
          console.log(`  └─ ID: ${subProf.subProfessionId}\n`);
          console.log(subProf, '......................');
          // Track which instances have "Same as Previous" enabled
          const consolidatedEntries = new Map();

          // First, identify consolidation groups and separate entries
          for (let instanceIndex = 1; instanceIndex <= count; instanceIndex++) {
            let consolidationKey; // Declare here

            const key = `${group.professionName}_${subProf.subProfessionId}_${instanceIndex}`;
            const state = professionStates[key] || {};
            const isSameAsPrevious = instanceIndex > 1 && sameAsPreviousStates[key];

            // ADDED: Debug each instance state
            console.log(`    🔍 Instance ${instanceIndex} (Key: ${key}):`);
            console.log(`       ├─ Same as Previous: ${isSameAsPrevious}`);

            if (group.professionName.toUpperCase() === 'ACTOR') {
              console.log(`       ├─ Character: ${state.characterName || 'N/A'}`);
              console.log(`       ├─ Gender: ${state.gender?.[0]?.role || 'N/A'}`);
              console.log(`       ├─ Age: ${state.minAge || 'N/A'} - ${state.maxAge || 'N/A'}`);
              console.log(
                `       ├─ Height: ${state.minHeight || 'N/A'} - ${state.maxHeight || 'N/A'}`,
              );
              console.log(`       ├─ Ethnicity: ${state.ethnicity?.[0]?.role || 'N/A'}`);
              console.log(`       └─ Body Type: ${state.bodyType?.[0]?.role || 'N/A'}\n`);
            } else {
              console.log(`       ├─ Experience: ${state.experienceYears || 'N/A'} years`);
              console.log(`       └─ Opportunity: ${state.opportunity || 'N/A'}\n`);
            }

            if (instanceIndex === 1 || !isSameAsPrevious) {
              const consolidationKey = instanceIndex === 1 ? 'first' : `separate_${instanceIndex}`;

              if (!consolidatedEntries.has(consolidationKey)) {
                consolidatedEntries.set(consolidationKey, {
                  state: state,
                  count: 1,
                  baseInstanceIndex: instanceIndex,
                });
              }
            } else {
              if (consolidatedEntries.has('first')) {
                consolidationKey = 'first';
                const firstEntry = consolidatedEntries.get('first');
                firstEntry.count += 1;
              }
            }
          }

          console.log(`    📊 Consolidated Entries: ${consolidatedEntries.size}`);

          // Now create database entries from consolidated groups
          consolidatedEntries.forEach((entry, consolidationKey) => {
            const state = entry.state;

            if (group.professionName.toUpperCase() === 'ACTOR') {
              // ADDED: Parse and validate before pushing
              const ageFrom = parseInt(state.minAge, 10);
              const ageTo = parseInt(state.maxAge, 10);
              const heightMin = parseFloat(state.minHeight);
              const heightMax = parseFloat(state.maxHeight);
              const salary = parseFloat(state.salaryAmount);
              const workDays = parseInt(state.workingDays, 10);

              // ADDED: Validation check
              if (isNaN(ageFrom) || isNaN(ageTo) || isNaN(heightMin) || isNaN(heightMax)) {
                console.error('\n⚠️  ERROR: Invalid numeric values detected!');
                console.error('─────────────────────────────────────');
                console.error(
                  `   minAge: "${state.minAge}" → ${ageFrom} ${isNaN(ageFrom) ? '❌' : '✓'}`,
                );
                console.error(
                  `   maxAge: "${state.maxAge}" → ${ageTo} ${isNaN(ageTo) ? '❌' : '✓'}`,
                );
                console.error(
                  `   minHeight: "${state.minHeight}" → ${heightMin} ${
                    isNaN(heightMin) ? '❌' : '✓'
                  }`,
                );
                console.error(
                  `   maxHeight: "${state.maxHeight}" → ${heightMax} ${
                    isNaN(heightMax) ? '❌' : '✓'
                  }`,
                );
                console.error('   ⛔ Skipping this entry!\n');
                return; // Skip this entry
              }

              const actorEntry = {
                characterName: state.characterName || null,
                gender: state.gender?.[0]?.role || null,
                ageFrom: ageFrom,
                ageTo: ageTo,
                ethnicity: state.ethnicity?.[0]?.role || null,
                heightMin: heightMin,
                heightMax: heightMax,
                bodyType: state.bodyType?.[0]?.role || null,
                regionalDemonyms: [state.regionalDescription || ''],
                // REMOVED: experienceYears - not in Actor backend structure
                opportunity: state.opportunity || null,
                rolesResponsibilities: [state.rolesDescription || ''],
                salary: isNaN(salary) ? 0 : salary,
                salaryType: state.salaryPeriod || 'daily',
                paymentMode: state.paymentMode || 'cash',
                workDays: isNaN(workDays) ? 0 : workDays,
                facilitiesProvided: [state.facilities || ''],
                subProfessionId: subProf.subProfessionId,
                professionId: subProf.filmProfessionId,
                dateOfShoot: selectedDate || '',
                daysOfShoot: '02-09-2025',
                count: entry.count,
              };

              // ADDED: Debug log the constructed entry
              console.log(`\n    ✅ Actor Entry Created (${consolidationKey}):`);
              console.log('    ─────────────────────────────────────');
              console.log(`       Character: ${actorEntry.characterName}`);
              console.log(`       Gender: ${actorEntry.gender}`);
              console.log(`       Age Range: ${actorEntry.ageFrom} - ${actorEntry.ageTo} years`);
              console.log(
                `       Height Range: ${actorEntry.heightMin} - ${actorEntry.heightMax} cm`,
              );
              console.log(`       Ethnicity: ${actorEntry.ethnicity}`);
              console.log(`       Body Type: ${actorEntry.bodyType}`);
              console.log(`       Regional: ${actorEntry.regionalDemonyms[0]}`);
              console.log(`       Salary: ₹${actorEntry.salary} (${actorEntry.salaryType})`);
              console.log(`       Work Days: ${actorEntry.workDays}`);
              console.log(`       Count: ${actorEntry.count}\n`);

              teamNeeds.push(actorEntry);
            } else {
              // Non-Actor professions
              const experienceYears = parseInt(state.experienceYears, 10);
              const salary = parseFloat(state.salaryAmount);
              const workDays = parseInt(state.workingDays, 10);

              const nonActorEntry = {
                opportunity: state.opportunity || null,
                rolesResponsibilities: [state.rolesDescription || ''],
                salary: isNaN(salary) ? 0 : salary,
                salaryType: state.salaryPeriod || 'daily',
                paymentMode: state.paymentMode || 'cash',
                workDays: isNaN(workDays) ? 0 : workDays,
                facilitiesProvided: [state.facilities || ''],
                subProfessionId: subProf.subProfessionId,
                professionId: subProf.filmProfessionId,
                experienceYears: isNaN(experienceYears) ? 0 : experienceYears,
                dateOfShoot: selectedDate || '',
                daysOfShoot: '02-09-2025',
                count: entry.count,
              };
              console.log(nonActorEntry.subProfessionId, '{{{{{{{{{{{{{{');
              console.log(`\n    ✅ Non-Actor Entry Created (${consolidationKey}):`);
              console.log('    ─────────────────────────────────────');
              console.log(`       Experience: ${nonActorEntry.experienceYears} years`);
              console.log(`       Salary: ₹${nonActorEntry.salary} (${nonActorEntry.salaryType})`);
              console.log(`       Work Days: ${nonActorEntry.workDays}`);
              console.log(`       Count: ${nonActorEntry.count}\n`);

              teamNeeds.push(nonActorEntry);
            }
          });
        });
      });
      console.log(teamNeeds, '__----teamneeds');

      // ADDED: Final debug of teamNeeds array
      console.log('\n========================================');
      console.log('📦 FINAL TEAM NEEDS ARRAY');
      console.log('========================================');
      console.log(`Total Entries: ${teamNeeds.length}\n`);
      console.log(JSON.stringify(teamNeeds, null, 2));
      console.log('\n========================================\n');

      const auditionData = {
        productionCompanyName: route.params.companyName,
        projectTitle,
        country: route.params.selectedCountry.name,
        industries: [route.params.selectedCountry.name],
        dubbedCountry: route.params.isDubbed ? route.params.selectedCountry2.name : '',
        dubbedIndustries: route.params.isDubbed ? [route.params.industries2.industryName] : [''],
        platforms: [route.params.selectedPlatform.platformName],
        movieTypes: selectedItems.length > 0 ? [selectedItems[0]?.name] : [],
        themeMovieTypes: subMovieTypes.length > 0 ? [subMovieTypes[0]?.name] : [],
        shootLocations: shootLocations
          .split(',')
          .map(location => location.trim())
          .filter(location => location),
        shootStartDate: startDate,
        shootEndDate: endDate,
        projectDescription,
        companyId: route.params.companyId,
        nationalShootLocations: [nationalLocations],
        interNationalShootLocations: [internationalLocations],
        auditionFullAddress: fullAddress,
        locationWebsite: googleMapsLink,
        noOfDays: parseInt(liveDays, 10),
        daysOfShoot: '2025-09-02',
        teamNeeds: teamNeeds,
      };

      // ADDED: Debug final auditionData before sending
      console.log('========================================');
      console.log('📤 FINAL AUDITION DATA PAYLOAD');
      console.log('========================================\n');
      console.log(JSON.stringify(auditionData, null, 2));
      console.log('\n========================================\n');

      const formData = new FormData();
      formData.append('auditionDetails', {
        name: 'auditionDetails',
        type: 'application/json',
        string: JSON.stringify(auditionData),
      });

      if (selectedImage && selectedImage.length > 0) {
        formData.append('profilePictureFiles', {
          uri: selectedImage[0].uri,
          type: selectedImage[0].type || 'image/jpeg',
          name: selectedImage[0].fileName || 'audition_image.jpg',
        });
      }

      console.log('🚀 Sending request to /audition/saveAuditions...\n');
      const response = await privateAPI.post('/audition/saveAuditions', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      });
      setLoading(true);

      console.log('========================================');
      console.log('✅ SUCCESS - API Response');
      console.log('========================================\n');
      console.log(JSON.stringify(response.data, null, 2));
      console.log('\n========================================\n');

      if (response?.data?.data?.id) {
        setSavedProjectId(response?.data?.data?.id);
        setTeamNeed(response?.data?.data?.totalTeamNeedCount);
        setIsProjectSaved(true); // Mark as saved
        setValidationTriggered(false);
        setShowSummaryModal(true);
      }
      setLoading(false);
      return response.data;
    } catch (error) {
      console.error('\n========================================');
      console.error('❌ ERROR - Saving Audition Failed');
      console.error('========================================\n');
      console.error('Error:', error);

      if (error.response) {
        console.error('Response Data:', error.response.data);
        console.error('Response Status:', error.response.status);
        console.error('Response Headers:', error.response.headers);
        Alert.alert(
          'Error',
          `Failed to save audition: ${error.response.data?.message || 'Please try again.'}`,
        );
      } else if (error.request) {
        console.error('Request Error:', error.request);
        Alert.alert('Error', 'No response from server. Please check your connection.');
      } else {
        console.error('Error Message:', error.message);
        Alert.alert('Error', 'Failed to save audition. Please try again.');
      }
      console.error('\n========================================\n');
      setLoading(false);
      throw error;
    }
  };

  // Function to render tab content based on active tab
  const renderTabContent = () => {
    if (activeTab === 'PROJECT_DETAIL') {
      return renderProjectDetailForm();
    }

    // Find the corresponding profession group
    const currentGroup = finalGroupedArray.find(group => group.professionName === activeTab);
    if (currentGroup) {
      return renderProfessionForm(currentGroup);
    }

    return null;
  };

  // Function to render project detail form
  const renderProjectDetailForm = () => (
    <KeyboardAwareScrollView enableOnAndroid={true} keyboardShouldPersistTaps="handled">
      <View style={styles.sectionContainer}>
        <Text style={styles.hyphen_seperator}>PROJECT DETAIL INFORMATION FORM</Text>
        <Text style={styles.subtitle}>
          Welcome! Let us know more information about your Project needs.
        </Text>

        <Text style={styles.titleHead}>Production Company Name</Text>
        <Text style={styles.subtitle}>
          This information cant be changed once registered & verified successfully with us!
        </Text>

        <TextInput
          style={[styles.input, { backgroundColor: theme.backgroundColorSecondary }]}
          placeholder="Enter Production Company Name"
          placeholderTextColor="rgb(145, 145, 145)"
          value={route.params.companyName}
          editable={false}
        />
        {validationTriggered && fieldErrors.productionCompanyName && (
          <Text style={styles.errorText}>{fieldErrors.productionCompanyName}</Text>
        )}

        <Text style={styles.titleHead}>Project Title Name</Text>
        <Text style={styles.subtitle}>What title have you decided on for your project?</Text>

        <TextInput
          style={[
            styles.input,
            validationTriggered && fieldErrors.projectTitle && styles.inputError,
            { backgroundColor: theme.backgroundColorSecondary }
          ]}
          placeholder="Suggest a title name to your project"
          placeholderTextColor="rgb(145, 145, 145)"
          value={projectTitle}
          onChangeText={text => {
            setProjectTitle(text);
            clearError('projectTitle');
          }}
        />
        {validationTriggered && fieldErrors.projectTitle && (
          <Text style={styles.errorText}>{fieldErrors.projectTitle}</Text>
        )}

        <Text style={styles.titleHead}>List of Movie Types</Text>
        <Text style={styles.subtitle}>What is your Movie type and how does it refers to?</Text>

        <View style={[validationTriggered && fieldErrors.movieType && styles.pickerError]}>
          <RNPicker
            data={movies}
            selectedItems={selectedItems}
            onSelectionChange={selected => {
              console.log('Selected from RNPicker:', selectedItems);
              handleSelection(selected);
              clearError('movieType');
            }}
            displayKey="name"
            valueKey="id"
            placeholder="Select the list of Movie types"
            placeholderStyle={styles.textCenter}
            searchable={true}
            showSelectedCount={true}
            maxHeight={250}
            checkboxColor="#007AFF"
            multiple={false}
          />
          <Text style={styles.subtitle}>For example: "Theme" </Text>
          {validationTriggered && fieldErrors.movieType && (
            <Text style={styles.errorText}>{fieldErrors.movieType}</Text>
          )}
        </View>

        {selectedItems.length > 0 && (
          <View style={[validationTriggered && fieldErrors.subMovieType && styles.pickerError]}>
            <Text style={styles.titleHead}>List of {selectedItems[0]?.name || ''} Types</Text>
            <Text style={styles.subtitle}>
              What types of {selectedItems[0]?.name || 'Theme'} Movie is it?
            </Text>

            <RNPicker
              data={subMovies}
              selectedItems={subMovieTypes}
              onSelectionChange={selected => {
                console.log('Selected from RNPicker:', selected);
                handleSubMovieSelection(selected);
                clearError('subMovieType');
              }}
              displayKey="name"
              valueKey="id"
              placeholder={`Select the list of ${selectedItems[0]?.name || 'Movie'} types`}
              placeholderStyle={styles.textCenter}
              searchable={true}
              showSelectedCount={true}
              maxHeight={250}
              checkboxColor="#007AFF"
              multiple={false}
            />
            <Text style={styles.subtitle}>
              For example: "{selectedItems[0]?.name || 'Theme'} Movies"
            </Text>
            {validationTriggered && fieldErrors.subMovieType && (
              <Text style={styles.errorText}>{fieldErrors.subMovieType}</Text>
            )}
          </View>
        )}

        <Text style={styles.titleHead}>List your Project Shoot Locations</Text>

        {/* UPDATED: National Locations with validation triggered condition */}
        <TextInput
          placeholder="List city names for National locations..."
          style={[
            styles.input,
            { backgroundColor: theme.backgroundColorSecondary },
            validationTriggered && fieldErrors.nationalLocations && styles.inputError,
          ]}
          value={nationalLocations}
          onChangeText={text => {
            setNationalLocations(text);
            clearError('nationalLocations');
          }}
          placeholderTextColor="rgb(145, 145, 145)"
          multiline={true}
        />
        {validationTriggered && fieldErrors.nationalLocations && (
          <Text style={styles.errorText}>{fieldErrors.nationalLocations}</Text>
        )}

        {/* UPDATED: International Locations with validation triggered condition */}
        <TextInput
          placeholder="List city names for International locations..."
          style={[
            styles.input,
            { backgroundColor: theme.backgroundColorSecondary },
            validationTriggered && fieldErrors.internationalLocations && styles.inputError,
          ]}
          value={internationalLocations}
          onChangeText={text => {
            setInternationalLocations(text);
            clearError('internationalLocations');
          }}
          placeholderTextColor="rgb(145, 145, 145)"
          multiline={true}
        />
        {validationTriggered && fieldErrors.internationalLocations && (
          <Text style={styles.errorText}>{fieldErrors.internationalLocations}</Text>
        )}

        <View>
          <Text style={styles.titleHead}>Where will the audition be held?</Text>

          <View>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: theme.backgroundColorSecondary },
                validationTriggered && fieldErrors.fullAddress && styles.inputError,
              ]}
              placeholder="Enter the Full Address"
              placeholderTextColor="rgb(145, 145, 145)"
              value={fullAddress}
              onChangeText={text => {
                setFullAddress(text);
                clearError('fullAddress');
              }}
            />
            {validationTriggered && fieldErrors.fullAddress && (
              <Text style={styles.errorText}>{fieldErrors.fullAddress}</Text>
            )}
            <Text style={styles.subtitle}>
              For example: No. 123, Ab Cross, BC Main, CD Road, DC City - 123456
            </Text>

            <View
              style={styles.view28}
            >
              {/* UPDATED: Google Maps Link with validation triggered condition */}
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: theme.backgroundColorSecondary },
                  styles.w80,
                  validationTriggered && fieldErrors.googleMapsLink && styles.inputError,
                ]}
                placeholder="Paste the Google Maps Link here!"
                placeholderTextColor="rgb(145, 145, 145)"
                value={googleMapsLink}
                onChangeText={text => {
                  setGoogleMapsLink(text);
                  clearError('googleMapsLink');
                }}
              />
              <TouchableOpacity
                style={[
                  styles.input,
                  { backgroundColor: theme.backgroundColorSecondary },
                  styles.addressContainer,
                  { borderColor: theme.color }
                ]}
              >
                <Image source={Images.linklight} style={{ width: 30, height: 30 }} />
              </TouchableOpacity>
            </View>
            {validationTriggered && fieldErrors.googleMapsLink && (
              <Text style={styles.errorText}>{fieldErrors.googleMapsLink}</Text>
            )}
          </View>
        </View>

        <View>
          <Text style={styles.titleHead}>When does Shooting Starts?(Appx. Date)</Text>

          <TouchableOpacity
            style={[
              { backgroundColor: theme.backgroundColorSecondary, borderColor: theme.color },
              styles.datePickerContainer,
              validationTriggered &&
<<<<<<< HEAD
                (fieldErrors.startDate || fieldErrors.endDate) && {
                  borderColor: '#ff0000',
                  borderWidth: 2,
                },
=======
              (fieldErrors.startDate || fieldErrors.endDate) && styles.errorBorder
>>>>>>> d7ba0e1 (audtion module completed)
            ]}
            onPress={() => {
              openCalendar();
              clearError('startDate');
              clearError('endDate');
            }}
          >
            <View style={styles.calendarIconContainer}>
              <Text style={styles.calendarIcon}>📅</Text>
            </View>

            <Text style={styles.dateRangeText}>
              {startDate ? formatDate(startDate) : 'Start Date'} -{' '}
              {endDate ? formatDate(endDate) : 'End Date'}
            </Text>
          </TouchableOpacity>
          {validationTriggered && (fieldErrors.startDate || fieldErrors.endDate) && (
            <Text style={styles.errorText}>{fieldErrors.startDate || fieldErrors.endDate}</Text>
          )}

          <Modal
            visible={showCalendar}
            transparent={true}
            animationType="slide"
            onRequestClose={() => {
              setShowCalendar(false);
              setSelectingStartDate(true);
            }}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <TouchableOpacity
                    onPress={() => {
                      setShowCalendar(false);
                      setSelectingStartDate(true);
                    }}
                  >
                    <Text style={styles.modalButton}>Cancel</Text>
                  </TouchableOpacity>

                  <Text style={styles.modalTitle}>
                    Select {selectingStartDate ? 'Start' : 'End'} Date
                  </Text>

                  <TouchableOpacity
                    onPress={() => {
                      setShowCalendar(false);
                      setSelectingStartDate(true);
                    }}
                  >
                    <Text style={[styles.modalButton, styles.confirmButton]}>Done</Text>
                  </TouchableOpacity>
                </View>
                <Calendar
                  style={{ backgroundColor: theme.backgroundColor }}
                  markedDates={markedDates()}
                  markingType={'period'}
                  onDayPress={onDayPress}
                />
              </View>
            </View>
          </Modal>
        </View>

        <View>
          <Text style={[styles.titleHead, globals.m_0]}>Describe details about the Project</Text>
          <TextInput
            placeholder="Tell about the project needs..."
            style={[
              styles.input,
              { backgroundColor: theme.backgroundColorSecondary },
              validationTriggered && fieldErrors.projectDescription && styles.inputError,
            ]}
            value={projectDescription}
            onChangeText={text => {
              setProjectDescription(text);
              clearError('projectDescription');
            }}
            placeholderTextColor="rgb(145, 145, 145)"
          />
          {validationTriggered && fieldErrors.projectDescription && (
            <Text style={styles.errorText}>{fieldErrors.projectDescription}</Text>
          )}
        </View>

        <View>
          <Text style={styles.titleHead}>Set the Audition Profile Picture</Text>
          <TouchableOpacity
            onPress={handleImagePicker}
            onLongPress={handleLongPress}
            delayLongPress={500}
          >
            <Text style={[styles.input, { backgroundColor: theme.backgroundColorSecondary, borderColor: theme.color },
            styles.choosePicture]}>
              Choose any one Picture
            </Text>
            <View style={[styles.imagePicker, { backgroundColor: theme.backgroundColorSecondary, borderColor: theme.color }]}>
              <Image source={Images.image_picker_icon} style={styles.image} />
            </View>
          </TouchableOpacity>

          {/* Display selected image */}
          {selectedImage && selectedImage[0] && (
            <View style={styles.imageContainer}>
              <Text style={styles.imageLabel}>Selected Image:</Text>
              <Image
                source={{ uri: selectedImage[0].uri }}
                style={styles.selectedImage}
                resizeMode="cover"
              />
            </View>
          )}
        </View>
      </View>
    </KeyboardAwareScrollView>
  );

  // UPDATED: Function to render profession form with multiple instances
  const renderProfessionForm = group => (
    <KeyboardAwareScrollView enableOnAndroid={true} keyboardShouldPersistTaps="handled">
      <View style={styles.sectionContainer}>
        {group.subProfessions.map((subRole, subIndex) => {
          const count = subRole.count || 1;

          return (
            <View key={subRole.subProfessionId}>
              <Text style={styles.titleHead}>List of Selected Team Needs</Text>
              <View style={styles.row}>
                <View style={[styles.subProfessionItem, styles.w75, { borderColor: theme.color, backgroundColor: theme.backgroundColorSecondary }]}>
                  <Image source={{ uri: subRole.iconFilePath }} style={styles.image1} />
                  <Text style={styles.subProfessionName}>{subRole.subProfessionName}</Text>
                </View>
                <View style={[styles.subProfessionItem, styles.w20, { borderColor: theme.color, backgroundColor: theme.backgroundColorSecondary }]}>
                  <Text style={[styles.subProfessionNumber, { borderColor: theme.color }]}>{subRole.count}</Text>
                </View>
              </View>

              {/* UPDATED: Loop through count to render multiple forms */}
              {Array.from({ length: count }, (_, instanceIndex) => {
                const actualInstanceIndex = instanceIndex + 1;
                const key = `${group.professionName}_${subRole.subProfessionId}_${actualInstanceIndex}`;
                const errorKey = `${key}_`;
                const showSameAsPrevious = actualInstanceIndex > 1;

                return (
                  <View
                    key={actualInstanceIndex}
                    style={styles.view26}
                  >
                    <Text style={[styles.hyphen_seperator,]}>
                      {subRole.subProfessionName} {actualInstanceIndex} Details
                    </Text>

                    {/* Same as Previous Switch */}
                    {showSameAsPrevious && (
                      <View
                        style={styles.view25}
                      >
                        <Text style={styles.text6}>
                          Same as Previous
                        </Text>
                        <Switch
                          value={sameAsPreviousStates[key] || false}
                          onValueChange={() =>
                            handleSameAsPreviousToggle(
                              group.professionName,
                              subRole.subProfessionId,
                              actualInstanceIndex,
                            )
                          }
                        />
                      </View>
                    )}

                    {/* Conditional Fields Based on Profession */}
                    {group.professionName.toUpperCase() === 'ACTOR' ? (
                      <View>
                        {/* Character Name Field */}
                        <View>
                          <Text style={styles.titleHead}>Character Name</Text>
                          <Text style={styles.subtitle}>
                            What is the character name for this role?
                          </Text>
                          <TextInput
                            style={[
                              styles.input,
                              { backgroundColor: theme.backgroundColorSecondary },
                              sameAsPreviousStates[key] && globals.opacity50,
                              validationTriggered &&
                                fieldErrors[errorKey + 'characterName'] &&
                                styles.inputError,
                            ]}
                            placeholder="Enter character name..."
                            placeholderTextColor="rgb(145, 145, 145)"
                            value={getFieldValue(
                              group.professionName,
                              subRole.subProfessionId,
                              actualInstanceIndex,
                              'characterName',
                            )}
                            onChangeText={text => {
                              if (!sameAsPreviousStates[key]) {
                                handleDirectorFieldChange(
                                  group.professionName,
                                  subRole.subProfessionId,
                                  actualInstanceIndex,
                                  'characterName',
                                  text,
                                );
                                clearError(errorKey + 'characterName');
                              }
                            }}
                            editable={!sameAsPreviousStates[key]}
                          />
                          {validationTriggered && fieldErrors[errorKey + 'characterName'] && (
                            <Text style={styles.errorText}>
                              {fieldErrors[errorKey + 'characterName']}
                            </Text>
                          )}
                        </View>

                        {/* Gender Selection */}
                        <View>
                          <Text style={styles.titleHead}>Gender Requirement</Text>
                          <Text style={styles.subtitle}>
                            Set the gender requirement for your project?
                          </Text>
                          <View
                            style={[
                              validationTriggered &&
                                fieldErrors[errorKey + 'gender'] &&
                                styles.pickerError,
                            ]}
                          >
                            <RNPicker
                              data={[
                                { id: 'male', role: 'Male' },
                                { id: 'female', role: 'Female' },
                                { id: 'transgender', role: 'Transgender' },
                                { id: 'boy', role: 'Boy' },
                                { id: 'girl', role: 'Girl' },
                                { id: 'any', role: 'Any Gender' },
                              ]}
                              selectedItems={
                                getFieldValue(
                                  group.professionName,
                                  subRole.subProfessionId,
                                  actualInstanceIndex,
                                  'gender',
                                ) || []
                              }
                              onSelectionChange={selected => {
                                if (!sameAsPreviousStates[key]) {
                                  const genderValue =
                                    selected && selected.length > 0 ? selected[0].role : '';
                                  if (actualInstanceIndex === 1) setActorGender(genderValue);
                                  handleDirectorFieldChange(
                                    group.professionName,
                                    subRole.subProfessionId,
                                    actualInstanceIndex,
                                    'gender',
                                    selected,
                                  );
                                  clearError(errorKey + 'gender');
                                }
                              }}
                              displayKey="role"
                              valueKey="id"
                              placeholder="Select Gender"
                              placeholderTextColor="rgb(145, 145, 145)"
                              searchable={false}
                              showSelectedCount={true}
                              maxHeight={250}
                              checkboxColor="#007AFF"
                              multiple={false}
                              disabled={sameAsPreviousStates[key]}
                            />
                          </View>
                          <Text style={styles.subtitle}>For example: "Male"</Text>
                          {validationTriggered && fieldErrors[errorKey + 'gender'] && (
                            <Text style={styles.errorText}>{fieldErrors[errorKey + 'gender']}</Text>
                          )}
                        </View>

                        {/* Age Range */}
                        <View>
                          <Text style={styles.titleHead}>Age Requirement</Text>
                          <Text style={styles.subtitle}>
                            Customize the age requirement for your project?
                          </Text>
                          <View style={styles.view23} >
                            <View style={styles.view24}>
                              <TextInput
                                style={[
                                  styles.inputSmall2,
                                  { backgroundColor: theme.backgroundColorSecondary },
                                  sameAsPreviousStates[key] && globals.opacity50,
                                  validationTriggered &&
<<<<<<< HEAD
                                    fieldErrors[errorKey + 'minAge'] && { borderColor: '#ff0000' },
=======
                                  fieldErrors[errorKey + 'minAge'] && styles.errorBorder,
>>>>>>> d7ba0e1 (audtion module completed)
                                ]}
                                keyboardType="numeric"
                                value={getFieldValue(
                                  group.professionName,
                                  subRole.subProfessionId,
                                  actualInstanceIndex,
                                  'minAge',
                                )}
                                onChangeText={text => {
                                  if (!sameAsPreviousStates[key]) {
                                    handleDirectorFieldChange(
                                      group.professionName,
                                      subRole.subProfessionId,
                                      actualInstanceIndex,
                                      'minAge',
                                      text,
                                    );
                                    clearError(errorKey + 'minAge');
                                  }
                                }}
                                editable={!sameAsPreviousStates[key]}
                              />
                              <Text style={styles.currency}>Yrs</Text>
                            </View>
                            <View style={styles.view24}>
                              <TextInput
                                style={[
                                  styles.inputSmall2,
                                  { backgroundColor: theme.backgroundColorSecondary },
                                  sameAsPreviousStates[key] && globals.opacity50,
                                  validationTriggered &&
<<<<<<< HEAD
                                    fieldErrors[errorKey + 'maxAge'] && { borderColor: '#ff0000' },
=======
                                  fieldErrors[errorKey + 'maxAge'] && styles.errorBorder,
>>>>>>> d7ba0e1 (audtion module completed)
                                ]}
                                keyboardType="numeric"
                                value={getFieldValue(
                                  group.professionName,
                                  subRole.subProfessionId,
                                  actualInstanceIndex,
                                  'maxAge',
                                )}
                                onChangeText={text => {
                                  if (!sameAsPreviousStates[key]) {
                                    handleDirectorFieldChange(
                                      group.professionName,
                                      subRole.subProfessionId,
                                      actualInstanceIndex,
                                      'maxAge',
                                      text,
                                    );
                                    clearError(errorKey + 'maxAge');
                                  }
                                }}
                                editable={!sameAsPreviousStates[key]}
                              />
                              <Text style={styles.currency}>Yrs</Text>
                            </View>
                          </View>
                          {validationTriggered &&
                            (fieldErrors[errorKey + 'minAge'] ||
                              fieldErrors[errorKey + 'maxAge']) && (
                              <Text style={styles.errorText}>
                                {fieldErrors[errorKey + 'minAge'] ||
                                  fieldErrors[errorKey + 'maxAge']}
                              </Text>
                            )}
                        </View>

                        {/* Ethnicity Selection */}
                        <View>
                          <Text style={styles.titleHead}>Ethnicity Requirement</Text>
                          <Text style={styles.subtitle}>
                            Choose Ethnicity type requirement for your project?
                          </Text>
                          <View
                            style={[
                              validationTriggered &&
                                fieldErrors[errorKey + 'ethnicity'] &&
                                styles.pickerError,
                            ]}
                          >
                            <RNPicker
                              data={ethnicityData}
                              selectedItems={
                                getFieldValue(
                                  group.professionName,
                                  subRole.subProfessionId,
                                  actualInstanceIndex,
                                  'ethnicity',
                                ) || []
                              }
                              onSelectionChange={selected => {
                                if (!sameAsPreviousStates[key]) {
                                  const ethnicityValue =
                                    selected && selected.length > 0 ? selected[0].role : '';
                                  if (actualInstanceIndex === 1) setActorEthnicity(ethnicityValue);
                                  handleDirectorFieldChange(
                                    group.professionName,
                                    subRole.subProfessionId,
                                    actualInstanceIndex,
                                    'ethnicity',
                                    selected,
                                  );
                                  clearError(errorKey + 'ethnicity');
                                }
                              }}
                              displayKey="role"
                              valueKey="id"
                              placeholder="Select Ethnicity"
                              placeholderStyle={styles.textCenter}
                              searchable={true}
                              showSelectedCount={true}
                              maxHeight={250}
                              checkboxColor="#007AFF"
                              multiple={false}
                              disabled={sameAsPreviousStates[key]}
                            />
                          </View>
                          <Text style={styles.subtitle}>For example: "Indian"</Text>
                          {validationTriggered && fieldErrors[errorKey + 'ethnicity'] && (
                            <Text style={styles.errorText}>
                              {fieldErrors[errorKey + 'ethnicity']}
                            </Text>
                          )}
                        </View>

                        {/* Height Range */}
                        <View>
                          <Text style={styles.titleHead}>Height Requirement</Text>
                          <Text style={styles.subtitle}>
                            Customize the height requirement for your project?
                          </Text>
                          <View
                            style={styles.view20}
                          >
                            <View style={styles.view21}>
                              <TextInput
                                style={[
                                  styles.inputSmall2,
                                  { backgroundColor: theme.backgroundColorSecondary },
                                  sameAsPreviousStates[key] && globals.opacity50,
                                  validationTriggered &&
<<<<<<< HEAD
                                    fieldErrors[errorKey + 'minHeight'] && {
                                      borderColor: '#ff0000',
                                    },
=======
                                  fieldErrors[errorKey + 'minHeight'] && styles.errorBorder
>>>>>>> d7ba0e1 (audtion module completed)
                                ]}
                                keyboardType="numeric"
                                value={getFieldValue(
                                  group.professionName,
                                  subRole.subProfessionId,
                                  actualInstanceIndex,
                                  'minHeight',
                                )}
                                onChangeText={text => {
                                  if (!sameAsPreviousStates[key]) {
                                    handleDirectorFieldChange(
                                      group.professionName,
                                      subRole.subProfessionId,
                                      actualInstanceIndex,
                                      'minHeight',
                                      text,
                                    );
                                    clearError(errorKey + 'minHeight');
                                  }
                                }}
                                editable={!sameAsPreviousStates[key]}
                              />
                              <Text style={styles.currency}>ft</Text>
                            </View>
                            <View style={styles.view19}>
                              <TextInput
                                style={[
                                  styles.inputSmall2,
                                  { backgroundColor: theme.backgroundColorSecondary },
                                  sameAsPreviousStates[key] && globals.opacity50,
                                  validationTriggered &&
<<<<<<< HEAD
                                    fieldErrors[errorKey + 'maxHeight'] && {
                                      borderColor: '#ff0000',
                                    },
=======
                                  fieldErrors[errorKey + 'maxHeight'] &&
                                  styles.errorBorder
>>>>>>> d7ba0e1 (audtion module completed)
                                ]}
                                keyboardType="numeric"
                                value={getFieldValue(
                                  group.professionName,
                                  subRole.subProfessionId,
                                  actualInstanceIndex,
                                  'maxHeight',
                                )}
                                onChangeText={text => {
                                  if (!sameAsPreviousStates[key]) {
                                    handleDirectorFieldChange(
                                      group.professionName,
                                      subRole.subProfessionId,
                                      actualInstanceIndex,
                                      'maxHeight',
                                      text,
                                    );
                                    clearError(errorKey + 'maxHeight');
                                  }
                                }}
                                editable={!sameAsPreviousStates[key]}
                              />
                              <Text style={styles.currency}>ft</Text>
                            </View>
                          </View>
                          {validationTriggered &&
                            (fieldErrors[errorKey + 'minHeight'] ||
                              fieldErrors[errorKey + 'maxHeight']) && (
                              <Text style={styles.errorText}>
                                {fieldErrors[errorKey + 'minHeight'] ||
                                  fieldErrors[errorKey + 'maxHeight']}
                              </Text>
                            )}
                        </View>

                        {/* Body Type Selection */}
                        <View>
                          <Text style={styles.titleHead}>Body Type Requirement</Text>
                          <Text style={styles.subtitle}>
                            Select Body shape type as needed to the project?
                          </Text>
                          <View
                            style={[
                              validationTriggered &&
                                fieldErrors[errorKey + 'bodyType'] &&
                                styles.pickerError,
                            ]}
                          >
                            <RNPicker
                              data={bodyTypeData}
                              selectedItems={
                                getFieldValue(
                                  group.professionName,
                                  subRole.subProfessionId,
                                  actualInstanceIndex,
                                  'bodyType',
                                ) || []
                              }
                              onSelectionChange={selected => {
                                if (!sameAsPreviousStates[key]) {
                                  const bodyTypeValue =
                                    selected && selected.length > 0 ? selected[0].role : '';
                                  if (actualInstanceIndex === 1) setActorBodyType(bodyTypeValue);
                                  handleDirectorFieldChange(
                                    group.professionName,
                                    subRole.subProfessionId,
                                    actualInstanceIndex,
                                    'bodyType',
                                    selected,
                                  );
                                  clearError(errorKey + 'bodyType');
                                }
                              }}
                              displayKey="role"
                              valueKey="id"
                              placeholder="Choose Body type"
                              placeholderStyle={styles.textCenter}
                              searchable={true}
                              showSelectedCount={true}
                              maxHeight={250}
                              checkboxColor="#007AFF"
                              multiple={false}
                              disabled={sameAsPreviousStates[key]}
                            />
                          </View>
                          <Text style={styles.subtitle}>For example: "Slim"</Text>
                          {validationTriggered && fieldErrors[errorKey + 'bodyType'] && (
                            <Text style={styles.errorText}>
                              {fieldErrors[errorKey + 'bodyType']}
                            </Text>
                          )}
                        </View>

                        {/* Regional Description */}
                        <View>
                          <Text style={styles.titleHead}>Regional Description</Text>
                          <Text style={styles.subtitle}>
                            Describe the regional demonyms according to project?
                          </Text>
                          <TextInput
                            style={[
                              styles.input,
                              { backgroundColor: theme.backgroundColorSecondary },
                              sameAsPreviousStates[key] && globals.opacity50,
                              validationTriggered &&
                                fieldErrors[errorKey + 'regionalDescription'] &&
                                styles.inputError,
                            ]}
                            placeholder="Describe the Profile faces......"
                            value={getFieldValue(
                              group.professionName,
                              subRole.subProfessionId,
                              actualInstanceIndex,
                              'regionalDescription',
                            )}
                            onChangeText={text => {
                              if (!sameAsPreviousStates[key]) {
                                handleDirectorFieldChange(
                                  group.professionName,
                                  subRole.subProfessionId,
                                  actualInstanceIndex,
                                  'regionalDescription',
                                  text,
                                );
                                clearError(errorKey + 'regionalDescription');
                              }
                            }}
                            placeholderTextColor="rgb(145, 145, 145)"
                            editable={!sameAsPreviousStates[key]}
                          />
                          <Text style={styles.subtitle}>For example: "Malayali"</Text>
                          {validationTriggered && fieldErrors[errorKey + 'regionalDescription'] && (
                            <Text style={styles.errorText}>
                              {fieldErrors[errorKey + 'regionalDescription']}
                            </Text>
                          )}
                        </View>

                        {/* Opportunity */}
                        <View>
                          <Text style={styles.titleHead}>Opportunity</Text>
                          <View
                            style={styles.view18}
                          >
                            {options.map((option, index) => (
                              <View
                                key={index}
                                style={styles.opportunityContainer}
                              >
                                <Checkbox
                                  color="#00a2e8"
                                  status={
                                    getFieldValue(
                                      group.professionName,
                                      subRole.subProfessionId,
                                      actualInstanceIndex,
                                      'opportunity',
                                    ) === option
                                      ? 'checked'
                                      : 'unchecked'
                                  }
                                  onPress={() => {
                                    if (!sameAsPreviousStates[key]) {
                                      handleDirectorFieldChange(
                                        group.professionName,
                                        subRole.subProfessionId,
                                        actualInstanceIndex,
                                        'opportunity',
                                        option,
                                      );
                                      clearError(errorKey + 'opportunity');
                                    }
                                  }}
                                  disabled={sameAsPreviousStates[key]}
                                />
                                <Text>{option}</Text>
                              </View>
                            ))}
                          </View>
                          {validationTriggered && fieldErrors[errorKey + 'opportunity'] && (
                            <Text style={styles.errorText}>
                              {fieldErrors[errorKey + 'opportunity']}
                            </Text>
                          )}
                        </View>

                        {/* Describe on Roles & Responsibilities */}
                        <View>
                          <Text style={styles.titleHead}>Describe on Roles & Responsibilities</Text>
                          <TextInput
                            placeholder="Describe about your needs of employment..."
                            style={[
                              styles.input,
                              { backgroundColor: theme.backgroundColorSecondary },
                              styles.h100,
                              sameAsPreviousStates[key] && globals.opacity50,
                              fieldErrors[errorKey + 'rolesDescription'] && styles.inputError,
                            ]}
                            value={getFieldValue(
                              group.professionName,
                              subRole.subProfessionId,
                              actualInstanceIndex,
                              'rolesDescription',
                            )}
                            onChangeText={text => {
                              if (!sameAsPreviousStates[key]) {
                                handleDirectorFieldChange(
                                  group.professionName,
                                  subRole.subProfessionId,
                                  actualInstanceIndex,
                                  'rolesDescription',
                                  text,
                                );
                                clearError(errorKey + 'rolesDescription');
                              }
                            }}
                            placeholderTextColor="rgb(145, 145, 145)"
                            editable={!sameAsPreviousStates[key]}
                          />
                          {validationTriggered && fieldErrors[errorKey + 'rolesDescription'] && (
                            <Text style={styles.errorText}>
                              {fieldErrors[errorKey + 'rolesDescription']}
                            </Text>
                          )}
                        </View>

                        <Text style={styles.titleHead}>Salary</Text>
                        <View
                          style={styles.SalaryContainerMain}
                        >
                          <Text style={[styles.subtitle, styles.w30]}>
                            How much pay of salary can expect?
                          </Text>
                          <View style={styles.SalaryPickerMainContainer}>
                            <Text style={styles.currency}>Rs.</Text>
                            <TextInput
                              style={[
                                styles.inputSmall,
                                { backgroundColor: theme.backgroundColorSecondary },

                                sameAsPreviousStates[key] && globals.opacity50,
                                validationTriggered &&
<<<<<<< HEAD
                                  fieldErrors[errorKey + 'salaryAmount'] && {
                                    borderColor: '#ff0000',
                                  },
=======
                                fieldErrors[errorKey + 'salaryAmount'] && styles.errorBorder
>>>>>>> d7ba0e1 (audtion module completed)
                              ]}
                              keyboardType="numeric"
                              value={getFieldValue(
                                group.professionName,
                                subRole.subProfessionId,
                                actualInstanceIndex,
                                'salaryAmount',
                              )}
                              onChangeText={text => {
                                if (!sameAsPreviousStates[key]) {
                                  handleDirectorFieldChange(
                                    group.professionName,
                                    subRole.subProfessionId,
                                    actualInstanceIndex,
                                    'salaryAmount',
                                    text,
                                  );
                                  clearError(errorKey + 'salaryAmount');
                                }
                              }}
                              editable={!sameAsPreviousStates[key]}
                            />

                            <View style={[styles.salaryPeriodPickerContainer, { borderColor: theme.color }]}>
                              <Picker
                                selectedValue={getFieldValue(
                                  group.professionName,
                                  subRole.subProfessionId,
                                  actualInstanceIndex,
                                  'salaryPeriod',
                                )}
                                onValueChange={value => {
                                  if (!sameAsPreviousStates[key]) {
                                    handleDirectorFieldChange(
                                      group.professionName,
                                      subRole.subProfessionId,
                                      actualInstanceIndex,
                                      'salaryPeriod',
                                      value,
                                    );
                                  }
                                }}
                                style={[styles.salaryPeriodPicker, { backgroundColor: theme.backgroundColorSecondary }]}
                                enabled={!sameAsPreviousStates[key]}
                              >
                                <Picker.Item
                                  label="Daily"
                                  value="daily"
                                  color={theme.color}
                                  style={[styles.pickerText, { backgroundColor: theme.backgroundColorSecondary }]}
                                />
                                <Picker.Item
                                  label="Monthly"
                                  value="monthly"
                                  color={theme.color}
                                  style={[styles.pickerText, { backgroundColor: theme.backgroundColorSecondary }]}
                                />
                                <Picker.Item
                                  label="Yearly"
                                  value="yearly"
                                  color={theme.color}
                                  style={[styles.pickerText, { backgroundColor: theme.backgroundColorSecondary }]}
                                />
                              </Picker>
                            </View>
                          </View>
                        </View>
                        {validationTriggered && fieldErrors[errorKey + 'salaryAmount'] && (
                          <Text style={styles.errorText}>
                            {fieldErrors[errorKey + 'salaryAmount']}
                          </Text>
                        )}

                        <Text style={styles.subtitle}>What type of payment mode can be done?</Text>
                        <View style={styles.view14} >
                          {['cash', 'online', 'bank'].map(mode => (
                            <View key={mode} style={styles.view15}>
                              <RadioButton
                                value={mode}
                                status={
                                  getFieldValue(
                                    group.professionName,
                                    subRole.subProfessionId,
                                    actualInstanceIndex,
                                    'paymentMode',
                                  ) === mode
                                    ? 'checked'
                                    : 'unchecked'
                                }
                                onPress={() => {
                                  if (!sameAsPreviousStates[key]) {
                                    handleDirectorFieldChange(
                                      group.professionName,
                                      subRole.subProfessionId,
                                      actualInstanceIndex,
                                      'paymentMode',
                                      mode,
                                    );
                                  }
                                }}
                                disabled={sameAsPreviousStates[key]}
                              />
                              <Text style={styles.label}>
                                {mode.charAt(0).toUpperCase() + mode.slice(1)}
                              </Text>
                            </View>
                          ))}
                        </View>

                        <Text style={styles.titleHead}>How many days do Staff need to work?</Text>
                        <View
                          style={styles.view33}
                        >
                          <View>
                            <Text style={styles.subtitle}>How many days?</Text>
                          </View>
                          <View style={styles.view34}>
                            <TextInput
                              style={[
                                styles.inputSmall,
                                { backgroundColor: theme.backgroundColorSecondary },
                                sameAsPreviousStates[key] && globals.opacity50,
                                validationTriggered &&
<<<<<<< HEAD
                                  fieldErrors[errorKey + 'workingDays'] && {
                                    borderColor: '#ff0000',
                                  },
=======
                                fieldErrors[errorKey + 'workingDays'] && styles.errorBorder
>>>>>>> d7ba0e1 (audtion module completed)
                              ]}
                              placeholder=""
                              placeholderTextColor="rgb(145, 145, 145)"
                              keyboardType="numeric"
                              value={getFieldValue(
                                group.professionName,
                                subRole.subProfessionId,
                                actualInstanceIndex,
                                'workingDays',
                              )}
                              onChangeText={text => {
                                if (!sameAsPreviousStates[key]) {
                                  handleDirectorFieldChange(
                                    group.professionName,
                                    subRole.subProfessionId,
                                    actualInstanceIndex,
                                    'workingDays',
                                    text,
                                  );
                                  clearError(errorKey + 'workingDays');
                                }
                              }}
                              editable={!sameAsPreviousStates[key]}
                            />
                            <Text style={[styles.currency, styles.w60p]}>days</Text>
                          </View>
                        </View>
                        {validationTriggered && fieldErrors[errorKey + 'workingDays'] && (
                          <Text style={styles.errorText}>
                            {fieldErrors[errorKey + 'workingDays']}
                          </Text>
                        )}

                        <View className="headerView">
                          <Text style={styles.hyphen_seperator}>Compensation</Text>
                        </View>

                        <View>
                          <Text style={styles.titleHead}>Facilities Provided?</Text>
                          <TextInput
                            placeholder="Describe given facilities..."
                            style={[
                              styles.input,
                              { backgroundColor: theme.backgroundColorSecondary },
                              styles.h100,
                              sameAsPreviousStates[key] && globals.opacity50,
                              validationTriggered &&
                                fieldErrors[errorKey + 'facilities'] &&
                                styles.inputError,
                            ]}
                            value={getFieldValue(
                              group.professionName,
                              subRole.subProfessionId,
                              actualInstanceIndex,
                              'facilities',
                            )}
                            onChangeText={text => {
                              if (!sameAsPreviousStates[key]) {
                                handleDirectorFieldChange(
                                  group.professionName,
                                  subRole.subProfessionId,
                                  actualInstanceIndex,
                                  'facilities',
                                  text,
                                );
                                clearError(errorKey + 'facilities');
                              }
                            }}
                            placeholderTextColor="rgb(145, 145, 145)"
                            editable={!sameAsPreviousStates[key]}
                          />
                          {validationTriggered && fieldErrors[errorKey + 'facilities'] && (
                            <Text style={styles.errorText}>
                              {fieldErrors[errorKey + 'facilities']}
                            </Text>
                          )}
                        </View>
                      </View>
                    ) : (
                      // Non-Actor Profession Fields
                      <View>
                        <Text style={styles.titleHead}>Opportunity</Text>
                        <View
                          style={styles.view32}
                        >
                          {options.map((option, index) => (
                            <View
                              key={index}
                              style={styles.view31}
                            >
                              <Checkbox
                                color="#00a2e8"
                                status={
                                  getFieldValue(
                                    group.professionName,
                                    subRole.subProfessionId,
                                    actualInstanceIndex,
                                    'opportunity',
                                  ) === option
                                    ? 'checked'
                                    : 'unchecked'
                                }
                                onPress={() => {
                                  if (!sameAsPreviousStates[key]) {
                                    handleDirectorFieldChange(
                                      group.professionName,
                                      subRole.subProfessionId,
                                      actualInstanceIndex,
                                      'opportunity',
                                      option,
                                    );
                                    clearError(errorKey + 'opportunity');
                                  }
                                }}
                                disabled={sameAsPreviousStates[key]}
                              />
                              <Text >{option}</Text>
                            </View>
                          ))}
                        </View>
                        {validationTriggered && fieldErrors[errorKey + 'opportunity'] && (
                          <Text style={styles.errorText}>
                            {fieldErrors[errorKey + 'opportunity']}
                          </Text>
                        )}

                        <View>
                          <Text >
                            Specify the work experience as required.
                          </Text>
                          <View
                            style={styles.view12}
                          >
                            <View>
                              <Text style={styles.subtitle}>For example: "5yrs - 8yrs"</Text>
                            </View>
                            <View
                              style={styles.ageContainer}
                            >
                              <TextInput
                                style={[
                                  styles.inputSmall,
                                  { backgroundColor: theme.backgroundColorSecondary },
                                  sameAsPreviousStates[key] && globals.opacity50,
                                  validationTriggered &&
<<<<<<< HEAD
                                    fieldErrors[errorKey + 'experienceYears'] && {
                                      borderColor: '#ff0000',
                                    },
=======
                                  fieldErrors[errorKey + 'experienceYears'] && styles.errorBorder
>>>>>>> d7ba0e1 (audtion module completed)
                                ]}
                                placeholder=""
                                placeholderTextColor="rgb(145, 145, 145)"
                                keyboardType="numeric"
                                value={getFieldValue(
                                  group.professionName,
                                  subRole.subProfessionId,
                                  actualInstanceIndex,
                                  'experienceYears',
                                )}
                                onChangeText={text => {
                                  if (!sameAsPreviousStates[key]) {
                                    handleDirectorFieldChange(
                                      group.professionName,
                                      subRole.subProfessionId,
                                      actualInstanceIndex,
                                      'experienceYears',
                                      text,
                                    );
                                    clearError(errorKey + 'experienceYears');
                                  }
                                }}
                                editable={!sameAsPreviousStates[key]}
                              />
                              <Text style={styles.currency}>Yrs </Text>
                            </View>
                          </View>
                          {validationTriggered && fieldErrors[errorKey + 'experienceYears'] && (
                            <Text style={styles.errorText}>
                              {fieldErrors[errorKey + 'experienceYears']}
                            </Text>
                          )}
                        </View>

                        <View>
                          <Text style={styles.titleHead}>Describe on Roles & Responsibilities</Text>
                          <TextInput
                            placeholder="Describe about your needs of employment..."
                            style={[
                              styles.input,
                              { backgroundColor: theme.backgroundColorSecondary },
                              styles.h100,
                              sameAsPreviousStates[key] && globals.opacity50,
                              validationTriggered &&
                                fieldErrors[errorKey + 'rolesDescription'] &&
                                styles.inputError,
                            ]}
                            value={getFieldValue(
                              group.professionName,
                              subRole.subProfessionId,
                              actualInstanceIndex,
                              'rolesDescription',
                            )}
                            onChangeText={text => {
                              if (!sameAsPreviousStates[key]) {
                                handleDirectorFieldChange(
                                  group.professionName,
                                  subRole.subProfessionId,
                                  actualInstanceIndex,
                                  'rolesDescription',
                                  text,
                                );
                                clearError(errorKey + 'rolesDescription');
                              }
                            }}
                            placeholderTextColor="rgb(145, 145, 145)"
                            editable={!sameAsPreviousStates[key]}
                          />
                          {validationTriggered && fieldErrors[errorKey + 'rolesDescription'] && (
                            <Text style={styles.errorText}>
                              {fieldErrors[errorKey + 'rolesDescription']}
                            </Text>
                          )}
                        </View>

                        <Text style={styles.titleHead}>Salary</Text>
                        <View
                          style={styles.view10}
                        >
                          <Text style={[styles.subtitle, styles.w30]}>
                            How much pay of salary can expect?
                          </Text>
                          <View style={styles.view13}>
                            <Text style={styles.currency}>Rs.</Text>
                            <TextInput
                              style={[
                                styles.inputSmall,
                                { backgroundColor: theme.backgroundColorSecondary },
                                sameAsPreviousStates[key] && globals.opacity50,
                                validationTriggered &&
<<<<<<< HEAD
                                  fieldErrors[errorKey + 'salaryAmount'] && {
                                    borderColor: '#ff0000',
                                  },
=======
                                fieldErrors[errorKey + 'salaryAmount'] && styles.errorBorder
>>>>>>> d7ba0e1 (audtion module completed)
                              ]}
                              keyboardType="numeric"
                              value={getFieldValue(
                                group.professionName,
                                subRole.subProfessionId,
                                actualInstanceIndex,
                                'salaryAmount',
                              )}
                              onChangeText={text => {
                                if (!sameAsPreviousStates[key]) {
                                  handleDirectorFieldChange(
                                    group.professionName,
                                    subRole.subProfessionId,
                                    actualInstanceIndex,
                                    'salaryAmount',
                                    text,
                                  );
                                  clearError(errorKey + 'salaryAmount');
                                }
                              }}
                              editable={!sameAsPreviousStates[key]}
                            />
                            <View style={[styles.salaryPeriodPickerContainer, { borderColor: theme.color }]}>
                              <Picker
                                selectedValue={getFieldValue(
                                  group.professionName,
                                  subRole.subProfessionId,
                                  actualInstanceIndex,
                                  'salaryPeriod',
                                )}
                                onValueChange={value => {
                                  if (!sameAsPreviousStates[key]) {
                                    handleDirectorFieldChange(
                                      group.professionName,
                                      subRole.subProfessionId,
                                      actualInstanceIndex,
                                      'salaryPeriod',
                                      value,
                                    );
                                  }
                                }}
                                style={[styles.salaryPeriodPicker, { backgroundColor: theme.backgroundColorSecondary }]}
                                enabled={!sameAsPreviousStates[key]}
                              >
                                <Picker.Item
                                  label="Daily"
                                  value="daily"
                                  color={theme.color}
                                  style={[styles.pickerText, { backgroundColor: theme.backgroundColorSecondary }]}
                                />
                                <Picker.Item
                                  label="Monthly"
                                  value="monthly"
                                  color={theme.color}
                                  style={[styles.pickerText, { backgroundColor: theme.backgroundColorSecondary }]}
                                />
                                <Picker.Item
                                  label="Yearly"
                                  value="yearly"
                                  color={theme.color}
                                  style={[styles.pickerText, { backgroundColor: theme.backgroundColorSecondary }]}
                                />
                              </Picker>
                            </View>
                          </View>
                        </View>
                        {validationTriggered && fieldErrors[errorKey + 'salaryAmount'] && (
                          <Text style={styles.errorText}>
                            {fieldErrors[errorKey + 'salaryAmount']}
                          </Text>
                        )}

                        <Text style={styles.subtitle}>What type of payment mode can be done?</Text>
                        <View
                          style={styles.view8}
                        >
                          {['cash', 'online', 'bank'].map(mode => (
                            <View key={mode} style={styles.view9}>
                              <RadioButton
                                value={mode}
                                status={
                                  getFieldValue(
                                    group.professionName,
                                    subRole.subProfessionId,
                                    actualInstanceIndex,
                                    'paymentMode',
                                  ) === mode
                                    ? 'checked'
                                    : 'unchecked'
                                }
                                onPress={() => {
                                  if (!sameAsPreviousStates[key]) {
                                    handleDirectorFieldChange(
                                      group.professionName,
                                      subRole.subProfessionId,
                                      actualInstanceIndex,
                                      'paymentMode',
                                      mode,
                                    );
                                  }
                                }}
                                disabled={sameAsPreviousStates[key]}
                              />
                              <Text style={styles.label}>
                                {mode.charAt(0).toUpperCase() + mode.slice(1)}
                              </Text>
                            </View>
                          ))}
                        </View>

                        <Text style={styles.titleHead}>How many days do Staff need to work?</Text>
                        <View style={styles.view7} >
                          <View>
                            <Text style={styles.subtitle}>How many days?</Text>
                          </View>
                          <View style={styles.view30}>
                            <TextInput
                              style={[
                                styles.inputSmall,
                                { backgroundColor: theme.backgroundColorSecondary },
                                sameAsPreviousStates[key] && globals.opacity50,
                                validationTriggered &&
<<<<<<< HEAD
                                  fieldErrors[errorKey + 'workingDays'] && {
                                    borderColor: '#ff0000',
                                  },
=======
                                fieldErrors[errorKey + 'workingDays'] && styles.errorBorder
>>>>>>> d7ba0e1 (audtion module completed)
                              ]}
                              keyboardType="numeric"
                              value={getFieldValue(
                                group.professionName,
                                subRole.subProfessionId,
                                actualInstanceIndex,
                                'workingDays',
                              )}
                              onChangeText={text => {
                                if (!sameAsPreviousStates[key]) {
                                  handleDirectorFieldChange(
                                    group.professionName,
                                    subRole.subProfessionId,
                                    actualInstanceIndex,
                                    'workingDays',
                                    text,
                                  );
                                  clearError(errorKey + 'workingDays');
                                }
                              }}
                              editable={!sameAsPreviousStates[key]}
                            />
                            <Text style={[styles.currency, styles.w60p]}>days</Text>
                          </View>
                        </View>
                        {validationTriggered && fieldErrors[errorKey + 'workingDays'] && (
                          <Text style={styles.errorText}>
                            {fieldErrors[errorKey + 'workingDays']}
                          </Text>
                        )}

                        <View className="headerView">
                          <Text style={styles.hyphen_seperator}>Compensation</Text>
                        </View>

                        <View>
                          <Text style={styles.titleHead}>Facilities Provided?</Text>
                          <TextInput
                            placeholder="Describe given facilities..."
                            placeholderTextColor="rgb(145, 145, 145)"
                            style={[
                              styles.input,
                              { backgroundColor: theme.backgroundColorSecondary },
                              styles.h100,
                              sameAsPreviousStates[key] && globals.opacity50,
                              validationTriggered &&
                                fieldErrors[errorKey + 'facilities'] &&
                                styles.inputError,
                            ]}
                            value={getFieldValue(
                              group.professionName,
                              subRole.subProfessionId,
                              actualInstanceIndex,
                              'facilities',
                            )}
                            onChangeText={text => {
                              if (!sameAsPreviousStates[key]) {
                                handleDirectorFieldChange(
                                  group.professionName,
                                  subRole.subProfessionId,
                                  actualInstanceIndex,
                                  'facilities',
                                  text,
                                );
                                clearError(errorKey + 'facilities');
                              }
                            }}
                            editable={!sameAsPreviousStates[key]}
                          />
                          {validationTriggered && fieldErrors[errorKey + 'facilities'] && (
                            <Text style={styles.errorText}>
                              {fieldErrors[errorKey + 'facilities']}
                            </Text>
                          )}
                        </View>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          );
        })}
      </View>
    </KeyboardAwareScrollView>
  );

  const handleDaysChange = text => {
    setLiveDays(text); // update input immediately

    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(async () => {
      if (text === '') {
        setBillData(null);
        return;
      }
      if (/^[0-9\b]+$/.test(text)) {
        if (savedProjectId && userId) {
          try {
            setLoading(true);
            const data = await AuditionServices.billPayment(savedProjectId, userId, text);
            setBillData(data);
          } catch (error) {
            console.error('Error updating bill', error);
          } finally {
            setLoading(false);
          }
        }
      }
    }, 1000); // debounce delay 1000ms
  };

  const fetchBillSummary = useCallback(async () => {
    console.log('fetchBillSummary clled');
    setLoading(true);
    try {
      const data = await AuditionServices.billPayment(
        savedProjectId,
        userId,
        liveDays
      );
      setBillData(data);
    } catch (error) {
      console.error('API error:', error);
      setBillData(null);
    } finally {
      setLoading(false);
    }
  }, [savedProjectId, userId, liveDays]);

  useEffect(() => {
    console.log('showSummaryModal changed:', showSummaryModal);

    if (showSummaryModal) {
      fetchBillSummary();
    }
  }, [showSummaryModal, fetchBillSummary]);

  // ✅ Remove useFocusEffect import if added
  // Add this useEffect instead
  // ✅ ADD THIS useEffect for paymentStatus handling
  useEffect(() => {
    const handlePaymentStatus = async () => {
      console.log('🔍 Payment Status Check:', route.params?.paymentStatus);

      const { paymentStatus } = route.params || {};
      if (!paymentStatus) return;

      if (paymentStatus === 'success') {
        console.log('✅ SUCCESS - Clearing form');
        try {
          // Clear AsyncStorage
          await clearFormDataFromStorage();

          // Clear all form fields
          clearAllFormFields();

          // Reset project saved state
          setIsProjectSaved(false);
          setSavedProjectId(null);
          setBillData(null);
          setLiveDays(1);

          Alert.alert('Success', 'Payment completed successfully!');
        } catch (error) {
          console.error('❌ Clear error:', error);
        }
      } else if (paymentStatus === 'failed' || paymentStatus === 'cancelled') {
        console.log('❌ FAIL/CANCEL - Preserving form');

        // Don't clear the form, but reset payment-related states
        setShowSummaryModal(false);
        setPaymentLoading(false);
        setPostPaymentLoading(false);

        Alert.alert(
          'Payment Failed',
          'Your form data has been preserved. You can try payment again.',
          [{ text: 'OK' }]
        );
      }

      // Clear the payment status parameter
      navigation.setParams({ paymentStatus: undefined });
    };

    handlePaymentStatus();
  }, [route.params?.paymentStatus, navigation]);
  // 🔥 CLEAR FORM ON SUCCESS

  // Add AuditionPayment functions
  const generateTransactionId = () => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000000);
    return `TXN${timestamp}${random}`;
  };

  const handlePayment = async () => {
    try {
      setPaymentLoading(true);

      // Case 1: We already have payment data
      if (paymentData) {
        navigation.navigate('PayUScreen', {
          txnid: paymentData.txnid,
          amount: paymentData.totalAmount,
          firstname: paymentData.firstname,
          email: paymentData.email,
          phone: paymentData.phoneNumber,
          productinfo: paymentData.productinfo,
          hash: paymentData.paymentHash,
          key: paymentData.key,
          savedProjectId,
          userId,
          liveDays,
          teamNeed,
        });
        return;
      }

      // Case 2: Fresh payment
      const txnidNew = generateTransactionId();

      const payload = {
        projectId: savedProjectId,
        userId: userId,
        selectedDays: liveDays,
        totalAmount: billData.totalAmount,
        totalTeamNeed: 1,
        txnid: txnidNew,
      };

      console.log('Sending payload:', payload);
      const res = await privateAPI.post('/audition/createPayment', payload);

      console.log('createPayment response:', res.data);

      if (res.data?.data) {
        const newPaymentData = res.data.data;
        navigation.navigate('PayUScreen', {
          txnid: newPaymentData.txnid,
          amount: newPaymentData.totalAmount,
          firstname: newPaymentData.firstname,
          email: newPaymentData.email,
          phone: newPaymentData.phoneNumber,
          productinfo: newPaymentData.productinfo,
          hash: newPaymentData.paymentHash,
          key: newPaymentData.key,
          liveDays,
          savedProjectId,
          userId,
          teamNeed,
        });
      } else {
        Alert.alert('Error', 'Payment creation failed');
      }
    } catch (err) {
      console.error('Payment error:', err);
      Alert.alert('Error', 'Something went wrong in creating payment');
    } finally {
      setPaymentLoading(false);
    }
  };


  const handleMakePayment = async () => {
    setShowSummaryModal(false);
    setPostPaymentLoading(true);

    try {
      // Save current form state before payment
      await saveFormDataToStorage();
      console.log('💾 Form data saved before payment');

      await handlePayment();
    } catch (error) {
      console.error('Payment initiation error:', error);
      Alert.alert('Error', 'Failed to start payment');
    } finally {
      setPostPaymentLoading(false);
    }
  };

  const saveButtonStyle = [
    styles.saveButton,
    loading ? styles.saveButtonDisabled : styles.saveButtonEnabled,
  ];

  return (
    <ScrollView contentContainerStyle={styles.scrollview}>
      {/* Dynamic Tabs Header */}
      <ScrollView
        contentContainerStyle={styles.stepsRow}
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        {/* Project Detail Tab */}
        <TouchableOpacity
          style={[
            styles.stepContainer,
            activeTab === 'PROJECT_DETAIL' && styles.activeStepContainer,
          ]}
          onPress={() => setActiveTab('PROJECT_DETAIL')}
        >
          <Text
            style={[styles.stepNumber, activeTab === 'PROJECT_DETAIL' && styles.activeStepNumber]}
          >
            A
          </Text>
          <Text
            style={[styles.stepLabel, activeTab === 'PROJECT_DETAIL' && styles.activeStepLabel]}
          >
            Project Detail
          </Text>
        </TouchableOpacity>

        {/* Dynamic Profession Tabs */}
        {finalGroupedArray.map((group, index) => {
          const isAccessible = completedTabs.has(group.professionName);
          const isActive = activeTab === group.professionName;

          return (
            <TouchableOpacity
              key={group.sortIndex}
              style={[
                styles.stepContainer,
                isActive && styles.activeStepContainer,
                !isAccessible && globals.opacity50, // Locked tabs are faded
              ]}
              onPress={() => handleTabClick(group.professionName)} // Use handleTabClick
            >
              <Text
                style={[
                  styles.stepNumber,
                  isActive && styles.activeStepNumber,
                  !isAccessible && styles.disabledText2,
                ]}
              >
                {index + 1}
              </Text>
              <Text
                style={[
                  styles.stepLabel,
                  isActive && styles.activeStepLabel,
                  !isAccessible && styles.disabledText,
                ]}
              >
                {group.professionName}
              </Text>
              <Text style={[styles.stepSubLabel, isActive && styles.activeStepSubLabel]}>
                ({group.subProfessions.length} roles)
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Render Tab Content */}
      {renderTabContent()}
      <TouchableOpacity
        onPress={moveToNextTab}
        style={saveButtonStyle}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text style={styles.saveButtonText}>
            {isProjectSaved
              ? 'View Bill Summary'
              : activeTab === 'PROJECTDETAIL'
              ? 'Next'
              : finalGroupedArray.findIndex(g => g.professionName === activeTab) ===
                finalGroupedArray.length - 1
              ? 'Submit'
              : 'Next'}
          </Text>
        )}
      </TouchableOpacity>

      <Modal
        visible={showSummaryModal}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setShowSummaryModal(false);
        }}
      >
        <View
          style={styles.view6}
        >
          <View
            style={styles.view5}
          >
            <View style={styles.billIcon}>
<<<<<<< HEAD
              <MaterialIcons name="receipt" size={24} color="#666" />
=======
              <Ionicons name="receipt" size={24} color={theme.color} />
>>>>>>> d7ba0e1 (audtion module completed)
            </View>
            <View style={styles.view33}>
              <View>
                <Text style={styles.headerTitle}>Bill summary</Text>
                <Text style={styles.headerSubtitle}>Incl. all taxes & charges</Text>
              </View>
              <TouchableOpacity onPress={() => setShowSummaryModal(false)} style={styles.closeButton}>
                <MaterialDesignIcons name="chevron-down" size={24} color={theme.color} />
              </TouchableOpacity>
            </View>
<<<<<<< HEAD
            <TouchableOpacity onPress={() => setShowSummaryModal(false)} style={styles.closeButton}>
              <MaterialIcons name="keyboard-arrow-up" size={24} color="#666" />
            </TouchableOpacity>
=======
>>>>>>> d7ba0e1 (audtion module completed)
            {loading ? (
              <ActivityIndicator size="large" color="#007AFF" />
            ) : (
              <>
                <View style={styles.modalContainer}>
                  {/* Loader */}
                  {loading ? (
                    <View style={styles.view4}>
                      <ActivityIndicator size="large" color="#007AFF" />
                    </View>
                  ) : (
                    <>
                      {/* Post per amount */}
                      <Text style={styles.finalPayAmount}>
                        Post Per Amount =
                        {billData?.discountPercentage ? (
                          <>
                            <Text
                              style={styles.text5}
                            >
                              Rs. {billData?.amountPerPost}
                            </Text>
                            <Text >Rs. {billData?.finalRatePerPost}</Text>
                          </>
                        ) : (
                          <Text >Rs. {billData?.amountPerPost}</Text>
                        )}
                      </Text>

                      {/* Discount percentage */}
                      {billData?.discountPercentage && <Text>{billData?.discountPercentage}%</Text>}

                      {/* Number of days */}
                      <View style={styles.billRow}>
                        <Text style={styles.billLabel}>Enter number of days</Text>
                        <View style={styles.priceContainer}>
                          <TextInput
                            placeholder="Days"
                            keyboardType="numeric"
                            defaultValue="1"
                            value={liveDays}
                            onChangeText={handleDaysChange}
                            style={[styles.inputSmall2, styles.daysStyle]}
                            placeholderTextColor="rgb(145, 145, 145)"
                          />
                        </View>
                      </View>

                      {/* Bill details per sub profession */}
                      <View>
                        {finalGroupedArray.map(group =>
                          group.subProfessions.map(subProf => (
                            <View
                              style={styles.view3}
                              key={`${group.professionName}_${subProf.subProfessionId}_bill`}
                            >
                              <Text style={styles.text4}>
                                {subProf.subProfessionName} : {subProf.count} x{' '}
                                {billData?.finalRatePerPost || billData?.amountPerPost || 20}
                              </Text>

                              <View
                                style={styles.view2}
                              >
                                {billData?.discountPercentage && (
                                  <Text
                                    style={styles.text3}
                                  >
                                    ₹ {subProf.count * billData?.amountPerPost}
                                  </Text>
                                )}
                                <Text style={styles.text7}>
                                  ₹{' '}
                                  {subProf.count *
                                    (billData?.finalRatePerPost || billData?.amountPerPost || 20)}
                                </Text>
                              </View>
                            </View>
                          )),
                        )}
                      </View>

                      {/* Pay section */}
                      <View style={styles.toPaySection}>
                        <View style={styles.billRow}>
                          <Text style={styles.toPayLabel}>To Pay</Text>
                          <View style={styles.priceContainer}>
                            {billData?.discountPercentage && (
                              <Text
                                style={[
                                  styles.finalPayAmount,
                                  styles.scratched
                                ]}
                              >
                                ₹ {billData?.baseAmount * (18 / 100) + billData?.baseAmount}
                              </Text>
                            )}
                            <Text style={styles.finalPayAmount}>₹ {billData?.totalAmount}</Text>
                            <Text style={styles.text2}> (Incl. all taxes)</Text>
                          </View>
                        </View>
                      </View>
                    </>
                  )}
                </View>
              </>
            )}

            <TouchableOpacity
              onPress={handleMakePayment}
              style={styles.touchableOpacity}
              disabled={paymentLoading}
            >
              {paymentLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.text1}>Make Payment</Text>
              )}
            </TouchableOpacity>
            {/* Loading overlay after modal closes */}
            {postPaymentLoading && (
              <View
                style={styles.view1}
              >
                <View
                  style={styles.view}
                >
                  <ActivityIndicator size="large" color="#007AFF" />
                  <Text style={styles.text}>
                    Processing Payment...
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

export default ProjectDetailsForm;

const styles = StyleSheet.create({
  image: { width: 80, height: 80 },
  image1: { width: 30, height: 30 },
  scrollview: { flexGrow: 1, padding: 16 },
  SalaryPickerMainContainer: { flexDirection: 'row', alignItems: 'center', width: "70%" },
  view34: { flexDirection: 'row', alignItems: 'center' },
  view33: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  view32: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
    justifyContent: 'space-between',
  },
  view31: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
  },
  view30: { flexDirection: 'row', alignItems: 'center' },
  text7: { fontWeight: 'bold' },
  view28: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  imagePicker: {
    padding: 10,
    borderRadius: 8,
    width: '33%',
    marginTop: 20,
    borderWidth: 2,
  },
  view26: {
    marginTop: 20,
    padding: 2,
  },
  text6: { fontSize: 16, fontWeight: '600', color: '#007AFF' },
  view25: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
  },
  view24: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  view23: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  view21: { flexDirection: 'row', alignItems: 'center' },
  view20: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  view19: { flexDirection: 'row', alignItems: 'center' },
  view18: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
    justifyContent: 'space-between',
  },
  opportunityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
  },
  SalaryContainerMain: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  view15: { flexDirection: 'row', alignItems: 'center' },
  view14: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  view13: { flexDirection: 'row', alignItems: 'center' },
  view12: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  view10: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  view9: { flexDirection: 'row', alignItems: 'center' },
  view8: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  view7: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  view6: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  view5: {
    padding: 24,
    borderRadius: 12,
    width: '100%',
  },
  view4: { alignItems: 'center', padding: 30 },
  text5: {
    textDecorationLine: 'line-through',

  },
  view3: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  text4: { marginTop: 10 },
  view2: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  text3: {
    fontWeight: 'bold',
    textDecorationLine: 'line-through',

    marginRight: 10,
  },
  text2: {},
  touchableOpacity: {
    marginTop: 24,
    paddingVertical: 10,
    backgroundColor: '#00a2e8',
    borderRadius: 6,
    alignItems: 'center',
  },
  text1: { fontWeight: 'bold' },
  view1: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  view: {

    padding: 30,
    borderRadius: 12,
    alignItems: 'center',
  },
  text: { marginTop: 15, fontSize: 16, },
  hyphen_seperator: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '400',

    marginTop: 8,
  },
  titleHead: {
    fontSize: 18,
    fontWeight: '600',

    marginTop: 20,
  },
  input: {
    borderWidth: 2,
    textAlign: 'center',
    marginTop: 10,
    fontWeight: '500',
    fontSize: 16,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    width: '100%',
  },

  label: {
    fontSize: 14,

    marginLeft: 8,
  },
  // Updated Steps Header Styles for Tab System
  stepsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  stepContainer: {
    alignItems: 'center',
    marginHorizontal: 15,
    minWidth: 80,
    paddingVertical: 10,
    paddingHorizontal: 5,
    borderRadius: 8,
    backgroundColor: 'transparent',
  },

  stepNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    width: 50,
    height: 50,
    borderRadius: 99,
    textAlign: 'center',
    textAlignVertical: 'center',
    marginBottom: 5,
  },
  activeStepNumber: {
    color: '#00a2e8',
    borderColor: '#00a2e8',
    borderWidth: 5,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },
  activeStepLabel: {
    color: '#00a2e8',
    fontWeight: 'bold',
  },
  stepSubLabel: {
    fontSize: 10,
    color: '#999',
    textAlign: 'center',
    marginTop: 2,
  },
  activeStepSubLabel: {
    color: '#007AFF',
  },
  // Section Styles
  sectionContainer: {
    marginBottom: 30,
  },
  subProfessionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    marginVertical: 4,
    borderRadius: 6,
    borderWidth: 2,
  },
  subProfessionNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    marginRight: 8,
    textAlign: 'center',
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  subProfessionName: {
    fontSize: 14,
    flex: 1,
    marginLeft: 15,
  },
  // Date Picker Styles
  datePickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,

    marginVertical: 20,
  },
  calendarIconContainer: {
    marginRight: 12,
  },
  calendarIcon: {
    fontSize: 20,
  },
  dateRangeText: {
    fontSize: 16,

    flex: 1,
  },
  modalContent: {

    borderRadius: 20,
    margin: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  modalButton: {
    fontSize: 16,
    color: '#007AFF',
  },
  confirmButton: {
    fontWeight: '600',
  },
  // Image Styles
  imageContainer: {
    marginTop: 16,
    alignItems: 'center',
    padding: 16,

    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  imageLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  selectedImage: {
    width: 200,
    height: 200,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  // Input Styles
  inputSmall: {
    width: 60,
    borderWidth: 2,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 8,
    fontWeight: 'bold',
    fontSize: 16,
  },
  currency: {
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 10
  },

  inputSmall2: {
    borderWidth: 2,
    borderRadius: 4,
    fontWeight: 'bold',
    fontSize: 14,
    width: "50%"
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  saveButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },

  saveButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: 'bold',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {

    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 10,
    paddingHorizontal: 10,
    maxHeight: '80%',
  },
  billIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,

    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',

    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
  },

  closeButton: {
    padding: 10,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  billLabel: {
    fontSize: 16,
    flex: 1,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },

  toPaySection: {
    borderTopWidth: 2,
    borderTopColor: '#f0f0f0',
    paddingTop: 15,
    marginBottom: 20,
  },
  toPayLabel: {
    fontSize: 18,
    fontWeight: 'bold',

  },
  finalPayAmount: {
    fontSize: 16,
    fontWeight: 'bold',

  },

  errorText: {
    color: '#ff0000',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },

  inputError: {
    borderColor: '#ff0000',
    borderWidth: 2,
  },
  salaryPeriodPickerContainer: {
    width: "50%",
    height: 42,
    borderWidth: 2,
    borderRadius: 4,
    overflow: 'hidden',
    marginLeft: -3,
  },
  salaryPeriodPicker: {
    alignItems: "center",
    marginTop: -7
  },
  pickerText: {
    fontSize: 14,
    textAlign: 'center',
  },
  saveButtonEnabled: {
    backgroundColor: '#007AFF',
  },
  saveButtonDisabled: {
    backgroundColor: '#cccccc',
  },
  textCenter: { textAlign: 'center' },
  errorBorder: { color: "red" },
  scratched: {
    fontSize: 16,
    textDecorationLine: 'line-through',
    marginRight: 10,
  },

  daysStyle: { minWidth: 60, textAlign: 'center' },
  disabledText: { color: '#999' },
  disabledText2: { backgroundColor: '#e0e0e0', color: '#999' },
  h100: { height: 100 },
  w30: { width: "30%" },
  w75: { width: "75%" },
  w20: { width: "20%" },
  choosePicture: { width: '100%', padding: 16, borderRadius: 8 },
  w60p: { width: 60 },
  w80: { width: "80%" },
  addressContainer: { width: '15%', padding: 0, justifyContent: 'center', alignItems: 'center' },

});
