import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { useNavigation, useRoute, useTheme } from '@react-navigation/native';
import { ThemeContext } from '../../theme/ThemeProvider';

import privateAPI from '../../api/privateAPI';

const ShootingLocationScreen_outdoor = () => {
  const [selectedService, setSelectedService] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [search, setSearch] = useState('');
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);
  const route = useRoute();
  const { selectedId } = route.params;
  console.log('selectedId', selectedId);

  const toggleService = serviceId => {
    setSelectedService(prev => (prev === serviceId ? null : serviceId));
  };

  const toggleSubOption = (serviceId, option) => {
    setSelectedOptions(prev => {
      const existingOptions = prev[serviceId] || [];
      return {
        ...prev,
        [serviceId]: existingOptions.includes(option)
          ? existingOptions.filter(opt => opt !== option)
          : [...existingOptions, option],
      };
    });
  };

  const handleAgree = () => {
    if (selectedService && selectedOptions[selectedService]?.length > 0) {
      const selectedServiceData = data.find(service => service.id === selectedService); // changed from `services` to `data`

      navigation.navigate('BookingUI_outdoor', {
        name: selectedServiceData.name,
        description: selectedServiceData.description,
        selectedOptions: selectedOptions[selectedService],
      });
    } else {
      alert('Please select at least one service before continuing.');
    }
  };

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSubcategories = async () => {
    try {
      const response = await privateAPI.get(`api/shooting-location/subcategories/${selectedId}`);
      if (response.data.status === 1) {
        setData(response.data.data);
      } else {
        console.error('API returned status 0');
      }
    } catch (error) {
      console.error('Error fetching subcategories:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubcategories();
  }, []);
  const renderServiceItem = ({ item }) => (
    <View style={styles.serviceContainer}>
      <View style={[styles.itemContainer, { backgroundColor }]}>
        <View style={styles.textContainer}>
          <Text style={[styles.title, { color }]}>{item.name}</Text>
          <Text style={[styles.description, { color }]}>{item.description}</Text>
        </View>
        <TouchableOpacity
          onPress={() => toggleService(item.id)}
          style={{ bottom: responsiveHeight(3) }}
        >
          <Ionicons
            name={selectedService === item.id ? 'checkbox' : 'square-outline'}
            size={24}
            color="#007BFF"
          />
        </TouchableOpacity>
      </View>
      {selectedService === item.id && (
        <View style={[styles.subOptionsContainer, { backgroundColor }]}>
          <Text style={[styles.subHeader, { color }]}>Choose any</Text>
          <View style={styles.optionsRow}>
            {['Entire Area', 'Parcel Area'].map(option => (
              <TouchableOpacity
                key={option}
                style={styles.optionContainer}
                onPress={() => toggleSubOption(item.id, option)}
              >
                <Ionicons
                  name={selectedOptions[item.id]?.includes(option) ? 'checkbox' : 'square-outline'}
                  size={24}
                  color="#007BFF"
                />
                <Text style={[styles.optionText, { color }]}>{option}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </View>
  );
  if (loading) {
    return <ActivityIndicator size="large" color="#0000ff" style={{ flex: 1 }} />;
  }
  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Text style={[styles.header, { color }]}>Outdoor Shooting Location</Text>
      <Text style={[styles.subHeader, { color }]}>Select the types of property which you have</Text>

      <View style={styles.inputField}>
        <TextInput
          placeholder="Search..."
          placeholderTextColor={'gray'}
          value={search}
          style={{
            borderRadius: responsiveWidth(2),
            width: '86%',
            textAlign: 'center',
            margin: responsiveHeight(0.8),
            backgroundColor: 'lightgray',
            color: 'black',
            fontSize: responsiveFontSize(2),
            fontWeight: '400',
            height: responsiveHeight(5.4),
          }}
          onChangeText={text => setSearch(text)}
        />
        <Icon name="search" size={20} color="gray" style={styles.searchIcon} />
      </View>

      <FlatList data={data} keyExtractor={item => item.id} renderItem={renderServiceItem} />
      <TouchableOpacity
        style={[
          styles.continueButton,
          (!selectedService || selectedOptions[selectedService]?.length === 0) && {
            backgroundColor: '#ccc',
          }, // Disable if nothing is selected
        ]}
        onPress={handleAgree}
        disabled={!selectedService || selectedOptions[selectedService]?.length === 0} // Disable button
      >
        <Text style={styles.continueText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: 'gray',
  },
  subHeader: {
    fontSize: 15,
    marginBottom: 10,
    color: 'gray',
  },
  inputField: {
    backgroundColor: 'lightgray',
    borderRadius: 10,
    paddingRight: 15,
    paddingLeft: responsiveHeight(1),
    width: responsiveWidth(90),
    marginBottom: 10,
  },
  input: {
    height: responsiveHeight(5.4),
    fontSize: responsiveFontSize(2),
    color: 'black',
    textAlign: 'left',
  },
  serviceContainer: {
    marginBottom: 10,
    backgroundColor: '#fff',
    borderRadius: 10,
    elevation: 2,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  icon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  description: {
    fontSize: 15,
    color: '#666',
    marginTop: 4,
  },
  searchIcon: {
    height: 22,
    width: 22,
    position: 'absolute',
    right: 15,
    top: 13,
  },
  subOptionsContainer: {
    padding: 10,
    backgroundColor: '#f9f9f9',
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#333',
  },
  continueText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  continueButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    borderRadius: 5,
    alignItems: 'center',
  },
});

export default ShootingLocationScreen_outdoor;
