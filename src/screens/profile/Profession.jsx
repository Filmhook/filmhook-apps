import FastImage from '@d11/react-native-fast-image';
import Feather from '@react-native-vector-icons/feather';
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';
import { useNavigation } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  ToastAndroid
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import ImageViewer from 'react-native-image-zoom-viewer';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Toast from 'react-native-toast-message';
import privateAPI from '../../api/privateAPI';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';

export default function Profession({
  userId,
  isExpandable = true,
  defaultExpanded = false,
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
  const [ownerId, setOwnerId] = useState();
  const [editingYears, setEditingYears] = useState({});
  const [showYearPicker, setShowYearPicker] = useState({ visible: false, type: '', subProfessionId: null });
  const [modalVisible, setModalVisible] = useState(false);
  const [description, setDescription] = useState('');
  const [platformId, setPlatformId] = useState(null);
  const [imageViewerVisible, setImageViewerVisible] = useState(false);
  const [selectedViewImage, setSelectedViewImage] = useState(null);
  const [imageViewerIndex, setImageViewerIndex] = useState(0);
  const [imageViewerUrls, setImageViewerUrls] = useState([]);
  const theme = useContext(ThemeContext);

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

  useEffect(() => {
    fetchData();
  }, [fetchData])

  const toggleEditMode = (platformId) => {
    setIsEditing(true);
    if (platformId === editingPlatformId) {
      handleSave();
      setEditingPlatformId(null);
    } else {
      setEditingPlatformId(platformId);
      const platform = platformData.find(p => p.platformPermanentId === platformId);
      if (platform) {
        setFilmCountInput(platform.filmCount?.toString() || '0');
        setNetWorthInput(platform.netWorth?.toString() || '');
        setDailySalaryInput(platform.dailySalary?.toString() || '');
        const initialYears = {};
        platform.professions.forEach(prof => {
          prof.subProfessions.forEach(sp => {
            initialYears[sp.subProfessionId] = {
              startingYear: sp.startingYear,
              endingYear: sp.endingYear,
            };
          });
        });
        setEditingYears(initialYears);
      }
    }
  };

  const handleSave = async () => {
    setIsEditing(false);

    try {
      const platform = platformData.find(
        p => p.platformPermanentId === editingPlatformId
      );
      if (!platform) return;

      // Build subProfession array
      const subProfessionPayload = Object.entries(editingYears).map(
        ([subProfId, years]) => ({
          subProfessionId: Number(subProfId),
          startingYear: years.startingYear,
          endingYear: years.endingYear,
        })
      );

      const payload = {
        platformPermanentId: editingPlatformId,
        ...(dailySalaryInput && {
          dailySalary: parseInt(dailySalaryInput, 10),
        }),
        subProfession: subProfessionPayload,
      };

      const response = await privateAPI.post(
        '/industryUser/updateIndustryUserPermanentDetails',
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      setDailySalaryInput('');
      setEditingPlatformId(null);
      setEditingYears({});
      await fetchData();
      ToastAndroid.show('Updated successfully!', ToastAndroid.SHORT);

    } catch (error) {
      console.error('Update error:', error);
      Alert.alert('Error', 'Failed to save. Check console.');
    }
  };


  const uploadImage = async () => {
    console.log('image chck', selectedImage);
    if (!selectedImage) {
      Alert.alert('No image selected', 'Please select an image first.');
      return;
    }
    // if (!description.trim()) {
    //   Alert.alert('No description', 'Please enter a description.');
    //   return;
    // }

    try {
      const formData = new FormData();
      formData.append('userId', userId);
      formData.append('platformPermanentId', platformId);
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
      console.log(response, "-----------response--------------")
      if (response.data.status === 1) {
        fetchData();
        ToastAndroid.show('Your project has been uploaded and sent to admin for review.', ToastAndroid.LONG);
      } else {
        Alert.alert('Upload failed', `Server returned status: ${response.data.status}`);
      }
    } catch (error) {
      console.log('Failed to upload image:', error);
      Alert.alert('Error', 'Failed to upload image. Please try again.');
    }
    setSelectedImage(null);
    setDescription('');
    setModalVisible(false);
  };
  const fetchData = useCallback(async () => {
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
  }, [userId]);

  const toggleExpanded = () => {
    if (isExpandable) {
      setExpanded(!expanded);
    }
  };

  const openImagePicker = id => {
    setPlatformId(id);
    const options = {
      mediaType: 'photo',
      includeBase64: false,
      maxHeight: 300,
      maxWidth: 300,
    };

    launchImageLibrary(options, response => {
      const selectedImage = response?.assets[0];
      setSelectedImage(selectedImage);
      setModalVisible(true);
    });
  };

  const filmCountComponent = (
    editingPlatformId,
    platformPermanentId,
    filmCount,
    platformName,
    platformImage,
  ) => {
    return (
      <View style={[styles.innerShadowBox, styles.boxCommon, { backgroundColor: theme.backgroundColorSecondary }]}>
        {editingPlatformId === platformPermanentId ? (
          <TextInput
            placeholder="Film Count"
            value={filmCountInput}
            onChangeText={text => setFilmCountInput(text)}
            keyboardType="numeric"
            placeholderTextColor={theme.color}
            style={styles.editingTxtInput}
          />
        ) : (
          <>
            <View style={styles.iconBox} themed={false}>
              <FastImage
                source={{ uri: platformImage }}
                style={globals.width_height_full}
                resizeMode="stretch"
              />
            </View>
            <Text style={styles.platformDetailsText}>
              {filmCount !== null ? `${filmCount} ${platformName}` : `0 ${platformName}`}
            </Text>
          </>
        )}
      </View>
    );
  };

  const netWorthComponent = (editingPlatformId, platformPermanentId, netWorth) => {
    return (
      <View style={[styles.innerShadowBox, styles.boxCommon, { backgroundColor: theme.backgroundColorSecondary }]}>
        {editingPlatformId === platformPermanentId ? (
          <TextInput
            placeholder="Net Worth"
            value={netWorthInput}
            onChangeText={text => setNetWorthInput(text)}
            keyboardType="numeric"
            placeholderTextColor={theme.color}
            style={styles.editingTxtInput}
          />
        ) : (
          <>
            <View style={styles.iconBox} themed={false}>
              <FastImage
                source={Images.Networth}
                style={globals.width_height_full}
                resizeMode="stretch"
              />
            </View>
            <Text style={styles.platformDetailsText}>
              Net Worth: {netWorth}
            </Text>
          </>
        )}
      </View>
    );
  };

  const salaryComponent = (editingPlatformId, platformPermanentId, dailySalary) => {
    return (
      <View style={[styles.innerShadowBox, styles.boxCommon, { backgroundColor: theme.backgroundColorSecondary }]}>
        {editingPlatformId === platformPermanentId ? (
          <TextInput
            placeholder="Daily Salary"
            value={dailySalaryInput}
            onChangeText={text => setDailySalaryInput(text)}
            keyboardType="numeric"
            placeholderTextColor={theme.color}
            style={styles.editingTxtInput}
          />
        ) : (
          <>
            <View style={styles.iconBox} themed={false}>
              <FastImage
                source={Images.Salary}
                style={globals.width_height_full}
                resizeMode="stretch"
              />
            </View>
            <Text style={styles.platformDetailsText}>
              Salary: {dailySalary}
            </Text>
          </>
        )}
      </View>
    );
  };

  return (
    <View style={styles.containers}>
      <View style={[styles.bio_title, { backgroundColor: theme.backgroundColorSecondary }]}>
        <TouchableOpacity style={styles.bio_title_touchable} onPress={toggleExpanded}>
          <View style={[globals.fdRow, globals.align_center, globals.gap_10]} themed={false}>
            <MaterialDesignIcons name="briefcase" size={20} color={theme.color} />
            <Text style={styles.bio_title_text}>PROFESSION</Text>
          </View>
          {showArrow &&
            <Feather
              name="chevron-down"
              size={22}
              color={theme.color}
              style={[
                styles.downArrow,
                !expanded && { transform: [{ rotate: '-90deg' }] },
              ]}
            />
          }
        </TouchableOpacity>
      </View>

      {expanded && (
        <ScrollView style={{ width: responsiveWidth(100) }}>
          {isEditing && (
            <TouchableOpacity
              onPress={() => navigation.navigate('IndustryUpdateOne')}
              style={styles.expanderButton}
            >
              <Text style={styles.btnText}>Add Industry</Text>
            </TouchableOpacity>
          )}

          {loading ? (
            <Text style={styles.loader}>Loading...</Text>
          ) : (
            platformData.map((platform, index) => {
              console.log('platform:', platform.platformName, 'projects:', platform.outputWebModelList);
              const hasProducer = platform.professions.some(
                profession => profession.professionName === 'PRODUCER',
              );

              return (
                <View key={index} style={styles.platformContainer}>
                  {userId === ownerId && (
                    <View style={styles.w100}>
                      <TouchableOpacity onPress={() => toggleEditMode(
                        platform.platformPermanentId,
                        editingPlatformId === platform.platformPermanentId ? platform.platformName : undefined
                      )}>
                        <Text style={styles.editButton}>
                          {editingPlatformId === platform.platformPermanentId ? 'Save' : 'Edit'}
                        </Text>
                      </TouchableOpacity>
                    </View>

                  )}
                  <View style={styles.expandedContainerMain} >
                    <View style={styles.leftContainer} >
                      <View style={styles.view} >
                        <FastImage
                          source={{ uri: platform.platformImage }}
                          style={globals.width_height_full}
                          resizeMode="stretch"
                        />
                      </View>
                      <View style={styles.view1} >
                        <Text
                          style={[
                            styles.platformName,
                          ]}
                          numberOfLines={2}
                          ellipsizeMode="tail"
                        >
                          {platform.platformName}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.rightContainer} >
                      {/* Industries */}
                      <View>
                        {platform.industries.map((industry, index) => (
                          <View key={index} style={[styles.innerShadowBox, styles.boxCommon, { backgroundColor: theme.backgroundColorSecondary }]}>
                            <View style={styles.iconBox} themed={false}>
                              <Image
                                source={{ uri: industry.industryimage }}
                                style={globals.width_height_full}
                                resizeMode="stretch"
                              />
                            </View>
                            <View style={styles.platformDetailsText} themed={false}>
                              <Text style={styles.industry}>{industry.industryName}</Text>
                            </View>
                          </View>
                        ))}
                      </View>

                      {/* Professions */}
                      {platform.professions.map((profession, index) => (
                        <View key={index} style={styles.professionContainer}>
                          <View style={[styles.innerShadowBox, styles.boxCommon, { backgroundColor: theme.backgroundColorSecondary }]}>
                            <View style={styles.iconBox} themed={false}>
                              <FastImage
                                source={{ uri: profession.professionIcon }}
                                style={globals.width_height_full}
                                resizeMode="stretch"
                              />
                            </View>
                            <Text style={styles.platformDetailsText}>{profession.professionName}</Text>
                          </View>

                          {/* SubProfessions with Year Pickers */}
                          {profession.subProfessions.map((subProfession, subIndex) => (
                            <View
                              key={subIndex}
                              style={styles.view8}
                            >
                              <View style={[styles.innerShadowBox, styles.boxCommon, { backgroundColor: theme.backgroundColorSecondary }]}>
                                <Text style={styles.platformDetailsText}>
                                  {subProfession.subProfessionName}
                                </Text>
                              </View>
                              <View style={styles.editContainer}>
                                {editingPlatformId === platform.platformPermanentId ? (
                                  <View style={styles.view9} >
                                    {/* Starting Year Dropdown */}
                                    <TouchableOpacity
                                      style={styles.yearPickerContainer}
                                      onPress={() => {
                                        setShowYearPicker({
                                          visible: true,
                                          type: 'start',
                                          subProfessionId: subProfession.subProfessionId,
                                        });
                                      }}
                                    >
                                      <Text style={styles.yearPickerText}>
                                        {editingYears[subProfession.subProfessionId]?.startingYear ||
                                          subProfession.startingYear ||
                                          'Start'}
                                      </Text>
                                    </TouchableOpacity>

                                    <Text style={styles.text1}> - </Text>

                                    {/* Ending Year Dropdown */}
                                    <TouchableOpacity
                                      style={styles.yearPickerContainer}
                                      onPress={() => {
                                        setShowYearPicker({
                                          visible: true,
                                          type: 'end',
                                          subProfessionId: subProfession.subProfessionId,
                                        });
                                      }}
                                    >
                                      <Text style={styles.yearPickerText}>
                                        {editingYears[subProfession.subProfessionId]?.endingYear ||
                                          subProfession.endingYear ||
                                          'End'}
                                      </Text>
                                    </TouchableOpacity>
                                  </View>
                                ) : (
                                  <Text style={styles.subProfessionYear}>
                                    {subProfession.startingYear ?? ''} - {subProfession.endingYear ?? ''}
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

                  {(ownerId === userId || (platform.outputWebModelList ?? []).length > 0) && (
                    <>
                      <View style={styles.w100}>
                        <Text style={styles.text}>Projects</Text>
                      </View>

                      <ScrollView
                        horizontal
                        contentContainerStyle={styles.margin1}
                        style={styles.scrollView}
                      >
                        {ownerId === userId && (
                          <View style={{ marginRight: responsiveWidth(2) }}>
                            <TouchableOpacity
                              onPress={() => openImagePicker(platform.platformPermanentId)}
                              style={styles.touchableOpacity}
                            >
                              <FastImage
                                source={Images.postlight}
                                style={styles.fastImage}
                              />
                            </TouchableOpacity>
                          </View>
                        )}

                        {(platform.outputWebModelList ?? []).map((file, fileIndex) => (
                          <TouchableOpacity
                            key={file.id}
                            activeOpacity={0.85}
                            onPress={() => {
                              const urls = (platform.outputWebModelList ?? []).map(f => ({
                                url: f.filePath,
                                props: {
                                  fileStatus: f.fileStatus,
                                  description: f.description,
                                },
                              }));
                              setImageViewerUrls(urls);
                              setImageViewerIndex(fileIndex);
                              setImageViewerVisible(true);
                            }}
                          >
                            <View style={styles.view3}>
                              <FastImage
                                source={{
                                  uri: file.filePath,
                                  priority: FastImage.priority.normal,
                                }}
                                style={globals.width_height_full}
                                resizeMode={FastImage.resizeMode.cover}
                              />
                              {file.fileStatus === 'PENDING' && (
                                <View style={styles.statusBadge}>
                                  <Text style={styles.badgeText}>⏳ Pending</Text>
                                </View>
                              )}
                              {file.description ? (
                                <View style={styles.view5}>
                                  <Text style={styles.fileDescription}>{file.description}</Text>
                                </View>
                              ) : null}
                            </View>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </>
                  )}

                </View>
              );
            })
          )}
        </ScrollView>
      )}


      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalView}>
          <View style={styles.modalContent}>
            {selectedImage && (
              <FastImage
                source={{ uri: selectedImage.uri }}
                style={[globals.width_height_full, { borderRadius: 6 }]}
                resizeMode={FastImage.resizeMode.contain}
              />
            )}
            <TextInput
              style={styles.textInput}
              placeholder="Enter description"
              value={description}
              onChangeText={setDescription}
              placeholderTextColor={theme.color}
            />
            <TouchableOpacity style={styles.uploadButton} onPress={uploadImage}>
              <Text style={styles.textStyle}>Upload Image</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.textStyle}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Modal
        animationType="slide"
        transparent={true}
        visible={showYearPicker.visible}
        onRequestClose={() => setShowYearPicker({ visible: false, type: '', subProfessionId: null })}
      >
        <View style={styles.yearPickerModalView}>
          <View style={styles.yearPickerModalContent}>
            <Text style={styles.yearPickerModalTitle}>
              Select {showYearPicker.type === 'start' ? 'Starting' : 'Ending'} Year
            </Text>

            <ScrollView style={styles.yearScrollView}>
              {yearOptions.map((year) => (
                <TouchableOpacity
                  key={year.toString()}
                  style={styles.yearOption}
                  onPress={() => {
                    const currentStartingYear =
                      editingYears[showYearPicker.subProfessionId]?.startingYear?.toString() ||
                      platformData
                        .flatMap((p) => p.professions)
                        .flatMap((prof) => prof.subProfessions)
                        .find((sp) => sp.subProfessionId === showYearPicker.subProfessionId)?.startingYear?.toString();

                    const currentEndingYear =
                      editingYears[showYearPicker.subProfessionId]?.endingYear?.toString() ||
                      platformData
                        .flatMap((p) => p.professions)
                        .flatMap((prof) => prof.subProfessions)
                        .find((sp) => sp.subProfessionId === showYearPicker.subProfessionId)?.endingYear?.toString();

                    // Validation
                    if (showYearPicker.type === 'start') {
                      if (currentEndingYear && parseInt(year, 10) > parseInt(currentEndingYear, 10)) {
                        Alert.alert(
                          'Invalid Selection',
                          'Starting year cannot be after ending year.',
                          [{ text: 'OK' }]
                        );
                        return;
                      }
                    } else {
                      if (currentStartingYear && parseInt(year, 10) < parseInt(currentStartingYear, 10)) {
                        Alert.alert(
                          'Invalid Selection',
                          'Ending year cannot be before starting year.',
                          [{ text: 'OK' }]
                        );
                        return;
                      }
                    }

                    // Update the year
                    setEditingYears((prev) => ({
                      ...prev,
                      [showYearPicker.subProfessionId]: {
                        ...prev[showYearPicker.subProfessionId],
                        [showYearPicker.type === 'start' ? 'startingYear' : 'endingYear']: year.toString(),
                      },
                    }));

                    Toast.show({
                      type: 'success',
                      text1: `${showYearPicker.type === 'start' ? 'Starting' : 'Ending'} year updated`,
                      position: 'bottom',
                    });

                    setShowYearPicker({ visible: false, type: '', subProfessionId: null });
                  }}
                >
                  <Text style={styles.yearOptionText}>{year}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity
              style={styles.yearPickerCancelButton}
              onPress={() => setShowYearPicker({ visible: false, type: '', subProfessionId: null })}
            >
              <Text style={styles.yearPickerCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Modal
        visible={imageViewerVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setImageViewerVisible(false)}
      >
        <ImageViewer
          imageUrls={imageViewerUrls}
          index={imageViewerIndex}
          enableSwipeDown={true}
          onSwipeDown={() => setImageViewerVisible(false)}
          onCancel={() => setImageViewerVisible(false)}
          saveToLocalByLongPress={false}
          useNativeDriver={true}
          renderHeader={() => (
            <TouchableOpacity
              style={styles.imageViewerClose}
              onPress={() => setImageViewerVisible(false)}
            >
              <Feather name="x" size={26} color="#fff" />
            </TouchableOpacity>
          )}
          renderFooter={(currentIndex) => {
            const current = imageViewerUrls[currentIndex];
            const desc = current?.props?.description;
            const isPending = current?.props?.fileStatus === 'PENDING';
            return (
              <View style={styles.imageViewerFooter}>
                {isPending && (
                  <View style={styles.imageViewerBadge}>
                    <Text style={styles.badgeText}>⏳ Pending Review</Text>
                  </View>
                )}
                {desc ? (
                  <Text style={styles.imageViewerDesc}>{desc}</Text>
                ) : null}
              </View>
            );
          }}
          footerContainerStyle={styles.imageViewerFooterContainer}
        />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  text1: {

    fontSize: responsiveFontSize(1.5),
    marginHorizontal: 2,
  },
  view9: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  view8: {
    flexDirection: 'column',
    alignItems: 'center',
    // justifyContent: 'space-between',
  },
  leftContainer: {
    width: "30%",
  },

  rightContainer: {
    alignItems: 'flex-end',
    width: "70%",
    justifyContent: "flex-end"
  },
  view5: { borderWidth: 1 },
  view3: {
    width: 130,
    height: 150,
    borderWidth: 1,
    backgroundColor: '#F5F5F5',
    marginRight: responsiveWidth(2),
  },
  modalContent: {
    width: '80%',
    height: 400,
    borderRadius: 10,
    padding: 10,
  },
  fastImage: {
    width: 80,
    height: 80,
    alignSelf: 'center',
    top: 29,
  },
  touchableOpacity: {
    width: 130,
    height: 150,
    borderWidth: 1,
  },
  scrollView: { width: '100%', padding: responsiveWidth(1) },
  text: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 10,
    textDecorationLine: 'underline',
  },
  w100: { width: '100%' },
  view1: {
    width: '70%',
    paddingHorizontal: responsiveWidth(1),
  },
  view: {
    width: responsiveWidth(25),
    height: responsiveHeight(10),
    marginBottom: responsiveHeight(1),
  },


  expandedContainerMain: {
    flexDirection: 'row',
    width: "100%",
    justifyContent: 'space-between'
  },
  loader: { textAlign: 'center' },
  btnText: { fontSize: responsiveFontSize(2), color: 'white' },
  expanderButton: {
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
  },
  platformDetailsText: { fontSize: responsiveFontSize(1.8), fontWeight: '500', },
  editingTxtInput: {
    flex: 1,
    fontSize: responsiveFontSize(1.8),
  },
  containers: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  yearPickerText: {

    fontSize: responsiveFontSize(1.6),
    textAlign: 'center',
  },
  yearPickerModalView: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  yearPickerModalContent: {
    width: '80%',
    maxHeight: '70%',
    borderRadius: 10,
    padding: 20,
  },
  yearPickerModalTitle: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',

    marginBottom: 15,
    textAlign: 'center',
  },
  yearScrollView: {
    maxHeight: responsiveHeight(50),
  },
  yearOption: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  yearOptionText: {
    fontSize: responsiveFontSize(2),

    textAlign: 'center',
  },
  yearPickerCancelButton: {
    backgroundColor: '#f44336',
    borderRadius: 8,
    padding: 12,
    marginTop: 15,
  },
  yearPickerCancelText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: responsiveFontSize(1.8),
  },

  yearPickerContainer: {
    borderRadius: 8,
    height: 44,
    width: 70,
    justifyContent: 'center',

    borderWidth: 1,
    borderColor: '#ddd',
  },

  subProfessionYear: {

    textAlign: 'center',
    fontSize: responsiveFontSize(1.7),
    fontWeight: '500',
  },

  editButton: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textDecorationLine: 'underline',
    alignSelf: 'flex-end',
    paddingRight: responsiveWidth(3),
    top: responsiveHeight(0.5),

  },
  downArrow: {
    width: 20,
    height: 20,
    marginRight: responsiveWidth(2),
  },
  bio_title_text: {
    fontWeight: 'bold',
    fontSize: 14,
    fontFamily: 'Cochin',
    width: responsiveWidth(70),
    textAlign: 'left',
    right: 2,
  },
  platformContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 12,
    marginTop: 12
  },
  platformName: {
    fontWeight: '700',
    fontSize: responsiveFontSize(1.6),
    flexWrap: 'wrap',
    textAlign: 'center',
    flexWrap: 'wrap',
  },

  industry: {
    fontWeight: '500',
    fontSize: responsiveFontSize(1.8),
    textAlign: 'left',
    width: '100%',
  },
  professionContainer: {
    marginBottom: 5,
  },
  innerShadowBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(0.3),
    borderRadius: 10,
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
  iconBox: {
    width: 40,
    height: 40,
    marginRight: responsiveWidth(2),
  },
  textInput: {
    width: '100%',
    padding: 8,
    borderColor: '#ccc',
    borderWidth: 1,
    marginVertical: 8,
    borderRadius: 8,
    marginTop: 20
  },
  modalView: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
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
  margin1: { margin: 1 },
  statusBadge: {
    position: 'absolute',
    top: responsiveHeight(0.8),
    left: responsiveWidth(1.5),
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(0.4),
    borderRadius: 20,
    backgroundColor: '#e67e22',  // orange for pending
    zIndex: 10,
  },
  badgeText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.2),
    fontWeight: '600',
  },

  imageViewerClose: {
    position: 'absolute',
    top: responsiveHeight(5),
    right: responsiveWidth(4),
    zIndex: 20,
    padding: 6,
  },
  imageViewerFooterContainer: {
    bottom: responsiveHeight(4),
    width: responsiveWidth(100),
    alignItems: 'center',
  },
  imageViewerFooter: {
    alignItems: 'center',
    gap: 6,
    paddingBottom: responsiveHeight(1),
  },
  imageViewerBadge: {
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(0.5),
    backgroundColor: '#e67e22',
    borderRadius: 20,
  },
  imageViewerDesc: {
    color: '#fff',
    fontSize: responsiveFontSize(1.6),
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(0.5),
    borderRadius: 8,
  },

});
