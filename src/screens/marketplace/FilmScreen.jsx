import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';

const JobPost = ({ professionName, image, isSelected }) => (
  <View style={styles.inputContainer}>
    <View style={styles.jobPostRow}>
      <FastImage source={{ uri: image }} style={styles.photo} resizeMode="stretch" />
      <Text style={styles.title}>{professionName}</Text>
    </View>
    {isSelected && (
      <View style={styles.checkmarkContainer}>
        <FastImage
          source={Images.greenTickmark_FilmHook}
          style={styles.checkmark}
        />
      </View>
    )}
  </View>
);

const Timeline = ({ route }) => {
  const { selectedIndIds, selectedIds, platfornId } = route.params;
  const { backgroundColor } = useContext(ThemeContext);
  const navigation = useNavigation();
  const [search, setSearch] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [professions, setProfessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchProfession();
  });

  const fetchProfession = async () => {
    try {
      const jwt = await AsyncStorage.getItem('jwt');

      if (!jwt) {
        Alert.alert('Error', 'JWT token not found');
      }

      const response = await privateAPI.post('user/getProfessionByPlatform', {
        platformId: platfornId,
      });

      const responseData = response.data;
      if (responseData.status === 1) {
        setProfessions(responseData.data[0].professionList);
        setLoading(false);
      } else {
        console.log('Unexpected response status:', responseData.status);
      }
    } catch (error) {
      console.log('Error fetching professions:', error);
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
    const selectedProfessionId = selectedItems.map(item => item.id);
    console.log('Selected ItemsProfes:', selectedProfessionId);

    navigation.navigate('SubProfession', {
      selectedIndIds,
      selectedIds,
      selectedProfessionId,
      platfornId,
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProfession();
    setRefreshing(false);
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View
        style={styles.container2}
      >
        <View style={styles.searchBar}>
          <TextInput
            style={styles.searchText}
            placeholderTextColor="gray"
            placeholder="Search"
            value={search}
            onChangeText={text => setSearch(text)}
          />
          <MaterialIcons name="search" size={20} color="gray" style={styles.icon} />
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

      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" style={{}} />
      ) : (
        <View
          style={styles.containerBox}
        >
          <FlatList
            style={styles.flatList}
            data={professions.filter(
              item =>
                item.professionName.toLowerCase().includes(search.toLowerCase()) &&
                item.professionName !== 'MODELING' &&
                item.professionName !== 'PRESS DEPARTMENT',
            )}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                activeOpacity={0.6}
                onPress={() => handleOnPress(item)}
                style={styles.box}
              >
                <JobPost
                  professionName={item.professionName}
                  image={item.iconFilePath}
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
  container: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
  },
  container2: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    columnGap: responsiveWidth(2.5),
    marginTop: responsiveHeight(1),
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '64%',
    height: responsiveHeight(5),
    backgroundColor: 'lightgray',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(2),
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
  box: {
    width: '100%',
    alignSelf: 'stretch',
    marginVertical: 3
  },
  containerBox: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    marginTop: '1%',
    paddingHorizontal: 20,
  },
  flatList: {
    width: '100%'
  },

  // textInput: {
  //   flex: 1,
  //   height: '100%',
  //   color: 'black',
  //   fontSize: responsiveFontSize(2),
  //   paddingHorizontal: responsiveWidth(2),
  // },
  // icon: {
  //   marginLeft: responsiveWidth(5),
  // },
  // imageContainer: {
  //   left: responsiveWidth(3),
  //   width: responsiveWidth(17),
  //   height: responsiveHeight(8),
  //   borderRadius: responsiveWidth(35),

  //   alignItems: 'center',
  //   justifyContent: 'center',
  // },
  checkmark: {
    width: '100%',
    height: '100%',
  },
  // logowithText: {
  //   flex: 1,
  //   flexDirection: 'row',
  //   alignItems: 'center',
  //   width: responsiveWidth(75),
  // },
  title: {
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
    color: 'black',
    left: responsiveWidth(6),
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
  photo: {
    height: responsiveHeight(6.5),
    width: responsiveWidth(12),
    borderRadius: responsiveWidth(30),
  },
  jobPostRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkmarkContainer: {
    width: 30,
    height: 30,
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

export default Timeline;
