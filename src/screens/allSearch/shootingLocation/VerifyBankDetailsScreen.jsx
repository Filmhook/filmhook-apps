import { useFocusEffect, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Alert, Dimensions, FlatList, KeyboardAvoidingView, Modal, Platform, StyleSheet } from 'react-native';
import { Button, TextInput } from 'react-native-paper';
import { responsiveWidth } from 'react-native-responsive-dimensions';
import Toast from 'react-native-toast-message';
import { useDispatch, useSelector } from 'react-redux';
import { ScrollView, Text, TouchableOpacity, View } from '../../../components/themed';
import { setEntireStepData } from '../../../state/redux/formSlice';
import { nextStep, setMaxCompletedStep, setStep } from '../../../state/redux/stepSlice';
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
const VerifyBankDetailsScreen = () => {
  const navigation = useNavigation();
  const [mobileNumber, setMobileNumber] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [confirmAccountNumber, setConfirmAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [bankDetails, setBankDetails] = useState(null);
  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [visible, setVisible] = useState(false);
  const onClose = () => {
    setVisible(false);
  };
  const [modalData, setModalData] = useState({
    accountNumber: '',
    ifsc: '',
    branch: '',
    mobile: '',
    name: "",
  });

  const [errors, setErrors] = useState({});

  // Function to mask account number (e.g., XXXXXX1234)
  const maskAccount = (acc) => {
    if (acc.length <= 4) return acc;
    return 'X'.repeat(acc.length - 4) + acc.slice(-4);
  };

  // const handleAccountNumberChange = (text) => {
  //   const cleaned = text.replace(/X/g, '');

  //   if (cleaned === '') {
  //     setAccountNumber('');
  //     return;
  //   }

  //   if (cleaned.length > accountNumber.length) {
  //     const newDigit = cleaned.slice(-1);
  //     setAccountNumber(accountNumber + newDigit);
  //   } else {
  //     setAccountNumber(accountNumber.slice(0, -1));
  //   }
  // };

  const validate = () => {
    const newErrors = {};
    if (!beneficiaryName) {
      newErrors.beneficiaryName = 'Beneficiary name is required';
    }
    // if (!mobileNumber.match(/^\d{10}$/)) {
    //   newErrors.mobileNumber = 'Enter valid 10-digit mobile number';
    // }
    if (!accountNumber) {
      newErrors.accountNumber = 'Account number is required';
    }
    if (!confirmAccountNumber) {
      newErrors.confirmAccountNumber = 'Please confirm your account number';
    }
    if (accountNumber && confirmAccountNumber && accountNumber !== confirmAccountNumber) {
      newErrors.confirmAccountNumber = 'Account numbers do not match';
    }
    if (!ifscCode.match(/^[A-Z]{4}0[A-Z0-9]{6}$/)) {
      newErrors.ifscCode = 'Enter valid IFSC code';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    if (ifscCode && /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscCode)) {
      setErrors((prev) => ({ ...prev, ifscCode: null }));
    }
  }, [ifscCode]);


  const handleValidatedIFSCSearch = () => {
    const isValid = validate();
    if (isValid) {
      handleIFSCSearch();
    }
  };

  const handleIFSCSearch = async () => {
    if (!ifscCode.match(/^[A-Z]{4}0[A-Z0-9]{6}$/)) {
      Alert.alert('Invalid IFSC', 'Please enter a valid IFSC code');
      return;
    }

    try {
      const response = await axios.get(`https://ifsc.razorpay.com/${ifscCode}`);
      setBankDetails(response.data);
      setModalData({
        accountNumber: confirmAccountNumber,
        ifsc: ifscCode,
        branch: response.data.BRANCH,
        mobile: mobileNumber,
        name: beneficiaryName,
      });
      console.log('Confirm Account:', confirmAccountNumber);
      console.log('Mobile:', mobileNumber);

      setTimeout(() => setVisible(true), 0);

      setTimeout(() => setVisible(true), 0);

    } catch (error) {
      setBankDetails(null);
      Alert.alert('Not Found', 'IFSC code not found or invalid');
    }
  };


  const handleSubmit = () => {
    if (!validate()) return;
    saveBankDetailsToRedux();
    dispatch(setMaxCompletedStep(currentStep + 1));
    dispatch(nextStep());
    Alert.alert('Submitted', 'Bank details submitted successfully!');
    navigation.navigate("PropertyDetails");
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
  const saveBankDetailsToRedux = () => {
    dispatch(
      setEntireStepData({
        step: "verifyBankDetails",
        data: {
          beneficiaryName,
          mobileNumber,
          accountNumber,
          confirmAccountNumber,
          ifscCode,
          branch: bankDetails?.BRANCH || '',
        }
      })
    );
  };

  const maxCompleted = useSelector((state) => state.step.maxCompletedStep);

  const handleStepPress = (index) => {
    console.log("Step clicked:", index);

    saveBankDetailsToRedux();

    // 1️⃣ Prevent visiting steps greater than max completed (except final step logic)
    if (index > maxCompleted && index !== 6) {
      Toast.show({
        type: "info",
        text1: `You can only access steps 0 to ${maxCompleted}.`,
        position: "bottom",
      });
      return;
    }

    if (index < currentStep) {
      dispatch(setStep(index));
      navigation.navigate(screens[index]);
      return;
    }

    if (index === currentStep + 1) {
      if (!validate()) {
        Toast.show({
          type: "info",
          text1: "Please fix all required fields before proceeding.",
          position: "bottom",
        });
        return;
      }

      dispatch(setMaxCompletedStep(5));
    }

    if (index === 6) {
      if (!validate()) {
        Toast.show({
          type: "info",
          text1: "Please complete bank details before continuing.",
          position: "bottom",
        });
        return;
      }

      dispatch(setMaxCompletedStep(6));
    }

    // 5️⃣ Success → Navigate
    dispatch(setStep(index));
    navigation.navigate(screens[index]);
  };

  const bankRedux = useSelector((state) => state.form.verifyBankDetails);

  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(5));
      if (bankRedux) {
        setBeneficiaryName(bankRedux.beneficiaryName || "");
        setMobileNumber(bankRedux.mobileNumber || "");
        setAccountNumber(bankRedux.accountNumber || "");
        setConfirmAccountNumber(bankRedux.confirmAccountNumber || "");
        setIfscCode(bankRedux.ifscCode || "");
        setBankDetails({ BRANCH: bankRedux.branch || "" });
      }
    }, [bankRedux, dispatch])
  );

  const theme = useContext(ThemeContext);
  const { backgroundColor, color } = theme;

  return (
    <>
      <View style={styles.container2}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Shoot Locations</Text>
          <TouchableOpacity>
            <Text style={styles.headerLink}>All Search</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.flastListContainer}>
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
            snapToInterval={STEP_WIDTH}
            decelerationRate="fast"
            contentContainerStyle={{ paddingHorizontal: screenWidth / 2 - STEP_WIDTH / 2 }}
          />
        </View>
        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 10}
        >
          <ScrollView contentContainerStyle={[styles.container, { backgroundColor }]}>
            <Text style={[styles.header, { color }]}>Verify bank details</Text>
            <Text style={[styles.subHeader, { color }]}>Provide your bank information below.</Text>
            <View style={styles.inputBox}>
              <TextInput
                label="Beneficiary name *"
                value={beneficiaryName}
                onChangeText={setBeneficiaryName}
                mode="outlined"
                error={!!errors.beneficiaryName}
                activeOutlineColor='#00A2E8'
                style={[styles.textInput, { backgroundColor: theme.backgroundColorSecondary }]}
                textColor={theme.color}
                theme={{
                  colors: {
                    text: theme.color,
                    placeholder: theme.placeholderColor,
                    onSurfaceVariant: theme.placeholderColor,
                  },
                }}
              />
              {errors.beneficiaryName && <Text style={styles.error}>{errors.beneficiaryName}</Text>}
            </View>
            {/*
            <View style={styles.inputBox}>
              <TextInput
                label="Mobile number registered with bank *"
                value={mobileNumber}
                onChangeText={setMobileNumber}
                keyboardType="phone-pad"
                mode="outlined"
                error={!!errors.mobileNumber}
                activeOutlineColor='#00A2E8'
                style={{
                  width: responsiveWidth(80),
                  backgroundColor: 'lightgray'
                }}
              />
              {errors.mobileNumber && <Text style={styles.error}>{errors.mobileNumber}</Text>}
            </View> */}

            <View style={styles.inputBox}>
              <TextInput
                label="Account number *"
                value={isEditing ? accountNumber : maskAccount(accountNumber)}
                onFocus={() => setIsEditing(true)}
                onBlur={() => setIsEditing(false)}
                onChangeText={setAccountNumber}
                keyboardType="number-pad"
                mode="outlined"
                error={!!errors.accountNumber}
                activeOutlineColor="#00A2E8"
                style={[styles.textInput, { backgroundColor: theme.backgroundColorSecondary }]}
                textColor={theme.color}
                theme={{
                  colors: {
                    text: theme.color,
                    placeholder: theme.placeholderColor,
                    onSurfaceVariant: theme.placeholderColor,
                  },
                }}
              />
              {errors.accountNumber && <Text style={styles.error}>{errors.accountNumber}</Text>}
            </View>
            <View style={styles.inputBox}>
              <TextInput
                label="Confirm Account number *"
                value={confirmAccountNumber}
                onChangeText={setConfirmAccountNumber}
                keyboardType="number-pad"
                mode="outlined"
                error={!!errors.confirmAccountNumber}
                activeOutlineColor='#00A2E8'
                style={[styles.textInput, { backgroundColor: theme.backgroundColorSecondary }]}
                textColor={theme.color}
                theme={{
                  colors: {
                    text: theme.color,
                    placeholder: theme.placeholderColor,
                    onSurfaceVariant: theme.placeholderColor,
                  },
                }}
              />
              {errors.confirmAccountNumber && <Text style={styles.error}>{errors.confirmAccountNumber}</Text>}
            </View>

            <View style={styles.ifscContainer}>
              <View style={styles.keyboardView}>
                <TextInput
                  label="IFSC Code *"
                  value={ifscCode}
                  onChangeText={(text) => setIfscCode(text.toUpperCase().replace(/\s/g, ''))}
                  mode="outlined"
                  autoCapitalize="characters"
                  error={!!errors.ifscCode}
                  activeOutlineColor='#00A2E8'
                  style={[styles.textInput, { backgroundColor: theme.backgroundColorSecondary }]}
                  textColor={theme.color}
                  theme={{
                    colors: {
                      text: theme.color,
                      placeholder: theme.placeholderColor,
                      onSurfaceVariant: theme.placeholderColor,
                    },
                  }}
                />
                {errors.ifscCode && <Text style={styles.error}>{errors.ifscCode}</Text>}
              </View>
              {/* <Button mode="contained"  style={styles.ifscSearchButton}>
          Find IFSC ?
        </Button> */}
            </View>

            <Modal
              visible={visible}
              animationType="slide"
              transparent
              onRequestClose={() => setVisible(false)}
            >
              <View style={styles.overlay}>
                <View style={[styles.modalContent, { backgroundColor }]}>
                  {/* X close button */}
                  <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                    <Text style={styles.closeButtonText}>×</Text>
                  </TouchableOpacity>

                  <Text style={[styles.title, { color }]}>Confirm your bank details</Text>
                  <Text style={[styles.subtitle, { color }]}>Ensure everything is accurate</Text>

                  {bankDetails ? (
                    <View style={[styles.detailsBox, { backgroundColor }]}>
                      <View style={styles.row}>
                        <Text style={[styles.label, { color }]}>Name</Text>
                        <Text style={[styles.value, { color }]}>{modalData.name}</Text>
                      </View>
                      <View style={styles.row}>
                        <Text style={[styles.label, { color }]}>Account number</Text>
                        <Text style={[styles.value, { color }]}>{modalData.accountNumber}</Text>
                      </View>
                      <View style={styles.row}>
                        <Text style={[styles.label, { color }]}>Bank Name</Text>
                        <Text style={[styles.value, { color }]}>{bankDetails.BANK}</Text>
                      </View>
                      <View style={styles.row}>
                        <Text style={[styles.label, { color }]}>IFSC Code</Text>
                        <Text style={[styles.value, { color }]}>{modalData.ifsc}</Text>
                      </View>
                      {/* <View style={styles.row}>
                        <Text style={[styles.label, { color }]}>Bank Registered mobile number</Text>
                        <Text style={[styles.value, { color }]}>{modalData.mobile}</Text>
                      </View> */}
                      <View style={styles.row}>
                        <Text style={[styles.label, { color }]}>Branch Address</Text>
                        <Text style={[styles.value, { color }]}>{bankDetails.ADDRESS}</Text>
                      </View>
                      <View style={styles.row}>
                        <Text style={[styles.label, { color }]}>State</Text>
                        <Text style={[styles.value, { color }]}>{bankDetails.STATE}</Text>
                      </View>
                      <View style={styles.row}>
                        <Text style={[styles.label, { color }]}>Country</Text>
                        <Text style={[styles.value, { color }]}>INDIA</Text>

                      </View>
                    </View>
                  ) : (
                    <Text>Loading bank details...</Text>
                  )}

                  <Button onPress={handleSubmit} mode="contained" style={styles.continueButton}>
                    <Text>Continue</Text>
                  </Button>
                </View>
              </View>
            </Modal>

            <Button
              mode="contained"
              onPress={handleValidatedIFSCSearch}
              style={styles.continueButton}
            >
              <Text>Confirm</Text>
            </Button>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </>
  );
};

export default VerifyBankDetailsScreen;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    flexGrow: 1,
  },
  container2: {
    flex: 1,
  },
  headerRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    padding: 5,
    paddingHorizontal: 20,
  },
  keyboardView: {
    flex: 1
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  headerLink: {
    fontSize: 13,
    fontWeight: "600",
    color: "#00A2E8",
    paddingHorizontal: 10
  },
  flastListContainer: {
    paddingVertical: 10,
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subHeader: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  inputBox: {
    marginBottom: 15,
  },
  textInput: {
    width: responsiveWidth(90),
  },
  error: {
    color: 'red',
    marginTop: 4,
  },
  ifscContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  continueButton: {
    marginTop: 10,
    paddingVertical: 8,
    backgroundColor: "#00A2E8",
    marginBottom: 50
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: 'gray',
    textAlign: 'center',
    marginBottom: 20,
  },
  detailsBox: {
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  row: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    color: '#555',
  },
  value: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111',
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 1,
  },

  closeButtonText: {
    fontSize: 26,
    color: 'red',
    fontWeight: 'bold',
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
  },
  currentLabel: {
    color: '#00A2E8',
    fontWeight: 'bold',
  },
});


