import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet
} from 'react-native';
import {
  responsiveFontSize
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { ThemeContext } from '../../theme/ThemeProvider';

// ✅ UI Card (NO tick mark)
const SubProfessionCard = ({ subProfessionName }) => (
  <View style={styles.card}>
    <Text style={styles.cardText}>{subProfessionName}</Text>
  </View>
);

const SubProfession = ({ route }) => {
  const { selectedIndIds, selectedIds, selectedProfessionId, platfornId } = route.params;
  const { backgroundColor, backgroundColorSecondary, color } = useContext(ThemeContext);
  const navigation = useNavigation();

  const [search, setSearch] = useState('');
  const [subProfession, setSubProfession] = useState([]);

  useEffect(() => {
    fetchSubProfession();
  }, []);

  const fetchSubProfession = async () => {
    try {
      const jwt = await AsyncStorage.getItem('jwt');
      if (!jwt) {
        Alert.alert('Error', 'JWT token not found');
      }

      const response = await privateAPI.post('user/getSubProfessionByProfession', {
        professionIds: selectedProfessionId,
      });

      if (response?.data?.status === 1) {
        setSubProfession(response.data.data[0].subProfessionList);
      }
    } catch (error) {
      console.log('Error fetching sub-professions:', error);
    }
  };

  return (
    <View style={styles.container}>

      {/* 🔍 Search */}
      <View style={styles.header}>
        <View style={[styles.searchBar, { backgroundColor: backgroundColorSecondary }]}>
          <TextInput
            style={styles.textInput}
            placeholder="Search..."
            placeholderTextColor={color}
            value={search}
            onChangeText={setSearch}
          />
          <MaterialIcons name="search" size={20} color={color} style={styles.icon} />
        </View>
      </View>

      {/* 📋 List */}
      <FlatList
        data={subProfession.filter(item =>
          item.subProfessionName.toLowerCase().includes(search.toLowerCase())
        )}
        style={{ width: "100%" }}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => {
              navigation.navigate('UserData', {
                selectedIndIds,
                selectedIds,
                selectedProfessionId,
                platfornId,
                selectedSubProfession: [item.id],
              });
            }}
          >
            <SubProfessionCard
              subProfessionName={item.subProfessionName}
            />
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

export default SubProfession;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '89%',
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  textInput: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    paddingHorizontal: 12,
    textAlign: 'center',
  },
  icon: {
    marginLeft: 16,
  },
  listContent: {
    marginTop: 4,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  card: {
    width: "100%",
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 8,
    paddingHorizontal: 12,
    paddingVertical: 16,
    elevation: 2,
  },
  cardText: {
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
  },
});