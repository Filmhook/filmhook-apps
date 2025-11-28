import {
  FlatList,
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Linking,
  Modal,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import FastImage from '@d11/react-native-fast-image';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import privateAPI from '../../api/privateAPI';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Button } from 'react-native';
import { Images } from '../../../src/constants/assetsImports';

const AuditionPostUserId = () => {
  const navigation = useNavigation();
  const [userData, setUserData] = useState([]);
  const [acceptanceDetails, setAcceptanceDetails] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);

  const fetchAcceptanceDetails = async auditionId => {
    try {
      const response = await privateAPI.post('/audition/getAcceptanceDetailsByUserId', {
        auditionRefId: auditionId,
      });

      // Set the response data in state
      setAcceptanceDetails(response.data);
    } catch (error) {
      console.error('Error fetching acceptance details:', error);
    }
  };
  const handleButtonPress = auditionId => {
    fetchAcceptanceDetails(auditionId);
    setModalVisible(true);
  };

  const renderItemModal = ({ item }) => (
    <View style={styles.itemContainer}>
      <Image source={{ uri: item.userProfilePic }} style={styles.profilePic} />
      <Text style={styles.username}>{item.username}</Text>
    </View>
  );

  const fetchAuditionData = async () => {
    try {
      const response = await privateAPI.post('/audition/getAuditionByUserId', {});

      const data = response.data.data['Audition List'];
      setUserData(data);
    } catch (error) {
      console.error('Error fetching audition data:', error);
    }
  };

  useEffect(() => {
    fetchAuditionData();
  }, []);

  const handlePress = () => {
    Linking.openURL('https://www.youtube.com/'); // Replace with your desired URL
  };

  const renderItem = ({ item }) => (
    <View style={{ flex: 1 }}>
      <View style={styles.container}>
        <ImageBackground
          style={styles.imageBackground}
          source={Images.auditionBg}
          resizeMode="stretch"
        >
          <View style={styles.titleContainer}>
            <Image
              source={Images.ra}
              style={{
                width: responsiveWidth(12),
                height: responsiveHeight(5),
                position: 'absolute',
                top: responsiveHeight(4.5),
                left: responsiveHeight(3),
              }}
            />
            <View
              style={{ width: responsiveWidth(85), justifyContent: 'center', alignItems: 'center' }}
            >
              <Text
                style={{
                  fontSize: responsiveFontSize(2.5),
                  fontWeight: '800',
                  color: 'black',
                  alignSelf: 'center',
                }}
              >
                {item.auditionTitle}
              </Text>
            </View>
            <TouchableOpacity
              style={{
                width: responsiveWidth(7),
                height: responsiveHeight(5),
                justifyContent: 'center',
              }}
            >
              <FastImage
                source={Images.see_morelight}
                style={{ width: responsiveWidth(6), height: responsiveHeight(2) }}
                resizeMode="stretch"
              />
            </TouchableOpacity>
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              right: responsiveWidth(6),
            }}
          >
            <View style={{ position: 'relative' }}>
              <Image
                style={{
                  width: responsiveWidth(10),
                  height: responsiveHeight(5),
                  borderRadius: responsiveHeight(10),
                }}
                source={item?.profilePic ? { uri: item?.profilePic } : Images.userprofile}
              />

              {/* Rating overlay */}
              <View
                style={{
                  position: 'absolute',
                  bottom: 0,
                  width: '80%',
                  backgroundColor: 'black',
                  borderRadius: responsiveHeight(1),
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginHorizontal: responsiveWidth(1.1),
                  padding: responsiveWidth(0.3),
                }}
              >
                <Text style={{ color: 'white', fontSize: responsiveFontSize(1.5) }}>
                  {parseFloat(item.adminReview).toFixed(1)}
                </Text>
                <Image
                  source={Images.star} // Replace with the correct path to your star icon
                  style={{
                    width: responsiveWidth(3),
                    height: responsiveHeight(1.5),
                    marginRight: responsiveWidth(1),
                  }}
                />
              </View>
            </View>

            <View style={{ marginLeft: responsiveWidth(3), flexDirection: 'column' }}>
              <Text style={{ fontSize: responsiveFontSize(2), fontWeight: 'bold', color: 'black' }}>
                {item.name}
              </Text>
              <Text style={{ fontSize: responsiveFontSize(1.8), color: 'gray' }}>
                {item.userType}
              </Text>
            </View>
          </View>

          <View
            style={{
              flexDirection: 'row',
              marginLeft: responsiveWidth(7),
              marginTop: responsiveHeight(1),
              marginBottom: responsiveHeight(1),
            }}
          >
            <Text
              style={{
                fontSize: responsiveFontSize(1.5),
                fontSize: responsiveHeight(2),
                color: 'black',
              }}
            >
              CompanyName: {item.companyName}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', marginLeft: responsiveWidth(7) }}>
            <Text
              style={{
                fontSize: responsiveFontSize(1.5),
                fontSize: responsiveHeight(2),
                color: 'black',
              }}
            >
              Audition on:{item.startDate}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              marginLeft: responsiveWidth(7),
              top: responsiveHeight(0.7),
            }}
          >
            <Text
              style={{
                fontSize: responsiveFontSize(1.5),
                fontSize: responsiveHeight(2),
                color: 'black',
              }}
            >
              Ending on:{item.endDate}
            </Text>
          </View>
          <View style={styles.imageContainer}>
            {item.fileOutputWebModel && item.fileOutputWebModel.length > 0 ? (
              <Image style={styles.image} source={{ uri: item.fileOutputWebModel[0].filePath }} />
            ) : (
              <Image
                style={styles.image}
                source={{ uri: 'https://via.placeholder.com/150' }} // Placeholder image URL
              />
            )}
          </View>
          <View
            style={{
              flexDirection: 'row',
              marginLeft: responsiveWidth(7),
              bottom: responsiveHeight(6),
            }}
          >
            <Text
              style={{
                fontSize: responsiveFontSize(2),
                fontWeight: '600',
                color: 'black',
              }}
            >
              Experience:{item.auditionExperience}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              marginLeft: responsiveWidth(5),
              width: '90%',
              marginBottom: responsiveHeight(-3),
              bottom: responsiveHeight(4),
            }}
          >
            <Text
              style={{
                fontSize: responsiveHeight(2),
                left: responsiveHeight(1),
                color: 'black',
                fontWeight: '500',
                textDecorationLine: 'underline',
              }}
            >
              Roles:{' '}
              {item.auditionRolesWebModels && item.auditionRolesWebModels.length > 0
                ? item.auditionRolesWebModels[0].auditionRoleDesc
                : 'No role description available'}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              marginLeft: responsiveWidth(5),
              width: '90%',
              marginBottom: responsiveHeight(-1),
            }}
          >
            <Text
              style={{
                fontSize: responsiveHeight(2),
                left: responsiveHeight(1),
                color: 'black',
                fontWeight: '500',
              }}
            >
              Address:{item.auditionAddress}
            </Text>
          </View>
          <View
            style={{
              marginTop: responsiveHeight(1),
              marginHorizontal: responsiveWidth(6),
              marginBottom: responsiveHeight(1),
            }}
          >
            <TouchableOpacity onPress={handlePress}>
              <ImageBackground
                source={Images.ma}
                style={{
                  width: responsiveHeight(40),
                  height: responsiveHeight(7),
                  marginRight: responsiveWidth(2),
                  borderRadius: responsiveHeight(2),
                  marginTop: responsiveHeight(1),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                imageStyle={{ borderRadius: responsiveHeight(2) }} // To apply borderRadius directly to the image
              >
                <Text
                  style={{ fontSize: responsiveFontSize(2.5), color: 'black', fontWeight: 'bold' }}
                >
                  {item.auditionAddress}
                </Text>
              </ImageBackground>
            </TouchableOpacity>
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              alignItems: 'flex-end',
              right: responsiveWidth(5),
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: 'green', // Green background
                  paddingVertical: responsiveHeight(1), // Adjust padding as needed
                  paddingHorizontal: responsiveWidth(3),
                  borderRadius: 5, // Rounded corners
                }}
                onPress={() => {
                  // navigation.navigate("Applypage")
                  handleButtonPress(item.auditionId);
                }}
              >
                <Text
                  style={{ fontSize: responsiveFontSize(2), fontWeight: '500', color: 'white' }}
                >
                  Interseted
                </Text>
              </TouchableOpacity>
            </View>

            {/* <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Icon name="times" size={responsiveFontSize(2)} color="red" style={{ marginRight: responsiveWidth(1) }} />
                            <Text style={{ fontSize: responsiveFontSize(2), fontWeight: "500", color: "black" }}>Ignore</Text>
                        </View> */}
          </View>

          <View
            style={{
              flexDirection: 'row',
              marginTop: responsiveHeight(0.5),
              marginBottom: responsiveHeight(2),
              justifyContent: 'space-around',
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                fontSize: responsiveFontSize(2),
                fontWeight: '900',
                color: 'black',
              }}
            >
              Attenders Count: {item.auditionAttendedCount}
            </Text>
            <Text
              style={{
                fontSize: responsiveFontSize(2),
                fontWeight: '900',
                color: 'black',
              }}
            >
              Post on: {item.auditionCreatedOn}
            </Text>
          </View>
        </ImageBackground>
      </View>
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <FlatList
            data={acceptanceDetails}
            keyExtractor={item => item.acceptanceId.toString()}
            renderItem={renderItemModal}
          />
          <Button title="Close" onPress={() => setModalVisible(false)} />
        </View>
      </Modal>
    </View>
  );

  return (
    <View>
      {/* <FlatList
                data={userData}
                keyExtractor={(item) => item.auditionId.toString()}
                renderItem={renderItem}
            /> */}
      <FlatList
        data={userData}
        keyExtractor={item => item.auditionId.toString()}
        renderItem={renderItem}
      />
    </View>
  );
};

