import { useNavigation } from '@react-navigation/native';
import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  FlatList,
  RefreshControl,
  Platform,
  Alert,
} from 'react-native';
import MIIcons from '@react-native-vector-icons/material-design-icons';
import { AuditionServices } from '../../../src/hooks/services';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Images } from '../../../src/constants/assetsImports';
import { cleanSingle } from 'react-native-image-crop-picker';

// Separate memoized footer component
const ListFooter = memo(
  ({
    companies,
    fhCode,
    designation,
    setDesignation,
    accessCode,
    setAccessCode,
    selectedCompany,
    setSelectedCompany,
    setIsTextInputActive,
    designationRef,
    accessCodeRef,
    navigate,
    handleNext,
  }) => {
    const handleTextInputFocus = () => {
      if (selectedCompany) {
        setSelectedCompany(null);
      }
      setIsTextInputActive(true);
    };

    return (
      <View>
        {companies && companies.length > 0 && (
          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>
        )}

        <Text style={styles.input}>{fhCode}</Text>

        <TextInput
          ref={designationRef}
          style={[styles.textInput, { backgroundColor: selectedCompany ? '#eee' : '#fff' }]}
          placeholder="Enter your Designation"
          placeholderTextColor="black"
          value={designation}
          onFocus={handleTextInputFocus}
          onChangeText={setDesignation}
        />

        <TextInput
          ref={accessCodeRef}
          style={[
            styles.textInput,
            {
              backgroundColor: selectedCompany ? '#eee' : '#fff',
              marginBottom: 20,
            },
          ]}
          placeholder="Enter the access code"
          value={accessCode}
          onFocus={handleTextInputFocus}
          onChangeText={setAccessCode}
          placeholderTextColor="black"
        />

        <TouchableOpacity onPress={() => navigate.navigate('RegisterCompany')}>
          <Text style={styles.link}>Add/Register Production Company here!</Text>
        </TouchableOpacity>

        {!selectedCompany && (
          <TouchableOpacity style={styles.continueBtn} onPress={handleNext}>
            <Text style={styles.btnText}>CONTINUE</Text>
          </TouchableOpacity>
        )}

        <View style={{ height: 100 }} />
      </View>
    );
  },
);

