import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from "@react-navigation/native";
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Checkbox } from 'react-native-paper';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { Images } from '../../src/constants/assetsImports';
import privateAPI from '../api/privateAPI';
import PublicAPI from '../api/publicAPI';

const IndustryUpdateTwo = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { userId } = route.params || {};

    console.log('Received userId:', userId);
    const [tempData, setTempData] = useState({})
    const checked = route?.params?.checked
    const [makeData, setMakeData] = useState([])
    const [toggleCheckBox, setToggleCheckBox] = useState([]);
    const [isSaving, setIsSaving] = useState(false);
    useEffect(() => {
        //    setMakeData([])
        const fetchData = async () => {
            try {
                const id = await AsyncStorage.getItem('userId');
                console.log(`User Id from ISconfirm ${id}`)
                const response = await PublicAPI.post(
                    `/industryUser/getTemporaryDuplicateDetails`,
                    {
                        userId: parseInt(id),
                    },
                );
                console.log(response)
                setTempData(response.data || {});
            } catch (error) {
                console.log('Error fetching data:', error);
            }
        };

        fetchData();
    }, [])


    const makeActiveInd = (indKey, status) => {
        let prevInd = { ...tempData };
        prevInd[indKey].inductryActive = status;
        setTempData(prevInd)
    }

    const makeActivePlatform = (indKey, status, platformInx) => {
        let prevInd = { ...tempData };
        prevInd[indKey].platforms[platformInx].active = status;
        setTempData(prevInd)
    }


    const makeActiveProfessions = (indKey, status, platformInx, prefesInx) => {
        let prevInd = { ...tempData };
        prevInd[indKey].platforms[platformInx].professions[prefesInx].active = status;
        setTempData(prevInd)
    }

    const makeFormattedData = (indName, platName, profName, subProfName) => {
        let prev = [...makeData];
        const isIndIndex = prev.findIndex(i => i.industriesName === indName);
        if (isIndIndex === -1) {
            prev.push({ industriesName: indName, platformDetails: [{ platformName: platName, professionDetails: [{ professionName: profName, subProfessionName: [subProfName] }] }] })
        } else {

            const isPlatformIndex = prev[isIndIndex].platformDetails.findIndex(p => p.platformName === platName);

            if (isPlatformIndex === -1) {
                prev[isIndIndex].platformDetails.push({ platformName: platName, professionDetails: [{ professionName: profName, subProfessionName: [subProfName] }] })
            } else {
                const isProfNameIndex = prev[isIndIndex].platformDetails[isPlatformIndex].professionDetails.findIndex(pd => pd.professionName === profName)
                console.log(isProfNameIndex)
                if (isProfNameIndex === -1) {

                    prev[isIndIndex].platformDetails[isPlatformIndex].professionDetails.push({ professionName: profName, subProfessionName: [subProfName] })
                    console.log("WORKOK")
                } else {

                    const isSubProfFound = prev[isIndIndex].platformDetails[isPlatformIndex].professionDetails[isProfNameIndex].subProfessionName.includes(subProfName)
                    if (isSubProfFound) {
                        //Sub Profession Found
                        console.log("Do remove")
                        //prev.splice(isIndIndex, 1)
                    } else {
                        prev[isIndIndex].platformDetails[isPlatformIndex].professionDetails[isProfNameIndex].subProfessionName.push(subProfName)
                    }
                }
            }
        }
        setMakeData(prev)

        let prevCheckTog = [...toggleCheckBox]
        const joinCheckBox = `${indName}-${platName}-${profName}-${subProfName}`
        const isFound = prevCheckTog.findIndex(p => p === joinCheckBox)
        if (isFound === -1) {
            prevCheckTog.push(joinCheckBox)
        } else {
            prevCheckTog.splice(isFound, 1)
            prev.splice(isIndIndex, 1)
        }
        setToggleCheckBox(prevCheckTog)
    }

    const makeActiveCheckbox = (ind, plat, pref, subPre) => {
        const isCheck = toggleCheckBox.includes(`${ind}-${plat}-${pref}-${subPre}`)
        return isCheck ? "checked" : "unchecked"
    }

    console.log(`Organisations is : ${JSON.stringify(makeData)}`);
    console.log(toggleCheckBox)



    const handleDeleteTemporaryDetails = async () => {
        try {
            const userId = await AsyncStorage.getItem('userId')
            const response = await privateAPI.post(
                '/industryUser/deleteTemporaryDetails',
                {
                    userId: userId,
                }
            );

            if (response.status === 200) {
                console.log('Temporary details deleted successfully');

                navigation.goBack();
            }
        } catch (error) {
            console.error('Failed to delete temporary details:', error);
            Alert.alert('Error', 'Failed to delete temporary details');
        }
    }

    const handleSave = async () => {
        try {
            setIsSaving(true); // ✅ start loading

            const id = await AsyncStorage.getItem('userId');
            const userType = await AsyncStorage.getItem('usertype');

            console.log(`User Id from IS Confirm ${id}`);

            const response = await privateAPI.post(
                `/industryUser/updatePermanentDetails?userId=${id}`,
                makeData
            );

            Alert.alert('Success', 'Added successfully');
            console.log('Registration successful:', response.data);

            if (userType === 'Industry User') {
                navigation.navigate('User Profile');
            } else {
                navigation.navigate('Tabbar', { userId: id });
            }

        } catch (error) {
            console.log('Registration failed:', error);
        } finally {
            setIsSaving(false); // ✅ stop loading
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
        <ScrollView>
            <View style={styles.container}>
                <View style={styles.header}>
                    <Image
                        style={styles.logoicon}
                        source={Images.loginfilmhook}
                        resizeMode="stretch"
                    />

                    <View style={styles.userTypeRow}>
                        <Text style={styles.userTypeText}>{userType}</Text>
                    </View>
                </View>

                {
                    Object.keys(tempData).map((industries) => (
                        <>
                            {/* <View style={styles.searchBox}> */}
                            <Text style={styles.industries}>Industry</Text>
                            <View style={styles.inputBox}>
                                <Text style={styles.input}>{industries}</Text>
                                <TouchableOpacity
                                    style={styles.radioOuter}
                                    onPress={() =>
                                        makeActiveInd(industries, !tempData[industries].inductryActive)
                                    }
                                >
                                    {tempData[industries]?.inductryActive && (
                                        <View style={styles.radioInner} />
                                    )}
                                </TouchableOpacity>
                            </View>
                            {/* </View> */}

                            {tempData[industries]?.inductryActive && tempData[industries].platforms.map((platform, platformInx) => (
                                <>

                                    <Text style={styles.platform}>Platform</Text>
                                    <View style={styles.inputBox}>
                                        <Text style={styles.input}>{platform.platformName}</Text>
                                        <TouchableOpacity
                                            style={styles.radioOuter}
                                            onPress={() => {
                                                makeActivePlatform(
                                                    industries,
                                                    !tempData[industries].platforms[platformInx].active,
                                                    platformInx
                                                );
                                            }}
                                        >
                                            {tempData[industries].platforms[platformInx].active && (
                                                <View style={styles.radioInner} />
                                            )}
                                        </TouchableOpacity>
                                    </View>


                                    {tempData[industries].platforms[platformInx].active && tempData[industries].platforms[platformInx].professions.map((prof, profInx) => (
                                        <>

                                            <Text style={styles.Profession}>Profession</Text>
                                            <View style={styles.inputBox}>
                                                <Text style={styles.input}>{prof?.professionName}</Text>
                                                <TouchableOpacity
                                                    style={styles.radioOuter}
                                                    onPress={() => {
                                                        makeActiveProfessions(
                                                            industries,
                                                            !tempData[industries].platforms[platformInx].professions[profInx].active,
                                                            platformInx,
                                                            profInx
                                                        );
                                                    }}
                                                >
                                                    {tempData[industries].platforms[platformInx].professions[profInx].active && (
                                                        <View style={styles.radioInner} />
                                                    )}
                                                </TouchableOpacity>
                                            </View>

                                            {tempData[industries].platforms[platformInx].professions[profInx].active && (
                                                <View>

                                                    {/* ✅ SHOW ONLY ONCE */}
                                                    <Text style={styles.subProfession}>SubProfession</Text>

                                                    <View style={styles.rowWrapContainer}>
                                                        {prof.subProfessionName?.map(spName => (
                                                            <View style={styles.checkboxContainer} key={spName}>
                                                                <Checkbox
                                                                    status={makeActiveCheckbox(
                                                                        industries,
                                                                        platform.platformName,
                                                                        prof?.professionName,
                                                                        spName
                                                                    )}
                                                                    onPress={() => {
                                                                        makeFormattedData(
                                                                            industries,
                                                                            platform.platformName,
                                                                            prof?.professionName,
                                                                            spName
                                                                        );
                                                                    }}
                                                                />
                                                                <Text style={styles.inputcheckbox}>{spName}</Text>
                                                            </View>
                                                        ))}
                                                    </View>

                                                </View>
                                            )}

                                        </>
                                    ))}
                                </>
                            ))}

                        </>
                    ))

                }
                <View style={styles.actionContainer}>
                    <TouchableOpacity
                        onPress={() => handleDeleteTemporaryDetails()}
                        style={styles.backButton}
                    >
                        <Text style={styles.actionText}>Back</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={handleSave}
                        style={styles.nextButton}
                        disabled={isSaving} 
                    >
                        {isSaving ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.actionText}>Save</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>

        </ScrollView>
    );
};

