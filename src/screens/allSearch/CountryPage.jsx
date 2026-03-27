import FastImage from '@d11/react-native-fast-image';
import Feather from '@react-native-vector-icons/feather';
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
import privateAPI from '../../api/privateAPI';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { ThemeContext } from '../../theme/ThemeProvider';

const Country = ({ name, filePath }) => (
  <View style={styles.inputContainer}>
    <View style={styles.countryRow}>
      <FastImage
        source={{ uri: filePath }}
        style={styles.countryImage}
        resizeMode={FastImage.resizeMode.contain}
      />
      <Text style={styles.title}>{name}</Text>
    </View>
  </View>
);

const CountryPage = ({ navigation }) => {
  const [countries, setCountries] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const theme = useContext(ThemeContext)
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



  return (
    <View style={styles.container}>
      <View
        style={styles.mainContainer}
      >
        <View style={[styles.searchBar, { backgroundColor: theme.backgroundColorSecondary }]}>
          <TextInput
            style={styles.searchText}
            placeholder="Search..."
            placeholderTextColor={theme.color}
            value={search}
            onChangeText={text => setSearch(text)}
          />
          <Feather name="search" size={20} color={theme.color} style={styles.icon} />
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
                onPress={() => {
                  navigation.navigate('Industry', {
                    selectedId: item.id,
                  });
                }}
                style={styles.box}
              >
                <Country {...item} />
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
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    columnGap: responsiveWidth(2.5),
    marginTop: responsiveHeight(1),
  },
  box: {
    width: '100%',
    alignSelf: 'stretch',
    marginVertical: 3,
  },
  container: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    marginTop: '1%',
    // paddingHorizontal: 20,
  },
  flatList: { width: '100%', paddingHorizontal: responsiveWidth(3) },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '89%',
    height: responsiveHeight(5),
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(1),
    justifyContent: 'center',
  },
  searchText: {
    flex: 1,
    height: '100%',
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
    shadowColor: '#aaa',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 3,
  },
  title: {
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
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
});

export default CountryPage;
