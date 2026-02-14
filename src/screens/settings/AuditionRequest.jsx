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


const AuditionRequest = () => {
  const [userData, setUserData] = useState([]);
  const acceptanceDetails = [];
  const [modalVisible, setModalVisible] = useState(false);

  const renderItemModal = ({ item }) => (
    <View style={styles.itemContainer}>
      <Image source={{ uri: item.userProfilePic }} style={styles.profilePic} />
      <Text style={styles.username}>{item.username}</Text>
    </View>
  );

  const fetchAuditionData = async () => {
    try {
      const response = await privateAPI.post('/audition/getAuditionAcceptanceListByUserId', {});

      setUserData(response.data.data['Accepted Audition List']);
    } catch (error) {
      console.error('Error fetching audition list:', error);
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
              style={styles.auditionBox}
            >
              <Text
                style={styles.auditionText}
              >
                {item.auditionTitle}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.seeMoreDiv}
            >
              <FastImage
                source={Images.see_morelight}
                style={{ width: responsiveWidth(6), height: responsiveHeight(2) }}
                resizeMode="stretch"
              />
            </TouchableOpacity>
          </View>
          <View
            style={styles.profilePicDiv}
          >
            <View style={styles.imgContainer2}>
              <Image
                style={{
                  width: responsiveWidth(10),
                  height: responsiveHeight(5),
                  borderRadius: responsiveHeight(10),
                }}
                source={item?.profilePic ? { uri: item?.profilePic } : Images.userprofile}
              />

              <View
                style={styles.adminReviewBox}
              >
                <Text style={styles.adminReviewText}>
                  {parseFloat(item.adminReview).toFixed(1)}
                </Text>
                <Image
                  source={Image.star}
                  style={styles.starIcon}
                />
              </View>
            </View>

            <View style={styles.itemBox}>
              <Text style={styles.itemName} >
                {item.name}
              </Text>
              <Text style={styles.userType}>
                {item.userType}
              </Text>
            </View>
          </View>

          <View
            style={styles.companyStyle}
          >
            <Text
              style={styles.companyText}
            >
              CompanyName: {item.companyName}
            </Text>
          </View>
          <View style={styles.auditionViewBox}>
            <Text
              style={styles.auditionTextTwo}
            >
              Audition on:{item.startDate}
            </Text>
          </View>
          <View
            style={styles.endingBox}
          >
            <Text
              style={styles.endingText}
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
            style={styles.experienceBox}
          >
            <Text
              style={styles.experienceText}
            >
              Experience:{item.auditionExperience}
            </Text>
          </View>
          <View
            style={styles.rolesBox}
          >
            <Text
              style={styles.rolesText}
            >
              Roles:{' '}
              {item.auditionRolesWebModels && item.auditionRolesWebModels.length > 0
                ? item.auditionRolesWebModels[0].auditionRoleDesc
                : 'No role description available'}
            </Text>
          </View>
          <View
            style={styles.addressBox}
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
                  style={styles.auditionAdd}
                >
                  {item.auditionAddress}
                </Text>
              </ImageBackground>
            </TouchableOpacity>
          </View>

          <View
            style={styles.attenderBox}
          >
            <Text
              style={styles.attenderText}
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

export default AuditionRequest;

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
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
  auditionBox: {
    width: responsiveWidth(85),
    justifyContent: 'center',
    alignItems: 'center'
  },
  auditionText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '800',
    color: 'black',
    alignSelf: 'center',
  },
  seeMoreDiv: {
    width: responsiveWidth(7),
    height: responsiveHeight(5),
    justifyContent: 'center',
  },
  profilePicDiv: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    right: responsiveWidth(6),
  },
  imgContainer2: {
    position: 'relative'
  },

  imageContainer: {
    left: responsiveWidth(65),
    bottom: responsiveHeight(4),
  },
  adminReviewBox: {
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
  adminReviewText: {
    color: 'white',
    fontSize: responsiveFontSize(1.5)
  },
  starIcon: {
    width: responsiveWidth(3),
    height: responsiveHeight(1.5),
    marginRight: responsiveWidth(1),
  },
  itemBox: {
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
  companyStyle: {
    flexDirection: 'row',
    marginLeft: responsiveWidth(7),
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(1),
  },
  companyText: {
    fontSize: responsiveHeight(2),
    color: 'black',
  },
  auditionViewBox: {
    flexDirection: 'row',
    marginLeft: responsiveWidth(7)
  },
  auditionTextTwo: {
    fontSize: responsiveHeight(2),
    color: 'black',
  },
  endingBox: {
    flexDirection: 'row',
    marginLeft: responsiveWidth(7),
    top: responsiveHeight(0.7),
  },
  endingText: {
    fontSize: responsiveHeight(2),
    color: 'black',
  },
  image: {
    width: responsiveWidth(25),
    height: responsiveHeight(10),
  },
  experienceBox: {
    flexDirection: 'row',
    marginLeft: responsiveWidth(7),
    bottom: responsiveHeight(6),
  },
  experienceText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: 'black',
  },
  rolesBox: {
    flexDirection: 'row',
    marginLeft: responsiveWidth(5),
    width: '90%',
    marginBottom: responsiveHeight(-3),
    bottom: responsiveHeight(4),
  },
  rolesText: {
    fontSize: responsiveHeight(2),
    left: responsiveHeight(1),
    color: 'black',
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  addressBox: {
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
  auditionAdd: {
    fontSize: responsiveFontSize(2.5),
    color: 'black',
    fontWeight: 'bold'
  },
  attenderBox: {
    flexDirection: 'row',
    marginTop: responsiveHeight(0.5),
    marginBottom: responsiveHeight(2),
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  attenderText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '900',
    color: 'black',
  },
  postOnText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '900',
    color: 'black',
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

