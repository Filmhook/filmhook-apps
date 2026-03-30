import CheckBox from '@react-native-community/checkbox';
import FontAwesome from '@react-native-vector-icons/fontawesome';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Dimensions, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Switch } from "react-native";
import { TextInput } from 'react-native-paper';
import RNPickerSelect from "react-native-picker-select";
import Toast from "react-native-toast-message";
import { useDispatch, useSelector } from 'react-redux';
import { ScrollView, Text, TouchableOpacity, View } from '../../../components/themed';
import { setEntireStepData } from "../../../state/redux/formSlice";
import { nextStep, setMaxCompletedStep, setStep } from "../../../state/redux/stepSlice";
import { ThemeContext } from "../../../theme/ThemeProvider";

const labels = [
  "Property Information",
  "Property Overview Tab",
  "Facilities & Amenities",
  "Shoot Conditions & Rules",
  "Pricing & Payment Info",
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

const countries = [
  { label: "Afghanistan", value: "Afghanistan" },
  { label: "Albania", value: "Albania" },
  { label: "Algeria", value: "Algeria" },
  { label: "Andorra", value: "Andorra" },
  { label: "Angola", value: "Angola" },
  { label: "Antigua and Barbuda", value: "Antigua and Barbuda" },
  { label: "Argentina", value: "Argentina" },
  { label: "Armenia", value: "Armenia" },
  { label: "Australia", value: "Australia" },
  { label: "Austria", value: "Austria" },
  { label: "Azerbaijan", value: "Azerbaijan" },
  { label: "Bahamas", value: "Bahamas" },
  { label: "Bahrain", value: "Bahrain" },
  { label: "Bangladesh", value: "Bangladesh" },
  { label: "Barbados", value: "Barbados" },
  { label: "Belarus", value: "Belarus" },
  { label: "Belgium", value: "Belgium" },
  { label: "Belize", value: "Belize" },
  { label: "Benin", value: "Benin" },
  { label: "Bhutan", value: "Bhutan" },
  { label: "Bolivia", value: "Bolivia" },
  { label: "Bosnia and Herzegovina", value: "Bosnia and Herzegovina" },
  { label: "Botswana", value: "Botswana" },
  { label: "Brazil", value: "Brazil" },
  { label: "Brunei", value: "Brunei" },
  { label: "Bulgaria", value: "Bulgaria" },
  { label: "Burkina Faso", value: "Burkina Faso" },
  { label: "Burundi", value: "Burundi" },
  { label: "Cambodia", value: "Cambodia" },
  { label: "Cameroon", value: "Cameroon" },
  { label: "Canada", value: "Canada" },
  { label: "Cape Verde", value: "Cape Verde" },
  { label: "Central African Republic", value: "Central African Republic" },
  { label: "Chad", value: "Chad" },
  { label: "Chile", value: "Chile" },
  { label: "China", value: "China" },
  { label: "Colombia", value: "Colombia" },
  { label: "Comoros", value: "Comoros" },
  { label: "Congo (Brazzaville)", value: "Congo (Brazzaville)" },
  { label: "Congo (Kinshasa)", value: "Congo (Kinshasa)" },
  { label: "Costa Rica", value: "Costa Rica" },
  { label: "Croatia", value: "Croatia" },
  { label: "Cuba", value: "Cuba" },
  { label: "Cyprus", value: "Cyprus" },
  { label: "Czech Republic", value: "Czech Republic" },
  { label: "Denmark", value: "Denmark" },
  { label: "Djibouti", value: "Djibouti" },
  { label: "Dominica", value: "Dominica" },
  { label: "Dominican Republic", value: "Dominican Republic" },
  { label: "Ecuador", value: "Ecuador" },
  { label: "Egypt", value: "Egypt" },
  { label: "El Salvador", value: "El Salvador" },
  { label: "Equatorial Guinea", value: "Equatorial Guinea" },
  { label: "Eritrea", value: "Eritrea" },
  { label: "Estonia", value: "Estonia" },
  { label: "Eswatini", value: "Eswatini" },
  { label: "Ethiopia", value: "Ethiopia" },
  { label: "Fiji", value: "Fiji" },
  { label: "Finland", value: "Finland" },
  { label: "France", value: "France" },
  { label: "Gabon", value: "Gabon" },
  { label: "Gambia", value: "Gambia" },
  { label: "Georgia", value: "Georgia" },
  { label: "Germany", value: "Germany" },
  { label: "Ghana", value: "Ghana" },
  { label: "Greece", value: "Greece" },
  { label: "Grenada", value: "Grenada" },
  { label: "Guatemala", value: "Guatemala" },
  { label: "Guinea", value: "Guinea" },
  { label: "Guyana", value: "Guyana" },
  { label: "Haiti", value: "Haiti" },
  { label: "Honduras", value: "Honduras" },
  { label: "Hungary", value: "Hungary" },
  { label: "Iceland", value: "Iceland" },
  { label: "India", value: "India" },
  { label: "Indonesia", value: "Indonesia" },
  { label: "Iran", value: "Iran" },
  { label: "Iraq", value: "Iraq" },
  { label: "Ireland", value: "Ireland" },
  { label: "Israel", value: "Israel" },
  { label: "Italy", value: "Italy" },
  { label: "Jamaica", value: "Jamaica" },
  { label: "Japan", value: "Japan" },
  { label: "Jordan", value: "Jordan" },
  { label: "Kazakhstan", value: "Kazakhstan" },
  { label: "Kenya", value: "Kenya" },
  { label: "Kiribati", value: "Kiribati" },
  { label: "Kuwait", value: "Kuwait" },
  { label: "Kyrgyzstan", value: "Kyrgyzstan" },
  { label: "Laos", value: "Laos" },
  { label: "Latvia", value: "Latvia" },
  { label: "Lebanon", value: "Lebanon" },
  { label: "Lesotho", value: "Lesotho" },
  { label: "Liberia", value: "Liberia" },
  { label: "Libya", value: "Libya" },
  { label: "Liechtenstein", value: "Liechtenstein" },
  { label: "Lithuania", value: "Lithuania" },
  { label: "Luxembourg", value: "Luxembourg" },
  { label: "Madagascar", value: "Madagascar" },
  { label: "Malawi", value: "Malawi" },
  { label: "Malaysia", value: "Malaysia" },
  { label: "Maldives", value: "Maldives" },
  { label: "Mali", value: "Mali" },
  { label: "Malta", value: "Malta" },
  { label: "Marshall Islands", value: "Marshall Islands" },
  { label: "Mauritania", value: "Mauritania" },
  { label: "Mauritius", value: "Mauritius" },
  { label: "Mexico", value: "Mexico" },
  { label: "Micronesia", value: "Micronesia" },
  { label: "Moldova", value: "Moldova" },
  { label: "Monaco", value: "Monaco" },
  { label: "Mongolia", value: "Mongolia" },
  { label: "Montenegro", value: "Montenegro" },
  { label: "Morocco", value: "Morocco" },
  { label: "Mozambique", value: "Mozambique" },
  { label: "Myanmar", value: "Myanmar" },
  { label: "Namibia", value: "Namibia" },
  { label: "Nauru", value: "Nauru" },
  { label: "Nepal", value: "Nepal" },
  { label: "Netherlands", value: "Netherlands" },
  { label: "New Zealand", value: "New Zealand" },
  { label: "Nicaragua", value: "Nicaragua" },
  { label: "Niger", value: "Niger" },
  { label: "Nigeria", value: "Nigeria" },
  { label: "North Korea", value: "North Korea" },
  { label: "North Macedonia", value: "North Macedonia" },
  { label: "Norway", value: "Norway" },
  { label: "Oman", value: "Oman" },
  { label: "Pakistan", value: "Pakistan" },
  { label: "Palau", value: "Palau" },
  { label: "Palestine", value: "Palestine" },
  { label: "Panama", value: "Panama" },
  { label: "Papua New Guinea", value: "Papua New Guinea" },
  { label: "Paraguay", value: "Paraguay" },
  { label: "Peru", value: "Peru" },
  { label: "Philippines", value: "Philippines" },
  { label: "Poland", value: "Poland" },
  { label: "Portugal", value: "Portugal" },
  { label: "Qatar", value: "Qatar" },
  { label: "Romania", value: "Romania" },
  { label: "Russia", value: "Russia" },
  { label: "Rwanda", value: "Rwanda" },
  { label: "Saint Kitts and Nevis", value: "Saint Kitts and Nevis" },
  { label: "Saint Lucia", value: "Saint Lucia" },
  { label: "Saint Vincent and the Grenadines", value: "Saint Vincent and the Grenadines" },
  { label: "Samoa", value: "Samoa" },
  { label: "San Marino", value: "San Marino" },
  { label: "Saudi Arabia", value: "Saudi Arabia" },
  { label: "Senegal", value: "Senegal" },
  { label: "Serbia", value: "Serbia" },
  { label: "Seychelles", value: "Seychelles" },
  { label: "Sierra Leone", value: "Sierra Leone" },
  { label: "Singapore", value: "Singapore" },
  { label: "Slovakia", value: "Slovakia" },
  { label: "Slovenia", value: "Slovenia" },
  { label: "Solomon Islands", value: "Solomon Islands" },
  { label: "Somalia", value: "Somalia" },
  { label: "South Africa", value: "South Africa" },
  { label: "South Korea", value: "South Korea" },
  { label: "South Sudan", value: "South Sudan" },
  { label: "Spain", value: "Spain" },
  { label: "Sri Lanka", value: "Sri Lanka" },
  { label: "Sudan", value: "Sudan" },
  { label: "Suriname", value: "Suriname" },
  { label: "Sweden", value: "Sweden" },
  { label: "Switzerland", value: "Switzerland" },
  { label: "Syria", value: "Syria" },
  { label: "Taiwan", value: "Taiwan" },
  { label: "Tajikistan", value: "Tajikistan" },
  { label: "Tanzania", value: "Tanzania" },
  { label: "Thailand", value: "Thailand" },
  { label: "Timor-Leste", value: "Timor-Leste" },
  { label: "Togo", value: "Togo" },
  { label: "Tonga", value: "Tonga" },
  { label: "Trinidad and Tobago", value: "Trinidad and Tobago" },
  { label: "Tunisia", value: "Tunisia" },
  { label: "Turkey", value: "Turkey" },
  { label: "Turkmenistan", value: "Turkmenistan" },
  { label: "Tuvalu", value: "Tuvalu" },
  { label: "Uganda", value: "Uganda" },
  { label: "Ukraine", value: "Ukraine" },
  { label: "United Arab Emirates", value: "United Arab Emirates" },
  { label: "United Kingdom", value: "United Kingdom" },
  { label: "United States", value: "United States" },
  { label: "Uruguay", value: "Uruguay" },
  { label: "Uzbekistan", value: "Uzbekistan" },
  { label: "Vanuatu", value: "Vanuatu" },
  { label: "Vatican City", value: "Vatican City" },
  { label: "Venezuela", value: "Venezuela" },
  { label: "Vietnam", value: "Vietnam" },
  { label: "Yemen", value: "Yemen" },
  { label: "Zambia", value: "Zambia" },
  { label: "Zimbabwe", value: "Zimbabwe" }
];

const stateItems = [
  { label: 'Andhra Pradesh', value: 'AP' },
  { label: 'Arunachal Pradesh', value: 'AR' },
  { label: 'Assam', value: 'AS' },
  { label: 'Bihar', value: 'BR' },
  { label: 'Chhattisgarh', value: 'CG' },
  { label: 'Goa', value: 'GA' },
  { label: 'Gujarat', value: 'GJ' },
  { label: 'Haryana', value: 'HR' },
  { label: 'Himachal Pradesh', value: 'HP' },
  { label: 'Jharkhand', value: 'JH' },
  { label: 'Karnataka', value: 'KA' },
  { label: 'Kerala', value: 'KL' },
  { label: 'Madhya Pradesh', value: 'MP' },
  { label: 'Maharashtra', value: 'MH' },
  { label: 'Manipur', value: 'MN' },
  { label: 'Meghalaya', value: 'ML' },
  { label: 'Mizoram', value: 'MZ' },
  { label: 'Nagaland', value: 'NL' },
  { label: 'Odisha', value: 'OR' },
  { label: 'Punjab', value: 'PB' },
  { label: 'Rajasthan', value: 'RJ' },
  { label: 'Sikkim', value: 'SK' },
  { label: 'Tamil Nadu', value: 'TN' },
  { label: 'Telangana', value: 'TG' },
  { label: 'Tripura', value: 'TR' },
  { label: 'Uttar Pradesh', value: 'UP' },
  { label: 'Uttarakhand', value: 'UK' },
  { label: 'West Bengal', value: 'WB' },
  { label: 'Andaman and Nicobar Islands', value: 'AN' },
  { label: 'Chandigarh', value: 'CH' },
  { label: 'Dadra and Nagar Haveli and Daman and Diu', value: 'DN' },
  { label: 'Delhi', value: 'DL' },
  { label: 'Jammu and Kashmir', value: 'JK' },
  { label: 'Ladakh', value: 'LA' },
  { label: 'Lakshadweep', value: 'LD' },
  { label: 'Puducherry', value: 'PY' },
];


const Pricing = ({ navigation }) => {
  const theme = useContext(ThemeContext);
  const { backgroundColor, color, borderColor } = theme;
  const [overtime, setOvertime] = useState(false);
  const [hourRate, setHourRate] = useState("");

  const [perDayToggle, setPerDayToggle] = useState(false);
  const [perNightToggle, setPerNightToggle] = useState(false);
  const [fullDayToggle, setFullDayToggle] = useState(false);

  // const [discount, setDiscount] = useState(false);
  // const [showDropdown, setShowDropdown] = useState(false);
  const discountValue = 5;

  const [perDayPrice, setPerDayPrice] = useState("");
  const [perDayDiscount, setPerDayDiscount] = useState(false);
  const [perDayDrop, setPerDayDrop] = useState(false);
  const [perDayDiscountValue, setPerDayDiscountValue] = useState(5);

  const [perNightPrice, setPerNightPrice] = useState("");
  const [perNightDiscount, setPerNightDiscount] = useState(false);
  const [perNightDrop, setPerNightDrop] = useState(false);
  const [perNightDiscountValue, setPerNightDiscountValue] = useState(5);

  const [fullDayPrice, setFullDayPrice] = useState("");
  const [fullDayDiscount, setFullDayDiscount] = useState(false);
  const [fullDayDrop, setFullDayDrop] = useState(false);
  const [fullDayDiscountValue, setFullDayDiscountValue] = useState(5);

  const [spPerDayPrice, setSpPerDayPrice] = useState("");
  const [spPerDayToggle, setSpPerDayToggle] = useState(false);

  const [spPerDayDiscount, setSpPerDayDiscount] = useState(false);
  const [spPerDayDrop, setSpPerDayDrop] = useState(false);
  const [spPerDayDiscountValue, setSpPerDayDiscountValue] = useState(5);

  const [spPerNightPrice, setSpPerNightPrice] = useState("");
  const [spPerNightToggle, setSpPerNightToggle] = useState(false);

  const [spPerNightDiscount, setSpPerNightDiscount] = useState(false);
  const [spPerNightDrop, setSpPerNightDrop] = useState(false);
  const [spPerNightDiscountValue, setSpPerNightDiscountValue] = useState(5);

  const [spFullDayPrice, setSpFullDayPrice] = useState("");
  const [spFullDayToggle, setSpFullDayToggle] = useState(false);

  const [spFullDayDiscount, setSpFullDayDiscount] = useState(false);
  const [spFullDayDrop, setSpFullDayDrop] = useState(false);
  const [spFullDayDiscountValue, setSpFullDayDiscountValue] = useState(5);
  const [showPanGst, setShowPanGst] = useState(false);
  const [singleProperty, setSingleProperty] = useState(false);
  const [entireProperty, setEntireProperty] = useState(false);
  const [isBusiness, setIsBusiness] = useState(false);
  const calculate = (price, discountOn, discountValue) => {
    if (!price) return 0;

    let amount = Number(price);

    if (discountOn) {
      amount = amount - amount * (discountValue / 100);
    }

    return amount - amount * 0.15;
  };


  const [location, setLocation] = useState('India');
  const [selectedType, setSelectedType] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [description, setDescription] = useState('');
  const [address1, setAddress1] = useState('');
  const [address2, setAddress2] = useState('');
  const [andress3, setAddress3] = useState('');
  const [addressCount, setAddressCount] = useState(1);
  const [panOrGSTNumber, setPanOrGSTNumber] = useState('');
  const [sameAddress, setSameAddress] = useState(false);
  const [errors, setErrors] = useState({
    location: false,
    selectedType: false,
    state: false,
    postalCode: false,
    description: false,
    panOrGSTNumber: false,
    address: false,
    address1: false,
    propertyType: false,
    singlePricing: false,
    entirePricing: false,
  });
  const propertyAddress = useSelector(
    state => state.form.propertyInfo.propertyAddress
  );

  useEffect(() => {
    console.log('useEffect triggered — sameAddress:', sameAddress);
    if (sameAddress === true) {
      setAddress1(propertyAddress ?? '');
      setAddress2('');
      setAddress3('');
      setAddressCount(1);
    } else {
      setAddress1('');
      setAddress2('');
      setAddress3('');
      setAddressCount(1);
    }
  }, [sameAddress, propertyAddress]);

  const businessTypes = [
    {
      key: 'Solo Proprietorship',
      label: 'Solo Proprietorship',
      description: 'You operate a business on your own without forming a separate legal entity.'
    },
    {
      key: 'Corporation',
      label: 'Corporation',
      description: 'Your business is a separate legal entity, distinct from its owners.'
    },
    {
      key: 'Partnership',
      label: 'Partnership',
      description: 'You and one or more people run a business together.'
    },
    {
      key: 'Individual',
      label: 'Individual',
      description: 'You conduct business using your personal name without registering a formal business entity.'
    }
  ];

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
    savePricingData();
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



  const savePricingData = () => {

    const formData = {
      overtime,
      hourRate,
      singleProperty,
      entireProperty,

      // ENTIRE PROPERTY
      perDayToggle,
      perDayPrice,
      perDayDiscount,
      perDayDiscountValue: perDayDiscount ? perDayDiscountValue : 0,

      perNightToggle,
      perNightPrice,
      perNightDiscount,
      perNightDiscountValue: perNightDiscount ? perNightDiscountValue : 0,

      fullDayToggle,
      fullDayPrice,
      fullDayDiscount,
      fullDayDiscountValue: fullDayDiscount ? fullDayDiscountValue : 0,


      // SINGLE PROPERTY
      spPerDayToggle,
      spPerDayPrice,
      spPerDayDiscount,
      spPerDayDiscountValue: spPerDayDiscount ? spPerDayDiscountValue : 0,

      spPerNightToggle,
      spPerNightPrice,
      spPerNightDiscount,
      spPerNightDiscountValue: spPerNightDiscount ? spPerNightDiscountValue : 0,

      spFullDayToggle,
      spFullDayPrice,
      spFullDayDiscount,
      spFullDayDiscountValue: spFullDayDiscount ? spFullDayDiscountValue : 0,


      isBusiness,
      location,
      selectedType,
      description,
      panOrGSTNumber: showPanGst ? panOrGSTNumber : null,

      businessAddress: {
        sameAddress,
        address1,
        address2,
        address3: andress3,
        addressCount,
        state,
        postalCode
      }
    };

    dispatch(
      setEntireStepData({
        step: "pricingRequirements",
        data: formData
      })
    );
  };

  const validatePricing = () => {
    const newErrors = {
      location: false,
      selectedType: false,
      state: false,
      postalCode: false,
      description: false,
      panOrGSTNumber: false,
      address: false,
      address1: false,
      propertyType: false,
      singlePricing: false,
      entirePricing: false,
    };
    if (!singleProperty && !entireProperty) {
      newErrors.propertyType = true;
    }
    if (singleProperty) {
      const anyToggle = spPerDayToggle || spPerNightToggle || spFullDayToggle;

      const perDayValid = spPerDayToggle ? !!spPerDayPrice.trim() : false;
      const perNightValid = spPerNightToggle ? !!spPerNightPrice.trim() : false;
      const fullDayValid = spFullDayToggle ? !!spFullDayPrice.trim() : false;

      const anyValidCombo = perDayValid || perNightValid || fullDayValid;

      // If no toggle chosen OR chosen ones have empty price → error
      if (!anyToggle || !anyValidCombo) {
        newErrors.singlePricing = true;
      }
    }
    if (entireProperty) {
      const anyToggle = perDayToggle || perNightToggle || fullDayToggle;

      const perDayValid = perDayToggle ? !!perDayPrice.trim() : false;
      const perNightValid = perNightToggle ? !!perNightPrice.trim() : false;
      const fullDayValid = fullDayToggle ? !!fullDayPrice.trim() : false;

      const anyValidCombo = perDayValid || perNightValid || fullDayValid;

      if (!anyToggle || !anyValidCombo) {
        newErrors.entirePricing = true;
      }
    }
    if (showPanGst && !panOrGSTNumber.trim()) {
      newErrors.panOrGSTNumber = true;
    }
    if (isBusiness) {
      if (!selectedType) {
        newErrors.selectedType = true;
      }
      if (selectedType && selectedType !== 'Individual') {
        if (!description.trim()) newErrors.description = true;
        if (!address1.trim()) newErrors.address1 = true;
        if (!state) newErrors.state = true;
        if (!postalCode.trim()) newErrors.postalCode = true;
      }
    }
    setErrors(newErrors);
    return !Object.values(newErrors).includes(true);
  };


  const onNext = () => {
    if (!validatePricing()) {
      Toast.show({
        type: "info",
        text1: "Please fill all required fields before proceeding.",
        position: "bottom",
      });
      return;
    }
    savePricingData();
    dispatch(setMaxCompletedStep(currentStep + 1));
    dispatch(nextStep());           // ✅ advances currentStep + maxCompletedStep
    navigation.navigate("VerifyBankDetailsScreen");
  };
  const pricingRequirements = useSelector((state) => state.form.pricingRequirements);
  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(4));
      // Basic pricing
      setOvertime(pricingRequirements.overtime || false);
      setHourRate(pricingRequirements.hourRate || "");

      setSingleProperty(pricingRequirements.singleProperty || false);
      setEntireProperty(pricingRequirements.entireProperty || false);

      // Single-property pricing
      setSpPerDayToggle(pricingRequirements.spPerDayToggle || false);
      setSpPerDayPrice(pricingRequirements.spPerDayPrice || "");
      setSpPerDayDiscount(pricingRequirements.spPerDayDiscount || false);
      setSpPerDayDiscountValue(pricingRequirements.spPerDayDiscountValue || 5);

      setSpPerNightToggle(pricingRequirements.spPerNightToggle || false);
      setSpPerNightPrice(pricingRequirements.spPerNightPrice || "");
      setSpPerNightDiscount(pricingRequirements.spPerNightDiscount || false);
      setSpPerNightDiscountValue(pricingRequirements.spPerNightDiscountValue || 5);

      setSpFullDayToggle(pricingRequirements.spFullDayToggle || false);
      setSpFullDayPrice(pricingRequirements.spFullDayPrice || "");
      setSpFullDayDiscount(pricingRequirements.spFullDayDiscount || false);
      setSpFullDayDiscountValue(pricingRequirements.spFullDayDiscountValue || 5);

      // Entire property pricing
      setPerDayToggle(pricingRequirements.perDayToggle || false);
      setPerDayPrice(pricingRequirements.perDayPrice || "");
      setPerDayDiscount(pricingRequirements.perDayDiscount || false);
      setPerDayDiscountValue(pricingRequirements.perDayDiscountValue || 5);

      setPerNightToggle(pricingRequirements.perNightToggle || false);
      setPerNightPrice(pricingRequirements.perNightPrice || "");
      setPerNightDiscount(pricingRequirements.perNightDiscount || false);
      setPerNightDiscountValue(pricingRequirements.perNightDiscountValue || 5);

      setFullDayToggle(pricingRequirements.fullDayToggle || false);
      setFullDayPrice(pricingRequirements.fullDayPrice || "");
      setFullDayDiscount(pricingRequirements.fullDayDiscount || false);
      setFullDayDiscountValue(pricingRequirements.fullDayDiscountValue || 5);

      // Business fields
      setIsBusiness(pricingRequirements.isBusiness || false);
      setLocation(pricingRequirements.location || "India");
      setSelectedType(pricingRequirements.selectedType || "");
      setDescription(pricingRequirements.description || "");
      setPanOrGSTNumber(pricingRequirements.panOrGSTNumber || "");

      // PAN/GST toggle
      setShowPanGst(!!pricingRequirements.panOrGSTNumber);

      setSameAddress(pricingRequirements.businessAddress?.sameAddress || false);
      setAddress1(pricingRequirements.businessAddress?.address1 || "");
      setAddress2(pricingRequirements.businessAddress?.address2 || "");
      setAddress3(pricingRequirements.businessAddress?.address3 || "");
      setAddressCount(pricingRequirements.businessAddress?.addressCount || 1);
      setState(pricingRequirements.businessAddress?.state || "");
      setPostalCode(pricingRequirements.businessAddress?.postalCode || "");

    }, [pricingRequirements, dispatch])
  );


  const renderCommissionSection = (price, discount) => (
    <>
      {!discount && (
        <Text style={styles.earningText}>
          <Text style={styles.bold}>INR {calculate(price, discount, discountValue).toFixed(1)}
            {" "}</Text>Your earning (Platform fees)
        </Text>
      )}
      <Text style={styles.commissionTitle}>15.00% Commission</Text>
      <View style={styles.tickRow}>
        <Text style={styles.tick}>✔</Text>
        <Text style={styles.tickLabel}>Get help anytime, in your own language</Text>
      </View>

      <View style={styles.tickRow}>
        <Text style={styles.tick}>✔</Text>
        <Text style={styles.tickLabel}>Booking are confirmed instantly - no waiting</Text>
      </View>

      <View style={styles.tickRow}>
        <Text style={styles.tick}>✔</Text>
        <Text style={styles.tickLabel}>We’ll advertise your place on the Film-hook App</Text>
      </View>
    </>
  );

  const renderPriceBlock = ({
    toggle,
    setToggle,
    price,
    setPrice,
    discount,
    setDiscount,
    discountValue,
    setDiscountValue,
    title
  }) => (
    <>
      <View style={styles.toggleRow}>
        <Text style={styles.boldLabel}>{title}</Text>
        <Switch
          value={toggle}
          onValueChange={setToggle}
          thumbColor="#ffffff"
          trackColor={{ false: "#cfd8dc", true: "#00A2E8" }}
        />
      </View>

      {toggle && (
        <>
          <TextInput
            style={[styles.priceInput,{ backgroundColor:theme.backgroundColorSecondary }]}
            mode="outlined"
            label="INR"
            keyboardType="numeric"
            value={price}
            onChangeText={setPrice}
            outlineColor="#007bff"
            activeOutlineColor="#007bff"
            textColor={theme.color}
            theme={{
              colors: {
                text: theme.color,
                placeholder: theme.placeholderColor,
                onSurfaceVariant: theme.placeholderColor, 
              },
            }}
          />

          <View style={styles.discountRow}>
            <CheckBox
              value={discount}
              onValueChange={setDiscount}
              tintColors={{ true: "#00A2E8", false: "#00A2E8" }}
            />

            <Text style={styles.discountText}>Get guests' attention with a</Text>

            <View style={[
              styles.flexItem1,
              errors.state && styles.redBorder
            ]}>
              <RNPickerSelect
                onValueChange={(v) => setDiscountValue(v)}
                value={discountValue}
                placeholder={{ label: "Select", value: null, color: theme.placeholderColor }}
                items={[
                  { label: "5%", value: 5 },
                  { label: "10%", value: 10 },
                  { label: "15%", value: 15 },
                  { label: "20%", value: 20 },
                  { label: "25%", value: 25 },
                  { label: "30%", value: 30 },
                  { label: "35%", value: 35 },
                  { label: "40%", value: 40 },
                  { label: "45%", value: 45 },
                  { label: "50%", value: 50 },
                ]}
                style={pickerSelectStyles(theme)}
                useNativeAndroidPickerStyle={false}
              />
            </View>

            <Text style={styles.discountText}>Discount</Text>
          </View>

          {discount && (
            <>
              {/* <Text style={styles.discountDescription}>
                Give {discountValue}% off your first 2 booking or for 60 days.
              </Text> */}

              <Text style={styles.earningText}>
                <Text style={styles.bold}>INR {calculate(price, discount, discountValue).toFixed(1)}
                  {" "}</Text>Your earning (Platform fees + discount {discountValue}%)
              </Text>
            </>
          )}
          {renderCommissionSection(price, discount)}
        </>
      )}
    </>
  );

  return (
    <View style={[styles.wrapper, backgroundColor]}>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Shoot Locations</Text>

        <TouchableOpacity>
          <Text style={styles.headerLink}>All Search</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.flatListBox}>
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
      <KeyboardAvoidingView
        style={styles.wrapper}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 50}
      >
        <ScrollView
          contentContainerStyle={[styles.container, { backgroundColor }]}
          keyboardShouldPersistTaps="handled"
        >
          {/* Listing Summary */}
          <Text style={[styles.title, { color }]}>Pricing & Payment Terms</Text>
          <View style={styles.textBox}>
            <Text style={[styles.description, { color }]}>
              Clearly outline the price, including any additional costs. Specify payment methods, deposit requirements, and available financing options.
            </Text>
          </View>
          <Text style={styles.sectionTitle}>Additional Charges</Text>

          <View style={styles.overtimeRow}>
            <View style={styles.row}>
              <CheckBox value={overtime} onValueChange={setOvertime} tintColors={{ true: "#00A2E8", false: "#00A2E8" }} />
              <Text style={styles.labelforcheckovertime}>For Overtime</Text>
            </View>
            {overtime && (
              <View style={styles.hourBox}>

                <Text style={styles.perHourText}>Per Hour</Text>
                <View style={styles.perHourContainer}>
                  <View style={styles.currencyBox}>
                    <Text style={styles.currencyText}>INR</Text>
                  </View>
                  <TextInput
                    mode="outlined"
                    value={hourRate}
                    onChangeText={setHourRate}
                    placeholder=""
                    keyboardType="numeric"
                    style={styles.hourInput}
                    outlineColor="#ccc"
                    activeOutlineColor="#007bff"
                    textColor={theme.color}
                  />
                </View>
              </View>
            )}
          </View>
          <Text
            style={[
              styles.sectionTitle,
              errors.propertyType && styles.redText2
            ]}
          >Select the type of property</Text>

          <View style={styles.row}>
            {/* Single Property */}
            <CheckBox
              value={singleProperty}
              onValueChange={setSingleProperty}
              tintColors={{ true: "#00A2E8", false: "#00A2E8" }}
            />
            <Text style={styles.labelforcheck}>Single Property</Text>

            {/* Entire Property */}
            <CheckBox
              value={entireProperty}
              onValueChange={setEntireProperty}
              tintColors={{ true: "#00A2E8", false: "#00A2E8" }}
            />
            <Text style={styles.labelforcheck}>Entire Property</Text>
          </View>
          {errors.propertyType && (
            <Text style={styles.redText}>Please select at least one option.</Text>
          )}

          {singleProperty && (
            <>
              <Text style={styles.sectionTitle}>Single Property Pricing</Text>
              {renderPriceBlock({
                title: "How much do you want to charge per day?",
                toggle: spPerDayToggle,
                setToggle: setSpPerDayToggle,
                price: spPerDayPrice,
                setPrice: setSpPerDayPrice,
                discount: spPerDayDiscount,
                setDiscount: setSpPerDayDiscount,
                drop: spPerDayDrop,
                setDrop: setSpPerDayDrop,
                discountValue: spPerDayDiscountValue,
                setDiscountValue: setSpPerDayDiscountValue
              })}

              {/* Same for night */}
              {renderPriceBlock({
                title: "How much do you want to charge per night?",
                toggle: spPerNightToggle,
                setToggle: setSpPerNightToggle,
                price: spPerNightPrice,
                setPrice: setSpPerNightPrice,
                discount: spPerNightDiscount,
                setDiscount: setSpPerNightDiscount,
                drop: spPerNightDrop,
                setDrop: setSpPerNightDrop,
                discountValue: spPerNightDiscountValue,
                setDiscountValue: setSpPerNightDiscountValue
              })}

              {/* Full Day */}
              {renderPriceBlock({
                title: "How much do you want to charge full day?",
                toggle: spFullDayToggle,
                setToggle: setSpFullDayToggle,
                price: spFullDayPrice,
                setPrice: setSpFullDayPrice,
                discount: spFullDayDiscount,
                setDiscount: setSpFullDayDiscount,
                drop: spFullDayDrop,
                setDrop: setSpFullDayDrop,
                discountValue: spFullDayDiscountValue,
                setDiscountValue: setSpFullDayDiscountValue
              })}
              {errors.singlePricing && (
                <Text style={styles.redText}>
                  Select at least one (per day, per night, or full day) and enter an amount.
                </Text>
              )}
            </>
          )}
          {entireProperty && (
            <>
              <Text style={styles.sectionTitle}>Entire Property Pricing</Text>
              {renderPriceBlock({
                title: "How much do you want to charge per day?",
                toggle: perDayToggle,
                setToggle: setPerDayToggle,
                price: perDayPrice,
                setPrice: setPerDayPrice,
                discount: perDayDiscount,
                setDiscount: setPerDayDiscount,
                drop: perDayDrop,
                setDrop: setPerDayDrop,
                discountValue: perDayDiscountValue,
                setDiscountValue: setPerDayDiscountValue
              })}

              {renderPriceBlock({
                title: "How much do you want to charge per night?",
                toggle: perNightToggle,
                setToggle: setPerNightToggle,
                price: perNightPrice,
                setPrice: setPerNightPrice,
                discount: perNightDiscount,
                setDiscount: setPerNightDiscount,
                drop: perNightDrop,
                setDrop: setPerNightDrop,
                discountValue: perNightDiscountValue,
                setDiscountValue: setPerNightDiscountValue
              })}

              {renderPriceBlock({
                title: "How much do you want to charge full day?",
                toggle: fullDayToggle,
                setToggle: setFullDayToggle,
                price: fullDayPrice,
                setPrice: setFullDayPrice,
                discount: fullDayDiscount,
                setDiscount: setFullDayDiscount,
                drop: fullDayDrop,
                setDrop: setFullDayDrop,
                discountValue: fullDayDiscountValue,
                setDiscountValue: setFullDayDiscountValue
              })}
              {errors.entirePricing && (
                <Text style={styles.redText}>
                  Select at least one (per day, per night, or full day) and enter an amount.
                </Text>
              )}
            </>
          )}
          <View style={styles.rowBetween}>
            <Text style={[styles.label, { color }]}>Are you a business owner?</Text>
            <Switch
              value={isBusiness}
              onValueChange={setIsBusiness}
              thumbColor="#ffffff"
              trackColor={{ false: "#cfd8dc", true: "#00A2E8" }}
            />
          </View>
          {isBusiness && (
            <>
              <Text style={[styles.title, { color: color }]}>Business Information form</Text>
              <Text style={[styles.subtitle, { color: color }]}>Welcome! Let us know about your business.</Text>

              <Text style={[styles.label, { color: color }]}>Business Location *</Text>
              <View style={[
                styles.dropdownContainer,
                { borderColor },
                errors.location && styles.errormessage
              ]}>
                <RNPickerSelect
                  onValueChange={setLocation}
                  value={location}
                  items={countries}
                  style={pickerSelectStyles(theme)}
                  placeholder={{ label: 'India', value: 'India' }}
                />
              </View>

              <Text style={[styles.label, { color }, errors.selectedType && styles.labelRed]}>Business Type *</Text>
              <Text style={[styles.helperText, { color: color }]}>
                (You can use it to retrieve documents such as your GST Registration Certificate or Udyam Certificate to select the appropriate business type. Please note that you can only select "Corporation" if the company name ends with Pvt. Ltd., Ltd., or a similar legal suffix. If your business is registered as a limited liability company, you cannot select "Individual".){' '}
              </Text>

              {businessTypes.map((type) => (
                <View key={type.key} style={styles.optionWrapper}>
                  <TouchableOpacity
                    style={[
                      styles.optionContainer,
                      { borderColor },
                      selectedType === type.key && styles.selectedOption
                    ]}
                    onPress={() => setSelectedType(type.key)}
                  >
                    <View style={styles.radioCircle}>
                      {selectedType === type.key && <View style={styles.selectedRb} />}
                    </View>
                    <Text style={styles.optionTitle}>{type.label}</Text>
                  </TouchableOpacity>
                  <Text style={[styles.optionDescription, { color: color }]}>{type.description}</Text>
                </View>
              ))}

              {selectedType !== 'Individual' && (
                <>
                  <Text style={[styles.sectionTitle, { color: color }]}>Business Name & Address *</Text>
                  <Text style={[styles.helperText2, { color: color }]}>
                    Business name, used to register with your state or central government.
                  </Text>
                  <Text style={[styles.noteText, { color: color }]}>
                    Please enter the business name displayed on [GST Registration Certificate] or [MSME/Udyam Certificate], and ensure the correct use of suffixes, spaces, and punctuation.
                  </Text>

                  <TextInput
                    mode="outlined"
                    label="Example: XYZ Company Private Limited *"
                    value={description}
                    onChangeText={setDescription}
                    multiline={true}
                    activeOutlineColor="#00A2E8"
                    outlineColor={errors.description ? "red" : "gray"}
                    style={[styles.postalCodeText, { backgroundColor: theme.backgroundColorSecondary }]}
                    textColor={theme.color}
                    theme={{
                      colors: {
                        text: theme.color,
                        placeholder: theme.placeholder,
                        primary: '#00A2E8',
                        onSurfaceVariant: theme.color,
                      }
                    }}
                  />


                  <View style={styles.rowBetween}>
                    <Text style={[styles.sectionTitle, { color }]}>
                      Do you have GST/PAN
                    </Text>
                    <Switch
                      value={showPanGst}
                      onValueChange={setShowPanGst}
                      thumbColor="#ffffff"
                      trackColor={{ false: "#cfd8dc", true: "#00A2E8" }}
                    />
                  </View>
                  {showPanGst && (
                    <>
                      <Text style={[styles.noteText, { color: color }]}>
                        Please enter the PAN or GSTIN assigned to your business.
                        {'\n'}And note that it may take a few days for the PAN/GSTIN to be fully functional after issuance.
                        {'\n'}Example: ABCDE1234F or 22ABCDE1234F1Z5
                      </Text>
                      <TextInput
                        mode="outlined"
                        label="Enter GST/PAN Number"
                        value={panOrGSTNumber}
                        onChangeText={setPanOrGSTNumber}
                        multiline={true}
                        activeOutlineColor="#00A2E8"
                        outlineColor={errors.panOrGSTNumber ? "red" : "gray"}
                        style={[styles.postalCodeText, { backgroundColor: theme.backgroundColorSecondary }]}
                        textColor={theme.color}
                        theme={{
                          colors: {
                            text: theme.color,
                            placeholder: theme.placeholder,
                            primary: '#00A2E8',
                            onSurfaceVariant: theme.color,
                          }
                        }}
                      />
                    </>
                  )}
                  <View style={styles.addressBox}>
                    <CheckBox
                      value={sameAddress}
                      onValueChange={(val) => {
                        console.log("checkbox value:", val);
                        setSameAddress(val === true);
                      }}
                      tintColors={{ true: "#00A2E8", false: "#00A2E8" }}
                    />

                    <Text style={[styles.sectionTitlefor, color]}>
                      Same address as on Property Information-1*
                    </Text>
                  </View>

                  <Text style={[styles.noteText, { color: color }]}>
                    Please enter the registered business address as shown on your [GST Certificate] or [Udyam Certificate].
                  </Text>
                  {/* Address Line 1 + Add Button */}
                  <View style={styles.addressBox}>
                    <TextInput
                      mode="outlined"
                      label="Address Line 1*"
                      value={address1}
                      onChangeText={setAddress1}
                      // editable={!sameAddress} 
                      multiline={true}
                      activeOutlineColor="#00A2E8"
                      outlineColor={errors.address1 ? "red" : "gray"}
                      style={[styles.postalCodeText1, { backgroundColor: theme.backgroundColorSecondary }]}
                      textColor={theme.color}
                      theme={{
                        colors: {
                          text: theme.color,
                          placeholder: theme.placeholder,
                          primary: '#00A2E8',
                          onSurfaceVariant: theme.color,
                        }
                      }}
                    />

                    {/* + icon */}
                    {addressCount < 3 && (
                      <TouchableOpacity
                        onPress={() => setAddressCount(addressCount + 1)}
                        style={styles.plusIconBox}
                      >
                        <Text style={styles.plusIcon}>+</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  {addressCount >= 2 && (
                    <View style={styles.addressBox}>
                      <TextInput
                        mode="outlined"
                        label="Address Line 2 "
                        value={address2}
                        onChangeText={setAddress2}
                        multiline={true}
                        activeOutlineColor="#00A2E8"
                        style={[styles.postalCodeText1, { backgroundColor: theme.backgroundColorSecondary }]}
                        textColor={theme.color}
                        theme={{
                          colors: {
                            text: theme.color,
                            placeholder: theme.placeholder,
                            primary: '#00A2E8',
                            onSurfaceVariant: theme.color,
                          }
                        }}
                      />

                      <TouchableOpacity
                        onPress={() => {
                          setAddress2('');
                          if (addressCount > 1) setAddressCount(addressCount - 1);
                        }}
                        style={styles.removeBtn}
                      >
                        <FontAwesome name="trash-o" size={28} color="red" />
                      </TouchableOpacity>
                    </View>
                  )}

                  {addressCount >= 3 && (
                    <View style={styles.addressBox}>
                      <TextInput
                        mode="outlined"
                        label="Address Line 3 "
                        value={andress3}
                        onChangeText={setAddress3}
                        multiline={true}
                        activeOutlineColor="#00A2E8"
                        style={[styles.postalCodeText1, { backgroundColor: theme.backgroundColorSecondary }]}
                        textColor={theme.color}
                        theme={{
                          colors: {
                            text: theme.color,
                            placeholder: theme.placeholder,
                            primary: '#00A2E8',
                            onSurfaceVariant: theme.color,
                          }
                        }}
                      />

                      <TouchableOpacity
                        onPress={() => {
                          setAddress3('');
                          if (addressCount > 2) setAddressCount(addressCount - 1);
                        }}
                        style={styles.removeBtn}
                      >
                        <FontAwesome name="trash-o" size={28} color="red" />
                      </TouchableOpacity>
                    </View>
                  )}

                  <View style={styles.rowfor}>
                    <View
                      style={[
                        styles.flexItem,
                        errors.state && styles.redBorder
                      ]}
                    >
                      <RNPickerSelect
                        value={state}
                        items={stateItems}
                        onValueChange={setState}
                        placeholder={{ label: 'Select State *', value: null }}
                        style={pickerSelectStyles(theme)}
                      />
                    </View>
                    <TextInput
                      mode="outlined"
                      label="Postal Code *"
                      keyboardType="numeric"
                      value={postalCode}
                      maxLength={7}
                      onChangeText={(text) => {
                        setPostalCode(text);
                        setErrors(prev => ({ ...prev, postalCode: false }));
                      }}
                      activeOutlineColor="#00A2E8"
                      outlineColor={errors.postalCode ? "red" : "gray"}
                      style={[styles.postalCodeText2, { backgroundColor: theme.backgroundColorSecondary }]}
                      textColor={theme.color}
                      theme={{
                        colors: {
                          text: theme.color,
                          placeholder: theme.placeholder,
                          primary: '#00A2E8',
                          onSurfaceVariant: theme.color,
                        }
                      }}
                    />
                  </View>
                </>
              )}
            </>
          )}
          <View style={styles.disabledButton}>
            <TouchableOpacity style={styles.nextButton} onPress={onNext}>
              <Text style={styles.nextButtonText}>NEXT</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    paddingHorizontal: 20,
  },
  wrapper: {
    flex: 1
  },
  hourBox: {
    marginTop: 6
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
  addressBox: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  headerLink: {
    fontSize: 13,
    fontWeight: "600",
    color: "#00A2E8",
    paddingHorizontal: 10
  },
  flatListBox: {
    paddingVertical: 10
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
    color: "gray",
  },
  priceInput: {
    width: "100%",
  },
  disabledButton: {
    display: 'flex',
    width: '100%',
    alignItems: 'flex-end',
    marginTop: 15
  },
  nextButton: {
    backgroundColor: "#00A2E8",
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 40,
    width: 130
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
  },
  plusIcon: {
    color: 'white',
    fontSize: 24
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
  errormessage: {
    color: 'red'
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  redText2: {
    color: 'red'
  },
  sectionTitlefor: {
    fontSize: 15,
    fontWeight: "500",
    marginBottom: 6,
    marginLeft: 8
  },
  overtimeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  labelforcheck: {
    fontSize: 16,
    fontWeight: "600",
    right: 25,
  },
  labelforcheckovertime: {
    fontSize: 16,
    fontWeight: "600",
  },
  boldLabel: {
    fontSize: 15,
    fontWeight: "600",
    flex: 1,
  },
  plusIconBox: {
    marginLeft: 10,
    backgroundColor: '#00A2E8',
    width: 35,
    height: 35,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
  },
  discountRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },

  discountText: {
    fontSize: 15,
  },

  commissionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 16,
  },
  tickRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    paddingLeft: 4,
  },

  tick: {
    fontSize: 16,
    color: "green",
    marginRight: 8,
    fontWeight: "600",
  },
  tickLabel: {
    fontSize: 14,
    // color: "#333",
    lineHeight: 20,
  },
  perHourText: {
    fontSize: 14,
    marginBottom: 6,
    // color: "black",
    fontWeight: "600",
    textAlign: "center"
  },
  perHourContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  currencyBox: {
    backgroundColor: "#00A6FF",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderTopLeftRadius: 6,
    borderBottomLeftRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  redText: {
    color: 'red',
    marginBottom: 4
  },
  postalCodeText: {
    marginTop: 8,
    marginBottom: 12,
    width: '100%',
    textAlignVertical: 'top',
  },
  removeBtn: {
    marginLeft: 20
  },
  postalCodeText1: {
    marginTop: 8,
    marginBottom: 12,
    width: '85%',
    textAlignVertical: 'top',
  },
  postalCodeText2: {
    marginTop: 8,
    marginBottom: 12,
    width: '50%',
    textAlignVertical: 'top',
  },
  currencyText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  hourInput: {
    height: 45,
    maxWidth: 150,
    backgroundColor: 'transparent'
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  labelRed: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: 'red'
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
  },
  helperText2: {
    fontSize: 14,
    color: '#333',
    marginBottom: 6,
  },
  noteText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 10,
  },
  helperText: {
    fontSize: 13,
    color: '#444',
    marginBottom: 14,
  },
  optionWrapper: {
    marginBottom: 20
  },
  dropdownContainer: {
    borderWidth: 0.5,
    width: '100%',
    borderRadius: 3,
    alignItems: 'center',
    // backgroundColor: 'red',
    paddingHorizontal: 10,
    marginBottom: 20,
    // height: 30,
  },
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 0.5,
    width: '100%',
    borderRadius: 3,
    // backgroundColor: '#eee',
  },
  selectedOption: {
    borderColor: '#007bff',
    // backgroundColor: '#e6f0ff',
  },
  radioCircle: {
    height: 22,
    width: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#007bff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  selectedRb: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#00A2E8",
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    // color: '#666',
  },
  optionDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 6,
    paddingLeft: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 8,
    marginBottom: 10
  },
  rowfor: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 8,
  },
  redBorder: {
    borderColor: 'red',
    borderWidth: 1,
    borderRadius: 5,
  },
  flexItem: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 3,
    paddingHorizontal: 10,
    maxHeight: 50,
    justifyContent: 'center'
  },
  flexItem1: {
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 3,
    paddingHorizontal: 10,
    maxHeight: 45,
    marginHorizontal: 5,
    justifyContent: 'center'
  },
  bold: {
    fontSize: 16,
    fontWeight: "bold",
  }
});


const pickerSelectStyles = (theme) => ({
  inputIOS: {
    fontSize: 16,
    width: '100%',
    color: theme.color,
  },
  inputAndroid: {
    fontSize: 16,
    width: '100%',
    color: theme.color,
  },
  placeholder: {
    color: theme.placeholderColor,
  },
});

export default Pricing;