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
import { ThemeContext } from '../../theme/ThemeProvider';

// ✅ UI Component (NO tick mark)
const JobPost = ({ professionName, image }) => (
  <View style={styles.inputContainer}>
    <View style={styles.jobPostRow}>
      <FastImage source={{ uri: image }} style={styles.photo} resizeMode="stretch" />
      <Text style={styles.title}>{professionName}</Text>
    </View>
  </View>
);

const Timeline = ({ route }) => {
  const { selectedIndIds, selectedIds, platfornId } = route.params;
  const { backgroundColor, backgroundColorSecondary, color } = useContext(ThemeContext);
  const navigation = useNavigation();

  const [search, setSearch] = useState('');
  const [professions, setProfessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // ✅ Fetch Data
  useEffect(() => {
    fetchProfession();
  }, []);

  const fetchProfession = async () => {
    try {
      const jwt = await AsyncStorage.getItem('jwt');

      if (!jwt) {
        Alert.alert('Error', 'JWT token not found');
      }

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
      <View style={styles.container2}>
        <View style={[styles.searchBar, { backgroundColor: backgroundColorSecondary }]}>
          <TextInput
            style={styles.searchText}
            placeholderTextColor={color}
            placeholder="Search"
            value={search}
            onChangeText={setSearch}
          />
          <MaterialIcons name="search" size={20} color={color} style={styles.icon} />
        </View>
      </View>

      {/* 🔄 Loader */}
      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : (
        <View style={styles.containerBox}>
          <FlatList
            style={styles.flatList}
            data={professions.filter(
              item =>
                item.professionName.toLowerCase().includes(search.toLowerCase()) &&
                item.professionName !== 'MODELING' &&
                item.professionName !== 'PRESS DEPARTMENT'
            )}
            keyExtractor={item => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                activeOpacity={0.6}
                onPress={() => {
                  navigation.navigate('SubProfession', {
                    selectedIndIds,
                    selectedIds,
                    selectedProfessionId: [item.id], // ✅ direct navigation
                    platfornId,
                  });
                }}
                style={styles.box}
              >
                <JobPost
                  professionName={item.professionName}
                  image={item.iconFilePath}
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
    alignItems: 'center',
  },
  container2: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: responsiveHeight(1),
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '89%',
    height: responsiveHeight(5),
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(2),
  },
  searchText: {
    width: '86%',
    textAlign: 'center',
    margin: responsiveHeight(0.8),
    fontSize: responsiveFontSize(2),
    height: responsiveHeight(5.4),
  },
  icon: {
    marginLeft: responsiveWidth(1),
  },
  containerBox: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 20,
  },
  flatList: {
    width: '100%',
  },
  box: {
    width: '100%',
    marginVertical: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    elevation: 3,
    borderRadius: 7,
  },
  jobPostRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  photo: {
    height: responsiveHeight(6.5),
    width: responsiveWidth(12),
    borderRadius: responsiveWidth(30),
  },
  title: {
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
    marginLeft: responsiveWidth(6),
  },
});

export default Timeline;