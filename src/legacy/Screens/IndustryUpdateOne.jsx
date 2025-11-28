import React, { useEffect, useState } from 'react';
import {
  View,
  TextInput,
  FlatList,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  Image,
  Platform,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';

import { useNavigation, useRoute } from '@react-navigation/native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import PublicAPI from '../api/publicAPI';
import { Images } from '../../src/constants/assetsImports';
import { KeyboardAvoidingView } from 'react-native';

const IndustryUpdateOne = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { userId } = route.params || {};

  console.log('Received userId:', userId);
  const [allData, setAllData] = useState([]); // Store the original data
  const [data, setData] = useState([]); // Store the data to be displayed (filtered or full)
  const [searchValue, setSearchValue] = useState('');
  const [showSearchBox, setShowSearchBox] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);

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
          code: industry.code, // Add the code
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
      setData(allData); // Reset to full list if search is empty or no results found
    } else {
      setShowSearchBox(true);
      setData(filteredData); // Show filtered list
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
    setSearchValue(''); // Clear search input after selection
    setData(allData); // Reset to full list after selection
  };

  const handleRemove = item => {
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

  const fetchProfessionData = async platformId => {
    try {
      const response = await PublicAPI.post('/Film/getProfessionMapList', {
        platformId: platformId,
      });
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

  const fetchSubProfessionData = async professionIds => {
    try {
      const promises = professionIds.map(async professionId => {
        const response = await PublicAPI.post('/Film/getProfessionList', {
          filmProfesssionId: professionId,
        });
        if (response.status === 200) {
          return response.data.subProfessionName.map(name => ({
            label: name,
            value: `${professionId}_${name}`, // Unique value for each sub-profession
          }));
        } else {
          console.log('Error fetching sub-profession data: Invalid status code', response.status);
          return [];
        }
      });

      const subProfessionsArray = await Promise.all(promises);
      const subProfessions = subProfessionsArray.flat(); // Flatten the array of arrays
      setSubProfessionData(subProfessions);
      setOriginalSubProfessionData(subProfessions);
    } catch (error) {
      console.log('Error fetching sub-profession data:', error);
    }
  };

  const searchProfessionData = text => {
    // Convert the search text to lowercase for case-insensitive search
    const searchText = text.toLowerCase();

    // Filter the original profession data based on the search text
    const filteredData = originalProfessionData.filter(item =>
      item.label.toLowerCase().includes(searchText),
    );

    // Update the state with the filtered data and the search value
    setProfessionSearchValue(text);
    setProfessionData(text ? filteredData : originalProfessionData);
  };

  const subProfessionSearchText = text => {
    const filteredData = originalSubProfessionData.filter(item =>
      item.label.toLowerCase().includes(text.toLowerCase()),
    );
    setSubProfessionSearchValue(text);
    setSubProfessionData(text ? filteredData : originalSubProfessionData);
  };

  const handleProfessionSelect = item => {
    const isSelected = professionSelectedItems.some(
      selectedItem => selectedItem.value === item.value,
    );
    let updatedSelectedItems;

    if (!isSelected) {
      updatedSelectedItems = [...professionSelectedItems, item];
    } else {
      updatedSelectedItems = professionSelectedItems.filter(
        selectedItem => selectedItem.value !== item.value,
      );
    }

    setProfessionSelectedItems(updatedSelectedItems);

    // Fetch sub-professions for all selected professions
    const selectedProfessionIds = updatedSelectedItems.map(selectedItem => selectedItem.value);
    fetchSubProfessionData(selectedProfessionIds);

    setProfessionSearchValue('');
  };

  const handleSubProfessionSelect = item => {
    const isSelected = subProfessionSelectedItems.some(
      selectedItem => selectedItem.value === item.value,
    );
    if (!isSelected) {
      setSubProfessionSelectedItems([...subProfessionSelectedItems, item]);
    } else {
      setSubProfessionSelectedItems(
        subProfessionSelectedItems.filter(selectedItem => selectedItem.value !== item.value),
      );
    }
    setSubProfessionSearchValue('');
  };

  const handleProfessionRemove = item => {
    const updatedSelectedItems = professionSelectedItems.filter(
      selectedItem => selectedItem.value !== item.value,
    );
    setProfessionSelectedItems(updatedSelectedItems);

    // Update sub-profession data after removing a profession
    const selectedProfessionIds = updatedSelectedItems.map(selectedItem => selectedItem.value);
    fetchSubProfessionData(selectedProfessionIds);

    setSubProfessionSelectedItems([]);
  };

  const handleSubProfessionRemove = item => {
    setSubProfessionSelectedItems(
      subProfessionSelectedItems.filter(selectedItem => selectedItem.value !== item.value),
    );
  };

  const [Platformdata, setPlatformData] = useState([]);
  const [originalPlatformData, setOriginalPlatformData] = useState([]); // New state to store original platform data
  const [PlatformsearchValue, setPlatformSearchValue] = useState('');
  const [PlatformselectedItems, setPlatformSelectedItems] = useState([]);
  const [PlatformshowFullList, setPlatformShowFullList] = useState(false);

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

      setPlatformData(platformData); // Set the fetched data to state
      setOriginalPlatformData(platformData); // Also store the original data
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
    setPlatformData(PlatformfilteredData); // Update the filtered list to be displayed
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

    setPlatformSearchValue(''); // Clear the search input after selection
    setPlatformData(originalPlatformData); // Reset the data to the original list for the next search
    setPlatformShowFullList(false); // Hide the full list after selection
  };

  console.log('plattttt', platformId);

  const PlatformhandleRemove = item => {
    setPlatformSelectedItems(
      PlatformselectedItems.filter(selectedItem => selectedItem.id !== item.id),
    );

    setPlatformData(originalPlatformData); // Reset the data to the original list
    setPlatformShowFullList(false); // Hide the full list after removal
  };

  const handlepressNav = async () => {
    try {
      const id = await AsyncStorage.getItem('userId');
      console.log(`User Id from IS One ${id}`);

      // Check if any of the required fields are empty
      if (
        !selectedItems.length ||
        !PlatformselectedItems.length ||
        !professionSelectedItems.length ||
        !subProfessionSelectedItems.length
      ) {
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

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView>
        <View style={styles.container}>
          <View
            style={{
              height: responsiveHeight(14),
              width: responsiveWidth(89),
              marginBottom: responsiveHeight(2),
              flexDirection: 'row',
              position: 'relative',
            }}
          >
            <Image
              style={{
                height: responsiveHeight(15.2),
                width: responsiveWidth(30),
                alignSelf: 'center',
              }}
              source={Images.FH_logos}
              resizeMode="stretch"
            />
            <Image
              style={{
                height: responsiveHeight(6.2),
                width: responsiveWidth(65),
                position: 'absolute',
                left: responsiveWidth(15),
                top: responsiveHeight(8),
              }}
              source={Images.Film_hook_name}
              resizeMode="stretch"
            />
            <Text
              style={{
                color: 'blue',
                fontWeight: 'bold',
                position: 'absolute',
                left: responsiveWidth(60),
                top: responsiveHeight(14),
              }}
            >
              {' '}
              Industry User
            </Text>
          </View>

          <View style={styles.searchBox}>
            <ImageBackground
              style={styles.inputContainernew}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <TextInput
                onChangeText={searchText}
                value={searchValue}
                placeholder="Search Your Industrie."
                placeholderTextColor="gray"
                style={styles.input}
              />
            </ImageBackground>
          </View>

          <View style={styles.selectedItemsContainer}>
            {selectedItems.map(item => (
              <View key={item.id} style={styles.selectedItem}>
                <Text style={styles.codeone}>{item.code}</Text>
                <Image
                  source={{ uri: item.logo }}
                  style={styles.selectedItemLogo} // Style for the logo
                />
                <Text style={styles.selectedItemText}>{item.name}</Text>
                <Image source={{ uri: item.countryLogo }} style={styles.countryLogoOne} />
                <TouchableOpacity onPress={() => handleRemove(item)} style={styles.removeButton}>
                  <Text style={styles.removeButtonText}>X</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {showSearchBox && (
            <View style={styles.dataBox}>
              <FlatList
                data={data}
                keyExtractor={item => item.id.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.item,
                      selectedItems.some(selectedItem => selectedItem.id === item.id) &&
                        styles.selected,
                    ]}
                    onPress={() => handleSelect(item)}
                  >
                    {/* Display code text in front of the logo */}
                    <Text style={styles.code}>{item.code}</Text>

                    <Image
                      source={{ uri: item.logo }} // Industry logo
                      style={styles.logo}
                    />
                    <Text style={styles.itemText}>{item.name}</Text>
                    {/* Country logo on the right */}
                    <Image source={{ uri: item.countryLogo }} style={styles.countryLogo} />
                  </TouchableOpacity>
                )}
              />
            </View>
          )}
          <View style={styles.searchBox}>
            <ImageBackground
              style={styles.inputContainernew}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <TextInput
                onChangeText={PlatformsearchText}
                value={PlatformsearchValue}
                placeholder="Search Your Platform..."
                placeholderTextColor="gray"
                style={styles.input}
              />
            </ImageBackground>
          </View>
          <View style={styles.selectedItemsContainer}>
            {PlatformselectedItems.map(item => (
              <View key={item.id} style={styles.selectedItem}>
                <Text>{item.name}</Text>
                <TouchableOpacity
                  onPress={() => PlatformhandleRemove(item)}
                  style={styles.removeButton}
                >
                  <Text style={styles.removeButtonText}>X</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
          {PlatformshowFullList && (
            <View style={styles.dataBox}>
              <FlatList
                data={Platformdata}
                keyExtractor={item => item.id.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.item,
                      PlatformselectedItems.some(
                        PlatformselectedItem => PlatformselectedItem.id === item.id,
                      ) && styles.selected,
                    ]}
                    onPress={() => PlatformhandleSelect(item)}
                  >
                    <Text>{item.name}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}

          {/* Profession Search Box */}
          <View style={styles.searchBox}>
            <ImageBackground
              style={styles.inputContainernew}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <TextInput
                onChangeText={searchProfessionData}
                value={professionSearchValue}
                placeholder="Search Your Profession..."
                placeholderTextColor="gray"
                style={styles.input}
              />
            </ImageBackground>
          </View>

          {/* Profession List */}
          {professionSearchValue.length > 0 && (
            <View style={styles.dataBox}>
              <FlatList
                data={professionData}
                keyExtractor={item => item.value.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.item,
                      professionSelectedItems.some(
                        selectedItem => selectedItem.value === item.value,
                      ) && styles.selected,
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
                <TouchableOpacity
                  onPress={() => handleProfessionRemove(item)}
                  style={styles.removeButton}
                >
                  <Text style={styles.removeButtonText}>X</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* Sub-Profession Search Box */}
          <View style={styles.searchBox}>
            <ImageBackground
              style={styles.inputContainernew}
              source={Images.Medium_B_User_Profile}
              resizeMode="stretch"
            >
              <TextInput
                onChangeText={subProfessionSearchText}
                value={subProfessionSearchValue}
                placeholder="Search Your SubProfession..."
                placeholderTextColor="gray"
                style={styles.input}
                editable={professionSelectedItems.length > 0} // Only editable if a profession is selected
              />
            </ImageBackground>
          </View>

          {/* Sub-Profession List */}
          <View style={styles.dataBox}>
            <FlatList
              data={subProfessionData}
              keyExtractor={item => item.value.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.item,
                    subProfessionSelectedItems.some(
                      selectedItem => selectedItem.value === item.value,
                    ) && styles.selected,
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
                <TouchableOpacity
                  onPress={() => handleSubProfessionRemove(item)}
                  style={styles.removeButton}
                >
                  <Text style={styles.removeButtonText}>X</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>

          <View style={{ flexDirection: 'row', columnGap: responsiveWidth(18) }}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Text style={{ color: 'white', fontWeight: 'bold', fontSize: responsiveFontSize(2) }}>
                Back
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handlepressNav} style={styles.nextButton}>
              <Text style={{ color: 'white', fontWeight: 'bold', fontSize: responsiveFontSize(2) }}>
                Confirm
              </Text>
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
    marginTop: responsiveHeight(5),
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  searchBox: {
    width: '100%',
    marginBottom: 10,
    padding: 5,
    // right:responsiveWidth(16)
  },

  inputContainernew: {
    width: '100%',
    marginBottom: 10,
    padding: 5,
    height: responsiveHeight(8),
  },
  input: {
    borderColor: '#ccc',
    padding: 10,
    top: responsiveHeight(0.6),
    color: 'black',
  },
  dataBox: {
    width: '80%',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    maxHeight: 200,
    overflow: 'scroll',
  },

  selectedItemsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
    justifyContent: 'center',
  },
  selectedItem: {
    backgroundColor: 'lightblue',
    padding: 10,
    margin: 5,
    borderRadius: 20, // Rounded corners
    flexDirection: 'row',
    alignItems: 'center', // Align text and X button vertically
  },
  removeButton: {
    marginLeft: 10,
    backgroundColor: 'red',
    borderRadius: 10,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  removeButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  selectedItemLogo: {
    width: 40,
    height: 40,
    marginRight: 10,
    borderRadius: 20, // Rounded logo
  },

  item: {
    padding: 5,
    borderBottomColor: '#ccc',
    borderBottomWidth: 1,
    flexDirection: 'row', // Add flexDirection to align logo and text
    alignItems: 'center', // Center align logo and text vertically
  },
  logo: {
    width: 40, // Width of the logo image
    height: 20, // Height of the logo image
    marginRight: 10, // Space between the logo and the text
  },
  countryLogo: {
    width: 40, // Country logo smaller than industry logo
    height: 40, // Country logo height
    borderRadius: 2, // Make the country logo circular
    marginLeft: 'auto', // Align to the right side
  },
  countryLogoOne: {
    width: 20, // Country logo smaller than industry logo
    height: 20, // Country logo height
    borderRadius: 2, // Make the country logo circular
    marginLeft: 3, // Align to the right side
  },
  code: {
    fontSize: 12, // Adjust as per your design
    fontWeight: 'bold',
    marginRight: 10, // Space between the code and the logo
    position: 'absolute',
    top: responsiveHeight(4),
    left: responsiveWidth(4),
    color: 'white',
    backgroundColor: 'blue',
    borderRadius: responsiveHeight(0.4),
  },
  codeone: {
    fontSize: 12, // Adjust as per your design
    fontWeight: 'bold',
    marginRight: 10, // Space between the code and the logo
    position: 'absolute',
    top: responsiveHeight(4),
    left: responsiveWidth(5.3),
    color: 'white',
    backgroundColor: 'blue',
    borderRadius: responsiveHeight(0.4),
  },
  itemText: {
    flex: 1, // Take up remaininhg space between logos
  },
  selected: {
    backgroundColor: 'lightblue',
  },
  backButton: {
    backgroundColor: 'black',
    // padding: responsiveWidth(2.5),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    // alignSelf: 'center',
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    borderWidth: responsiveWidth(0.6),
    borderColor: 'black',
  },
  nextButton: {
    backgroundColor: '#616161',
    // padding: responsiveWidth(2.5),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    // alignSelf: 'center',
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    //bottom: responsiveHeight(1.5)
    borderWidth: responsiveWidth(0.6),
    borderColor: 'black',
  },
});

export default IndustryUpdateOne;

// import React, { useState } from 'react';
// import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, ImageBackground, ScrollView } from 'react-native';
// import { responsiveHeight } from 'react-native-responsive-dimensions';

// const Industry_S_One = () => {
//   const initialData = [
//     { id: 1, name: 'TOLLYWOOD' },
//     { id: 2, name: 'BHOJIWOOD' },
//     { id: 3, name: 'KANADAGA' },
//     // ... (other items)
//   ];

//   const PlatformData = [
//     { id: 1, name: 'MOVIES' },
//     { id: 2, name: 'TV DRAMA SHOWS' },
//     { id: 3, name: 'WEB SERIES' },
//     { id: 4, name: 'DOCUMENTARIES' },
//     { id: 5, name: 'NEWS REPORTER' },
//     { id: 6, name: 'ADS INDUSTRY' },
//     { id: 7, name: 'MODELING INDUSTRY' },
//   ];

//   const [data, setData] = useState(initialData);
//   const [searchValue, setSearchValue] = useState('');
//   const [showSearchBox, setShowSearchBox] = useState(false);
//   const [selectedItems, setSelectedItems] = useState([]);

//   const [Platformdata, setPlatformData] = useState(PlatformData);
//   const [PlatformsearchValue, setPlatformSearchValue] = useState('');
//   const [PlatformshowFullList, setPlatformShowFullList] = useState(false);
//   const [PlatformselectedItems, setPlatformSelectedItems] = useState([]);

//   const searchText = (text) => {
//     let filteredData = initialData.filter((item) => {
//       return item.name.toLowerCase().includes(text.toLowerCase());
//     });

//     if (!text || text === '' || filteredData.length === 0) {
//       setShowSearchBox(false);
//       setData(initialData);
//     } else {
//       setShowSearchBox(true);
//       setData(filteredData);
//     }
//     setSearchValue(text);
//   };

//   const handleSelect = (item) => {
//     const isSelected = selectedItems.some(selectedItem => selectedItem.id === item.id);
//     if (!isSelected) {
//       setSelectedItems([...selectedItems, item]);
//     } else {
//       setSelectedItems(selectedItems.filter(selectedItem => selectedItem.id !== item.id));
//     }
//   };

//   const handleRemove = (item) => {
//     setSelectedItems(selectedItems.filter(selectedItem => selectedItem.id !== item.id));
//   };

//   const PlatformsearchText = (text) => {
//     let filteredData = PlatformData.filter((item) => {
//       return item.name.toLowerCase().includes(text.toLowerCase());
//     });

//     setPlatformShowFullList(true);
//     if (!text || text === '' || filteredData.length === 0) {
//       setPlatformData(PlatformData);
//     } else {
//       setPlatformData(filteredData);
//     }
//     setPlatformSearchValue(text);
//   };

//   const PlatformhandleSelect = (item) => {
//     const isSelected = PlatformselectedItems.some(selectedItem => selectedItem.id === item.id);
//     if (!isSelected) {
//       setPlatformSelectedItems([...PlatformselectedItems, item]);
//     } else {
//       setPlatformSelectedItems(PlatformselectedItems.filter(selectedItem => selectedItem.id !== item.id));
//     }
//   };

//   const PlatformhandleRemove = (item) => {
//     setPlatformSelectedItems(PlatformselectedItems.filter(selectedItem => selectedItem.id !== item.id));
//   };

//   return (
//     <ScrollView>
//       <View style={styles.searchBox}>
//         <ImageBackground
//           style={styles.inputContainernew}
//           source={require('../Assets/Login_page/Medium_B_User_Profile.png')}
//           resizeMode="stretch"
//         >
//           <TextInput
//             onChangeText={searchText}
//             value={searchValue}
//             placeholder='Search Your Industries...'
//             style={styles.input}
//           />
//         </ImageBackground>
//       </View>

//       <View style={styles.selectedItemsContainer}>
//         {selectedItems.map(item => (
//           <View key={item.id} style={styles.selectedItem}>
//             <Text>{item.name}</Text>
//             <TouchableOpacity onPress={() => handleRemove(item)} style={styles.removeButton}>
//               <Text style={styles.removeButtonText}>X</Text>
//             </TouchableOpacity>
//           </View>
//         ))}
//       </View>

//       {showSearchBox && (
//         <View style={styles.dataBox}>
//           <FlatList
//             data={data}
//             keyExtractor={(item) => item.id.toString()}
//             renderItem={({ item }) => (
//               <TouchableOpacity
//                 style={[styles.item, selectedItems.some(selectedItem => selectedItem.id === item.id) && styles.selected]}
//                 onPress={() => handleSelect(item)}
//               >
//                 <Text>{item.name}</Text>
//               </TouchableOpacity>
//             )}
//           />
//         </View>
//       )}

//       <View style={styles.searchBox}>
//         <ImageBackground
//           style={styles.inputContainernew}
//           source={require('../Assets/Login_page/Medium_B_User_Profile.png')}
//           resizeMode="stretch"
//         >
//           <TextInput
//             onChangeText={PlatformsearchText}
//             value={PlatformsearchValue}
//             placeholder='Search Your Platform...'
//             style={styles.input}
//           />
//         </ImageBackground>
//       </View>

//       {PlatformshowFullList && (
//         <ScrollView style={styles.dataBox2}>
//           <FlatList
//             data={Platformdata}
//             keyExtractor={(item) => item.id.toString()}
//             renderItem={({ item }) => (
//               <TouchableOpacity
//                 style={[
//                   styles.item,
//                   PlatformselectedItems.some((selectedItem) => selectedItem.id === item.id) && styles.selectedItem,
//                 ]}
//                 onPress={() => PlatformhandleSelect(item)}
//               >
//                 <Text>{item.name}</Text>
//               </TouchableOpacity>
//             )}
//           />
//         </ScrollView>
//       )}

//       {PlatformselectedItems.length > 0 && (
//         <View style={styles.selectedItemsContainer}>
//           {PlatformselectedItems.map((item) => (
//             <TouchableOpacity key={item.id} onPress={() => PlatformhandleRemove(item)} style={styles.selectedItem}>
//               <Text>{item.name}</Text>
//             </TouchableOpacity>
//           ))}
//         </View>
//       )}
//     </ScrollView>
//   );
// };

// const styles = StyleSheet.create({
//   searchBox: {
//     width: '100%',
//     marginBottom: 10,
//     padding: 5,
//   },
//   inputContainernew: {
//     width: '100%',
//     marginBottom: 10,
//     padding: 5,
//     height: responsiveHeight(8),
//   },
//   input: {
//     borderColor: '#ccc',
//     padding: 10,
//     top: responsiveHeight(0.6),
//   },
//   selectedItemsContainer: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     marginBottom: 10,
//     justifyContent: 'center',
//   },
//   selectedItem: {
//     backgroundColor: 'lightblue',
//     padding: 10,
//     margin: 5,
//     borderRadius: 20,
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   removeButton: {
//     marginLeft: 10,
//     backgroundColor: 'red',
//     borderRadius: 10,
//     paddingHorizontal: 5,
//     paddingVertical: 2,
//   },
//   removeButtonText: {
//     color: 'white',
//     fontWeight: 'bold',
//   },
//   dataBox: {
//     width: '80%',
//     borderWidth: 1,
//     borderColor: '#ccc',
//     padding: 10,
//     maxHeight: 200,
//     overflow: 'scroll',
//   },
//   dataBox2: {
//     width: '80%',
//     borderWidth: 1,
//     borderColor: '#ccc',
//     padding: 10,
//     maxHeight: 200,
//     overflow: 'scroll',
//   },
//   item: {
//     padding: 5,
//     borderBottomColor: '#ccc',
//     borderBottomWidth: 1,
//   },
//   selected: {
//     backgroundColor: 'lightblue',
//   },
// });

// export default Industry_S_One;
