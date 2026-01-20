import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useContext, useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  StyleSheet
} from 'react-native';
import {
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { TouchableOpacity, View } from '../../components/themed';

import SkeletonCard from '../../../src/components/CardSkeleton';
import RNCard from '../../../src/components/RNCard';
import { AuditionServices } from '../../../src/hooks/services';
import { getCurrentAddress } from '../../../src/utils/utils';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from './../../theme/ThemeProvider';
import AuditionListHeader from './AuditionListHeader';

const SearchBar = () => {
  const navigation = useNavigation();
  const theme = useContext(ThemeContext);
  const [searchText, setSearchText] = useState('');
  const [data, setData] = useState([]);
  const [usertype, setUsertype] = useState('');
  const [loadingData, setLoadingData] = useState(true);
  const [address, setAddress] = useState(null);
  useEffect(() => {
    const loadAddress = async () => {
      try {
        const addr = await getCurrentAddress();
        if (addr) setAddress(addr);
      } catch (error) {
        console.log('getCurrentAddress error:', error);
      }
    };

    loadAddress();
  }, []);

  useEffect(() => {
    const loadUsertype = async () => {
      try {
        const value = await AsyncStorage.getItem('usertype');
        if (value) setUsertype(value);
      } catch (e) {
        console.log('AsyncStorage error:', e);
      }
    };

    const loadData = async () => {
      try {
        setLoadingData(true);
        const result = await AuditionServices.fetchProfessions();
        setData(Array.isArray(result) ? result : []);
      } catch (error) {
        console.log('fetchProfessions error:', error);
      } finally {
        setLoadingData(false);
      }
    };

    loadUsertype();
    loadData();
  }, []);

  /* ---------------- FILTER ---------------- */
  const filteredData = data.filter(item =>
    item?.professionName
      ?.toLowerCase()
      .includes(searchText.toLowerCase()),
  );

  /* ---------------- HANDLERS ---------------- */
  const handleCategorySelect = (categoryId) => {
    navigation.navigate('Subcategory', {
      categoryId,
      address: address ?? '',
    });
  };

  const renderItem = ({ item }) => (
    <RNCard
      data={item.professionName}
      imageSource={item.iconFilePath}
      secondaryText={item.count}
      onPress={() => handleCategorySelect(item.id)}
    />
  );

  const renderFloatingButton = () => {
    if (usertype !== 'Industry User') return null;

    return (
      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => navigation.navigate('ScreenOne')}
      >
        <Image
          source={Images.write_icon_148501_removebg}
          style={styles.floatingButtonIcon}
        />
      </TouchableOpacity>
    );
  };

  /* ---------------- UI ---------------- */
  return (
    <View style={styles.container}>
      <FlatList
        style={{ backgroundColor: theme.backgroundColor }}
        data={loadingData ? Array.from({ length: 10 }) : filteredData}
        keyExtractor={(item, index) =>
          loadingData ? index.toString() : String(item.id)
        }
        renderItem={loadingData ? () => <SkeletonCard /> : renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.flatListContent}
        ListHeaderComponent={
          <AuditionListHeader
            searchText={searchText}
            setSearchText={setSearchText}
            address={address}
            color={theme.color}
          />
        }
      />
      {renderFloatingButton()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12
  },
  floatingButton: {
    position: 'absolute',
    width: responsiveWidth(15),
    height: responsiveHeight(7),
    bottom: responsiveHeight(4),
    right: responsiveWidth(5),
    backgroundColor: '#00A2E8',
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
  },
  floatingButtonIcon: {
    width: '50%',
    height: '50%',
    tintColor: '#fff',
  },
});

export default SearchBar;
