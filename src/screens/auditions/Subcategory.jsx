import { useNavigation, useRoute } from '@react-navigation/native';
import { useContext, useEffect, useState, useRef } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import axios from 'axios';
import RNCard from '../../../src/components/RNCard';
import privateAPI from '../../api/privateAPI';
import AuditionListHeader from './AuditionListHeader';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getCurrentLocation } from '../../../src/utils/utils';
import SkeletonCard from '../../../src/components/CardSkeleton';
import { AuditionServices } from '../../../src/hooks/services';

const Subcategory = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { categoryId, icon } = route.params;
  console.log('categoryId', categoryId);
  const [subCategories, setSubCategories] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [address, setAddress] = useState(null);
  const [loading, setLoading] = useState(true);

  const { color } = useContext(ThemeContext);
  const latRef = useRef(null);
  const lonRef = useRef(null);

  const fetchAddress = async (latitude, longitude) => {
    try {
      const API_KEY = 'AIzaSyBgODGGAZDPgnGCEG31x3kOEtYaTTMz9rE'; // Same API key as SearchBar
      const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${API_KEY}`;
      const response = await axios.get(url);

      // Check if results exist and have data
      if (response.data.results && response.data.results.length > 0) {
        // Try index 4 first (same as SearchBar), fallback to index 0
        const addressIndex = response.data.results.length > 4 ? 4 : 0;
        const address = response.data.results[addressIndex].formatted_address;
        setAddress(address);
        console.log('Address fetched successfully:', address);
      } else {
        setAddress('Address not found');
        console.log('No address results found');
      }
    } catch (error) {
      console.log('Error fetching address:', error);
      setAddress('Unable to fetch address');
    }
  };

  useEffect(() => {
    // Use the same location fetching pattern as SearchBar
    getCurrentLocation(
      lat => {
        latRef.current = lat;
        console.log('Latitude received:', lat);
        if (lonRef.current !== null) {
          fetchAddress(latRef.current, lonRef.current);
        }
      },
      lon => {
        lonRef.current = lon;
        console.log('Longitude received:', lon);
        if (latRef.current !== null) {
          fetchAddress(latRef.current, lonRef.current);
        }
      },
    );
  }, []);

  useEffect(() => {
    const loadSubcategories = async () => {
      try {
        setLoading(true);
        const result = await AuditionServices.fetchSubcategories(categoryId);
        setSubCategories(result || []);
      } catch (error) {
        setSubCategories([]);
      } finally {
        setLoading(false);
      }
    };

    if (categoryId) {
      loadSubcategories();
    }
  }, [categoryId]);

  const handleSubcategorySelect = (id, subProfessionName, iconFilePath) => {
    navigation.navigate('AudditionPostView', {
      selectedJobId: id,
      subProfessionName,
      iconFilePath,
    });
  };

  const renderItem = ({ item }) => (
    <RNCard
      data={item.subProfessionName}
      secondaryText={item.count}
      imageSource={item.iconFilePath}
      onPress={() =>
        handleSubcategorySelect(item.subProfessionId, item.subProfessionName, item.iconFilePath)
      }
    />
  );

  const filteredData = subCategories.filter(item =>
    item.subProfessionName.toLowerCase().includes(searchText.toLowerCase()),
  );

  return (
    <FlatList
      data={filteredData}
      keyExtractor={item => item.subProfessionId.toString()}
      renderItem={loading ? () => <SkeletonCard /> : renderItem}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ padding: 12 }}
      ListHeaderComponent={
        <AuditionListHeader
          searchText={searchText}
          setSearchText={setSearchText}
          address={address}
          color={color}
        />
      }
    />
  );
};

export default Subcategory;