export default AuditionPostUserId;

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

  text: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '800',
    color: '#333',
    marginBottom: responsiveHeight(1),
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(1),
    columnGap: responsiveWidth(2),
  },
  imageContainer: {
    left: responsiveWidth(65),
    bottom: responsiveHeight(4),
  },
  image: {
    width: responsiveWidth(25),
    height: responsiveHeight(10),
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'white',
    padding: 20,
    marginVertical: 50,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  profilePic: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 10,
  },
  username: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});

//======================================

// import React, { useEffect, useState } from 'react';
// import { View, Text, FlatList, StyleSheet } from 'react-native';
// import axios from 'axios';

// const AuditionPostUserId = () => {
//     const [auditionList, setAuditionList] = useState([]);

//     const fetchAuditionData = async () => {
//         try {
//             const response = await axios.post(
//                 'https://filmhook.annularprojects.com/filmhook-0.1/audition/getAuditionByUserId',
//                 {},
//                 {
//                     headers: {
//                         Authorization: `Bearer eyJhbGciOiJIUzUxMiJ9.eyJ1c2VyTmFtZSI6Implc3VyYWozMDQwQGdtYWlsLmNvbSIsInVzZXJUeXBlIjoiSW5kdXN0cnkgVXNlciIsImlhdCI6MTczMDk4MDQ1NywiZXhwIjoxNzMwOTgxNjU3fQ.2qEyWvigzyOg3luOVS5Na8za0TWadoZGYb6tnh9-fbnWjT0qQygImUrKLkEn-nfLhtZW69bw1nL-NM8ad6djWw`, // Replace YOUR_BEARER_TOKEN with the actual token
//                     },
//                 }
//             );

