import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Image,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import privateAPI from '../../api/privateAPI';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from '../../../src/constants/assetsImports';

const FilmScreenModeling = ({ route }) => {
  const { selectedIndIds, selectedIds, platfornId } = route.params;
  const navigation = useNavigation();
  const [search, setSearch] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [professions, setProfessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { backgroundColor } = useContext(ThemeContext);

  useEffect(() => {
    fetchProfession();
  }, []);

  const fetchProfession = async () => {
    try {
      const jwt = await AsyncStorage.getItem('jwt');
      if (!jwt) return Alert.alert('Error', 'JWT token not found');

      const response = await privateAPI.post('user/getProfessionByPlatform', {
        platformId: platfornId,
      });

      if (response.data.status === 1) {
        setProfessions(response.data.data[0].professionList);
      }
    } catch (error) {
      console.log('Error fetching professions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOnPress = item => {
    const exists = selectedItems.find(i => i.id === item.id);
    exists
      ? setSelectedItems(selectedItems.filter(i => i.id !== item.id))
      : setSelectedItems([...selectedItems, item]);
  };

  const handleNext = () => {
    const selectedProfessionId = selectedItems.map(item => item.id);
    navigation.navigate('SubProfession', {
      selectedIndIds,
      selectedIds,
      selectedProfessionId,
      platfornId,
    });
  };

  const JobCard = ({ professionName, isSelected }) => (
    <View style={[styles.card, isSelected && styles.selectedCard]}>
      <Text style={styles.cardText}>{professionName}</Text>
      {isSelected && (
        <Image
          source={require('../../Assets/Login_page/greenTickmark-FilmHook.png')}
          style={styles.checkmark}
        />
      )}
    </View>
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProfession();
    setRefreshing(false);
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={styles.header}>
        <View style={styles.searchBar}>
          <TextInput
            style={styles.textInput}
            placeholder="Search..."
            placeholderTextColor="gray"
            value={search}
            onChangeText={setSearch}
          />
          <Icon name="search" size={20} color="gray" />
        </View>

        <TouchableOpacity
          onPress={handleNext}
          disabled={selectedItems.length === 0}
          style={[
            styles.nextButton,
            // { opacity: selectedItems.length === 0 ? 0.7 : 1 },
          ]}
        >
          <Text style={styles.nextText}>Next</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#00A2E8" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={professions.filter(item =>
            item.professionName.toLowerCase().includes(search.toLowerCase()),
          )}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => handleOnPress(item)} activeOpacity={0.7}>
              <JobCard
                professionName={item.professionName}
                isSelected={selectedItems.some(i => i.id === item.id)}
              />
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.listContent}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      )}
    </View>
  );
};

export default FilmScreenModeling;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: responsiveHeight(2),
    paddingHorizontal: responsiveWidth(3),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
    columnGap: responsiveWidth(3),
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '74%',
    height: responsiveHeight(5),
    backgroundColor: 'lightgray',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(2),
  },
  textInput: {
    flex: 1,
    fontSize: responsiveFontSize(2),
    color: 'black',
  },
  nextButton: {
    width: responsiveWidth(20),
    height: responsiveHeight(4.6),
    borderRadius: responsiveWidth(2),
    backgroundColor: '#00A2E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.2),
  },
  card: {
    width: responsiveWidth(92),
    height: responsiveHeight(6),
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(3),
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: responsiveHeight(0.7),
    paddingHorizontal: responsiveWidth(5),
    shadowColor: '#aaa',
    shadowOpacity: 0.8,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    elevation: 2,
  },
  selectedCard: {
    backgroundColor: '#fff',
    borderColor: '#fff',
    borderWidth: 1,
  },
  cardText: {
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
    color: 'black',
  },
  checkmark: {
    position: 'absolute',
    top: responsiveHeight(1.5),
    right: responsiveWidth(4),
    width: responsiveWidth(7),
    height: responsiveWidth(7),
  },
  listContent: {
    paddingBottom: responsiveHeight(2),
  },
});
