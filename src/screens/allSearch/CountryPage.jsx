import FastImage from '@d11/react-native-fast-image';
import Feather from '@react-native-vector-icons/feather';
import { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet
} from 'react-native';
import {
  responsiveHeight
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { ThemeContext } from '../../theme/ThemeProvider';
import MaterialIcons from '@react-native-vector-icons/material-icons';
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
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={26} color={theme.color} />
        </TouchableOpacity>

        <Text style={styles.headerText}>Choose Country</Text>
        {/* <Ionicons name="create-outline" size={20} color={theme.color} /> */}
      </View>
      <View
        style={styles.mainContainer}
      >

        <View style={[styles.searchContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
          <Feather name="search" size={20} color={theme.color} />

          <TextInput
            style={[styles.searchInput, { color: theme.color }]}
            placeholder="Search..."
            placeholderTextColor={theme.color}
            value={search}
            onChangeText={text => setSearch(text)}
          />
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
    // marginTop: 6,
  },
  box: {
    width: '100%',
    alignSelf: 'stretch',
    marginVertical: 3,
  },
  container: {
    flex: 1,
    width: '100%',
    // alignItems: 'center',

    // paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingVertical: 10,
    // borderBottomWidth: 0.5,
    borderBottomColor: '#ddd',
    paddingHorizontal:  10,

  },
  headerText: { fontSize: 20, fontWeight: '600', marginLeft: 6, },
  flatList: {
    width: '100%',
    paddingHorizontal: 10,

  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '92%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 10,
    marginTop: 10,
    height: 45,
  },

  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },

  // inputContainer: {
  //   flexDirection: 'row',
  //   alignItems: 'center',
  //   justifyContent: 'space-between',
  //   width: '100%',
  //   borderRadius: 7,
  //   paddingHorizontal: 10,
  //   borderColor: '#ddd',
  //   shadowColor: '#aaaaaadd',
  //   shadowOpacity: 0.3,
  //   shadowOffset: { width: 0, height: 2 },
  //   shadowRadius: 3,
  //   elevation: 3,
  // },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start', // 👈 IMPORTANT
    width: '100%',
    borderRadius: 7,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderColor: '#ddd',
    shadowColor: '#aaa',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 3,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  countryImage: {
    height: 35,
    width: 35,


  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});

export default CountryPage;
