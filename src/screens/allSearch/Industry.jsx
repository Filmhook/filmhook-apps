import { useNavigation } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet
} from 'react-native';

import MaterialIcons from '@react-native-vector-icons/material-icons';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { ThemeContext } from '../../theme/ThemeProvider';

const India = ({ route }) => {
  const navigation = useNavigation();
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { backgroundColor, backgroundColorSecondary, color } = useContext(ThemeContext);
  const { selectedId } = route.params;
  console.log('selected======= ', selectedId);

  const [industries, setIndustries] = useState([]);

  const fetchIndustries = useCallback(async () => {
    try {
      const response = await privateAPI.post('user/getIndustryByCountry', {
        countryIds: [selectedId],
      });

      if (response.data.status === 1) {
        setIndustries(response.data.data[0].industryList);
        setLoading(false);
      }
    } catch (error) {
      console.log('Error fetching industries:', error);
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    fetchIndustries();
  }, [fetchIndustries]);




  const onRefresh = async () => {
    setRefreshing(true);
    await fetchIndustries();
    setRefreshing(false);
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={styles.smallContainer}>
        <View style={[styles.searchBar, { backgroundColor: backgroundColorSecondary }]}>
          <TextInput
            style={styles.searchText}
            placeholderTextColor={color}
            placeholder="Search..."
            value={search}
            onChangeText={text => setSearch(text)}
          />
          <MaterialIcons name="search" size={20} color={color} style={styles.icon} />
        </View>
      </View>
      {loading ? (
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
              onPress={() => {
                navigation.navigate('ScreenOne', {
                  selectedIndIds: [item.id], // 👈 direct pass
                  selectedId,
                });
              }}
              style={styles.box}
            >
              <IndustryList
                industryName={item.industryName}
                iconFilePath={item.iconFilePath}
                stateCode={item.stateCode}
              />
            </TouchableOpacity>
          )}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      )}


    </View>
  );
};

const isValidUrl = (url) =>
  typeof url === 'string' &&
  url.trim() !== '' &&
  url.trim().toLowerCase() !== 'null' &&
  url.trim().toLowerCase() !== 'undefined';

const IndustryList = ({ industryName, iconFilePath, stateCode }) => {
  return (
    <View style={styles.inputContainer}>
      <View style={styles.imageContainer}>
        {isValidUrl(iconFilePath) && (
          <View style={styles.imgbg}>
            <Image
              source={{ uri: iconFilePath }}
              style={styles.photo}
              resizeMode="cover"
            />
            <Text style={styles.stateText}>{stateCode}</Text>
          </View>
        )}

        <Text style={styles.title}>{industryName}</Text>
      </View>
    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
  },
  checkmark: {
    width: "100%",
    height: "100%"
  },
  smallContainer: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', columnGap: responsiveWidth(2.5), marginTop: responsiveHeight(1)
  },
  searchText: {
    borderRadius: responsiveWidth(2), width: '86%', textAlign: 'center', margin: responsiveHeight(0.8),fontSize: responsiveFontSize(2), fontWeight: '400', height: responsiveHeight(5.4)
  },
  searchBar: {
    flexDirection: 'row',  // Align items horizontally
    alignItems: 'center',
    width: '89%',
    height: responsiveHeight(5),
    // marginTop: '3%',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(2),
  },

  icon: {
    marginLeft: responsiveWidth(1),  // Space between text and icon
  },
  imageContainer: {
    flexDirection: "row",
    alignItems: 'center',
    justifyContent: 'center',
  },

  box: {
    flexDirection: "row",
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 20,
    marginVertical: 4,
  },

  title: {
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
    left: responsiveWidth(6),
    width: responsiveWidth(55)
  },
  imageBox: {
    width: 30, height: 30
  },
  photo: {
    width: '100%',
    height: '100%',
    borderRadius: 25,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: "100%",
    borderRadius: 7,
    paddingVertical: 3,
    justifyContent: "space-between",
    paddingHorizontal: 10,
    borderColor: '#ddd',
    // iOS shadow
    shadowColor: '#aaa',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    // Android shadow
    elevation: 3,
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
    marginLeft: 7
  },
  imgbg: {
    width: 50,
    height: 50,
    borderWidth: 2.5,
    borderColor: "gray",
    borderRadius: 25,
    flexDirection: "column"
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