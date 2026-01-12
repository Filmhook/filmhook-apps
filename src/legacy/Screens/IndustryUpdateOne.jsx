import React, { useContext, useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  Keyboard,
  StyleSheet
} from 'react-native';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';

import AsyncStorage from '@react-native-async-storage/async-storage';
import Feather from '@react-native-vector-icons/feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Alert } from 'react-native';
import privateAPI from '../../api/privateAPI';
import PublicAPI from '../../api/publicAPI';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from './../../constants/assetsImports';

const IndustryUpdateOne = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { userId } = route.params || {};

  console.log('Received userId:', userId);
  const [allData, setAllData] = useState([]);
  const [data, setData] = useState([]);
  const [searchValue, setSearchValue] = useState('');
  const [showSearchBox, setShowSearchBox] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [professionData, setProfessionData] = useState([]);
  const [professionSearchValue, setProfessionSearchValue] = useState('');
  const [professionSelectedItems, setProfessionSelectedItems] = useState([]);
  const [subProfessionData, setSubProfessionData] = useState([]);
  const [subProfessionSearchValue, setSubProfessionSearchValue] = useState('');
  const [subProfessionSelectedItems, setSubProfessionSelectedItems] = useState([]);
  const [originalProfessionData, setOriginalProfessionData] = useState([]);
  const [originalSubProfessionData, setOriginalSubProfessionData] = useState([]);
  const [platformId, setPlatformId] = useState();
  const [Platformdata, setPlatformData] = useState([]);
  const [originalPlatformData, setOriginalPlatformData] = useState([]);
  const [PlatformsearchValue, setPlatformSearchValue] = useState('');
  const [PlatformselectedItems, setPlatformSelectedItems] = useState([]);
  const [PlatformshowFullList, setPlatformShowFullList] = useState(false);
  const [showSubProfessionDropdown, setShowSubProfessionDropdown] = useState(false);

  const theme = useContext(ThemeContext);

  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const response = await PublicAPI.post('/industryUser/getDetails', {
          industries: 1,
        });
        const industries = response.data.industries.map(industry => ({
          id: industry.industryId,
          name: industry.industryName,
          logo: industry.logo_file_path,
          countryLogo: industry.country_logo_file_path,
          code: industry.code,
        }));
        setAllData(industries);
        setData(industries);
      } catch (error) {
        console.error('Error fetching industries:', error);
      }
    };

    fetchIndustries();
  }, []);

  const searchText = text => {
    let filteredData = allData.filter(item => {
      return item.name.toLowerCase().includes(text.toLowerCase());
    });

    if (!text || filteredData.length === 0) {
      setShowSearchBox(false);
      setData(allData);
    } else {
      setShowSearchBox(true);
      setData(filteredData);
    }
    setSearchValue(text);
  };

  const handleSelect = item => {
    const isSelected = selectedItems.some(selectedItem => selectedItem.id === item.id);
    if (!isSelected) {
      setSelectedItems([...selectedItems, item]);
      setShowSearchBox(false);
    } else {
      setSelectedItems(selectedItems.filter(selectedItem => selectedItem.id !== item.id));
    }
    setSearchValue('');
    setData(allData);
  };

  const handleRemove = item => {
    setSelectedItems(selectedItems.filter(selectedItem => selectedItem.id !== item.id));
  };

  useEffect(() => {
    fetchProfessionData(platformId);
  }, [platformId]);

  const fetchProfessionData = async (platformId) => {
    if (!platformId) return;

    try {
      const response = await PublicAPI.post('/Film/getProfessionMapList', {
        platformId,
      });

      if (response.status === 200) {
        const professions = response.data.professionMapList.map(item => ({
          id: item.filmProfessionId,
          label: item.professionName,
        }));

        console.log('Profession response:', professions);

        setProfessionData(professions);
        setOriginalProfessionData(professions);
      } else {
        console.log('Invalid status:', response.status);
      }
    } catch (error) {
      console.log('Error fetching profession data:', error);
    }
  };


  const fetchSubProfessionData = async (professionIds = []) => {
    if (!professionIds.length) {
      setSubProfessionData([]);
      setOriginalSubProfessionData([]);
      return;
    }

    try {
      console.log('Fetching sub-professions for IDs:', professionIds);

      const responses = await Promise.all(
        professionIds.map(id =>
          privateAPI.post('/user/getSubProfessionByProfession', {
            professionIds: [id],
          })
        )
      );
      const subProfessions = responses.flatMap((res, index) => {
        const list =
          res?.data?.data?.[0]?.subProfessionList || [];

        return list.map(sub => ({
          id: sub.id,
          label: sub.subProfessionName,
          professionId: professionIds[index],
        }));
      });


      setSubProfessionData(subProfessions);
      setOriginalSubProfessionData(subProfessions);
    } catch (error) {
      console.log('Error fetching sub-profession data:', error);
    }
  };


  const searchProfessionData = text => {
    const searchText = text.toLowerCase();
    const filteredData = originalProfessionData.filter(item =>
      item.label.toLowerCase().includes(searchText),
    );
    setProfessionSearchValue(text);
    setProfessionData(text ? filteredData : originalProfessionData);
  };

  const subProfessionSearchText = text => {
    const filteredData = originalSubProfessionData.filter(item =>
      item.label.toLowerCase().includes(text.toLowerCase()),
    );

    setSubProfessionSearchValue(text);
    setSubProfessionData(text ? filteredData : originalSubProfessionData);
    setShowSubProfessionDropdown(!!text); // 👈 open only while typing
  };

  const handleProfessionSelect = item => {
    const isSelected = professionSelectedItems.some(p => p.id === item.id);

    const updatedItems = isSelected
      ? professionSelectedItems.filter(p => p.id !== item.id)
      : [...professionSelectedItems, item];

    setProfessionSelectedItems(updatedItems);

    const professionIds = updatedItems
      .map(p => p.id)
      .filter(Boolean); // 👈 safety net
    fetchSubProfessionData(professionIds);
    setProfessionSearchValue('');
  };

  const handleSubProfessionSelect = item => {
    const isSelected = subProfessionSelectedItems.some(
      selectedItem => selectedItem.id === item.id
    );

    if (!isSelected) {
      setSubProfessionSelectedItems(prev => [...prev, item]);
    } else {
      setSubProfessionSelectedItems(prev =>
        prev.filter(selectedItem => selectedItem.id !== item.id)
      );
    }

    setSubProfessionSearchValue('');
    setShowSubProfessionDropdown(false); // 👈 CLOSE dropdown
  };

  const handleProfessionRemove = item => {
    const updatedSelectedItems = professionSelectedItems.filter(
      selectedItem => selectedItem.value !== item.value,
    );
    setProfessionSelectedItems(updatedSelectedItems);
    const selectedProfessionIds = updatedSelectedItems.map(selectedItem => selectedItem.value);
    fetchSubProfessionData(selectedProfessionIds);

    setSubProfessionSelectedItems([]);
  };

  const handleSubProfessionRemove = item => {
    setSubProfessionSelectedItems(
      subProfessionSelectedItems.filter(selectedItem => selectedItem.value !== item.value),
    );
  };



  const fetchPlatformData = async () => {
    try {
      const response = await PublicAPI.post('/industryUser/getDetails', {
        platforms: 1,
      });

      const platformData = response.data.platform.map(platform => ({
        id: platform.platformId,
        name: platform.platformName,
        logo: platform.logo_file_path,
      }));

      setPlatformData(platformData);
      setOriginalPlatformData(platformData);
    } catch (error) {
      console.error('Error fetching platform data:', error);
    }
  };

  useEffect(() => {
    fetchPlatformData();
  }, []);

  const PlatformsearchText = text => {
    let PlatformfilteredData = originalPlatformData.filter(item => {
      return item.name.toLowerCase().includes(text.toLowerCase());
    });

    if (!text || PlatformfilteredData.length === 0) {
      setPlatformShowFullList(false);
    } else {
      setPlatformShowFullList(true);
    }
    setPlatformSearchValue(text);
    setPlatformData(PlatformfilteredData);
  };

  const PlatformhandleSelect = item => {
    const PlatformisSelected = PlatformselectedItems.some(
      PlatformselectedItem => PlatformselectedItem.id === item.id,
    );
    console.log('PlatformisSelected', PlatformisSelected);
    if (!PlatformisSelected) {
      setPlatformSelectedItems([...PlatformselectedItems, item]);
      setPlatformId(item.id);
    } else {
      setPlatformSelectedItems(
        PlatformselectedItems.filter(PlatformselectedItem => PlatformselectedItem.id !== item.id),
      );
    }

    setPlatformSearchValue('');
    setPlatformData(originalPlatformData);
    setPlatformShowFullList(false);
  };

  console.log('plattttt', platformId);

  const PlatformhandleRemove = item => {
    setPlatformSelectedItems(
      PlatformselectedItems.filter(selectedItem => selectedItem.id !== item.id),
    );

    setPlatformData(originalPlatformData);
    setPlatformShowFullList(false);
  };

  const handlepressNav = async () => {
    try {
      const id = await AsyncStorage.getItem('userId');
      console.log(`User Id from IS One ${id}`);
      if (
        !selectedItems.length ||
        !PlatformselectedItems.length ||
        !professionSelectedItems.length ||
        !subProfessionSelectedItems.length
      ) {
        Alert.alert('Error', 'Please fill in all required fields');
        return;
      }

      const mapProfessionName = professionSelectedItems.map(p => {
        const profName = professionData.find(n => n.value === p.value);
        return profName?.label;
      });

      const requestData = {
        userId: parseInt(id, 10),
        industriesName: selectedItems.map(item => item.name),
        platformName: PlatformselectedItems.map(item => item.name),
        professionName: mapProfessionName,
        subProfessionName: subProfessionSelectedItems.map(item => item.label),
      };

      console.log('Request Data:', requestData);
      const response = await PublicAPI.post('/industryUser/addTemporaryDetails', requestData);

      console.log('Registration successful:', response.data);
      navigation.navigate('IndustryUpdateTwo', { userId });
    } catch (error) {
      console.log('Registration failed:', error.response?.data || error.message);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundColor }]}
      contentContainerStyle={[styles.ScrollView, {
        backgroundColor: theme.backgroundColor,
      }]}
      keyboardShouldPersistTaps="handled"
      onScrollBeginDrag={() => Keyboard.dismiss()} // Dismiss keyboard when scrolling

    >
      <Image
        style={styles.mainLogo}
        source={Images.filmhook}
        resizeMode="contain"
      />
      <Text style={styles.userTypeText}>Industry User</Text>

      {/* Industry Search */}
      <TextInput
        onChangeText={searchText}
        value={searchValue}
        placeholder="Search Your Industries..."
        placeholderTextColor={theme.color}
        style={styles.input}
      />

      <View style={styles.selectedItemsContainer}>
        {selectedItems.map(item => (
          <View key={item.id} style={[styles.selectedItem, { backgroundColor: theme.backgroundColorSecondary, marginBottom: 10 }]} >
            <View themed={false} style={styles.selectedItem}>
              <Text style={styles.codeone}>{item.code}</Text>
              <Image source={{ uri: item.logo }} style={styles.selectedItemLogo} />
              <Text style={styles.selectedItemText}>{item.name}</Text>
            </View>

            <Image source={{ uri: item.countryLogo }} style={styles.countryLogoOne} />
            <TouchableOpacity onPress={() => handleRemove(item)} style={styles.removeButton}>
              <Feather name='x' size={15} color={theme.color} />
            </TouchableOpacity>
          </View>
        ))}
        {showSearchBox && (
          <View style={[styles.dataBox, { backgroundColor: theme.backgroundColorSecondary }]}>
            <FlatList
              data={data}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.item,
                    selectedItems.some(selectedItem => selectedItem.id === item.id) && styles.selected,
                  ]}
                  onPress={() => handleSelect(item)}
                >
                  <Text style={styles.code}>{item.code}</Text>
                  <Image source={{ uri: item.logo }} style={styles.logo} />
                  <Text style={styles.itemText}>{item.name}</Text>
                  <Image source={{ uri: item.countryLogo }} style={styles.countryLogo} />
                </TouchableOpacity>
              )}
            />
          </View>
        )}
      </View>


      {/* Platform Search */}
      <View style={styles.searchBox}>
        <TextInput
          onChangeText={PlatformsearchText}
          value={PlatformsearchValue}
          placeholder="Search Your Platform..."
          placeholderTextColor={theme.color}
          style={styles.input}
        />
      </View>

      <View style={styles.selectedItemsContainer}>
        {PlatformselectedItems.map(item => (
          <View key={item.id} style={[styles.selectedItem, { backgroundColor: theme.backgroundColorSecondary, marginBottom: 10 }]} >
            <Text style={[styles.selectedItemText, { paddingVertical: 10 }]}>{item.name}</Text>
            <TouchableOpacity onPress={() => PlatformhandleRemove(item)} style={styles.removeButton}>
              <Feather name='x' size={15} color={theme.color} />
            </TouchableOpacity>
          </View>
        ))}
        {PlatformshowFullList && (
          <View style={[styles.dataBox, { backgroundColor: theme.backgroundColorSecondary }]}>
            <FlatList
              data={Platformdata}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.item,
                    PlatformselectedItems.some(PlatformselectedItem => PlatformselectedItem.id === item.id) &&
                    styles.selected,
                  ]}
                  onPress={() => PlatformhandleSelect(item)}
                >
                  <Text style={styles.itemText}>{item.name}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}
      </View>


      {/* Profession Search */}
      <View style={styles.searchBox}>
        <TextInput
          onChangeText={searchProfessionData}
          value={professionSearchValue}
          placeholder="Search Your Profession..."
          placeholderTextColor={theme.color}
          style={styles.input}
        />
      </View>

      <View style={styles.selectedItemsContainer}>
        {professionSelectedItems.map(item => (
          <View key={item.id} style={[styles.selectedItem, { backgroundColor: theme.backgroundColorSecondary, marginBottom: 10 }]} >
            <Text style={[styles.selectedItemText, { paddingVertical: 10 }]} >{item.label}</Text>
            <TouchableOpacity onPress={() => handleProfessionRemove(item)} style={styles.removeButton}>
              <Feather name='x' size={15} color={theme.color} />
            </TouchableOpacity>
          </View>
        ))}
        {professionSearchValue.length > 0 && (
          <View style={[styles.dataBox, { backgroundColor: theme.backgroundColorSecondary }]}>
            <FlatList
              data={professionData}
              keyExtractor={item => item?.id?.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.item,
                    professionSelectedItems.some(p => p.id === item.id) && styles.selected,
                  ]}
                  onPress={() => handleProfessionSelect(item)}
                >
                  <Text style={styles.itemText}>{item.label}</Text>
                </TouchableOpacity>
              )}
            />

          </View>
        )}
      </View>

      {/* Sub-Profession Search */}
      <View style={styles.searchBox}>
        <TextInput
          onChangeText={subProfessionSearchText}
          value={subProfessionSearchValue}
          placeholder="Search Your Subprofession..."
          placeholderTextColor={theme.color}
          style={styles.input}
          editable={professionSelectedItems.length > 0}
        />
      </View>



      <View style={styles.selectedItemsContainer}>
        {subProfessionSelectedItems.map(item => (
          <View key={item.value} style={[styles.selectedItem, { backgroundColor: theme.backgroundColorSecondary, marginBottom: 10 }]} >
            <Text style={[styles.selectedItemText, { paddingVertical: 10 }]} >{item.label}</Text>
            <TouchableOpacity onPress={() => handleSubProfessionRemove(item)} style={styles.removeButton}>
              <Feather name='x' size={15} color={theme.color} />
            </TouchableOpacity>
          </View>
        ))}
        {showSubProfessionDropdown &&
          <View style={[styles.dataBox, { backgroundColor: theme.backgroundColorSecondary }]}>
            <FlatList
              data={subProfessionData}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.item,
                    subProfessionSelectedItems.some(p => p.id === item.id) && styles.selected,
                  ]}
                  onPress={() => handleSubProfessionSelect(item)}
                >
                  <Text style={styles.itemText}>{item.label}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        }
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtonContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.actionButton, { backgroundColor: "red" }]}>
          <Feather name='arrow-left' size={20} color="white" />
        </TouchableOpacity>
        <TouchableOpacity onPress={handlepressNav} style={styles.actionButton}>
          <Text style={styles.actioButtonText}>
            Confirm
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 12
  },
  ScrollView: {
    flexGrow: 1,
    paddingBottom: 20 // Add some bottom padding
  },
  mainLogo: {
    width: "100%",
    height: 200,
  },
  userTypeText: {
    color: "#00a2e8",
    fontSize: 18,
    fontWeight: "700",
    alignSelf: "flex-end"
  },
  input: {
    width: '100%',
    padding: 8,
    borderColor: '#ccc',
    borderWidth: 1,
    marginVertical: 8,
    borderRadius: 8,
    marginTop: 20

  },
  selectedItem: {
    flexDirection: "row",
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    borderRadius: 10,
    gap: 12
  },
  selectedItemLogo: {
    width: 40,
    height: 40,
    backgroundColor: 'white'
  },

  dataBox: {
    maxHeight: 250,
    borderRadius: 10,
    padding: 8,
    position: 'absolute',
    width: "100%",
    zIndex: 999
  },
  item: {
    flexDirection: "row",
    gap: 10,
    padding: 6,
    borderRadius: 10,
  },

  actionButton: {
    backgroundColor: "#00a2e8",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  actionButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 30
  },
  actioButtonText: {
    fontWeight: "700",
    fontSize: 17,
    color: 'white'
  },
  selectedItemsContainer: {
    position: "relative"
  }
});

export default IndustryUpdateOne;