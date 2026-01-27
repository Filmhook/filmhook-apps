import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';

const BlockedProfiles = ({ onPress }) => {
  const [blockedList, setBlockedList] = useState([]);
  const [size, setSize] = useState();

  useEffect(() => {
    fetchData();
  });

  const fetchData = async () => {
    const userId = await AsyncStorage.getItem('userId');
    const requestData = {
      blockedBy: userId,
    };

    try {
      const response = await privateAPI.post('/block/getAllBlock', requestData);

      setBlockedList(response.data);
      setSize(blockedList.length);
      console.log('Blocked response', response.data);
    } catch (error) {
      console.log('Error:', error);
    }
  };
  console.log('size', blockedList.length);

  const handleUnblock = async (blockedUser, blockedby) => {
    try {
      const response = await privateAPI.post('/block/unBlock', {
        blockedBy: blockedby,
        blockedUser: blockedUser,
      });

      console.log(response.data);
      Alert.alert('Success', 'Unblock successfully');
      fetchData();
    } catch (error) {
      console.log('Error:', error);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity onPress={onPress} style={styles.containernew}>
      <View style={styles.profileContainer}>
        <Image source={{ uri: item.blockedUserProfilePicUrl }} style={styles.profileAvatar} />
      </View>

      {item.userType === 'Industry User' && (
        <View
          style={styles.industryUserBox}
        >
          <Text style={styles.reviewText}>{parseFloat(item.review).toFixed(1)}</Text>
          <FastImage
            source={Images.star}
            style={{ width: responsiveWidth(3), height: responsiveHeight(2) }}
          />
        </View>
      )}

      <View style={styles.NameContainer}>
        <Text style={styles.profileName}>{item.blockedUserName}</Text>
        <Text style={styles.userType}>
          {item.userType}
        </Text>
        <TouchableOpacity
          onPress={() => handleUnblock(item.blockedUser, item.blockedBy)}
          style={styles.unblock}
        >
          <Text style={styles.unblockText}>Unblock</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.blockContainer}>
      <View style={styles.header}>
        <Text style={styles.blockProfileText}>
          Blocked Profile
        </Text>
        <Text style={styles.sizeText}>
          {size}
        </Text>
      </View>
      <FlatList
        data={blockedList}
        renderItem={renderItem}
        keyExtractor={item => item.blockUserId}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  containernew: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: responsiveWidth(2),
    borderWidth: 1,
    width: responsiveWidth(96),
    borderRadius: responsiveWidth(4),
    height: responsiveHeight(10),
    marginBottom: responsiveHeight(1),
  },
  NameContainer: {
    padding: responsiveWidth(2),
    width: responsiveWidth(75),
  },
  profileContainer: {
    width: responsiveWidth(15),
    height: responsiveWidth(15),
    borderRadius: responsiveWidth(15),
    marginRight: responsiveWidth(1),
    borderWidth: 1,
  },
  industryUserBox: {
    position: 'absolute',
    backgroundColor: '#525254',
    padding: responsiveWidth(0.5),
    borderRadius: responsiveWidth(2),
    flexDirection: 'row',
    columnGap: responsiveWidth(2),
    left: responsiveWidth(4.5),
    top: responsiveHeight(6),
  },
  reviewText: {
    color: 'white'
  },
  profileAvatar: {
    resizeMode: 'stretch',
    width: responsiveWidth(15),
    height: responsiveWidth(15),
    borderRadius: responsiveWidth(15),
  },
  profileName: {
    fontSize: responsiveFontSize(2.5),
    color: 'black',
    fontWeight: 'bold',
    width: responsiveWidth(60),
  },
  userType: {
    color: 'black',
    width: responsiveWidth(60),
    fontWeight: '500'
  },
  unblock: {
    position: 'absolute',
    backgroundColor: 'black',
    padding: responsiveWidth(1.5),
    borderRadius: responsiveWidth(2),
    left: responsiveWidth(60),
    top: '60%',
  },
  unblockText: {
    color: 'white'
  },
  blockProfileText: {
    color: 'white',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '800'
  },
  header: {
    marginBottom: responsiveHeight(1),
    alignItems: 'center',
    justifyContent: 'center',
    padding: responsiveWidth(3),
    borderWidth: 1,
    borderRadius: responsiveWidth(2),
    backgroundColor: '#525254',
    width: responsiveWidth(98),
    flexDirection: 'row',
    columnGap: responsiveWidth(53),
  },
  blockContainer: {
    flex: 1,
    padding: responsiveWidth(2),
    alignItems: 'center'
  },
  sizeText: {
    fontSize: responsiveFontSize(2),
    color: 'white',
    fontWeight: '700'
  }
});

export default BlockedProfiles;
