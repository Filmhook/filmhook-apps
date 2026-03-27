import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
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
import { ThemeContext } from '../../theme/ThemeProvider';

// ✅ UI Card (NO tick mark)
const JobCard = ({ professionName }) => (
  <View style={styles.card}>
    <Text style={styles.cardText}>{professionName}</Text>
  </View>
);

const FilmScreenModeling = ({ route }) => {
  const { selectedIndIds, selectedIds, platfornId } = route.params;
  const navigation = useNavigation();
  const [search, setSearch] = useState('');
  const [professions, setProfessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { backgroundColor } = useContext(ThemeContext);
  const theme = useContext(ThemeContext)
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

      if (response?.data?.status === 1) {
        setProfessions(response.data.data[0].professionList);
      }
    } catch (error) {
      console.log('Error fetching professions:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProfession();
    setRefreshing(false);
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>

      {/* 🔍 Search */}
      <View style={styles.header}>
    <View style={[styles.searchBar, { backgroundColor: theme.backgroundColorSecondary }]}>
          <TextInput
            style={styles.textInput}
            placeholder="Search..."
            placeholderTextColor={theme.color}
            value={search}
            onChangeText={setSearch}
          />
          <MaterialIcons name="search" size={20} color={theme.color} />
        </View>
      </View>

      {/* 🔄 Loader */}
      {loading ? (
        <ActivityIndicator size="large" color="#00A2E8" style={styles.activityIndicator} />
      ) : (
        <FlatList
          data={professions.filter(item =>
            item.professionName.toLowerCase().includes(search.toLowerCase())
          )}
          keyExtractor={item => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={1}
              onPress={() => {
                navigation.navigate('SubProfession', {
                  selectedIndIds,
                  selectedIds,
                  selectedProfessionId: [item.id],
                  platfornId,
                });
              }}
            >
              <JobCard professionName={item.professionName} />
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
  },
  activityIndicator: {
    marginTop: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: responsiveHeight(5),
    backgroundColor: 'lightgray',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(2),
  },
  textInput: {
    flex: 1,
    fontSize: responsiveFontSize(2),
  },
  card: {
    width: responsiveWidth(92),
    height: responsiveHeight(6),
    borderRadius: responsiveWidth(3),
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: responsiveHeight(0.7),
    paddingHorizontal: responsiveWidth(5),
    elevation: 2,
  },
  cardText: {
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
  },
  listContent: {
    paddingBottom: responsiveHeight(2),
  },
});