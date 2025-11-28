import React, { useEffect, useState, useCallback } from 'react';
import {
  Alert,
  FlatList,
  ImageBackground,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useNavigation, useRoute } from '@react-navigation/native';
import privateAPI from '../../api/privateAPI';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FastImage from '@d11/react-native-fast-image';
import { Images } from '../../../src/constants/assetsImports';

export default function Postview() {
  const [userData, setUserData] = useState([]);
  const navigation = useNavigation();
  const route = useRoute();
  const { selectedJobId, address } = route.params;

  const fetchData = async () => {
    try {
      if (address == null) {
        const response = await privateAPI.post(`audition/getAuditionByCategory`, {
          flag: false,
          auditionCategory: selectedJobId,
        });
        const responseData = response.data;
        setUserData(responseData.data['Audition List']);
      } else {
        const response = await privateAPI.post(`audition/getAuditionByCategory`, {
          flag: true,
          auditionCategory: selectedJobId,
          searchKey: address,
        });
        const responseData = response.data;
        setUserData(responseData.data['Audition List']);
      }
    } catch (error) {
      console.log('Error fetching data:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedJobId]);

  const handleAttend = useCallback(async (auditionId, setAttended) => {
    try {
      const id = await AsyncStorage.getItem('userId');
      await privateAPI.post(`audition/auditionAcceptance`, {
        auditionAccepted: true,
        auditionAcceptanceUser: id,
        auditionRefId: auditionId,
      });
      setAttended(true);
      Alert.alert('Success');
      fetchData();
    } catch (error) {
      console.log('Error marking attendance:', error);
    }
  }, []);

  const handleDeny = useCallback(async auditionId => {
    try {
      const id = await AsyncStorage.getItem('userId');
      await privateAPI.post(`audition/auditionIgnorance`, {
        isIgnoranceAccepted: true,
        auditionIgnoranceUser: id,
        auditionRefId: auditionId,
      });
      Alert.alert('Success');
      fetchData();
    } catch (error) {
      console.log('Error marking ignorance:', error);
    }
  }, []);

  const auditionDelete = useCallback(async (auditionId, createdBy) => {
    try {
      const response = await privateAPI.post(`audition/deleteAuditionById`, {
        auditionId: auditionId,
        auditionCreatedBy: createdBy,
      });
      Alert.alert('Audition deleted');
      console.log('Audition deleted response', response.data);
      fetchData();
    } catch (error) {
      console.log('Error in deleting audition', error);
    }
  }, []);

  const auditionEdit = useCallback(async auditionId => {
    try {
      const formdata = new FormData();
      formdata.append('auditionId', auditionId);
      formdata.append('auditionTitle', updatedData.auditionTitle);
      formdata.append('auditionExperience', updatedData.auditionExperience);
      formdata.append('auditionCategory', '2');
      formdata.append('auditionAddress', updatedData.auditionAddress);
      formdata.append('auditionMessage', 'd');
      formdata.append('auditionLocation', 'f');
      formdata.append('auditionRoles[0]', 'f');
      formdata.append(
        'fileInputWebModel.files[0]',
        fileInput.files[0],
        '/C:/Users/DELL/Downloads/Screenshot (96).png',
      );
      formdata.append('auditionRoles[0]', 'f');
      formdata.append('mediaFilesIds[0]', '1');

      const requestOptions = {
        method: 'POST',
        headers: myHeaders,
        body: formdata,
        redirect: 'follow',
      };
      const response = await privateAPI.post(`audition/updateAudition`, requestOptions);
      Alert.alert('Audition updated');
      console.log('Audition updated response', response.data);
      fetchData();
    } catch (error) {
      console.log('Error in updating audition', error);
    }
  }, []);

  const renderItem = useCallback(
    ({ item }) => (
      <DataItem
        item={item}
        onAttend={handleAttend}
        onDeny={handleDeny}
        onAuditionDelete={auditionDelete}
        onAuditionEdit={auditionEdit}
      />
    ),
    [handleAttend, handleDeny, auditionDelete, auditionEdit],
  );

  return (
    <FlatList
      data={userData}
      style={{ padding: 0, margin: 0 }}
      renderItem={renderItem}
      keyExtractor={item => item.auditionId.toString()}
      initialNumToRender={10}
      windowSize={21}
      getItemLayout={(data, index) => ({
        length: responsiveHeight(25),
        offset: responsiveHeight(25) * index,
        index,
      })}
    />
  );
}

const DataItem = React.memo(({ item, onAttend, onDeny, onAuditionDelete, onAuditionEdit }) => {
  const {
    auditionTitle,
    auditionExperience,
    auditionAddress,
    auditionExpireOn,
    auditionRolesWebModels,
    auditionId,
    auditionAttendedCount,
    fileOutputWebModel,
    filmHookCode,
    name,
  } = item;
  const [attended, setAttended] = useState(false);
  const [FhCode, setFhCode] = useState('');
  const [visible, setVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [updatedData, setUpdatedData] = useState({
    auditionTitle,
    auditionExperience,
    auditionAddress,
  });

  const [attendCount, setAttendCount] = useState(auditionAttendedCount);

  const roles =
    auditionRolesWebModels && auditionRolesWebModels.length > 0
      ? auditionRolesWebModels.map(role => role.auditionRoleDesc).join(', ')
      : '';
  const filepath =
    fileOutputWebModel && fileOutputWebModel.length > 0 ? fileOutputWebModel[0].filePath : '';
  const createdOn =
    fileOutputWebModel && fileOutputWebModel.length > 0 ? fileOutputWebModel[0].createdOn : '';
  const createdBy =
    fileOutputWebModel && fileOutputWebModel.length > 0 ? fileOutputWebModel[0].createdBy : '';

  const createdOnDateOnly = createdOn.split('T')[0];

  const handleAttendPress = useCallback(() => {
    onAttend(auditionId, setAttended);
    setAttendCount(prevCount => prevCount + 1);
  }, [onAttend, auditionId]);

  const handleDenyPress = useCallback(() => {
    onDeny(auditionId);
    setAttended(false);
  }, [onDeny, auditionId]);

  const handleAuditionDelete = useCallback(() => {
    onAuditionDelete(auditionId, createdBy);
  }, [onAuditionDelete, auditionId, createdBy]);

  const handleAuditionEdit = useCallback(() => {
    onAuditionEdit(auditionId, updatedData);
    setEditMode(false);
  }, [onAuditionEdit, auditionId, updatedData]);

  const handle_seemoreicon = () => {
    setVisible(!visible);
  };

  const handleInputChange = (field, value) => {
    setUpdatedData(prevData => ({ ...prevData, [field]: value }));
  };

  useEffect(() => {
    const fetchFhCode = async () => {
      try {
        const fhCode = await AsyncStorage.getItem('FhCode');
        setFhCode(fhCode);
        console.log('async', fhCode);
      } catch (error) {
        console.log('error', error);
      }
    };

    fetchFhCode();
  }, []);

  return (
    <View style={{ width: '100%' }}>
      <View style={styles.container}>
        <ImageBackground
          style={styles.imageBackground}
          source={Images.auditionBg}
          resizeMode="stretch"
        >
          <View style={styles.titleContainer}>
            <View
              style={{ width: responsiveWidth(80), justifyContent: 'center', alignItems: 'center' }}
            >
              {editMode ? (
                <TextInput
                  style={{
                    fontSize: responsiveFontSize(2.5),
                    fontWeight: '800',
                    color: 'black',
                    alignSelf: 'center',
                  }}
                  value={updatedData.auditionTitle}
                  onChangeText={text => handleInputChange('auditionTitle', text)}
                />
              ) : (
                <Text
                  style={{
                    fontSize: responsiveFontSize(2.5),
                    fontWeight: '800',
                    color: 'black',
                    alignSelf: 'center',
                  }}
                >
                  Looking For:{auditionTitle}
                </Text>
              )}
            </View>
            {FhCode === filmHookCode && (
              <TouchableOpacity
                onPress={handle_seemoreicon}
                style={{
                  width: responsiveWidth(7),
                  height: responsiveHeight(5),
                  justifyContent: 'center',
                }}
              >
                <FastImage
                  source={Images.see_more}
                  style={{ width: responsiveWidth(7), height: responsiveHeight(3) }}
                  resizeMode="stretch"
                />
              </TouchableOpacity>
            )}
            {visible && (
              <View
                style={{
                  position: 'absolute',
                  top: responsiveHeight(3),
                  right: responsiveWidth(5),
                  width: responsiveWidth(33),
                  height: responsiveHeight(5),
                  backgroundColor: '#666666',
                  borderRadius: responsiveWidth(3),
                  justifyContent: 'center',
                  alignItems: 'center',
                  rowGap: responsiveHeight(1.1),
                  zIndex: 3,
                }}
              >
                {/* <TouchableOpacity
                  style={{ height: responsiveHeight(3), width: responsiveWidth(30), backgroundColor: "#000000", borderRadius: responsiveWidth(2), alignItems: 'center', borderColor: 'white', borderWidth: responsiveWidth(0.3), flexDirection: 'row', paddingHorizontal: responsiveWidth(2), columnGap: responsiveWidth(3) }} onPress={() => setEditMode(!editMode)} >
                  <Text style={{ color: '#ffffff' }}>{editMode ? "Save" : "Edit"}</Text>
                </TouchableOpacity> */}
                <TouchableOpacity
                  style={{
                    height: responsiveHeight(3),
                    width: responsiveWidth(30),
                    backgroundColor: '#000000',
                    borderRadius: responsiveWidth(2),
                    alignItems: 'center',
                    borderColor: 'white',
                    borderWidth: responsiveWidth(0.3),
                    flexDirection: 'row',
                    paddingHorizontal: responsiveWidth(2),
                    columnGap: responsiveWidth(3),
                  }}
                  onPress={handleAuditionDelete}
                >
                  <Text style={{ color: '#ffffff' }}>Delete </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View
            style={{
              flexDirection: 'row',
              marginLeft: responsiveWidth(7),
              marginTop: responsiveHeight(3),
            }}
          >
            <Text
              style={{
                fontSize: responsiveFontSize(1.5),
                fontSize: responsiveHeight(2),
                color: 'black',
              }}
            >
              created on: {createdOnDateOnly}
            </Text>

            {/* <Text style={styles.dot}>:</Text>
            <Text style={styles.response}>{auditionExpireOn}</Text> */}
          </View>
          <View
            style={{
              flexDirection: 'row',
              marginLeft: responsiveWidth(7),
              marginTop: responsiveHeight(0.5),
            }}
          >
            <Text
              style={{
                fontSize: responsiveFontSize(1.5),
                fontSize: responsiveHeight(2),
                color: 'black',
              }}
            >
              Ending on: {auditionExpireOn}
            </Text>
            {/* <Text style={styles.dot}>:</Text>
            <Text style={styles.response}>{createdOnDateOnly}</Text> */}
          </View>
          <View style={styles.imageContainer}>
            <Image style={styles.image} source={{ uri: filepath }} />
          </View>
          <View
            style={{
              flexDirection: 'row',
              marginLeft: responsiveWidth(7),
              bottom: responsiveHeight(7),
            }}
          >
            {editMode ? (
              <TextInput
                style={{
                  fontSize: responsiveFontSize(2),
                  fontWeight: '600',
                  color: 'black',
                }}
                value={updatedData.auditionExperience}
                onChangeText={text => handleInputChange('auditionExperience', text)}
              />
            ) : (
              <Text
                style={{
                  fontSize: responsiveFontSize(2),
                  fontWeight: '600',
                  color: 'black',
                }}
              >
                Experience:{auditionExperience}
              </Text>
            )}
            {/* <Text style={styles.dot}>:</Text>
            <Text style={styles.response}>{auditionExperience}</Text> */}
          </View>
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              onPress={handleAttendPress}
              style={[styles.attendButton, attended && styles.disabledButton]}
              disabled={attended}
            >
              <Text style={styles.buttonText}>Attend</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleDenyPress} style={styles.denyButton}>
              <Text style={styles.buttonText}>Ignore</Text>
            </TouchableOpacity>
          </View>
          <View
            style={{
              flexDirection: 'row',
              marginLeft: responsiveWidth(5),
              bottom: responsiveHeight(5),
            }}
          >
            <Text
              style={{
                fontSize: responsiveHeight(2),
                bottom: responsiveHeight(5),
                left: responsiveHeight(1),
                color: 'black',
                fontWeight: '500',
                textDecorationLine: 'underline',
              }}
            >
              Roles:
            </Text>

            <Text
              style={{
                fontSize: responsiveFontSize(2),

                width: '90%',
                right: responsiveWidth(10),
                bottom: responsiveHeight(2),
                color: 'black',
              }}
            >
              {roles}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              marginLeft: responsiveWidth(5),
              bottom: responsiveHeight(2),
            }}
          >
            <Text
              style={{
                fontSize: responsiveHeight(2),
                bottom: responsiveHeight(4),
                left: responsiveHeight(1),
                color: 'black',
                fontWeight: '500',
              }}
            >
              Address:
            </Text>

            {editMode ? (
              <TextInput
                style={{
                  fontSize: responsiveFontSize(2),
                  width: '90%',
                  right: responsiveWidth(14),
                  color: 'black',
                }}
                value={updatedData.auditionAddress}
                onChangeText={text => handleInputChange('auditionAddress', text)}
              />
            ) : (
              <Text
                style={{
                  fontSize: responsiveFontSize(2),
                  width: '90%',
                  right: responsiveWidth(14),
                  color: 'black',
                }}
              >
                {auditionAddress}
              </Text>
            )}
          </View>

          <View
            style={{
              flexDirection: 'row',
              marginLeft: responsiveWidth(7),
              marginTop: responsiveHeight(1),
            }}
          >
            <Text style={{ fontSize: responsiveHeight(2), color: 'black', fontWeight: '500' }}>
              Posted by:
            </Text>

            <Text
              style={{
                fontSize: responsiveFontSize(2),
                color: 'blue',
                textDecorationLine: 'underline',
              }}
            >
              {name} {filmHookCode}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              marginLeft: responsiveWidth(7),
              marginTop: responsiveHeight(0.5),
              marginBottom: responsiveHeight(2),
            }}
          >
            <Text
              style={{
                fontSize: responsiveFontSize(2.5),
                fontWeight: '900',
                color: 'black',
              }}
            >
              Attenders Count:{auditionAttendedCount}
            </Text>
          </View>
        </ImageBackground>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: responsiveHeight(0.3),
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    borderRadius: responsiveWidth(3),
    overflow: 'visible',
  },
  imageBackground: {
    width: responsiveWidth(98),
    margin: 3,
    borderRadius: responsiveWidth(2),
    backgroundColor: 'white',
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(2),
    columnGap: responsiveWidth(2),
  },
  text: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '800',
    color: '#333',
    marginBottom: responsiveHeight(1),
  },
  imageContainer: {
    left: responsiveWidth(65),
    bottom: responsiveHeight(7),
  },
  Text: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '900',
    color: 'black',
  },
  image: {
    width: responsiveWidth(20),
    height: responsiveHeight(6),
    marginTop: responsiveHeight(2),
  },
  detailsContainer: {
    marginLeft: responsiveWidth(4),
    marginTop: responsiveHeight(3),
    marginBottom: responsiveHeight(1),
  },
  buttonContainer: {
    flexDirection: 'row',
    marginLeft: responsiveWidth(4),
    // marginBottom: responsiveHeight(2),
    justifyContent: 'flex-end',
    bottom: responsiveHeight(7),
  },
  attendButton: {
    backgroundColor: '#33333d',
    borderRadius: responsiveWidth(3),
    width: responsiveWidth(18),
    right: responsiveWidth(10),
    height: responsiveHeight(4.5),
    justifyContent: 'center',
    alignItems: 'center',
  },
  denyButton: {
    backgroundColor: '#33333d',
    borderRadius: responsiveWidth(3),
    width: responsiveWidth(18),
    right: responsiveWidth(5),
    height: responsiveHeight(4.8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '800',
    color: 'white',
    textAlign: 'center',
    // padding: 10,
    bottom: responsiveHeight(0.2),
  },
  disabledButton: {
    backgroundColor: '#777777',
  },
  response: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '800',
    color: '#333',
    width: responsiveWidth(70),
    left: responsiveWidth(12),
  },
  dot: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '800',
    color: '#333',
    left: responsiveWidth(10),
  },
});
