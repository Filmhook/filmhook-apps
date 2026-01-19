import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  StyleSheet
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';

const SubProfessionCard = ({ subProfessionName, isSelected }) => (
  <View style={[styles.card, isSelected && styles.selectedCard]}>
    <Text style={styles.cardText}>{subProfessionName}</Text>
    {isSelected && (
      <Image
        source={Images.greenTickmark_FilmHook}
        style={styles.checkmark}
      />
    )}
  </View>
);

const SubProfession = ({ route }) => {
  const { selectedIndIds, selectedIds, selectedProfessionId, platfornId } = route.params;
  const { backgroundColor } = useContext(ThemeContext);
  const navigation = useNavigation();

  const [search, setSearch] = useState('');
  const [selectedItems, setSelectedItems] = useState(null); // Changed to single item
  const [subProfession, setSubProfession] = useState([]);

  useEffect(() => {
    fetchSubProfession();
  });

  const fetchSubProfession = async () => {
    try {
      const jwt = await AsyncStorage.getItem('jwt');
      if (!jwt) {
        Alert.alert('Error', 'JWT token not found');
      }

      const response = await privateAPI.post('user/getSubProfessionByProfession', {
        professionIds: selectedProfessionId,
      });

      const responseData = response.data;
      if (responseData.status === 1) {
        setSubProfession(responseData.data[0].subProfessionList);
      } else {
        console.log('Unexpected response status:', responseData.status);
      }
    } catch (error) {
      console.log('Error fetching sub-professions:', error);
    }
  };

  const handleOnPress = item => {
    // Simply replace the selected item (single selection)
    setSelectedItems(item);
  };

  const handleNext = () => {
    // Convert single selected item to array format
    const selectedSubProfession = selectedItems ? [selectedItems.id] : [];
    navigation.navigate('UserData', {
      selectedIndIds,
      selectedIds,
      selectedProfessionId,
      platfornId,
      selectedSubProfession,
    });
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
            onChangeText={text => setSearch(text)}
          />
          <MaterialIcons name="search" size={20} color="gray" style={styles.icon} />
        </View>

        <TouchableOpacity
          onPress={handleNext}
          disabled={!selectedItems}
          style={[
            styles.nextButton,
            !selectedItems && styles.nextBtnDisable,
          ]}
        >
          <Text style={styles.nextText}>Next</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={subProfession.filter(item =>
          item.subProfessionName.toLowerCase().includes(search.toLowerCase()),
        )}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => handleOnPress(item)} activeOpacity={0.7}>
            <SubProfessionCard
              subProfessionName={item.subProfessionName}
              isSelected={selectedItems?.id === item.id}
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
    marginTop: responsiveHeight(1.5),
    columnGap: responsiveWidth(3),
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '69%',
    height: responsiveHeight(5),
    backgroundColor: 'lightgray',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(2),
  },
  textInput: {
    flex: 1,
    height: '100%',
    color: 'black',
    fontSize: responsiveFontSize(2),
    paddingHorizontal: responsiveWidth(2),
  },
  icon: {
    marginLeft: responsiveWidth(2),
  },
  nextButton: {
    width: responsiveWidth(20),
    height: responsiveHeight(4.6),
    borderRadius: responsiveWidth(2),
    backgroundColor: '#00A2E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtnDisable: {
    width: responsiveWidth(20),
    height: responsiveHeight(4.6),
    borderRadius: responsiveWidth(2),
    backgroundColor: '#00A2E8',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.5
  },
  nextText: {
    color: 'white',
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
  },
  listContent: {
    marginTop: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(3),
    paddingBottom: responsiveHeight(2),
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
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 2,
    elevation: 2,
  },
  selectedCard: {
    backgroundColor: '#fff',
    borderColor: '#00A2E8',
    borderWidth: 2,
  },
  cardText: {
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
    color: 'black',
    textAlign: 'left',
  },
  checkmark: {
    position: 'absolute',
    top: responsiveHeight(1.5),
    right: responsiveWidth(4),
    width: responsiveWidth(7),
    height: responsiveWidth(7),
  },
});
