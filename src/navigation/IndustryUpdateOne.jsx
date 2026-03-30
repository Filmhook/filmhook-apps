import React, { useEffect, useState } from 'react';
import { FlatList, Image, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';

import { useNavigation, useRoute } from "@react-navigation/native";

import AsyncStorage from '@react-native-async-storage/async-storage';
import FontAwesome from '@react-native-vector-icons/fontawesome';
import { Alert, KeyboardAvoidingView } from 'react-native';
import { Images } from '../../src/constants/assetsImports';
import PublicAPI from '../api/publicAPI';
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

  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const response = await PublicAPI.post("/industryUser/getDetails", {
          industries: 1
        });
        const industries = response.data.industries.map(industry => ({
          id: industry.industryId,
          name: industry.industryName,
          logo: industry.logo_file_path,
          countryLogo: industry.country_logo_file_path,
          code: industry.code, // Add the code
        }));
        setAllData(industries);
        setData(industries);
      } catch (error) {
        console.error("Error fetching industries:", error);
      }
    };

    fetchIndustries();
  }, []);

  const searchText = (text) => {
    let filteredData = allData.filter((item) => {
      return item.name.toLowerCase().includes(text.toLowerCase());
    });

    if (!text || filteredData.length === 0) {
      setShowSearchBox(false);
      setData(allData); // Reset to full list if search is empty or no results found
    } else {
      setShowSearchBox(true);
      setData(filteredData);
    }
    setSearchValue(text);
  };

  const handleSelect = (item) => {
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

  const handleRemove = (item) => {
    setSelectedItems(selectedItems.filter(selectedItem => selectedItem.id !== item.id));
  };


  const [professionData, setProfessionData] = useState([]);
  const [professionSearchValue, setProfessionSearchValue] = useState('');
  const [professionSelectedItems, setProfessionSelectedItems] = useState([]);

  const [subProfessionData, setSubProfessionData] = useState([]);
  const [subProfessionSearchValue, setSubProfessionSearchValue] = useState('');
  const [subProfessionSelectedItems, setSubProfessionSelectedItems] = useState([]);
  const [originalProfessionData, setOriginalProfessionData] = useState([]);
  const [originalSubProfessionData, setOriginalSubProfessionData] = useState([]);
  const [platformId, setPlatformId] = useState();
  useEffect(() => {
    fetchProfessionData(platformId);
  }, [platformId]);

  const fetchProfessionData = async (platformId) => {

    try {
      const response = await PublicAPI.post('/Film/getProfessionMapList', { platformId: platformId });
      if (response.status === 200) {
        const professions = response.data.professionMapList.map(item => ({
          label: item.professionName,
          value: item.filmProfessionId,
        }));
        setProfessionData(professions);
        setOriginalProfessionData(professions);
      } else {
        console.log('Error fetching dropdown data: Invalid status code', response.status);
      }
    } catch (error) {
      console.log('Error fetching dropdown data:', error);
    }
  };

  const fetchSubProfessionData = async (professionIds) => {
    try {
      const promises = professionIds.map(async (professionId) => {
        const response = await PublicAPI.post('/Film/getProfessionList', {
          filmProfesssionId: professionId,
        });

        if (response.status === 200) {
          return response.data.subProfessions.map(item => ({
            label: item.subProfessionName,
            value: item.subProfessionId,
          }));
        } else {
          return [];
        }
      });

      const subProfessionsArray = await Promise.all(promises);
      const subProfessions = subProfessionsArray.flat();

      setSubProfessionData(subProfessions);
      setOriginalSubProfessionData(subProfessions);

    } catch (error) {
      console.log('Error fetching sub-profession data:', error);
    }
  };
  const searchProfessionData = (text) => {
    // Convert the search text to lowercase for case-insensitive search
    const searchText = text.toLowerCase();

    // Filter the original profession data based on the search text
    const filteredData = originalProfessionData.filter(item =>
      item.label.toLowerCase().includes(searchText)
    );

    // Update the state with the filtered data and the search value
    setProfessionSearchValue(text);
    setProfessionData(text ? filteredData : originalProfessionData);
  };

  const subProfessionSearchText = (text) => {
    const filteredData = originalSubProfessionData.filter(item =>
      item.label.toLowerCase().includes(text.toLowerCase())
    );
    setSubProfessionSearchValue(text);
    setSubProfessionData(text ? filteredData : originalSubProfessionData);
  };

  const handleProfessionSelect = (item) => {
    const isSelected = professionSelectedItems.some(selectedItem => selectedItem.value === item.value);
    let updatedSelectedItems;

    if (!isSelected) {
      updatedSelectedItems = [...professionSelectedItems, item];
    } else {
      updatedSelectedItems = professionSelectedItems.filter(selectedItem => selectedItem.value !== item.value);
    }

    setProfessionSelectedItems(updatedSelectedItems);

    // Fetch sub-professions for all selected professions
    const selectedProfessionIds = updatedSelectedItems.map(selectedItem => selectedItem.value);
    fetchSubProfessionData(selectedProfessionIds);

    setProfessionSearchValue('');
  };

  const handleSubProfessionSelect = (item) => {
    const isSelected = subProfessionSelectedItems.some(selectedItem => selectedItem.value === item.value);
    if (!isSelected) {
      setSubProfessionSelectedItems([...subProfessionSelectedItems, item]);
    } else {
      setSubProfessionSelectedItems(subProfessionSelectedItems.filter(selectedItem => selectedItem.value !== item.value));
    }
    setSubProfessionSearchValue('');
  };

  const handleProfessionRemove = (item) => {
    const updatedSelectedItems = professionSelectedItems.filter(selectedItem => selectedItem.value !== item.value);
    setProfessionSelectedItems(updatedSelectedItems);

    // Update sub-profession data after removing a profession
    const selectedProfessionIds = updatedSelectedItems.map(selectedItem => selectedItem.value);
    fetchSubProfessionData(selectedProfessionIds);

    setSubProfessionSelectedItems([]);
  };

  const handleSubProfessionRemove = (item) => {
    setSubProfessionSelectedItems(subProfessionSelectedItems.filter(selectedItem => selectedItem.value !== item.value));
  };

  const [Platformdata, setPlatformData] = useState([]);
  const [originalPlatformData, setOriginalPlatformData] = useState([]); // New state to store original platform data
  const [PlatformsearchValue, setPlatformSearchValue] = useState('');
  const [PlatformselectedItems, setPlatformSelectedItems] = useState([]);
  const [PlatformshowFullList, setPlatformShowFullList] = useState(false);

  const fetchPlatformData = async () => {
    try {
      const response = await PublicAPI.post("/industryUser/getDetails", {
        platforms: 1
      });

      const platformData = response.data.platform.map(platform => ({
        id: platform.platformId,
        name: platform.platformName,
        logo: platform.logo_file_path,
      }));

      setPlatformData(platformData); // Set the fetched data to state
      setOriginalPlatformData(platformData); // Also store the original data

    } catch (error) {
      console.error("Error fetching platform data:", error);
    }
  };

  useEffect(() => {
    fetchPlatformData();
  }, []);

  const PlatformsearchText = (text) => {
    let PlatformfilteredData = originalPlatformData.filter((item) => {
      return item.name.toLowerCase().includes(text.toLowerCase());
    });

    if (!text || PlatformfilteredData.length === 0) {
      setPlatformShowFullList(false);
    } else {
      setPlatformShowFullList(true);
    }
    setPlatformSearchValue(text);
    setPlatformData(PlatformfilteredData); // Update the filtered list to be displayed
  };

  const PlatformhandleSelect = (item) => {
    const PlatformisSelected = PlatformselectedItems.some(PlatformselectedItem => PlatformselectedItem.id === item.id);
    console.log('PlatformisSelected', PlatformisSelected)
    if (!PlatformisSelected) {
      setPlatformSelectedItems([...PlatformselectedItems, item]);
      setPlatformId(item.id)
    } else {
      setPlatformSelectedItems(PlatformselectedItems.filter(PlatformselectedItem => PlatformselectedItem.id !== item.id));
    }

    setPlatformSearchValue(''); // Clear the search input after selection
    setPlatformData(originalPlatformData); // Reset the data to the original list for the next search
    setPlatformShowFullList(false); // Hide the full list after selection
  };

  console.log('plattttt', platformId)

  const PlatformhandleRemove = (item) => {
    setPlatformSelectedItems(PlatformselectedItems.filter(selectedItem => selectedItem.id !== item.id));

    setPlatformData(originalPlatformData); // Reset the data to the original list
    setPlatformShowFullList(false); // Hide the full list after removal
  };

  const handlepressNav = async () => {
    try {
      const id = await AsyncStorage.getItem('userId');
      console.log(`User Id from IS One ${id}`);

      // Check if any of the required fields are empty
      if (!selectedItems.length || !PlatformselectedItems.length || !professionSelectedItems.length || !subProfessionSelectedItems.length) {
        Alert.alert('Error', 'Please fill in all required fields');
        return;
      }

      // Map profession names
      const mapProfessionName = professionSelectedItems.map(p => {
        const profName = professionData.find(n => n.value === p.value); // Changed to use p.value
        return profName?.label;
      });

      const requestData = {
        userId: parseInt(id),
        industriesName: selectedItems.map(item => item.name), // Extract names only
        platformName: PlatformselectedItems.map(item => item.name), // Extract names only
        professionName: mapProfessionName,
        subProfessionName: subProfessionSelectedItems.map(item => item.label), // Extract labels only
      };

      console.log('Request Data:', requestData); // Log request data for debugging

      const response = await PublicAPI.post('/industryUser/addTemporaryDetails', requestData);

      console.log('Registration successful:', response.data);
      navigation.navigate('IndustryUpdateTwo', { userId });
    } catch (error) {
      console.log('Registration failed:', error.response?.data || error.message);
    }
  };
  const [userType, setUserType] = useState('');

  useEffect(() => {
    const fetchUserType = async () => {
      const storedUserType = await AsyncStorage.getItem('userType');
      if (storedUserType) {
        setUserType(storedUserType);
      }
    };

    fetchUserType();
  }, []);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView>
        <View style={styles.container}>
          <View style={styles.header}>
            <Image
              style={styles.logoicon}
              source={Images.loginfilmhook}
              resizeMode="cover"
            />

            <View style={styles.userTypeRow}>
              <Text style={styles.userTypeText}>{userType}</Text>
            </View>
          </View>

          <View style={styles.inputBox}>
            <TextInput
              onChangeText={searchText}
              value={searchValue}
              placeholder='Search Industry.'
              placeholderTextColor="gray"
              style={styles.input}
            />
          </View>

          <View style={styles.selectedItemsContainer}>
            {selectedItems.map(item => (
              <View key={item.id} style={styles.selectedItem}>
                {/* <Text style={styles.codeone}>{item.code}</Text>
                <Image
                  source={{ uri: item.logo }}
                  style={styles.selectedItemLogo}
                /> */}
                <Text style={styles.selectedItemText}>{item.name}</Text>
                <TouchableOpacity onPress={() => handleRemove(item)} style={styles.removeButton}>
                  <FontAwesome name="close" size={13} color="red" />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {showSearchBox && (
            <View style={styles.dataBox}>
              <FlatList
                data={data}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.item, selectedItems.some(selectedItem => selectedItem.id === item.id) && styles.selected]}
                    onPress={() => handleSelect(item)}
                  >
                    {/* <Text style={styles.code}>{item.code}</Text>

                    <Image
                      source={{ uri: item.logo }}
                      style={styles.logo}
                    /> */}
                    <Text style={styles.itemText}>{item.name}</Text>
                    {/* <Image
                      source={{ uri: item.countryLogo }}
                      style={styles.countryLogo}
                    /> */}
                  </TouchableOpacity>
                )}
              />
            </View>
          )}
          <View style={styles.inputBox}>
            <TextInput
              onChangeText={PlatformsearchText}
              value={PlatformsearchValue}
              placeholder='Search Your Platform...'
              placeholderTextColor="gray"
              style={styles.input}
            />
          </View>
          <View style={styles.selectedItemsContainer}>
            {PlatformselectedItems.map(item => (
              <View key={item.id} style={styles.selectedItem}>
                <Text>{item.name}</Text>
                <TouchableOpacity onPress={() => handleRemove(item)} style={styles.removeButton}>
                  <FontAwesome name="close" size={13} color="red" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
          {PlatformshowFullList && (
            <View style={styles.dataBox}>
              <FlatList
                data={Platformdata}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.item, PlatformselectedItems.some(PlatformselectedItem => PlatformselectedItem.id === item.id) && styles.selected]}
                    onPress={() => PlatformhandleSelect(item)}
                  >
                    <Text>{item.name}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}

          {/* Profession Search Box */}
          <View style={styles.inputBox}>
            <TextInput
              onChangeText={searchProfessionData}
              value={professionSearchValue}
              placeholder="Search Your Profession..."
              placeholderTextColor="gray"
              style={styles.input}
            />
          </View>

          {/* Profession List */}
          {professionSearchValue.length > 0 && (
            <View style={styles.dataBox}>
              <FlatList
                data={professionData}
                keyExtractor={(item) => item.value.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.item,
                      professionSelectedItems.some(selectedItem => selectedItem.value === item.value) && styles.selected,
                    ]}
                    onPress={() => handleProfessionSelect(item)}
                  >
                    <Text>{item.label}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}

          {/* Selected Professions */}
          <View style={styles.selectedItemsContainer}>
            {professionSelectedItems.map(item => (
              <View key={item.value} style={styles.selectedItem}>
                <Text>{item.label}</Text>
                <TouchableOpacity onPress={() => handleRemove(item)} style={styles.removeButton}>
                  <FontAwesome name="close" size={13} color="red" />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* Sub-Profession Search Box */}
          <View style={styles.inputBox}>
            <TextInput
              onChangeText={subProfessionSearchText}
              value={subProfessionSearchValue}
              placeholder="Search Your SubProfession..."
              placeholderTextColor="gray"
              style={styles.input}
              editable={professionSelectedItems.length > 0}
            />
          </View>

          {/* Sub-Profession List */}
          <View style={styles.dataBox}>
            <FlatList
              data={subProfessionData}
              keyExtractor={(item) => item.value.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.item,
                    subProfessionSelectedItems.some(selectedItem => selectedItem.value === item.value) && styles.selected,
                  ]}
                  onPress={() => handleSubProfessionSelect(item)}
                >
                  <Text>{item.label}</Text>
                </TouchableOpacity>
              )}
            />
          </View>

          {/* Selected Sub-Professions */}
          <View style={styles.selectedItemsContainer}>
            {subProfessionSelectedItems.map(item => (
              <View key={item.value} style={styles.selectedItem}>
                <Text>{item.label}</Text>
                <TouchableOpacity onPress={() => handleRemove(item)} style={styles.removeButton}>
                  <FontAwesome name="close" size={13} color="red" />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          <View style={styles.actionButtonRow}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Text style={styles.actionButtonText}>Back</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handlepressNav} style={styles.nextButton}>
              <Text style={styles.actionButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    width: "100%",
    alignItems: "center",
    marginBottom: 10
  },
  logoicon: {
    height: responsiveHeight(17),
    width: responsiveWidth(87),
  },
  userTypeRow: {
    width: "100%",
    alignItems: "flex-end",
    marginTop: -20,
    paddingRight: 20,
  },
  userTypeText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: "600",
    color: "#00a2e8",
  },
  inputBox: {
    width: '90%',
    height: responsiveHeight(5),
    borderRadius: 5,
    justifyContent: 'center',
    paddingHorizontal: 12,
    backgroundColor: '#F9F9F9',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  input: {
    borderColor: '#ccc',
    padding: 6,
    color: 'black',
  },
  dataBox: {
    width: '80%',
    // borderWidth: 1,
    // borderColor: '#ccc',
    padding: 10,
    maxHeight: 200,
    overflow: 'scroll',
  },

  selectedItemsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
    justifyContent: 'center',
    borderRadius: 5
  },
  selectedItem: {
    backgroundColor: '#afb1b9',
    padding: 5,
    margin: 5,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10
  },
  removeButton: {
    marginLeft: 10,
    position: "absolute",
    right: 0,
    top: 0,
  },

  item: {
    padding: 5,
    borderBottomColor: '#ccc',
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',

  },

  itemText: {
    flex: 1,
  },
  selected: {
    backgroundColor: 'lightblue',
  },
  backButton: {
    backgroundColor: 'black',
    borderRadius: responsiveWidth(1),
    // justifyContent: 'center',
    // alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 4,
  },
  nextButton: {
    backgroundColor: '#07a4f5',
    borderRadius: responsiveWidth(1),
    // justifyContent: 'center',
    // alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 5,
  },
  actionButtonRow: {
    flexDirection: 'row',
    columnGap: responsiveWidth(40),
    justifyContent: "space-between"
  },
  actionButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: responsiveFontSize(1.8),
  },
  selectedItemText: {
    fontSize: 14
  }
},
);

export default IndustryUpdateOne;

