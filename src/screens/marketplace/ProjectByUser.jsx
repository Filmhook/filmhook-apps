import React, { useEffect, useState } from 'react';
import {
  Image,
  ImageBackground,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';

import FastImage from '@d11/react-native-fast-image';
// import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';
import { useNavigation } from '@react-navigation/native';
import { ScrollView } from 'react-native';
// import { launchImageLibrary } from 'react-native-image-picker';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';

const ProjectByUser = ({ route }) => {
  const { userId, userName } = route.params;
  console.log('usercheck', userName, userId);

  const [platformData, setPlatformData] = useState([]);
  const [expanded, setExpanded] = useState(true);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  const [filmCountInput, setFilmCountInput] = useState('');
  const [netWorthInput, setNetWorthInput] = useState('');
  const [dailySalaryInput, setDailySalaryInput] = useState('');
  const [, setSelectedImage] = useState(null);
  const [, setModalVisible] = useState(false);
  // const [currentTitle, setCurrentTitle] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const [editingPlatformId, setEditingPlatformId] = useState(null);
  const [isModalVisibleExp, setModalVisibleExp] = useState(false);
  const [startYear, setStartYear] = useState('');
  const [endYear, setEndYear] = useState('');
  const [currentSubProfessionId, setCurrentSubProfessionId] = useState(null);
  const [subProfessions, setSubProfessions] = useState([]);

  const years = Array.from(new Array(124), (val, index) => 1900 + index).concat('Present');

  const toggleModal = subProfessionId => {
    const subProfession = subProfessions.find(sp => sp.subProfessionId === subProfessionId);
    if (subProfession) {
      setStartYear(subProfession.startingYear);
      setEndYear(subProfession.endingYear);
    }
    setCurrentSubProfessionId(subProfessionId);
    setModalVisibleExp(true);
  };

  const saveYearSelection = () => {
    updateSubProfessionYears(currentSubProfessionId, startYear, endYear);
    setModalVisibleExp(false);
  };

  // const toggleEditMode = platformId => {
  //   setIsEditing(true);
  //   if (platformId === editingPlatformId) {
  //     handleSave();
  //     setEditingPlatformId(null);
  //   } else {
  //     setEditingPlatformId(platformId);
  //     const platform = platformData.find(platform => platform.platformPermanentId === platformId);
  //     if (platform) {
  //       setFilmCountInput(platform.filmCount.toString());
  //       setNetWorthInput(platform.netWorth.toString());
  //       setDailySalaryInput(platform.dailySalary.toString());
  //       setSubProfessions(platform.professions.flatMap(profession => profession.subProfessions));
  //     }
  //   }
  // };

  // const handleSave = async () => {
  //   setIsEditing(false);
  //   try {
  //     const platform = platformData.find(
  //       platform => platform.platformPermanentId === editingPlatformId,
  //     );
  //     if (!platform) {
  //       console.log('Platform not found for editing.');
  //       return;
  //     }

  //     const response = await privateAPI.post('industryUser/updateIndustryUserPermanentDetails', {
  //       platformPermanentId: editingPlatformId,
  //       filmCount: filmCountInput,
  //       netWorth: netWorthInput,
  //       dailySalary: dailySalaryInput,
  //       subProfession: subProfessions.map(subProf => ({
  //         subProfessionId: subProf.subProfessionId,
  //         startingYear: subProf.startingYear,
  //         endingYear: subProf.endingYear,
  //       })),
  //     });

  //     Alert.alert('Update', `${platform.platformName} Updated`);

  //     console.log('Platform details updated successfully:', response.data);

  //     setFilmCountInput('');
  //     setNetWorthInput('');
  //     setDailySalaryInput('');
  //     setEditingPlatformId(null);

  //     setPlatformData(prevState =>
  //       prevState.map(p => {
  //         if (p.platformPermanentId === editingPlatformId) {
  //           return {
  //             ...p,
  //             filmCount: filmCountInput.toString(),
  //             netWorth: netWorthInput.toString(),
  //             dailySalary: dailySalaryInput.toString(),
  //             professions: p.professions.map(profession => ({
  //               ...profession,
  //               subProfessions: profession.subProfessions.map(subProf => {
  //                 const updatedSubProf = subProfessions.find(
  //                   sp => sp.subProfessionId === subProf.subProfessionId,
  //                 );
  //                 return updatedSubProf || subProf;
  //               }),
  //             })),
  //           };
  //         }
  //         return p;
  //       }),
  //     );
  //   } catch (error) {
  //     console.log('Error updating platform details:', error);
  //   }
  // };

  const updateSubProfessionYears = (subProfessionId, startYear, endYear) => {
    setSubProfessions(prev =>
      prev.map(subProf =>
        subProf.subProfessionId === subProfessionId
          ? { ...subProf, startingYear: startYear, endingYear: endYear }
          : subProf,
      ),
    );
  };

  // State to track the platform being edited
  // const [projectPlatformId, setProjectPlatformId] = useState(null);
  // const [openingImagePicker, setOpeningImagePicker] = useState(false);

  // const project = platformId => {
  //   console.log('platformId', platformId);
  //   if (platformId === projectPlatformId) {
  //     // Save changes and exit edit mode
  //     openImagePicker(platformId);
  //     setProjectPlatformId(null);
  //   } else {
  //     // Enter edit mode for the selected platform
  //     setProjectPlatformId(platformId);
  //   }
  // };

  useEffect(() => {
    const fetchData = async () => {
      try {
        //  const userId = await AsyncStorage.getItem('userId');
        console.log('check userid', userId);
        const response = await privateAPI.post(
          `industryUser/getIndustryUserPermanentDetails?userId=${userId}`,
          {},
        );
        setPlatformData(response.data);
        setLoading(false);
      } catch (error) {
        console.log('Error fetching data:', error);
        setLoading(false);
      }
    };

    fetchData();
  });

  // const [, setPlatformId] = useState(null);

  // const openImagePicker = id => {
  //   setPlatformId(id);
  //   const options = {
  //     mediaType: 'photo',
  //     includeBase64: false,
  //     maxHeight: 300,
  //     maxWidth: 300,
  //   };

  //   launchImageLibrary(options, response => {
  //     if (response.didCancel) {
  //       console.log('User cancelled image picker');
  //     } else if (response.errorCode) {
  //       console.log('Image picker error: ', response.errorMessage);
  //     } else {
  //       const selectedImage = response.assets[0];
  //       setSelectedImage(selectedImage);
  //       setModalVisible(true); // Show the modal to enter description
  //     }
  //   });
  // };

  // const uploadImage = async () => {
  //   if (!selectedImage) {
  //     Alert.alert('No image selected', 'Please select an image first.');
  //     return;
  //   }
  //   if (!description.trim()) {
  //     Alert.alert('No description', 'Please enter a description.');
  //     return;
  //   }

  //   try {
  //     const userId = await AsyncStorage.getItem('userId');
  //     const jwt = await AsyncStorage.getItem('jwt');

  //     const formData = new FormData();
  //     formData.append('userId', userId);
  //     formData.append('platformPermanentId', platformId); // Replace with actual platform ID
  //     formData.append('fileInputWebModel.description', description);

  //     const imageUriParts = selectedImage.uri.split('.');
  //     const fileType = imageUriParts[imageUriParts.length - 1];
  //     formData.append('fileInputWebModel.files[0]', {
  //       uri: selectedImage.uri,
  //       name: `image.${fileType}`,
  //       type: `image/${fileType}`,
  //     });

  //     const response = await privateAPI.post('IndustryUser/project/saveProjectFiles', formData, {
  //       headers: {
  //         'Content-Type': 'multipart/form-data',
  //       },
  //     });

  //     if (response.data.status === 1) {
  //       Alert.alert('Success', 'Image uploaded successfully.');
  //     } else {
  //       Alert.alert('Upload failed', `Server returned status: ${response.data.status}`);
  //     }
  //   } catch (error) {
  //     console.log('Failed to upload image:', error);
  //     Alert.alert('Error', 'Failed to upload image. Please try again.');
  //   }

  //   // Reset state
  //   setSelectedImage(null);
  //   setDescription('');
  //   setModalVisible(false);
  // };

  // Render JSX based on fetched data
  return (
    <View style={styles.containers}>
      <View style={styles.bio_title}>
        {/* <TouchableOpacity style={styles.bio_title_touchable} onPress={toggleExpanded}>
          <Text style={styles.bio_title_text}>PROFESSION</Text>
          <View style={styles.downArrowContainer}>
            <Image
              source={Images.down_arrow}
              style={styles.downArrow}
            />
          </View>
        </TouchableOpacity> */}
        <Text style={styles.bio_title_text}>Project by {userName}</Text>
      </View>

      {expanded && (
        <ScrollView style={{ width: responsiveWidth(100) }}>
          {isEditing && (
            <TouchableOpacity
              onPress={() => navigation.navigate('IndustryUpdateOne')}
              style={styles.addIndustryContainer}
            >
              <Text
                style={styles.addIndustryText}
              >
                Add Industry
              </Text>
            </TouchableOpacity>
          )}
          {loading ? (
            <Text style={styles.loadingText}>Loading...</Text>
          ) : (
            platformData.map((platform, index) => (
              <View key={index} style={styles.platformContainer}>
                {/* <View style={{ width: responsiveWidth(96) }}>
                  {editingPlatformId === platform.platformPermanentId ? (
                    <TouchableOpacity onPress={() => toggleEditMode(platform.platformPermanentId, platform.platformName)}>
                      <Text style={styles.editButton}>Save</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity onPress={() => toggleEditMode(platform.platformPermanentId)}>
                      <Text style={styles.editButton}>Edit</Text>
                    </TouchableOpacity>
                  )}
                </View> */}

                <View
                  style={styles.bigContainer}
                >
                  <View
                    style={styles.containerWrapper}
                  >
                    <ImageBackground
                      style={styles.image}
                      source={Images.Medium_B_User_Profile}
                      resizeMode="stretch"
                    >
                      <View
                        style={{
                          width: responsiveWidth(21),
                          height: responsiveHeight(6.5),
                          right: responsiveWidth(2),
                          margin: responsiveWidth(1),
                        }}
                      >
                        <FastImage
                          source={{ uri: platform.platformImage }}
                          style={styles.fastImg}
                          resizeMode="stretch"
                        />
                      </View>

                      <Text style={[styles.platformName, styles.border]}>
                        {platform.platformName}
                      </Text>
                    </ImageBackground>
                  </View>
                  <View style={{ width: responsiveWidth(58) }}>
                    <View style={styles.industriesContainer}>
                      {platform.industries.map((industry, index) => (
                        <ImageBackground
                          key={index}
                          style={styles.image2} e
                          source={Images.Medium_B_User_Profile}
                          resizeMode="stretch"
                        >
                          <View
                            style={{
                              width: responsiveWidth(9),
                              height: responsiveHeight(5),
                              right: responsiveWidth(2),
                            }}
                          >
                            <FastImage
                              source={{ uri: industry.imageURL }}
                              style={styles.fastImg2}
                              resizeMode="stretch"
                            />
                          </View>
                          <View style={{ width: responsiveWidth(29) }}>
                            <Text style={styles.industry}>{industry.industryName}</Text>
                          </View>
                        </ImageBackground>
                      ))}
                    </View>
                    <View style={styles.professionsContainer}>
                      {platform.professions.map((profession, index) => (
                        <View key={index} style={styles.professionContainer}>
                          <ImageBackground
                            style={styles.image2}
                            source={Images.Medium_B_User_Profile}
                            resizeMode="stretch"
                          >
                            <View
                              style={{
                                width: responsiveWidth(9),
                                height: responsiveHeight(5),
                                right: responsiveWidth(2),
                              }}
                            >
                              <Image
                                source={{ uri: profession.professionIcon }}
                                style={styles.fastImg}
                                resizeMode="stretch"
                              />
                            </View>
                            <View style={{ width: responsiveWidth(29) }}>
                              <Text style={styles.profession}>{profession.professionName}</Text>
                            </View>
                          </ImageBackground>
                          {profession.subProfessions.map((subProfession, subIndex) => (
                            <View
                              style={styles.subProfessionBox}
                            >
                              <ImageBackground
                                key={subIndex}
                                style={styles.subProfessionImg}
                                source={Images.Medium_B_User_Profile}
                                resizeMode="stretch"
                              >
                                <Text style={styles.subProfession}>
                                  {subProfession.subProfessionName}{' '}
                                </Text>
                              </ImageBackground>

                              {editingPlatformId === platform.platformPermanentId ? (
                                <TouchableOpacity
                                  onPress={() => toggleModal(subProfession.subProfessionId)}
                                  style={{ marginLeft: responsiveWidth(3) }}
                                >
                                  <MaterialDesignIcons name="calendar" size={responsiveWidth(7)} color="blue" />
                                </TouchableOpacity>
                              ) : (
                                <Text style={styles.subProfessionYear}>
                                  {subProfession.startingYear ?? 'N/A'} -{' '}
                                  {subProfession.endingYear ?? 'N/A'}
                                </Text>
                              )}

                              {/* <Text style={styles.subProfession}>{profession.endYear}</Text> */}
                            </View>
                          ))}
                        </View>
                      ))}
                    </View>
                    <Modal
                      transparent={true}
                      animationType="slide"
                      visible={isModalVisibleExp}
                      onRequestClose={() => setModalVisibleExp(false)}
                    >
                      <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                          <Text style={styles.modalTitle}>Select Start and End Year</Text>

                          <Text style={styles.label}>Start Year:</Text>
                          <Picker
                            selectedValue={startYear}
                            style={styles.picker}
                            onValueChange={itemValue => setStartYear(itemValue)}
                          >
                            {years.map((year, index) => (
                              <Picker.Item
                                key={index}
                                label={year.toString()}
                                value={year.toString()}
                              />
                            ))}
                          </Picker>

                          <Text style={styles.label}>End Year:</Text>
                          <Picker
                            selectedValue={endYear}
                            style={styles.picker}
                            onValueChange={itemValue => setEndYear(itemValue)}
                          >
                            {years.map((year, index) => (
                              <Picker.Item
                                key={index}
                                label={year.toString()}
                                value={year.toString()}
                              />
                            ))}
                          </Picker>

                          <View
                            style={styles.container2}
                          >

                            <TouchableOpacity
                              onPress={() => setModalVisibleExp(false)}
                              style={styles.cancelBox}
                            >
                              <Text
                                style={styles.cancelText}
                              >
                                Cancel
                              </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              onPress={saveYearSelection}
                              style={styles.confirmText}
                            >
                              <Text
                                style={styles.cancelText}
                              >
                                Confirm
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    </Modal>
                    <View style={styles.professionContainer}>
                      <ImageBackground
                        style={styles.image3}
                        source={Images.Medium_B_User_Profile}
                        resizeMode="stretch"
                      >
                        {editingPlatformId === platform.platformPermanentId ? (
                          <TextInput
                            placeholder="Film Count"
                            value={filmCountInput}
                            onChangeText={text => setFilmCountInput(text)}
                            keyboardType="numeric"
                            placeholderTextColor={'black'}
                          />
                        ) : (
                          <Text style={styles.blackText}>Film Count: {platform.filmCount}</Text>
                        )}
                      </ImageBackground>
                    </View>
                    <View style={styles.professionContainer}>
                      <ImageBackground
                        style={styles.image3}
                        source={Images.Medium_B_User_Profile}
                        resizeMode="stretch"
                      >
                        {editingPlatformId === platform.platformPermanentId ? (
                          <TextInput
                            placeholder="Net Worth"
                            value={netWorthInput}
                            onChangeText={text => setNetWorthInput(text)}
                            keyboardType="numeric"
                            placeholderTextColor={'black'}
                          />
                        ) : (
                          <Text style={styles.blackText}>Net Worth: {platform.netWorth}</Text>
                        )}
                      </ImageBackground>
                    </View>
                    <View style={styles.professionContainer}>
                      <ImageBackground
                        style={styles.image3}
                        source={Images.Medium_B_User_Profile}
                        resizeMode="stretch"
                      >
                        {editingPlatformId === platform.platformPermanentId ? (
                          <TextInput
                            placeholder="Daily Salary"
                            value={dailySalaryInput}
                            onChangeText={text => setDailySalaryInput(text)}
                            keyboardType="numeric"
                            placeholderTextColor={'black'}
                          />
                        ) : (
                          <Text style={styles.blackText}>
                            Daily Salary: {platform.dailySalary}
                          </Text>
                        )}
                      </ImageBackground>
                    </View>
                  </View>
                </View>
                <View style={styles.projectDiv}>
                  <Text
                    style={styles.projectText}
                  >
                    Projects
                  </Text>
                </View>
                <ScrollView
                  horizontal
                  contentContainerStyle={styles.scrollView}
                  style={styles.scrollContainer}
                >

                  {platform.outputWebModelList.map((file, index) => (
                    <View
                      style={styles.descriptionContainer}
                    >
                      <Image
                        key={index}
                        source={{ uri: file.filePath }}
                        style={styles.fastImg3}
                        resizeMode="stretch"
                      />
                      <View style={styles.descriptionBox}>
                        <Text style={styles.fileDescription}>{file.description}</Text>
                      </View>
                    </View>
                  ))}
                </ScrollView>

                <View style={styles.horizontalLine} />
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  containers: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: responsiveHeight(5),
  },
  blackText: {
    color: 'black'
  },
  horizontalLine: {
    borderBottomWidth: 6,
    borderBottomColor: 'black',
    marginVertical: 5,
  },
  bio_title_text: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.2),
    color: 'black',
    marginLeft: responsiveWidth(2),
    fontFamily: 'Cochin',
    width: responsiveWidth(70),
  },
  projectDiv: {
    width: '100%'
  },
  bio_title: {
    flex: responsiveWidth(0.2),
    width: '100%',
    flexDirection: 'row',
    columnGap: responsiveWidth(20),
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(2),
  },
  platformContainer: {
    flex: 1,
    alignItems: 'center',
  },
  platformName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'black',

    textAlign: 'center',
  },
  industriesContainer: {
    marginLeft: responsiveWidth(2),
    marginBottom: 5,
  },
  industry: {
    fontWeight: 'bold',
    color: 'black',
  },
  professionsContainer: {
    marginLeft: responsiveWidth(2),
  },
  professionContainer: {
    marginBottom: 5,
  },
  profession: {
    fontWeight: 'bold',
    color: 'black',
  },
  subProfession: {
    color: 'black',
    textAlign: 'center',
  },
  subProfessionYear: {
    color: 'black',
    textAlign: 'center',
    width: responsiveWidth(22),
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  projectText: {
    fontSize: 25,
    color: '#323232',
    fontWeight: 'bold',
    marginLeft: 10,
    textDecorationLine: 'underline',
  },
  modalTitle: {
    fontSize: 18,
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    marginVertical: 10,
    color: 'black',
  },
  picker: {
    width: '100%',
    height: 50,
  },
  scrollView: {
    margin: 1
  },
  scrollContainer: {
    width: '100%',
    padding: responsiveWidth(1)
  },
  addIndustryContainer: {
    height: responsiveHeight(5.5),
    width: responsiveWidth(45.5),
    borderWidth: responsiveWidth(0.3),
    borderColor: 'black',
    borderRadius: responsiveWidth(2),
    left: responsiveWidth(51),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'blue',
  },
  addIndustryText: {
    fontSize: responsiveFontSize(2),
    color: 'white',
  },
  loadingText: {
    textAlign: 'center'
  },
  bigContainer: {
    flexDirection: 'row',
    columnGap: responsiveWidth(10),
    width: responsiveWidth(100),
    padding: responsiveWidth(1),
  },
  containerWrapper: {
    width: responsiveHeight(19),
    height: responsiveHeight(12),
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  image: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  image2: {
    width: responsiveWidth(45),
    marginBottom: responsiveHeight(1),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  fastImg: {
    width: '100%',
    height: '80%'
  },
  fastImg3: {
    width: '100%',
    height: '100%'
  },
  fastImg2: {
    width: '90%',
    height: '80%',
    padding: 1
  },
  subProfessionBox: {
    flexDirection: 'row',
    rowGap: 1,
    width: responsiveWidth(48),
    justifyContent: 'center',
    alignItems: 'center',
  },
  subProfessionImg: {
    width: responsiveWidth(26),
    marginBottom: responsiveHeight(1),
    padding: 2,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: responsiveWidth(1),
  },
  image3: {
    width: responsiveWidth(45),
    height: responsiveHeight(5.5),
    marginBottom: responsiveHeight(1),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: responsiveWidth(2),
  },
  container2: {
    flexDirection: 'row',
    columnGap: responsiveWidth(8),
  },
  cancelBox: {
    backgroundColor: 'red',
    width: responsiveWidth(18),
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(4),
    borderRadius: responsiveWidth(2),
    padding: responsiveWidth(1),
  },
  cancelText: {
    fontSize: responsiveFontSize(2),
    color: 'black',
  },
  confirmText: {
    backgroundColor: 'lightblue',
    width: responsiveWidth(18),
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(4),
    borderRadius: responsiveWidth(2),
    padding: responsiveWidth(1),
  },
  descriptionContainer: {
    width: 130,
    height: 150,
    borderWidth: 1,
    backgroundColor: '#F5F5F5',
    marginRight: responsiveWidth(2),
  },
  descriptionBox: {
    borderWidth: 1
  },
});


export default ProjectByUser;