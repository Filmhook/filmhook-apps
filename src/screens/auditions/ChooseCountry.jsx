import { StyleSheet, Switch, Text, View, ToastAndroid, Platform, Alert, Image } from 'react-native';
import { useEffect, useState } from 'react';
import { ScrollView } from 'react-native-gesture-handler';
import { allCountries } from '../../../src/hooks/services';
import CountryPicker from '../../../src/components/CountryPicker';
import IndustryPicker from '../../../src/components/IndustryPicker';
import PlatformPicker from '../../../src/components/PlatformPicker';
import { TouchableOpacity } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

const ChooseCountry = () => {
  const [countryList, setCountryList] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [industries, setIndustries] = useState([]);
  const [selectedCountry2, setSelectedCountry2] = useState(null);
  const [industries2, setIndustries2] = useState([]);
  const [isDubbed, setIsDubbed] = useState(false);
  const [platforms, setPlatforms] = useState([]);
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const [directIndustries, setDirectIndustries] = useState([]); // For non-India countries
  const [isLoadingIndustries, setIsLoadingIndustries] = useState(false);

  const navigation = useNavigation();
  const route = useRoute();
  console.log(route.params.roles, '------------------');

  // Validation logic
  const isNextEnabled =
    selectedCountry &&
    industries.length > 0 &&
    (!isDubbed || (selectedCountry2 && industries2.length > 0)) &&
    selectedPlatform;

  const showToast = message => {
    if (Platform.OS === 'android') {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    } else {
      Alert.alert('Required Fields', message);
    }
  };

  const handlePlatformSelect = platform => {
    setSelectedPlatform(platform);
  };

  const handleNext = () => {
    if (!isNextEnabled) {
      let missingFields = [];

      if (!selectedCountry) {
        missingFields.push('Country');
      }
      if (industries.length === 0 && selectedCountry) {
        missingFields.push('Industries');
      }
      if (isDubbed && !selectedCountry2) {
        missingFields.push('Dubbed Country');
      }
      if (isDubbed && industries2.length === 0 && selectedCountry2) {
        missingFields.push('Dubbed Industries');
      }
      if (!selectedPlatform) {
        missingFields.push('Platform');
      }

      const message = `Please select: ${missingFields.join(', ')}`;
      showToast(message);
      return;
    }

    const navigationParams = {
      selectedCountry,
      selectedCountry2,
      industries,
      industries2,
      isDubbed,
      selectedPlatform,
      roles: route.params.roles,
      companyId: route.params?.companyId,
      companyName: route.params.companyName,
    };
    console.log('==========navigation params', route.params.companyName);
    navigation.navigate('ListingConfirmation', navigationParams);
  };

  useEffect(() => {
    const getCountries = async () => {
      const countriesData = await allCountries.fetchCountries();
      setCountryList(countriesData);
    };

    const getPlatforms = async () => {
      const platformsData = await allCountries.fetchAllPlatforms();
      setPlatforms(platformsData);
    };

    getCountries();
    getPlatforms();
  }, []);

  // Add this new useEffect for dubbed country industries
  useEffect(() => {
    if (!selectedCountry2) {
      setIndustries2([]);
      return;
    }

    setIndustries2([]);

    if (selectedCountry2.id !== 78) {
      const fetchIndustries2 = async () => {
        try {
          setIsLoadingIndustries(true);
          const data = await allCountries.fetchIndustryById(selectedCountry2.id);
          setIndustries2(data);
        } catch (err) {
          console.error('Error fetching industries for dubbed country:', err);
          setIndustries2([]);
        } finally {
          setIsLoadingIndustries(false);
        }
      };
      fetchIndustries2();
    }
  }, [selectedCountry2?.id]);

  useEffect(() => {
    if (!selectedCountry) {
      setIndustries([]);
      setDirectIndustries([]);
      return;
    }
    setIndustries([]);
    setDirectIndustries([]);

    if (selectedCountry.id !== 78) {
      const fetchIndustries = async () => {
        try {
          setIsLoadingIndustries(true);
          const data = await allCountries.fetchIndustryById(selectedCountry.id);
          setDirectIndustries(data);
          setIndustries(data);
        } catch (err) {
          console.error('Error fetching industries:', err);
          setDirectIndustries([]);
        } finally {
          setIsLoadingIndustries(false);
        }
      };
      fetchIndustries();
    }
  }, [selectedCountry?.id]);

  useEffect(() => {
    setIndustries2([]);
  }, [selectedCountry2?.id]);

  const renderIndustrySection = () => {
    if (!selectedCountry) return null;

    if (selectedCountry.id === 78) {
      return (
        <IndustryPicker
          key={`industry-${selectedCountry.id}`}
          countryId={selectedCountry.id}
          onSelect={selected => setIndustries(selected)}
        />
      );
    } else {
      // Other countries - display fetched industries
      if (isLoadingIndustries) {
        return <Text>Loading industries...</Text>;
      }

      if (directIndustries.length === 0) {
        return <Text>No industries available for this country.</Text>;
      }

      return (
        <View
          style={{
            backgroundColor: 'white',
            paddingVertical: 10,
            marginVertical: 6,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: 'lightgray',
            paddingHorizontal: 6,
          }}
        >
          {directIndustries.map((industry, index) => (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }} key={index}>
              <Image source={{ uri: selectedCountry.filePath }} style={styles.flag} />
              <Text style={{ padding: 5, fontSize: 14, color: 'black' }}>
                {industry.industryName || 'Unknown Industry'}
              </Text>
            </View>
          ))}
        </View>
      );
    }
  };

  return (
    <ScrollView style={{ flex: 1, padding: 16 }}>
      <Text style={styles.title}>
        Choose the country to align with the industry based Production, and specify the project
        details by selecting the industry type (can select one or more industries) or via
        state/provision where the project's based from original language based on the selected
        location.
      </Text>
      <Text style={{ color: 'black' }}>
        Specify the country where your production or project is originally based from. Ensure the
        listings must reach the right talent within the relevant industry based on location.
      </Text>

      {/* Country Picker */}
      <Text style={{ marginTop: 10, fontSize: 16, color: 'black', marginBottom: 8 }}>
        Define the Country of the Project Located?
      </Text>
      <CountryPicker
        placeholder="Select Country"
        onSelect={country => setSelectedCountry(country)}
      />

      <Text style={styles.exampleText}>For Example: "INDIA"</Text>

      <Text style={{ marginTop: 20, color: 'black' }}>
        Choose one or more industries or via state, based on the country with the usage of
        native-language throughout the entire project shooting as per the location and industry
        based.
      </Text>

      {/* Industry Section */}
      {renderIndustrySection()}

      <Text style={{ color: 'black' }}>
        Will this be a dubbed or remade version with the same Production and project, but is it
        going to be available in other industry languages or International Languages?
      </Text>

      <Switch value={isDubbed} onValueChange={setIsDubbed} />

      {isDubbed && (
        <View>
          <Text style={{ color: 'black' }}>
            Define the Country of the Project to be Dubbed or remade version with the same
            Production and Project Located?
          </Text>
          <View style={{ marginVertical: 20 }}>
            <CountryPicker
              placeholder="Select Country"
              onSelect={country => setSelectedCountry2(country)}
            />
          </View>

          {/* Conditional industry rendering for dubbed country */}
          {selectedCountry2 &&
            (selectedCountry2.id === 78 ? (
              <IndustryPicker
                key={`industry2-${selectedCountry2.id}`}
                countryId={selectedCountry2.id}
                onSelect={selected => setIndustries2(selected)}
              />
            ) : (
              <View
                style={{
                  backgroundColor: 'white',
                  paddingVertical: 10,
                  marginVertical: 6,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: 'lightgray',
                  paddingHorizontal: 6,
                }}
              >
                {isLoadingIndustries ? (
                  <Text>Loading industries...</Text>
                ) : industries2.length === 0 ? (
                  <Text>No industries available for this country.</Text>
                ) : (
                  industries2.map((industry, index) => (
                    <View
                      key={index}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
                    >
                      <Image source={{ uri: selectedCountry2.filePath }} style={styles.flag} />
                      <Text style={{ padding: 5, fontSize: 14, color: 'black' }}>
                        {industry.industryName || 'Unknown Industry'}
                      </Text>
                    </View>
                  ))
                )}
              </View>
            ))}
        </View>
      )}

      <Text style={{ color: 'black' }}>
        Select the platform type that represents your project. Define your creative vision by
        selecting these platforms. They consist of seven types. Click on dropdown button and setup
        to your project needs.
      </Text>

      <View style={{ marginBottom: 30 }}>
        <PlatformPicker
          onSelect={handlePlatformSelect}
          placeholder="Select a platform"
          modalTitle="Choose Your Platform"
        />
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
        <TouchableOpacity
          onPress={() => navigation.navigate('AuditionCart')}
          style={{
            backgroundColor: '#00a2e8',
            padding: 10,
            borderRadius: 8,
            width: '48%',
            alignItems: 'center',
          }}
        >
          <Text style={{ color: 'white', fontWeight: 'bold' }}>Prev</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleNext}
          disabled={!isNextEnabled}
          style={[
            { padding: 10, borderRadius: 8, width: '48%', alignItems: 'center' },
            {
              backgroundColor: isNextEnabled ? '#00a2e8' : '#a0cfe8',
              opacity: isNextEnabled ? 1 : 0.6,
            },
          ]}
        >
          <Text
            style={{
              color: isNextEnabled ? 'white' : '#e0e0e0',
              fontWeight: 'bold',
            }}
          >
            Next
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default ChooseCountry;

const styles = StyleSheet.create({
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#000',
    textAlign: 'justify',
  },
  exampleText: {
    fontSize: 14,
    marginTop: 8,
    color: 'gray',
  },
  flag: {
    width: 28,
    height: 20,
    borderRadius: 3,
    marginRight: 8,
    resizeMode: 'cover',
  },
});
