import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState, useEffect } from 'react';
import { View, FlatList, Text, Image, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import FastImage from '@d11/react-native-fast-image';
import { Images } from '../../../src/constants/assetsImports';

const BlockedProfiles = ({ onPress }) => {
  const [blockedList, setBlockedList] = useState([]);
  const [size, setSize] = useState();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const userId = await AsyncStorage.getItem('id');
    const jwt = await AsyncStorage.getItem('jwt');
    console.log('idblack', userId);
    const url = 'http://3.27.207.83:8080/filmhook-0.1/block/getAllBlock';
    const token = 'your_token_here';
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
      // After unblocking, fetch the updated list
      fetchData();
    } catch (error) {
      console.log('Error:', error);
    }
  };

  // const renderItem = ({ item }) => (
  //   <View style={{ flexDirection: 'row', padding: responsiveWidth(3) }}>
  //     <Image source={{ uri: item.blockedUserProfilePicUrl }} style={{ width: 50, height: 50, borderRadius: 25, borderColor: 'red', backgroundColor: 'gray' }} />
  //     <Text style={{ marginLeft: 10, alignSelf: 'center', color: 'black', fontSize: responsiveFontSize(2), fontWeight: '500' }}>{item.blockedUserName}</Text>
  //     <TouchableOpacity onPress={() => handleUnblock(item.blockedUser, item.blockedBy)} style={{ marginLeft: 'auto', alignSelf: 'center', padding: 10, backgroundColor: 'blue', borderRadius: 5 }}>
  //       <Text style={{ color: 'white' }}>Unblock</Text>
  //     </TouchableOpacity>
  //   </View>
  // );

  const renderItem = ({ item }) => (
    <TouchableOpacity onPress={onPress} style={styles.containernew}>
      <View style={styles.profileContainer}>
        <Image source={{ uri: item.blockedUserProfilePicUrl }} style={styles.profileAvatar} />
      </View>

      {item.userType == 'Industry User' && (
        <View
          style={{
            position: 'absolute',
            backgroundColor: '#525254',
            padding: responsiveWidth(0.5),
            borderRadius: responsiveWidth(2),
            flexDirection: 'row',
            columnGap: responsiveWidth(2),
            left: responsiveWidth(4.5),
            top: responsiveHeight(6),
          }}
        >
          <Text style={{ color: 'white' }}>{parseFloat(item.review).toFixed(1)}</Text>
          <FastImage
            source={Images.star}
            style={{ width: responsiveWidth(3), height: responsiveHeight(2) }}
          />
        </View>
      )}

      <View style={styles.NameContainer}>
        <Text style={styles.profileName}>{item.blockedUserName}</Text>
        <Text style={{ color: 'black', width: responsiveWidth(60), fontWeight: '500' }}>
          {item.userType}
        </Text>
        <TouchableOpacity
          onPress={() => handleUnblock(item.blockedUser, item.blockedBy)}
          style={{
            position: 'absolute',
            backgroundColor: 'black',
            padding: responsiveWidth(1.5),
            borderRadius: responsiveWidth(2),
            left: responsiveWidth(60),
            top: '60%',
          }}
        >
          <Text style={{ color: 'white' }}>Unblock</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, padding: responsiveWidth(2), alignItems: 'center' }}>
      <View style={styles.header}>
        <Text style={{ color: 'white', fontSize: responsiveFontSize(2.5), fontWeight: '800' }}>
          Blocked Profile
        </Text>
        <Text style={{ fontSize: responsiveFontSize(2), color: 'white', fontWeight: '700' }}>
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
  container: {
    flex: 1,
    paddingVertical: 24,
    paddingHorizontal: 24,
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
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1d1d1d',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#929292',
  },
  profile: {
    width: responsiveWidth(98),
  },
});

export default BlockedProfiles;
