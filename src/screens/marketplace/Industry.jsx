import { useNavigation } from '@react-navigation/native';
import { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

// import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
import Feather from '@react-native-vector-icons/feather';

const India = ({ route }) => {
  const navigation = useNavigation();
  const [search, setSearch] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { backgroundColor } = useContext(ThemeContext);
  const { selectedIds } = route.params;

  console.log('selected ', selectedIds);

  const [industries, setIndustries] = useState([]);

  //console.log('indusss', industries)

  useEffect(() => {
    fetchIndustries();
  });

  const fetchIndustries = async () => {
    try {
      const response = await privateAPI.post('user/getIndustryByCountry', {
        countryIds: selectedIds, // Assuming 78 is the ID for the country
      });

      if (response.data.status === 1) {
        setIndustries(response.data.data[0].industryList);
        setLoading(false);
      }
    } catch (error) {
      console.log('Error fetching industries:', error);
      setLoading(false);
    }
  };

  const handleOnPress = item => {
    // Check if item is already selected
    const index = selectedItems.findIndex(selectedItem => selectedItem.id === item.id);

    if (index === -1) {
      // If item is not selected, add it to the selected items list
      setSelectedItems([...selectedItems, item]);
    } else {
      // If item is already selected, remove it from the selected items list
      const updatedSelectedItems = [...selectedItems];
      updatedSelectedItems.splice(index, 1);
      setSelectedItems(updatedSelectedItems);
    }
  };

  const handleNext = () => {
    const selectedIndIds = selectedItems.map(item => item.id);
    console.log(
      'Selected Items:',
      selectedItems.map(item => item.id),
    );
    navigation.navigate('ScreenOne', { selectedIndIds, selectedIds });
  };
  const onRefresh = async () => {
    setRefreshing(true); // Start refreshing
    await fetchIndustries(); // Fetch data
    setRefreshing(false); // End refreshing
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View
        style={styles.searchRow}
      >
        <View style={styles.searchBar}>
          <TextInput
            style={styles.searchText}
            placeholderTextColor="gray"
            placeholder="Search..."
            value={search}
            onChangeText={text => setSearch(text)}
          />
          <Feather name="search" size={20} color="gray" />
        </View>
        <View style={styles.buttonOverlay}>
          <TouchableOpacity
            onPress={handleNext}
            disabled={selectedItems.length === 0}
            style={[styles.nextContainer]}
          >
            <Text style={styles.next}>Next</Text>
          </TouchableOpacity>
        </View>
      </View>
      {loading ? ( // Show loading indicator while loading is true
        <ActivityIndicator
          size="large"
          color="#0000ff"
          style={{ marginTop: responsiveHeight(3) }}
        />
      ) : (
        <FlatList
          data={industries.filter(item =>
            item.industryName.toLowerCase().includes(search.toLowerCase()),
          )}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.6}
              onPress={() => handleOnPress(item)}
              style={styles.box}
            >
              <IndustryList
                industryName={item.industryName}
                iconFilePath={item.iconFilePath} // ✅ match prop name exactly
                stateCode={item.stateCode}
                isSelected={selectedItems.some(selectedItem => selectedItem.id === item.id)}
              />
            </TouchableOpacity>
          )}
          refreshing={refreshing} // Add refreshing state to FlatList
          onRefresh={onRefresh}
        />
      )}
    </View>
  );
};

const isValidUrl = url =>
  typeof url === 'string' &&
  url.trim() !== '' &&
  url.trim().toLowerCase() !== 'null' &&
  url.trim().toLowerCase() !== 'undefined';

const IndustryList = ({ industryName, iconFilePath, stateCode, isSelected }) => {
  console.log('IndustryList props:', {
    industryName,
    iconFilePath,
    stateCode,
    isSelected,
  });

  return (
    <View style={styles.inputContainer}>
      <View style={styles.imageContainer}>
        {isValidUrl(iconFilePath) ? (
          <View style={styles.imgbg}>
            <Image source={{ uri: iconFilePath }} style={styles.photo} resizeMode="cover" />
            <Text style={styles.stateText}>{stateCode}</Text>
          </View>
        ) : null}

        <Text style={styles.title}>{industryName}</Text>
      </View>

      {isSelected && (
        <View style={styles.imageContainer1}>
          <Image
            source={Images.greenTickmark_FilmHook}
            style={styles.checkmark}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
  },
  searchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    columnGap: responsiveWidth(2.5),
    marginTop: responsiveHeight(1),
  },
  imageContainer: {
    width: 30,
    height: 30
  },
  searchText: {
    borderRadius: responsiveWidth(2),
    width: '86%',
    textAlign: 'center',
    margin: responsiveHeight(0.8),
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '400',
    height: responsiveHeight(5.4),
  },
  checkmark: {
    width: '100%',
    height: '100%',
  },
  searchBar: {
    flexDirection: 'row', // Align items horizontally
    alignItems: 'center',
    width: '64%',
    height: responsiveHeight(5),
    // marginTop: '3%',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(2),
    backgroundColor: 'lightgray',
  },

  textInput: {
    flex: 1, // Take up the remaining space
    height: '100%',
    color: 'black',
    fontSize: responsiveFontSize(2),
    paddingHorizontal: responsiveWidth(2),
  },
  icon: {
    marginLeft: responsiveWidth(1), // Space between text and icon
  },
  imageContainer1: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  box: {
    flexDirection: 'row',
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginVertical: 4,
  },
  logo: {
    backgroundColor: '#E9E5E5',
    bottom: responsiveHeight(0.4),
  },
  title: {
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
    color: 'black',
    left: responsiveWidth(6),
    width: responsiveWidth(55),
  },
  photo: {
    width: '100%',
    height: '100%',
    borderRadius: 25,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',

    paddingHorizontal: 10,
    borderRadius: 7,
    paddingVertical: 3,
    justifyContent: 'space-between',
    borderColor: '#ddd', // lighter border
    backgroundColor: '#fff', // white background for better shadow contrast
    // iOS shadow
    shadowColor: '#aaa', // light gray shadow
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    // Android shadow
    elevation: 3,
  },
  state: {
    ignItems: 'center',
  },
  stateText: {
    textAlign: 'center',
    fontWeight: 'bold',
    color: 'white',
    fontSize: 11,
    backgroundColor: '#3e56c4',
    borderRadius: 15,
    bottom: 6,
    width: 30,
    marginLeft: 7,
  },
  imgbg: {
    width: 50,
    height: 50,
    borderWidth: 2.5,
    borderColor: 'gray',
    borderRadius: 25,
    flexDirection: 'column',
  },
  nextContainer: {
    width: responsiveWidth(20),
    alignItems: 'center',
    justifyContent: 'center',
    height: responsiveHeight(4.6),
    borderRadius: responsiveWidth(3),
    backgroundColor: '#00A2E8',
  },
  next: {
    textAlign: 'center',
    fontWeight: 'bold',
    color: 'white',
    fontSize: responsiveFontSize(2.5),
  },
});

export default India;
