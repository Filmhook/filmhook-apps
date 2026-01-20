import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import { useContext, useEffect, useRef, useState } from 'react';
import { FlatList } from 'react-native';
import SkeletonCard from '../../../src/components/CardSkeleton';
import RNCard from '../../../src/components/RNCard';
import { AuditionServices } from '../../../src/hooks/services';
import { getCurrentLocation } from '../../../src/utils/utils';
import { View } from '../../components/themed';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import AuditionListHeader from './AuditionListHeader';

const Subcategory = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { categoryId } = route.params;
  console.log('categoryId', categoryId);
  const [subCategories, setSubCategories] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [address, setAddress] = useState(null);
  const [loading, setLoading] = useState(true);
  const theme = useContext(ThemeContext);
  const latRef = useRef(null);
  const lonRef = useRef(null);

  const fetchAddress = async (latitude, longitude) => {
    try {
      const API_KEY = 'AIzaSyBgODGGAZDPgnGCEG31x3kOEtYaTTMz9rE';
      const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${API_KEY}`;
      const response = await axios.get(url);

      if (response.data.results && response.data.results.length > 0) {
        const addressIndex = response.data.results.length > 4 ? 4 : 0;
        const address = response.data.results[addressIndex].formatted_address;
        setAddress(address);
      } else {
        setAddress('Address not found');
      }
    } catch (error) {
      setAddress('Unable to fetch address');
    }
  };

  useEffect(() => {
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
    <View style={globals.flex_1}>
      <FlatList
        data={filteredData}
        keyExtractor={item => item.subProfessionId.toString()}
        renderItem={loading ? () => <SkeletonCard /> : renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={globals.p_12}
        ListHeaderComponent={
          <AuditionListHeader
            searchText={searchText}
            setSearchText={setSearchText}
            address={address}
            color={theme.color}
          />
        }
      />
    </View>
  );
};

export default Subcategory;