export default IndustryUpdateTwo;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    header: {
        width: "100%",
        alignItems: "center",
    },
    logoicon: {
        height: responsiveHeight(17),
        width: responsiveWidth(87),
    },

    userTypeRow: {
        width: "100%",
        alignItems: "flex-end",
        marginTop: -35,
        paddingRight: 40,
    },

    userTypeText: {
        fontSize: responsiveFontSize(1.8),
        fontWeight: "600",
        color: "#00a2e8",
    },
    // searchBox: {
    //     width: '100%',
    //     marginBottom: 10,
    //     position: 'relative',
    //     left: responsiveWidth(1),

    // },
    radioOuter: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: 'black',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        bottom: responsiveHeight(2.5),
        left: responsiveWidth(2),
    },

    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: 'black',
    },

    input: {
        // borderWidth: 1,
        color: "black",
        borderColor: '#ccc',
        padding: 10,
        top: responsiveHeight(0.6),
        left: responsiveWidth(7)
    },
    inputcheckbox: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        color: "black",
        borderColor: '#ccc',
        padding: 10,
    },
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: responsiveWidth(2),
        marginBottom: 10,
        borderWidth: responsiveWidth(0.5),
        width: responsiveWidth(75),
    },
    backButton: {
        backgroundColor: 'black',
        borderRadius: responsiveWidth(1),
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 18,
        paddingVertical: 5
    },
    nextButton: {
        backgroundColor: '#07a4f5',
        borderRadius: responsiveWidth(1),
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 18,
        paddingVertical: 5,
    },
    industries: {
        left: responsiveWidth(2),
        color: 'black'
    },
    platform: {
        left: responsiveWidth(2),
        color: 'black'
    },
    Profession: {
        left: responsiveWidth(2),
        color: 'black'
    },
    subProfession: {
        color: 'black',
        top: responsiveHeight(1),
        textAlign: "center"
    },
    rowWrapContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginTop: 10,
        justifyContent: "center"
    },
    actionContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: responsiveWidth(4),
        columnGap: responsiveWidth(18),
    },

    actionText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: responsiveFontSize(1.8),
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
});