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
  responsiveHeight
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
 const theme = useContext(ThemeContext)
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
    <View style={[styles.container]}>
        <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                      <MaterialIcons name="arrow-back" size={26} color={theme.color} />
                      </TouchableOpacity>
               
                <Text style={styles.headerText}>Choose Industry</Text>
              </View>
              <View style={styles.searchWrapper}>
     <View style={[styles.searchContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
  <MaterialIcons name="search" size={20} color={color} />
  
  <TextInput
    style={styles.searchInput}
    placeholder="Search..."
    placeholderTextColor={color}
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
  imageContainer: {
  flexDirection: "row",
  alignItems: 'center',
  justifyContent: 'flex-start',
  width: '100%',
},

  box: {
  flexDirection: "row",
  width: "100%",
  alignItems: "center",
  paddingHorizontal: 10,   // reduce space
  marginVertical: 6,
},

  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 12,
    width: "55%"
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
    backgroundColor: '#07a4f5',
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
searchWrapper: {
  width: '100%',
  alignItems: 'center',  
},
});

export default India;