const ProductionCompanyScreen = () => {
  const [designation, setDesignation] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [companies, setCompanies] = useState([]);
  const [isTextInputActive, setIsTextInputActive] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [fhCode, setFhCode] = useState('');
  const handleToggleSwitch = () => setEnabled(prev => !prev);
  const designationRef = useRef(null);
  const accessCodeRef = useRef(null);
  const navigate = useNavigation();
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  const fetchCompanies = async () => {
    try {
      const res = await AuditionServices.auditionLogin();
      console.log('resdata', res);
      if (res && Array.isArray(res.data)) {
        setCompanies(res.data);
      } else {
        setCompanies([]);
      }
    } catch (err) {
      console.error('Failed to fetch companies', err);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchCompanies();
    setRefreshing(false);
  };

  useEffect(() => {
    const getFhCode = async () => {
      try {
        const value = await AsyncStorage.getItem('FhCode');
        if (value !== null) {
          setFhCode(value);
        }
      } catch (e) {
        console.log('Error reading FhCode:', e);
      }
    };
    getFhCode();
  }, []);

  const handleNext = useCallback(async () => {
    try {
      if (selectedCompany) {
        const freshCompany = companies.find(c => c.id === selectedCompany.id) || selectedCompany;

        const { id, verificationStatus, status, companyName, logoFilesOutput, userId, createdBy } =
          freshCompany;

        console.log('Fresh selected company:', freshCompany);

        const isVerified = verificationStatus === 'SUCCESS';
        const isActive = status === true || status === 'true';

        if (isVerified && isActive) {
          navigation.navigate('CreateAudition', {
            id,
            companyName,
            logo: logoFilesOutput?.[0]?.filePath ?? null,
            isOwner: createdBy,
          });
        } else {
          navigation.navigate('ConfirmationScreen', {
            id,
            verificationStatus,
            status,
            companyName,
            logo: logoFilesOutput?.[0]?.filePath ?? null,
            userId,
            isOwner: createdBy,
          });
        }
      } else if (designation && accessCode) {
        const res = await AuditionServices.companyAuditionLogin(fhCode, designation, accessCode);
        if (res?.data) {
          const { companyId, isOwner } = res.data;
          navigation.navigate('CreateAudition', {
            id: companyId,
            isOwner,
          });
        } else {
          Alert.alert('Login failed', 'No data received from server.');
        }
      } else {
        Alert.alert('Input required', 'Please select a company or enter designation & access code');
      }
    } catch (err) {
      console.error('Failed in handleNext:', err);
      if (err.response?.data?.message) {
        Alert.alert('Error', err.response.data.message);
      } else if (err.message) {
        Alert.alert('Error', err.message);
      } else {
        Alert.alert('Ooops! Something went wrong!');
      }
    }
  }, [selectedCompany, designation, accessCode, fhCode, navigation]);

  const handleCompanyPress = useCallback(company => {
    setSelectedCompany(company);
    setIsTextInputActive(false);
    designationRef.current?.blur();
    accessCodeRef.current?.blur();
  }, []);

  const renderCompanyItem = useCallback(
    ({ item: company }) => {
      const logo =
        company.logoFilesOutput && company.logoFilesOutput.length > 0
          ? { uri: company.logoFilesOutput[0].filePath }
          : Images.logo_fallback;

      const isSelected = selectedCompany?.id === company.id;

      return (
        <TouchableOpacity
          style={[styles.companyCard, { opacity: isTextInputActive ? 0.5 : 1 }]}
          onPress={() => {
            const freshCompany = companies.find(c => c.id === company.id);
            if (freshCompany) {
              setSelectedCompany(freshCompany);
            } else {
              setSelectedCompany(company); // fallback
            }
            setIsTextInputActive(false);
            designationRef.current?.blur();
            accessCodeRef.current?.blur();
          }}
          activeOpacity={0.8}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <View style={{ width: '50%' }}>
            <View style={styles.companyImage}>
              <Image
                source={logo}
                style={{ width: '100%', height: '100%', borderRadius: 10 }}
                resizeMode="cover"
              />
              {company.verificationStatus === 'SUCCESS' && (
                <MIIcons name="verified" size={30} color="#00a2e8" style={styles.verified} />
              )}
            </View>
          </View>
          <View style={{ width: '50%' }}>
            <Text style={styles.companyName}>
              {company.companyName} {isSelected ? '✓' : ''}
            </Text>
          </View>
        </TouchableOpacity>
      );
    },
    [selectedCompany, isTextInputActive, handleCompanyPress],
  );

  const ListHeaderComponent = useCallback(
    () => <Text style={styles.sectionTitle}>Production Companies</Text>,
    [],
  );

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={companies}
        keyExtractor={item => item.id.toString()}
        renderItem={renderCompanyItem}
        ListHeaderComponent={ListHeaderComponent}
        ListFooterComponent={
          <ListFooter
            companies={companies}
            fhCode={fhCode}
            designation={designation}
            setDesignation={setDesignation}
            accessCode={accessCode}
            setAccessCode={setAccessCode}
            selectedCompany={selectedCompany}
            setSelectedCompany={setSelectedCompany}
            setIsTextInputActive={setIsTextInputActive}
            designationRef={designationRef}
            accessCodeRef={accessCodeRef}
            navigate={navigate}
            handleNext={handleNext}
          />
        }
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: selectedCompany ? 80 : 0 }}
        showsVerticalScrollIndicator={true}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      />

      {selectedCompany && (
        <TouchableOpacity style={styles.floatingBtn} onPress={handleNext} activeOpacity={0.8}>
          <Text style={styles.btnText}>CONTINUE</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 28,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    marginVertical: 10,
    color: 'black',
  },
  companyCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    borderRadius: 14,
    padding: 12,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#ddd',
  },
  companyImage: {
    width: 100,
    height: 100,
    position: 'relative',
  },
  verified: {
    position: 'absolute',
    bottom: -5,
    right: -5,
  },
  companyName: {
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    flexWrap: 'wrap',
    textAlign: 'right',
    color: '#000',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#ccc',
  },
  dividerText: {
    color: 'blue',
    fontSize: 18,
    marginHorizontal: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#bbb',
    borderRadius: 7,
    padding: 13,
    marginVertical: 7,
    fontSize: 15,
    color: 'black',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    color: 'black',
  },
  link: {
    color: '#1877F2',
    fontWeight: '600',
    marginBottom: 16,
    marginTop: 5,
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
  continueBtn: {
    backgroundColor: '#19a1f7',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 48,
  },
  floatingBtn: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#19a1f7',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  btnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 17,
  },
});

export default ProductionCompanyScreen;
