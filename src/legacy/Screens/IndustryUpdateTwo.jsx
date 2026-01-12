import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from '../../components/themed';

import Feather from '@react-native-vector-icons/feather';
import { Alert, Animated, Image, StyleSheet } from 'react-native';
import { Checkbox } from 'react-native-paper';
import privateAPI from '../../api/privateAPI';
import PublicAPI from '../../api/publicAPI';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from './../../constants/assetsImports';

// Animated Box Component
const AnimatedBox = ({ children, delay = 0, style }) => {
  const animValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(animValue, {
      toValue: 1,
      delay,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();
  }, [animValue, delay]);

  const translateY = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0],
  });

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: animValue,
          transform: [{ translateY }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

const IndustryUpdateTwo = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { userId } = route.params || {};
  const theme = useContext(ThemeContext);
  const [tempData, setTempData] = useState({});
  const [makeData, setMakeData] = useState([]);
  const [toggleCheckBox, setToggleCheckBox] = useState([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const id = await AsyncStorage.getItem('userId');
        console.log(`User Id from ISconfirm ${id}`);
        const response = await PublicAPI.post(`/industryUser/getTemporaryDuplicateDetails`, {
          userId: parseInt(id, 10),
        });
        console.log(response);
        setTempData(response.data || {});

        // Trigger fade-in animation after data is loaded
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }).start();
      } catch (error) {
        console.log('Error fetching data:', error);
      }
    };

    fetchData();
  }, [fadeAnim]);

  const makeActiveInd = (indKey, status) => {
    let prevInd = { ...tempData };
    prevInd[indKey].inductryActive = status;
    setTempData(prevInd);
  };

  const makeActivePlatform = (indKey, status, platformInx) => {
    let prevInd = { ...tempData };
    prevInd[indKey].platforms[platformInx].active = status;
    setTempData(prevInd);
  };

  const makeActiveProfessions = (indKey, status, platformInx, prefesInx) => {
    let prevInd = { ...tempData };
    prevInd[indKey].platforms[platformInx].professions[prefesInx].active = status;
    setTempData(prevInd);
  };

  const makeFormattedData = (indName, platName, profName, subProfName) => {
    let prev = [...makeData];
    const isIndIndex = prev.findIndex(i => i.industriesName === indName);
    if (isIndIndex === -1) {
      prev.push({
        industriesName: indName,
        platformDetails: [
          {
            platformName: platName,
            professionDetails: [{ professionName: profName, subProfessionName: [subProfName] }],
          },
        ],
      });
    } else {
      const isPlatformIndex = prev[isIndIndex].platformDetails.findIndex(
        p => p.platformName === platName,
      );

      if (isPlatformIndex === -1) {
        prev[isIndIndex].platformDetails.push({
          platformName: platName,
          professionDetails: [{ professionName: profName, subProfessionName: [subProfName] }],
        });
      } else {
        const isProfNameIndex = prev[isIndIndex].platformDetails[
          isPlatformIndex
        ].professionDetails.findIndex(pd => pd.professionName === profName);
        console.log(isProfNameIndex);
        if (isProfNameIndex === -1) {
          prev[isIndIndex].platformDetails[isPlatformIndex].professionDetails.push({
            professionName: profName,
            subProfessionName: [subProfName],
          });
          console.log('WORKOK');
        } else {
          const isSubProfFound =
            prev[isIndIndex].platformDetails[isPlatformIndex].professionDetails[
              isProfNameIndex
            ].subProfessionName.includes(subProfName);
          if (isSubProfFound) {
            console.log('Do remove');
          } else {
            prev[isIndIndex].platformDetails[isPlatformIndex].professionDetails[
              isProfNameIndex
            ].subProfessionName.push(subProfName);
          }
        }
      }
    }
    setMakeData(prev);

    let prevCheckTog = [...toggleCheckBox];
    const joinCheckBox = `${indName}-${platName}-${profName}-${subProfName}`;
    const isFound = prevCheckTog.findIndex(p => p === joinCheckBox);
    if (isFound === -1) {
      prevCheckTog.push(joinCheckBox);
    } else {
      prevCheckTog.splice(isFound, 1);
      prev.splice(isIndIndex, 1);
    }
    setToggleCheckBox(prevCheckTog);
  };

  const makeActiveCheckbox = (ind, plat, pref, subPre) => {
    const isCheck = toggleCheckBox.includes(`${ind}-${plat}-${pref}-${subPre}`);
    return isCheck ? 'checked' : 'unchecked';
  };

  console.log(`Organisations is : ${JSON.stringify(makeData)}`);
  console.log(toggleCheckBox);

  const handleDeleteTemporaryDetails = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await axios.post(
        'https://filmhookapps.com/industryUser/deleteTemporaryDetails',
        {
          userId: userId,
        },
      );
      if (response.status === 200) {
        console.log('Temporary details deleted successfully');
        navigation.goBack();
      }
    } catch (error) {
      console.error('Failed to delete temporary details:', error);
      Alert.alert('Error', 'Failed to delete temporary details');
    }
  };

  const handleSave = async () => {
    try {
      const id = await AsyncStorage.getItem('userId');
      const userType = await AsyncStorage.getItem('usertype');
      console.log(`User Id from IS Confirm ${id}`);

      const response = await privateAPI.post(
        `/industryUser/updatePermanentDetails?userId=${id}`,
        makeData,
      );
      Alert.alert('Success', 'Added successfully');
      console.log('Registration successful:', response.data);
      if (userType === 'Industry User') {
        navigation.navigate('User Profile');
      } else {
        navigation.navigate('IndustryUpdateDocs', { userId });
      }
    } catch (error) {
      console.log('Registration failed:', error);
    }
  };

  return (
    <ScrollView style={styles.scrollView}>
      <Animated.View style={[styles.mainContainer, { opacity: fadeAnim }]}>
        <Image
          style={styles.mainLogo}
          source={Images.filmhook}
          resizeMode="contain"
        />
        <Text style={styles.userTypeText}>Industry User</Text>

        {Object.keys(tempData).map((industries, indIndex) => (
          <AnimatedBox key={industries} delay={indIndex * 100}>
            <View style={[styles.searchBox, { backgroundColor: theme.backgroundColorSecondary, }]}>
              <Text style={[styles.labelText, styles.industries]}>Industry</Text>
              <View style={styles.toggleButtonContainer} themed={false}>
                <Text style={[styles.input]}>{industries}</Text>
                <TouchableOpacity
                  style={[styles.toggleButton]}
                  onPress={() => makeActiveInd(industries, !tempData[industries].inductryActive)}
                  activeOpacity={0.7}
                >
                  {tempData[industries]?.inductryActive && (
                    <View style={styles.toggleActive} />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {tempData[industries]?.inductryActive &&
              tempData[industries].platforms.map((platform, platformInx) => (
                <AnimatedBox key={`${industries}-${platformInx}`} delay={(indIndex * 100) + ((platformInx + 1) * 80)}>
                  <View style={[styles.searchBox, styles.nestedBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                    <Text style={[styles.labelText, styles.platform]}>Platform</Text>
                    <View style={styles.toggleButtonContainer} themed={false}>
                      <Text style={[styles.input]}>{platform.platformName}</Text>
                      <TouchableOpacity
                        style={[styles.toggleButton]}
                        onPress={() => {
                          makeActivePlatform(
                            industries,
                            !tempData[industries].platforms[platformInx].active,
                            platformInx,
                          );
                        }}
                        activeOpacity={0.7}
                      >
                        {tempData[industries].platforms[platformInx].active && (
                          <View style={styles.toggleActive} />
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>

                  {tempData[industries].platforms[platformInx].active &&
                    tempData[industries].platforms[platformInx].professions.map((prof, profInx) => (
                      <AnimatedBox key={`${industries}-${platformInx}-${profInx}`} delay={(indIndex * 100) + ((platformInx + 1) * 80) + ((profInx + 1) * 60)}>
                        <View style={[styles.searchBox, styles.nestedBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                          <Text style={[styles.labelText, styles.Profession]}>Profession</Text>
                          <View style={styles.toggleButtonContainer} themed={false}>
                            <Text style={[styles.input]}>{prof?.professionName}</Text>
                            <TouchableOpacity
                              style={[styles.toggleButton]}
                              onPress={() => {
                                makeActiveProfessions(
                                  industries,
                                  !tempData[industries].platforms[platformInx].professions[profInx].active,
                                  platformInx,
                                  profInx,
                                );
                              }}
                              activeOpacity={0.7}
                            >
                              {tempData[industries].platforms[platformInx].professions[profInx].active && (
                                <View style={styles.toggleActive} />
                              )}
                            </TouchableOpacity>
                          </View>
                        </View>

                        {tempData[industries].platforms[platformInx].professions[profInx].active &&
                          prof.subProfessionName?.map((spName, spIdx) => (
                            <AnimatedBox
                              key={`${industries}-${platformInx}-${profInx}-${spIdx}`}
                              delay={(indIndex * 100) + ((platformInx + 1) * 80) + ((profInx + 1) * 60) + ((spIdx + 1) * 40)}
                            >
                              <View
                                style={[styles.subProfessionRow,]}
                              >
                                <Text style={[styles.labelText, styles.subProfession]}>SubProfession</Text>
                                <View style={styles.checkboxContainer}>
                                  <Checkbox
                                    status={makeActiveCheckbox(
                                      industries,
                                      platform.platformName,
                                      prof?.professionName,
                                      spName,
                                    )}
                                    onPress={() => {
                                      makeFormattedData(
                                        industries,
                                        platform.platformName,
                                        prof?.professionName,
                                        spName,
                                      );
                                    }}
                                    color="#00a2e8"
                                  />
                                  <Text style={[styles.inputcheckbox]}>{spName}</Text>
                                </View>
                              </View>
                            </AnimatedBox>
                          ))}
                      </AnimatedBox>
                    ))}
                </AnimatedBox>
              ))}
          </AnimatedBox>
        ))}

        {/* Action Buttons */}
        <View style={styles.actionButtonContainer}>
          <TouchableOpacity
            onPress={() => handleDeleteTemporaryDetails()}
            style={[styles.actionButton, styles.backButton]}
            activeOpacity={0.8}
          >
            <Feather name='arrow-left' size={20} color="white" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleSave}
            style={[styles.actionButton, styles.confirmButton]}
            activeOpacity={0.8}
          >
            <Text style={styles.actionButtonText}>Confirm</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </ScrollView>
  );
};

export default IndustryUpdateTwo;

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  mainContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  mainLogo: {
    width: "100%",
    height: 140,
    marginBottom: 16,
  },
  userTypeText: {
    color: "#00a2e8",
    fontSize: 16,
    fontWeight: "600",
    alignSelf: "flex-end",
    marginBottom: 24,
    letterSpacing: 0.5,
  },
  searchBox: {
    width: "100%",
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderColor: '#e0e0e0'
  },
  nestedBox: {
    marginLeft: 16,
    marginBottom: 8,
    borderColor: '#e0e0e0'
  },
  labelText: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    opacity: 0.7,
  },
  input: {
    fontSize: 15,
    fontWeight: "500",
    flex: 1,
  },
  inputcheckbox: {
    fontSize: 15,
    fontWeight: "400",
    marginLeft: 8,
    flex: 1,
  },
  toggleButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleButton: {
    width: 44,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: 'center',
    padding: 2,
    borderColor: '#e0e0e0'

  },
  toggleActive: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#00a2e8",
    alignSelf: 'flex-end',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  subProfessionRow: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginLeft: 32,
    marginBottom: 6,
    borderLeftWidth: 2,
    borderColor: '#e0e0e0'
  },
  industries: {
    // Inherits from labelText
  },
  platform: {
    // Inherits from labelText
  },
  Profession: {
    // Inherits from labelText
  },
  subProfession: {
    // Inherits from labelText
  },
  actionButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 20,
    gap: 12,
  },
  actionButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  backButton: {
    backgroundColor: "#ef4444",
    minWidth: 52,
  },
  confirmButton: {
    backgroundColor: "#00a2e8",
    flex: 1,
  },
  actionButtonText: {
    fontWeight: "600",
    fontSize: 16,
    color: 'white',
    letterSpacing: 0.5,
  },
});