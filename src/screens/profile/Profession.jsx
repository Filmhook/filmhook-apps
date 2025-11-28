import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Modal,
  ToastAndroid,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { launchImageLibrary } from 'react-native-image-picker';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { Picker } from '@react-native-picker/picker';
import { Images } from '../../../../src/constants/assetsImports';
import privateAPI from '../../../api/privateAPI';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { getUserId } from '../../../../src/utils/utils';
import { id } from 'rn-emoji-keyboard';

export default function Profession({
  userId,
  isExpandable = true, // Controls if user can toggle
  defaultExpanded = false, // Initial expanded state
  showArrow = true,
}) {
  const [platformData, setPlatformData] = useState([]);
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const [filmCountInput, setFilmCountInput] = useState('');
  const [netWorthInput, setNetWorthInput] = useState('');
  const [dailySalaryInput, setDailySalaryInput] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingPlatformId, setEditingPlatformId] = useState(null);
  const [subProfessions, setSubProfessions] = useState([]);
  const [ownerId, setOwnerId] = useState();
  const [editingYears, setEditingYears] = useState({});

  const generateYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const startYear = 1950;
    const endYear = currentYear + 10;
    const years = [];

    for (let year = startYear; year <= endYear; year++) {
      years.push(year);
    }
    return years;
  };

  const yearOptions = generateYearOptions();

  const toggleEditMode = platformId => {
    setIsEditing(true);
    if (platformId === editingPlatformId) {
      handleSave();
      setEditingPlatformId(null);
    } else {
      setEditingPlatformId(platformId);
      const platform = platformData.find(platform => platform.platformPermanentId === platformId);
      if (platform) {
        setFilmCountInput(platform.filmCount?.toString() || '0');
        setNetWorthInput(platform.netWorth?.toString() || '');
        setDailySalaryInput(platform.dailySalary?.toString() || '');
        setSubProfessions(platform.professions.flatMap(profession => profession.subProfessions));
        fetchData();
      }
    }
  };

  const handleSave = async () => {
    setIsEditing(false);
    try {
      const platform = platformData.find(
        platform => platform.platformPermanentId === editingPlatformId,
      );

      if (!platform) {
        console.log('Platform not found for editing.');
        return;
      }

      // ✅ Use editingYears state to get the updated values
      const updatedSubProfessions = subProfessions.map(subProf => ({
        subProfessionId: subProf.subProfessionId,
        startingYear: editingYears[subProf.subProfessionId]?.startingYear || subProf.startingYear,
        endingYear: editingYears[subProf.subProfessionId]?.endingYear || subProf.endingYear,
      }));

      const response = await privateAPI.post('industryUser/updateIndustryUserPermanentDetails', {
        platformPermanentId: editingPlatformId,
        filmCount: filmCountInput,
        netWorth: netWorthInput,
        dailySalary: dailySalaryInput,
        subProfession: updatedSubProfessions, // ✅ Use the constructed array
      });

      Alert.alert('Update', `${platform.platformName} Updated`);

      // Clear state after successful update
      setFilmCountInput('');
      setNetWorthInput('');
      setDailySalaryInput('');
      setEditingPlatformId(null);
      setEditingYears({});
      fetchData();

      ToastAndroid.show('Years successfully updated!', ToastAndroid.SHORT);
    } catch (error) {
      console.log('Error updating platform details:', error);
      Alert.alert('Error', 'Failed to update. Please try again.');
    }
  };

  const uploadImage = async () => {
    console.log('image chck', selectedImage);
    if (!selectedImage) {
      Alert.alert('No image selected', 'Please select an image first.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('No description', 'Please enter a description.');
      return;
    }

    try {
      const userId = await AsyncStorage.getItem('userId');
      const jwt = await AsyncStorage.getItem('jwt');

      const formData = new FormData();
      formData.append('userId', userId);
      formData.append('platformPermanentId', platformId); // Replace with actual platform ID
      formData.append('fileInputWebModel.description', description);

      const imageUriParts = selectedImage.uri.split('.');
      const fileType = imageUriParts[imageUriParts.length - 1];
      formData.append('fileInputWebModel.files[0]', {
        uri: selectedImage.uri,
        name: `image.${fileType}`,
        type: `image/${fileType}`,
      });

      const response = await privateAPI.post('IndustryUser/project/saveProjectFiles', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.status === 1) {
        fetchData();
        Alert.alert(
          'Sent for Review!',
          'Your project has been uploaded and sent to admin for review. You can see your projects once they are approved. ',
        );
      } else {
        Alert.alert('Upload failed', `Server returned status: ${response.data.status}`);
      }
    } catch (error) {
      console.log('Failed to upload image:', error);
      Alert.alert('Error', 'Failed to upload image. Please try again.');
    }

    // Reset state
    setSelectedImage(null);
    setDescription('');
    setModalVisible(false);
  };

  const [projectPlatformId, setProjectPlatformId] = useState(null);
  const [openingImagePicker, setOpeningImagePicker] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const ownId = await getUserId();
    setOwnerId(ownId);
    try {
      const response = await privateAPI.post(
        `industryUser/getIndustryUserPermanentDetails?userId=${userId}`,
      );
      setPlatformData(response.data);
      setLoading(false);
    } catch (error) {
      console.log('Error fetching data:', error);
      setLoading(false);
    }
  };

  const toggleExpanded = () => {
    if (isExpandable) {
      setExpanded(!expanded);
    }
  };
  const [description, setDescription] = useState('');
  const [platformId, setPlatformId] = useState(null);

  const openImagePicker = id => {
    setPlatformId(id);
    const options = {
      mediaType: 'photo',
      includeBase64: false,
      maxHeight: 300,
      maxWidth: 300,
    };

    launchImageLibrary(options, response => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorCode) {
        console.log('Image picker error: ', response.errorMessage);
      } else {
        const selectedImage = response.assets[0];
        setSelectedImage(selectedImage);
        setModalVisible(true);
        console.log(selectedImage, '+++++++++++++');
      }
    });
  };

  const [modalVisible, setModalVisible] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Film Count Component
  const filmCountComponent = (
    editingPlatformId,
    platformPermanentId,
    filmCount,
    platformName,
    platformImage,
  ) => {
    return (
      <View style={[styles.innerShadowBox, styles.boxCommon]}>
        {editingPlatformId === platformPermanentId ? (
          <TextInput
            placeholder="Film Count"
            value={filmCountInput}
            onChangeText={text => setFilmCountInput(text)}
            keyboardType="numeric"
            placeholderTextColor={'black'}
            style={{
              flex: 1,
              color: 'black',
              fontSize: responsiveFontSize(1.8),
            }}
          />
        ) : (
          <>
            <View style={styles.iconBox}>
              <FastImage
                source={{ uri: platformImage }}
                style={{ width: '100%', height: '100%' }}
                resizeMode="stretch"
              />
            </View>
            <Text style={{ color: 'black', fontSize: responsiveFontSize(1.8), fontWeight: '500' }}>
              {filmCount !== null ? `${filmCount} ${platformName}` : `0 ${platformName}`}
            </Text>
          </>
        )}
      </View>
    );
  };

  const netWorthComponent = (editingPlatformId, platformPermanentId, netWorth) => {
    return (
      <View style={[styles.innerShadowBox, styles.boxCommon]}>
        {editingPlatformId === platformPermanentId ? (
          <TextInput
            placeholder="Net Worth"
            value={netWorthInput}
            onChangeText={text => setNetWorthInput(text)}
            keyboardType="numeric"
            placeholderTextColor={'black'}
            style={{
              flex: 1,
              color: 'black',
              fontSize: responsiveFontSize(1.8),
            }}
          />
        ) : (
          <>
            <View style={styles.iconBox}>
              <FastImage
                source={require('../../../../components/Assets/UserProfile_Icons_Fonts/Networth.png')}
                style={{ width: '100%', height: '100%' }}
                resizeMode="stretch"
              />
            </View>
            <Text style={{ color: 'black', fontSize: responsiveFontSize(1.8), fontWeight: '500' }}>
              Net Worth: {netWorth}
            </Text>
          </>
        )}
      </View>
    );
  };

  const salaryComponent = (editingPlatformId, platformPermanentId, dailySalary) => {
    return (
      <View style={[styles.innerShadowBox, styles.boxCommon]}>
        {editingPlatformId === platformPermanentId ? (
          <TextInput
            placeholder="Daily Salary"
            value={dailySalaryInput}
            onChangeText={text => setDailySalaryInput(text)}
            keyboardType="numeric"
            placeholderTextColor={'black'}
            style={{
              flex: 1,
              color: 'black',
              fontSize: responsiveFontSize(1.8),
            }}
          />
        ) : (
          <>
            <View style={styles.iconBox}>
              <FastImage
                source={require('../../../../components/Assets/UserProfile_Icons_Fonts/Salary.png')}
                style={{ width: '100%', height: '100%' }}
                resizeMode="stretch"
              />
            </View>
            <Text style={{ color: 'black', fontSize: responsiveFontSize(1.8), fontWeight: '500' }}>
              Salary: {dailySalary}
            </Text>
          </>
        )}
      </View>
    );
  };

  return (
    <View style={styles.containers}>
      <View style={styles.bio_title}>
        <TouchableOpacity
          style={styles.bio_title_touchable}
          onPress={toggleExpanded}
          disabled={!isExpandable}
        >
          {/* LEFT ICON + TEXT */}
          <View style={styles.leftIconAndText}>
            <Icon name="briefcase" size={20} color="black" style={styles.sectionIcon} />
            <Text style={styles.bio_title_text}>PROFESSION</Text>
          </View>

          {/* RIGHT ARROW ICON (existing) */}
          {showArrow && (
            <View style={styles.downArrowContainer}>
              <Image
                source={require('../../../Assets/Userprofile_And_Fonts/update/down-arrow.png')}
                style={[styles.downArrow, expanded ? null : { transform: [{ rotate: '-90deg' }] }]}
              />
            </View>
          )}
        </TouchableOpacity>
      </View>

      {expanded && (
        <ScrollView style={{ width: responsiveWidth(100) }}>
          {isEditing && (
            <TouchableOpacity
              onPress={() => navigation.navigate('IndustryUpdateOne')}
              style={{
                height: responsiveHeight(5.5),
                width: responsiveWidth(45.5),
                borderWidth: responsiveWidth(0.3),
                borderColor: 'black',
                borderRadius: responsiveWidth(2),
                left: responsiveWidth(51),
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: '#00A2E8',
                marginTop: responsiveHeight(1),
              }}
            >
              <Text style={{ fontSize: responsiveFontSize(2), color: 'white' }}>Add Industry</Text>
            </TouchableOpacity>
          )}

          {loading ? (
            <Text style={{ textAlign: 'center' }}>Loading...</Text>
          ) : (
            platformData.map((platform, index) => {
              const hasProducer = platform.professions.some(
                profession => profession.professionName === 'PRODUCER',
              );

              return (
                <View key={index} style={styles.platformContainer}>
                  {userId == ownerId && (
                    <View style={{ width: responsiveWidth(96) }}>
                      {editingPlatformId === platform.platformPermanentId ? (
                        <TouchableOpacity
                          onPress={() =>
                            toggleEditMode(platform.platformPermanentId, platform.platformName)
                          }
                        >
                          <Text style={styles.editButton}>Save</Text>
                        </TouchableOpacity>
                      ) : (
                        <TouchableOpacity
                          onPress={() => toggleEditMode(platform.platformPermanentId)}
                        >
                          <Text style={styles.editButton}>Edit</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                  <View
                    style={{
                      padding: responsiveWidth(1),
                      flexDirection: 'row',
                      width: responsiveWidth(100),
                    }}
                  >
                    <View
                      style={{
                        width: responsiveWidth(30),
                        alignItems: 'flex-start',
                      }}
                    >
                      <ImageBackground
                        source={require('../../../Assets/AllSearch_Icon_And_Fonts/Update/Filmhook-bg.webp')}
                        resizeMode="stretch"
                        style={{
                          width: '100%',
                          alignItems: 'center',
                          paddingVertical: responsiveHeight(1),
                        }}
                      >
                        <View
                          style={{
                            width: responsiveWidth(25),
                            height: responsiveHeight(10),
                            marginBottom: responsiveHeight(1),
                          }}
                        >
                          <FastImage
                            source={{ uri: platform.platformImage }}
                            style={{ width: '100%', height: '100%' }}
                            resizeMode="stretch"
                          />
                        </View>
                        <View
                          style={{
                            width: '70%',
                            paddingHorizontal: responsiveWidth(1),
                          }}
                        >
                          <Text
                            style={[
                              styles.platformName,
                              {
                                flexWrap: 'wrap',
                                textAlign: 'center',
                              },
                            ]}
                            numberOfLines={2}
                            ellipsizeMode="tail"
                          >
                            {platform.platformName}
                          </Text>
                        </View>
                      </ImageBackground>
                    </View>

                    {/* RIGHT: Industries, Professions, SubProfessions */}
                    <View
                      style={{
                        flex: 1,
                        alignItems: 'center',
                      }}
                    >
                      {/* Industries */}
                      <View style={styles.industriesContainer}>
                        {platform.industries.map((industry, index) => (
                          <View key={index} style={[styles.innerShadowBox, styles.boxCommon]}>
                            <View style={styles.iconBox}>
                              <Image
                                source={{ uri: industry.industryimage }}
                                style={{ width: '90%', height: '80%' }}
                                resizeMode="stretch"
                              />
                            </View>
                            {/* 🧱 Wrap text inside a full-width flex container */}
                            <View
                              style={{
                                flex: 1,
                                justifyContent: 'center',
                                alignItems: 'flex-start',
                              }}
                            >
                              <Text style={styles.industry}>{industry.industryName}</Text>
                            </View>
                          </View>
                        ))}
                      </View>

                      {/* Professions */}
                      {platform.professions.map((profession, index) => (
                        <View key={index} style={styles.professionContainer}>
                          <View style={[styles.innerShadowBox, styles.boxCommon]}>
                            <View style={styles.iconBox}>
                              <FastImage
                                source={{ uri: profession.professionIcon }}
                                style={{ width: '100%', height: '100%' }}
                                resizeMode="stretch"
                              />
                            </View>
                            <Text style={styles.profession}>{profession.professionName}</Text>
                          </View>

                          {/* SubProfessions with Year Pickers */}
                          {profession.subProfessions.map((subProfession, subIndex) => (
                            <View
                              key={subIndex}
                              style={{
                                flexDirection: 'column',
                                alignItems: 'center',
                                // justifyContent: 'space-between',
                              }}
                            >
                              <View style={[styles.innerShadowBox, styles.boxCommon]}>
                                <Text style={styles.subProfession}>
                                  {subProfession.subProfessionName}
                                </Text>
                              </View>
                              <View style={{ width: responsiveWidth(20) }}>
                                {editingPlatformId === platform.platformPermanentId ? (
                                  <View
                                    style={{
                                      flexDirection: 'row',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      width: '100%',
                                    }}
                                  >
                                    {/* Starting Year Picker */}
                                    <View style={styles.yearPickerContainer}>
                                      <Picker
                                        selectedValue={
                                          editingYears[
                                            subProfession.subProfessionId
                                          ]?.startingYear?.toString() ||
                                          subProfession.startingYear?.toString() ||
                                          ''
                                        }
                                        style={styles.yearPicker}
                                        onValueChange={itemValue => {
                                          const endingYear =
                                            editingYears[subProfession.subProfessionId]
                                              ?.endingYear || subProfession.endingYear;

                                          if (endingYear && itemValue > endingYear) {
                                            Alert.alert(
                                              'Invalid Year',
                                              'Starting year cannot be after ending year.',
                                            );
                                            return;
                                          }

                                          // Update state immediately
                                          setEditingYears(prev => ({
                                            ...prev,
                                            [subProfession.subProfessionId]: {
                                              ...prev[subProfession.subProfessionId],
                                              startingYear: itemValue,
                                            },
                                          }));

                                          setSubProfessions(prev =>
                                            prev.map(sp =>
                                              sp.subProfessionId === subProfession.subProfessionId
                                                ? { ...sp, startingYear: itemValue }
                                                : sp,
                                            ),
                                          );

                                          Toast.show({
                                            type: 'success',
                                            text1: 'Year updated successfully',
                                            position: 'bottom',
                                          });
                                        }}
                                      >
                                        <Picker.Item label="Year" value="" />
                                        {yearOptions.map(year => (
                                          <Picker.Item
                                            key={year}
                                            label={year.toString()}
                                            value={year.toString()}
                                          />
                                        ))}
                                      </Picker>
                                    </View>

                                    <Text
                                      style={{
                                        color: 'black',
                                        fontSize: responsiveFontSize(1.5),
                                        marginHorizontal: 2,
                                      }}
                                    >
                                      -
                                    </Text>

                                    {/* Ending Year Picker */}
                                    <View style={styles.yearPickerContainer}>
                                      <Picker
                                        selectedValue={
                                          editingYears[
                                            subProfession.subProfessionId
                                          ]?.endingYear?.toString() ||
                                          subProfession.endingYear?.toString() ||
                                          ''
                                        }
                                        style={styles.yearPicker}
                                        onValueChange={itemValue => {
                                          const startingYear =
                                            editingYears[subProfession.subProfessionId]
                                              ?.startingYear || subProfession.startingYear;

                                          if (startingYear && itemValue < startingYear) {
                                            Alert.alert(
                                              'Invalid Year',
                                              'Ending year cannot be before starting year.',
                                            );
                                            return;
                                          }

                                          // Update state immediately
                                          setEditingYears(prev => ({
                                            ...prev,
                                            [subProfession.subProfessionId]: {
                                              ...prev[subProfession.subProfessionId],
                                              endingYear: itemValue,
                                            },
                                          }));

                                          setSubProfessions(prev =>
                                            prev.map(sp =>
                                              sp.subProfessionId === subProfession.subProfessionId
                                                ? { ...sp, endingYear: itemValue }
                                                : sp,
                                            ),
                                          );

                                          Toast.show({
                                            type: 'success',
                                            text1: 'Year updated successfully',
                                            position: 'bottom',
                                          });
                                        }}
                                      >
                                        <Picker.Item label="Year" value="" />
                                        {yearOptions.map(year => (
                                          <Picker.Item
                                            key={year}
                                            label={year.toString()}
                                            value={year.toString()}
                                          />
                                        ))}
                                      </Picker>
                                    </View>
                                  </View>
                                ) : (
                                  <Text style={styles.subProfessionYear}>
                                    {subProfession.startingYear ?? ''} -{' '}
                                    {subProfession.endingYear ?? ''}
                                  </Text>
                                )}
                              </View>
                            </View>
                          ))}
                        </View>
                      ))}

                      {/* Film Count Component */}
                      {filmCountComponent(
                        editingPlatformId,
                        platform.platformPermanentId,
                        platform.filmCount,
                        platform.platformName,
                        platform.platformImage,
                      )}

                      {/* NetWorth or Salary */}
                      {hasProducer
                        ? netWorthComponent(
                            editingPlatformId,
                            platform.platformPermanentId,
                            platform.netWorth,
                          )
                        : salaryComponent(
                            editingPlatformId,
                            platform.platformPermanentId,
                            platform.dailySalary,
                          )}
                    </View>
                  </View>
                  {ownerId == userId && (
                    <>
                      <View style={{ width: '100%' }}>
                        <Text
                          style={{
                            fontSize: 20,
                            color: '#323232',
                            fontWeight: 'bold',
                            marginLeft: 10,
                            textDecorationLine: 'underline',
                          }}
                        >
                          Projects
                        </Text>
                      </View>
                      <ScrollView
                        horizontal
                        contentContainerStyle={{ margin: 1 }}
                        style={{ width: '100%', padding: responsiveWidth(1) }}
                      >
                        <View style={{ marginRight: responsiveWidth(2) }}>
                          <TouchableOpacity
                            onPress={() => openImagePicker(platform.platformPermanentId)}
                            style={{
                              width: 130,
                              height: 150,
                              borderWidth: 1,
                              backgroundColor: '#F5F5F5',
                            }}
                          >
                            <FastImage
                              source={require('../../../Assets/Home_Icon_And_Fonts/post.png')}
                              style={{
                                width: 80,
                                height: 80,
                                alignSelf: 'center',
                                top: 29,
                              }}
                            />
                          </TouchableOpacity>
                          <Modal
                            animationType="slide"
                            transparent={true}
                            visible={modalVisible}
                            onRequestClose={() => {
                              setModalVisible(!modalVisible);
                            }}
                          >
                            <View style={styles.modalView}>
                              <View
                                style={{
                                  width: '80%',
                                  backgroundColor: 'white',
                                  borderRadius: 10,
                                  padding: 20,
                                }}
                              >
                                {selectedImage && (
                                  <FastImage
                                    source={{ uri: selectedImage.uri }}
                                    style={{ width: '100%', height: 300 }}
                                  />
                                )}
                                <TextInput
                                  style={styles.textInput}
                                  placeholder="Enter description"
                                  value={description}
                                  onChangeText={setDescription}
                                  placeholderTextColor={'black'}
                                />
                                <TouchableOpacity style={styles.uploadButton} onPress={uploadImage}>
                                  <Text style={styles.textStyle}>Upload Image</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                  style={styles.cancelButton}
                                  onPress={() => setModalVisible(!modalVisible)}
                                >
                                  <Text style={styles.textStyle}>Cancel</Text>
                                </TouchableOpacity>
                              </View>
                            </View>
                          </Modal>
                        </View>

                        {platform.outputWebModelList.map((file, index) => (
                          <View
                            style={{
                              width: 130,
                              height: 150,
                              borderWidth: 1,
                              backgroundColor: '#F5F5F5',
                              marginRight: responsiveWidth(2),
                            }}
                          >
                            <FastImage
                              key={index}
                              source={{ uri: file.filePath }}
                              style={{ width: '100%', height: '100%' }}
                              resizeMode="stretch"
                            />
                            <View style={{ borderWidth: 1 }}>
                              <Text style={styles.fileDescription}>{file.description}</Text>
                            </View>
                          </View>
                        ))}
                      </ScrollView>
                    </>
                  )}

                  <View
                    style={{
                      borderBottomWidth: responsiveHeight(0.5),
                      borderBottomColor: 'gray',
                      width: responsiveWidth(100),
                      marginTop: responsiveHeight(0.5),
                    }}
                  />
                </View>
              );
            })
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  containers: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  horizontalLine: {
    borderBottomWidth: 6,
    borderBottomColor: 'black',
    marginVertical: 5,
  },
  editButton: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textDecorationLine: 'underline',
    alignSelf: 'flex-end',
    paddingRight: responsiveWidth(3),
    top: responsiveHeight(0.5),
    color: 'black',
  },
  downArrow: {
    width: 20,
    height: 20,
    marginRight: responsiveWidth(2),
  },
  bio_title_text: {
    fontWeight: 'bold',
    fontSize: 18,
    color: 'black',
    fontFamily: 'Cochin',
    width: responsiveWidth(70),
    textAlign: 'left',
    right: 2,
  },
  platformContainer: {
    flex: 1,
    alignItems: 'center',
  },
  bottomLine: {
    borderBottomWidth: 6,
    borderBottomColor: 'red',
    marginBottom: responsiveHeight(1),
  },
  platformName: {
    fontWeight: '700',
    fontSize: responsiveFontSize(1.6),
    color: '#000',
    textAlign: 'center',
  },
  industriesContainer: {
    marginBottom: 5,
  },
  industry: {
    fontWeight: '500',
    color: 'black',
    fontSize: responsiveFontSize(1.8),
    textAlign: 'left',
    width: '100%',
  },
  professionContainer: {
    marginBottom: 5,
  },
  profession: {
    fontWeight: '500',
    color: 'black',
    fontSize: responsiveFontSize(1.8),
  },
  subProfession: {
    fontWeight: '500',
    textAlign: 'center',
    fontSize: responsiveFontSize(1.8),
    color: 'black',
  },
  subProfessionYear: {
    color: 'black',
    textAlign: 'center',
    width: responsiveWidth(22),
    fontSize: responsiveFontSize(1.7),
    fontWeight: '500',
    left: '90%',
  },
  innerShadowBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(0.3),
    borderRadius: 10,
    backgroundColor: '#fff',
    columnGap: responsiveWidth(5),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  boxCommon: {
    width: responsiveWidth(60),
    height: responsiveHeight(5),
    marginBottom: responsiveHeight(1),
  },
  Categories: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    maxWidth: 160,
  },
  iconBox: {
    width: responsiveWidth(8),
    height: responsiveHeight(4),
    marginRight: responsiveWidth(2),
  },
  textInput: {
    width: '100%',
    padding: 8,
    borderColor: '#ccc',
    borderWidth: 1,
    marginVertical: 8,
    borderRadius: 8,
    color: 'black',
  },
  modalView: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadButton: {
    backgroundColor: '#2196F3',
    borderRadius: 20,
    padding: 10,
    elevation: 2,
  },
  cancelButton: {
    backgroundColor: '#f44336',
    borderRadius: 20,
    padding: 10,
    elevation: 2,
    marginTop: 10,
  },
  textStyle: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  bio_title: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#d3d3d3',
    padding: responsiveWidth(2),
    borderRadius: 8,
    marginTop: responsiveHeight(1),
  },
  bio_title_touchable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  leftIconAndText: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIcon: {
    marginRight: responsiveWidth(2.8),
  },
  downArrowContainer: {
    width: responsiveWidth(6),
    height: responsiveHeight(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    padding: 10,
    backgroundColor: '#007BFF',
    borderRadius: 5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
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
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveHeight(5),
    width: responsiveWidth(60),
  },
  dateText: {
    flex: 1,
    fontSize: responsiveFontSize(2),
    color: 'black',
  },
  icon: {
    color: '#3498db',
  },
  submitButton: {
    marginTop: 20,
    backgroundColor: '#3498db',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  // New styles for year pickers
  yearPickerContainer: {
    borderRadius: 5,
    marginHorizontal: 2,
    height: 30,
    width: 50,
    position: 'relative',
  },
  yearPicker: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    color: 'black',
    fontSize: 14,
    width: 170,
    position: 'absolute',
    top: -12,
  },
});