//             const data = response.data.data['Audition List'];
//             setAuditionList(data);
//         } catch (error) {
//             console.error("Error fetching audition data:", error);
//         }
//     };

//     useEffect(() => {
//         fetchAuditionData();
//     }, []);

//     const renderAuditionItem = ({ item }) => (
//         <View style={styles.auditionContainer}>
//             <Text style={styles.auditionTitle}>{item.auditionTitle}</Text>
//             <Text style={styles.auditionExperience}>Experience: {item.auditionExperience}</Text>
//             <Text style={styles.auditionLocation}>Location: {item.auditionAddress || 'N/A'}</Text>
//             <Text style={styles.auditionMessage}>Message: {item.auditionMessage}</Text>

//             <Text style={styles.rolesTitle}>Roles:</Text>
//             <FlatList
//                 data={item.auditionRolesWebModels}
//                 keyExtractor={(role) => role.auditionRoleId.toString()}
//                 renderItem={({ item: role }) => (
//                     <Text style={styles.roleDescription}>- {role.auditionRoleDesc}</Text>
//                 )}
//             />
//         </View>
//     );

//     return (
//         <View style={styles.container}>
//             <FlatList
//                 data={auditionList}
//                 keyExtractor={(item) => item.auditionId.toString()}
//                 renderItem={renderAuditionItem}
//             />
//         </View>
//     );
// };

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         padding: 16,
//         backgroundColor: '#fff',
//     },
//     auditionContainer: {
//         padding: 16,
//         borderBottomWidth: 1,
//         borderBottomColor: '#ddd',
//     },
//     auditionTitle: {
//         fontSize: 18,
//         fontWeight: 'bold',
//     },
//     auditionExperience: {
//         fontSize: 16,
//         color: '#666',
//     },
//     auditionLocation: {
//         fontSize: 14,
//         color: '#666',
//     },
//     auditionMessage: {
//         fontSize: 14,
//         marginBottom: 8,
//     },
//     rolesTitle: {
//         fontSize: 16,
//         fontWeight: 'bold',
//         marginTop: 10,
//     },
//     roleDescription: {
//         fontSize: 14,
//         color: '#333',
//     },
// });

// export default AuditionPostUserId;
