import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useContext, useEffect, useState } from 'react';
import {
  FlatList,
  StyleSheet
} from 'react-native';
import { View } from '../../components/themed';

import RNCard from '../../../src/components/RNCard';
import { AuditionServices } from '../../../src/hooks/services';
import { getCurrentAddress } from '../../../src/utils/utils';
import { SkeletonList } from '../../components/SkeletonLoader';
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

  /* ---------------- UI ---------------- */
  return (
    <View style={styles.container}>
      <FlatList
        style={{ backgroundColor: theme.backgroundColor }}
        data={loadingData ? Array.from({ length: 10 }) : filteredData}
        keyExtractor={(item, index) =>
          loadingData ? index.toString() : String(item.id)
        }
        renderItem={loadingData ? () => <SkeletonList /> : renderItem}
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12,
  },
});

export default SearchBar;
