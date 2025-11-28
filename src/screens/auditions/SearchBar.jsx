import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { useContext, useEffect, useRef, useState } from 'react';
import { Animated, FlatList, Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import RNCard from '../../../src/components/RNCard';
import { Images } from '../../../src/constants/assetsImports';
import { getCurrentAddress, getCurrentLocation } from '../../../src/utils/utils';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from './../../theme/ThemeProvider';
import AuditionListHeader from './AuditionListHeader';
import SkeletonCard from '../../../src/components/CardSkeleton';
import { AuditionServices } from '../../../src/hooks/services';

const SearchBar = () => {
  const navigation = useNavigation();
  const [searchText, setSearchText] = useState('');
  const [data, setData] = useState([]);
  const [usertype, setusertype] = useState('');
  const [loadingData, setLoadingData] = useState(true); // loader state
  const [address, setAddress] = useState(null);

  const latRef = useRef(null);
  const lonRef = useRef(null);
  const { color } = useContext(ThemeContext);

  useEffect(() => {
    const fetchAddress = async () => {
      const address = await getCurrentAddress();
      setAddress(address);
    };
    fetchAddress();
  }, []);

  useEffect(() => {
    const getusertype = async () => {
      try {
        const value = await AsyncStorage.getItem('usertype');
        if (value !== null) {
          setusertype(value);
        }
      } catch (e) {
        console.log(e, 'usertype not get from AsyncStorage');
      }
    };
    const fetchData = async () => {
      try {
        setLoadingData(true);
        const result = await AuditionServices.fetchProfessions();
        setData(result);
      } catch (error) {
        console.log('Error fetching data:', error);
      } finally {
        setLoadingData(false);
      }
    };
    getCurrentLocation(
      lat => {
        latRef.current = lat;
        if (lonRef.current !== null) {
          fetchAddress(latRef.current, lonRef.current);
        }
      },
      lon => {
        lonRef.current = lon;
        if (latRef.current !== null) {
          fetchAddress(latRef.current, lonRef.current);
        }
      },
    );
    fetchData();
    getusertype();
  }, []);

  const filteredData = data.filter(item =>
    item.professionName?.toLowerCase().includes(searchText.toLowerCase()),
  );

  const fetchAddress = async (latitude, longitude) => {
    try {
      const API_KEY = 'AIzaSyBgODGGAZDPgnGCEG31x3kOEtYaTTMz9rE';
      const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${API_KEY}`;
      const response = await axios.get(url);
      const address = response.data.results[4].formatted_address;
      setAddress(address);
    } catch (error) {
      console.log('Error fetching address:', error);
    }
  };

  const handleCategorySelect = (categoryId, address) => {
    navigation.navigate('Subcategory', { categoryId, address });
  };

  const renderItem = ({ item }) => (
    <RNCard
      data={item.professionName}
      imageSource={item.iconFilePath}
      secondaryText={item.count}
      onPress={() => handleCategorySelect(item.id, address)}
    />
  );

  const renderFloatingButton = () => {
    if (usertype === 'Industry User') {
      return (
        <TouchableOpacity
          style={styles.floatingButton}
          onPress={() => navigation.navigate('ScreenOne')}
        >
          <Image source={Images.write_icon_148501_removebg} style={styles.floatingButtonIcon} />
        </TouchableOpacity>
      );
    }
    return null;
  };

  return (
    <FlatList
      data={loadingData ? Array.from({ length: 5 }) : filteredData}
      keyExtractor={(item, index) => (loadingData ? index.toString() : item.id.toString())}
      renderItem={loadingData ? () => <SkeletonCard /> : renderItem}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.flatListContent}
      ListHeaderComponent={
        <AuditionListHeader
          searchText={searchText}
          setSearchText={setSearchText}
          address={address}
          color={color}
        />
      }
      ListFooterComponent={renderFloatingButton()}
    />
  );
};

const styles = StyleSheet.create({
  flatListContent: {
    padding: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: 2,
  },
  searchWrapper: { width: '60%', position: 'relative' },
  searchBarContainer: {
    borderRadius: responsiveWidth(2),
    width: '100%',
    textAlign: 'left',
    backgroundColor: 'lightgray',
    color: 'black',
    fontWeight: '400',
    padding: 8,
  },
  filterIconWrapper: {
    width: 30,
    height: 30,
    position: 'absolute',
    right: 4,
    top: 6,
  },
  filterIcon: { width: '100%', height: '100%' },
  auditionListBox: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '40%',
    borderRadius: 15,
    borderColor: '#000',
    borderWidth: 2,
  },
  locationRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'flex-end',
    marginVertical: 10,
  },
  floatingButton: {
    position: 'absolute',
    width: responsiveWidth(15),
    height: responsiveHeight(7),
    bottom: responsiveHeight(5),
    right: responsiveWidth(5),
    backgroundColor: '#00A2E8',
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingButtonIcon: {
    width: '50%',
    height: '50%',
    tintColor: '#fff',
  },

  // skeleton styles
  skeletonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    marginVertical: 6,
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  skeletonImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },
  skeletonTextWrapper: { marginLeft: 10, flex: 1 },
  skeletonLine: {
    height: 12,
    borderRadius: 6,
    marginVertical: 4,
  },
});

export default SearchBar;
