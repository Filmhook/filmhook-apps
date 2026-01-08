import FastImage from '@d11/react-native-fast-image';
import { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Images } from '../../constants/assetsImports';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';
import Feather from '@react-native-vector-icons/feather';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';

const Country = ({ name, filePath, isSelected }) => (
  <View style={styles.inputContainer}>
    <View style={styles.countryRow}>
      <FastImage
        source={{ uri: filePath }}
        style={styles.countryImage}
        resizeMode={FastImage.resizeMode.contain}
      />
      <Text style={styles.title}>{name}</Text>
    </View>
    {isSelected && (
      <View style={styles.checkmarkContainer}>
        <FastImage source={Images.greenTickmark_FilmHook} style={styles.checkmark} />
      </View>
    )}
  </View>
);

const CountryPage = ({ navigation }) => {
  const [countries, setCountries] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { backgroundColor } = useContext(ThemeContext);
  const fetchData = async () => {
    try {
      const response = await privateAPI.get('masterData/getAllCountry');
      const extractedData = response.data.data.map(item => ({
        id: item.id,
        name: item.name,
        description: item.description,
        filePath: item.filePath,
      }));
      setCountries(extractedData);
      setLoading(false);
    } catch (error) {
      console.log('Error fetching data:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const navigateToNextScreen = () => {
    const selectedIds = selectedItems.map(item => item.id);
    console.log('Selected country IDs:', selectedIds);
    navigation.navigate('Industry', { selectedIds });
  };

  const handleOnPress = item => {
    const index = selectedItems.findIndex(selectedItem => selectedItem.id === item.id);
    if (index === -1) {
      setSelectedItems([...selectedItems, item]);
    } else {
      const updatedSelectedItems = [...selectedItems];
      updatedSelectedItems.splice(index, 1);
      setSelectedItems(updatedSelectedItems);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View
        style={styles.mainContainer}
      >
        <View style={styles.searchBar}>
          <TextInput
            style={styles.searchText}
            placeholder="Search..."
            placeholderTextColor="gray"
            value={search}
            onChangeText={text => setSearch(text)}
          />
          <Feather name="search" size={20} color="gray" style={styles.icon} />
        </View>
        <View style={styles.buttonOverlay}>
          <TouchableOpacity
            onPress={navigateToNextScreen}
            disabled={selectedItems.length === 0}
            style={[styles.nextContainer, selectedItems.length === 0 && styles.nextContainer2]}
          >
            <Text style={styles.next}>Next</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#0000ff"
          style={{ marginTop: responsiveHeight(3) }}
        />
      ) : (
        <View
          style={styles.container}
        >
          <FlatList
            style={styles.flatList}
            data={countries.filter(item =>
              item.description.toLowerCase().includes(search.toLowerCase()),
            )}
            keyExtractor={item => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                activeOpacity={0.6}
                onPress={() => handleOnPress(item)}
                style={styles.box}
              >
                <Country
                  {...item}
                  isSelected={selectedItems.some(selectedItem => selectedItem.id === item.id)}
                />
              </TouchableOpacity>
            )}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    columnGap: responsiveWidth(2.5),
    marginTop: responsiveHeight(1),
  },
  box: {
    width: '100%',
    alignSelf: 'stretch',
    marginVertical: 3
  },
  container: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    marginTop: '1%',
    paddingHorizontal: 20,
  },
  flatList: { width: '100%' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '64%',
    height: responsiveHeight(5),
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(2),

    backgroundColor: 'lightgray',
    justifyContent: 'center',
  },
  searchText: {
    flex: 1,
    height: '100%',
    color: 'black',
    fontSize: responsiveFontSize(2),
    paddingHorizontal: responsiveWidth(2),
    textAlign: 'center',
  },
  icon: {
    marginLeft: responsiveWidth(2),
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    borderRadius: 7,
    paddingHorizontal: 10,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    shadowColor: '#aaa',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 3,
  },
  title: {
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
    color: 'black',
    marginLeft: responsiveWidth(6),
  },
  countryImage: {
    height: responsiveHeight(6.5),
    width: responsiveWidth(12),
    borderRadius: responsiveWidth(30),
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkmarkContainer: {
    width: 30,
    height: 30,
  },
  checkmark: {
    width: '100%',
    height: '100%',
  },
  nextContainer: {
    width: responsiveWidth(20),
    alignItems: 'center',
    justifyContent: 'center',
    height: responsiveHeight(4.6),
    borderRadius: responsiveWidth(3),
    backgroundColor: '#00A2E8',
    opacity: 1
  },
  nextContainer2: {
    width: responsiveWidth(20),
    alignItems: 'center',
    justifyContent: 'center',
    height: responsiveHeight(4.6),
    borderRadius: responsiveWidth(3),
    backgroundColor: '#00A2E8',
    opacity: 0.5
  },
  next: {
    textAlign: 'center',
    fontWeight: 'bold',
    color: 'white',
    fontSize: responsiveFontSize(2.5),
  },
});

export default CountryPage;
