import FastImage from '@d11/react-native-fast-image';
import React, { useEffect, useState } from 'react';
import {
  Button,
  FlatList,
  Image,
  ImageBackground,
  Linking,
  Modal,
  StyleSheet,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import { Text, TouchableOpacity, View } from '../../components/themed';

const AuditionPostUserId = () => {
  const [userData, setUserData] = useState([]);
  const [acceptanceDetails, setAcceptanceDetails] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);

  const fetchAcceptanceDetails = async auditionId => {
    try {
      const response = await privateAPI.post('/audition/getAcceptanceDetailsByUserId', {
        auditionRefId: auditionId,
      });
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
    Linking.openURL('https://www.youtube.com/');
  };

  const renderItem = ({ item }) => (
    <View style={styles.mainContainer}>
      <View style={styles.container}>
        <ImageBackground
          style={styles.imageBackground}
          source={Images.auditionBg}
          resizeMode="stretch"
        >
          <View style={styles.titleContainer}>
            <Image
              source={Images.ra}
              style={styles.titleImg}
            />
            <View
              style={styles.auditionTitle}
            >
              <Text
                style={styles.auditionText}
              >
                {item.auditionTitle}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.seeMoreBox}
            >
              <FastImage
                source={Images.see_morelight}
                style={{ width: responsiveWidth(6), height: responsiveHeight(2) }}
                resizeMode="stretch"
              />
            </TouchableOpacity>
          </View>
          <View
            style={styles.profilePicBox}
          >
            <View style={styles.box}>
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
                style={styles.ratingModal}
              >
                <Text style={styles.adminReview}>
                  {parseFloat(item.adminReview).toFixed(1)}
                </Text>
                <Image
                  source={Images.star}
                  style={{
                    width: responsiveWidth(3),
                    height: responsiveHeight(1.5),
                    marginRight: responsiveWidth(1),
                  }}
                />
              </View>
            </View>

            <View style={styles.nameBox}>
              <Text style={styles.itemName}>
                {item.name}
              </Text>
              <Text style={styles.userType}>
                {item.userType}
              </Text>
            </View>
          </View>

          <View
            style={styles.companyContainer}
          >
            <Text
              style={styles.companyText}
            >
              CompanyName: {item.companyName}
            </Text>
          </View>
          <View style={styles.auditionBox}>
            <Text
              style={styles.companyText}
            >
              Audition on:{item.startDate}
            </Text>
          </View>
          <View
            style={styles.endingText}
          >
            <Text
              style={styles.companyText}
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
                source={{ uri: 'https://via.placeholder.com/150' }}
              />
            )}
          </View>
          <View
            style={styles.imgView}
          >
            <Text
              style={styles.experience}
            >
              Experience:{item.auditionExperience}
            </Text>
          </View>
          <View
            style={styles.rolesView}
          >
            <Text
              style={styles.roles}
            >
              Roles:{' '}
              {item.auditionRolesWebModels && item.auditionRolesWebModels.length > 0
                ? item.auditionRolesWebModels[0].auditionRoleDesc
                : 'No role description available'}
            </Text>
          </View>
          <View
            style={styles.styleView}
          >
            <Text
              style={styles.addressText}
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
                style={styles.imgBackground}
                imageStyle={{ borderRadius: responsiveHeight(2) }}
              >
                <Text
                  style={styles.auditionItem}
                >
                  {item.auditionAddress}
                </Text>
              </ImageBackground>
            </TouchableOpacity>
          </View>
          <View
            style={styles.interestDiv}
          >
            <View style={styles.interestTouch}>
              <TouchableOpacity
                style={styles.interestTouchDiv}
                onPress={() => {
                  handleButtonPress(item.auditionId);
                }}
              >
                <Text
                  style={styles.interestText}
                >
                  Interseted
                </Text>
              </TouchableOpacity>
            </View>

          </View>

          <View
            style={styles.attendersDiv}
          >
            <Text
              style={styles.attendersText}
            >
              Attenders Count: {item.auditionAttendedCount}
            </Text>
            <Text
              style={styles.postOnText}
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
  mainContainer: {
    flex: 1
  },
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
    marginTop: responsiveHeight(1),
    columnGap: responsiveWidth(2),
  },
  titleImg: {
    width: responsiveWidth(12),
    height: responsiveHeight(5),
    position: 'absolute',
    top: responsiveHeight(4.5),
    left: responsiveHeight(3),
  },
  auditionTitle: {
    width: responsiveWidth(85),
    justifyContent: 'center',
    alignItems: 'center'
  },
  auditionText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '800',
    color: 'black',
    alignSelf: 'center'
  },
  seeMoreBox: {
    width: responsiveWidth(7),
    height: responsiveHeight(5),
    justifyContent: 'center',
  },
  profilePicBox: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    right: responsiveWidth(6),
  },
  box: {
    position: 'relative'
  },
  ratingModal: {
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
  },
  adminReview: {
    color: 'white',
    fontSize: responsiveFontSize(1.5)
  },
  nameBox: {
    marginLeft: responsiveWidth(3),
    flexDirection: 'column'
  },
  itemName: {
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
    color: 'black'
  },
  userType: {
    fontSize: responsiveFontSize(1.8),
    color: 'gray'
  },
  companyContainer: {
    flexDirection: 'row',
    marginLeft: responsiveWidth(7),
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(1),
  },
  companyText: {
    fontSize: responsiveHeight(2),
    color: 'black',
  },
  auditionBox: {
    flexDirection: 'row',
    marginLeft: responsiveWidth(7)
  },
  endingText: {
    flexDirection: 'row',
    marginLeft: responsiveWidth(7),
    top: responsiveHeight(0.7),
  },
  imageContainer: {
    left: responsiveWidth(65),
    bottom: responsiveHeight(4),
  },
  image: {
    width: responsiveWidth(25),
    height: responsiveHeight(10),
  },
  imgView: {
    flexDirection: 'row',
    marginLeft: responsiveWidth(7),
    bottom: responsiveHeight(6),
  },
  experience: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: 'black',
  },
  rolesView: {
    flexDirection: 'row',
    marginLeft: responsiveWidth(5),
    width: '90%',
    marginBottom: responsiveHeight(-3),
    bottom: responsiveHeight(4),
  },
  roles: {
    fontSize: responsiveHeight(2),
    left: responsiveHeight(1),
    color: 'black',
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  styleView: {
    flexDirection: 'row',
    marginLeft: responsiveWidth(5),
    width: '90%',
    marginBottom: responsiveHeight(-1),
  },
  addressText: {
    fontSize: responsiveHeight(2),
    left: responsiveHeight(1),
    color: 'black',
    fontWeight: '500',
  },
  imgBackground: {
    width: responsiveHeight(40),
    height: responsiveHeight(7),
    marginRight: responsiveWidth(2),
    borderRadius: responsiveHeight(2),
    marginTop: responsiveHeight(1),
    justifyContent: 'center',
    alignItems: 'center',
  },
  interestDiv: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    right: responsiveWidth(5),
  },
  interestTouch: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  interestTouchDiv: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'green',
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(3),
    borderRadius: 5,
  },
  interestText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
    color: 'white'
  },
  attendersDiv: {
    flexDirection: 'row',
    marginTop: responsiveHeight(0.5),
    marginBottom: responsiveHeight(2),
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  attendersText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '900',
    color: 'black',
  },
  postOnText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '900',
    color: 'black',
  },
  auditionItem: {
    fontSize: responsiveFontSize(2.5),
    color: 'black',
    fontWeight: 'bold'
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
