import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useContext, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Text, TouchableOpacity, View } from '../../components/themed';

const BlockedProfiles = ({ onPress }) => {
  const [blockedList, setBlockedList] = useState([]);
  const [size, setSize] = useState(0);
  const { backgroundColor, color } = useContext(ThemeContext);

  useEffect(() => {
    fetchData();
  }, [size]);

  const fetchData = async () => {
    const userId = await AsyncStorage.getItem('userId');
    console.log('idblack', userId);
    const requestData = {
      blockedBy: userId,
    };

    try {
      const response = await privateAPI.post('/block/getAllBlock', requestData);
      setBlockedList(response.data);
      setSize(response.data.length);
      if (response.data.length === 0) {
        Alert.alert('No Data Found');
      }
    } catch (error) {
      console.log('Error:', error);
    }
  };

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
    <TouchableOpacity onPress={onPress} style={[styles.containernew, { borderColor: color }]}>
      <View style={styles.profileContainer}>
        <Image
          source={
            item.blockedUserProfilePicUrl
              ? { uri: item.blockedUserProfilePicUrl }
              : Images.profile3d
          }
          style={styles.profileAvatar}
        />
      </View>
      {item.userType === 'Industry User' && (
        <View
          style={styles.blockedProfileHeader}
        >
          <Text style={styles.rating}>{parseFloat(item.review).toFixed(1)}</Text>
          <FastImage
            source={Images.star}
            style={{ width: responsiveWidth(3), height: responsiveHeight(2) }}
          />
        </View>
      )}

      <View style={styles.NameContainer}>
        <Text style={[styles.profileName, { color: color }]}>
          {item.blockedUserName}
        </Text>
        <Text
          style={[styles.userType, { color: color }]}
        >
          {item.userType}
        </Text>
        <TouchableOpacity
          style={styles.unblockBox}
          onPress={() => handleUnblock(item.blockedUser, item.blockedBy)}
        >
          <Text style={styles.rating}>Unblock</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaProvider
      style={[styles.safeContainer, { backgroundColor }]}
    >

      <View style={[styles.header, { backgroundColor, borderColor: color }]}>
        <Text style={[styles.blockedText, { color: color }]}>
          Blocked Profile
        </Text>
        <Text style={[styles.textSize, { color: color }]}>
          {size}
        </Text>
      </View>
      <FlatList
        data={blockedList}
        renderItem={renderItem}
        keyExtractor={item => item.blockUserId}
      />
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    padding: responsiveWidth(2),
    alignItems: 'center'
  },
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
    textAlign: 'left'
  },
  userType: {
    width: responsiveWidth(60),
    fontWeight: '500',
    textAlign: 'left'
  },
  unblockBox: {
    position: 'absolute',
    backgroundColor: 'black',
    padding: responsiveWidth(1.5),
    borderRadius: responsiveWidth(2),
    left: responsiveWidth(55),
    top: '35%',
  },
  header: {
    marginBottom: responsiveHeight(1),
    alignItems: 'center',
    justifyContent: 'center',
    padding: responsiveWidth(3),
    borderWidth: 1,
    borderRadius: responsiveWidth(2),
    backgroundColor: 'white',
    width: responsiveWidth(98),
    flexDirection: 'row',
    columnGap: responsiveWidth(55),
  },
  blockedProfileHeader: {
    position: 'absolute',
    backgroundColor: '#525254',
    padding: responsiveWidth(0.5),
    borderRadius: responsiveWidth(2),
    flexDirection: 'row',
    columnGap: responsiveWidth(2),
    left: responsiveWidth(4.5),
    top: responsiveHeight(6),
  },
  rating: {
    color: 'white'
  },
  blockedText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '800'
  },
  textSize: {
    fontSize: responsiveFontSize(2),
    fontWeight: '700'
  }
});

export default BlockedProfiles;
