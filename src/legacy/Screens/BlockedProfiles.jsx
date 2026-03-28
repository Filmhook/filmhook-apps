import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useContext, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
} from 'react-native';
import {
  responsiveFontSize
} from 'react-native-responsive-dimensions';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Text, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { UserServices } from '../../hooks/services';
import { ThemeContext } from '../../theme/ThemeProvider';

const BlockedProfiles = ({ onPress }) => {
  const [blockedList, setBlockedList] = useState([]);
  const [size, setSize] = useState(0);
  const { backgroundColor, color } = useContext(ThemeContext);

  useEffect(() => {
    fetchData();
  }, [size]);

  const fetchData = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');

      const blockedUsers = await UserServices.getBlockedUsers(userId);

      setBlockedList(blockedUsers);
      setSize(blockedUsers.length);

      if (blockedUsers.length === 0) {
        Alert.alert('No Data Found');
      }
    } catch (error) {
      console.log('Error:', error.message);
      Alert.alert('Error', error.message);
    }
  };

  const handleUnblock = async (blockedUser, blockedBy) => {
    try {
      await UserServices.unblockUser(blockedBy, blockedUser);
      Alert.alert('Success', 'Unblocked successfully');
      fetchData();
    } catch (error) {
      console.log('Error:', error.message);
      Alert.alert('Error', error.message);
    }
  };

  const renderItem = ({ item }) => (
    <View style={[styles.containernew, { borderColor: color }]}>
      <View style={styles.view}>
        <TouchableOpacity onPress={onPress} style={styles.profileContainer}>
          <Image
            source={
              item.blockedUserProfilePicUrl
                ? { uri: item.blockedUserProfilePicUrl }
                : Images.profile3d
            }
            style={styles.profileAvatar}
            resizeMode='cover'
          />
          {item.userType === 'Industry User' && (
            <View style={styles.blockedProfileHeader} >
              <Text style={styles.rating}>{parseFloat(item.review).toFixed(1)}</Text>
              <FastImage
                source={Images.star}
                style={{ width: 12, height: 12 }}
              />
            </View>
          )}
        </TouchableOpacity>
        <View style={styles.NameContainer}>
          <Text style={[styles.profileName, { color: color }]}>
            {item.blockedUserName}
          </Text>
          <Text style={[styles.userType, { color: color }]} >
            {item.userType}
          </Text>
        </View>
      </View>
      <TouchableOpacity style={styles.unblockBox} onPress={() => handleUnblock(item.blockedUser, item.blockedBy)}>
        <Text style={{ color: "#fff" }}>Unblock</Text>
      </TouchableOpacity>
    </View>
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
        style={{ width: "100%" }}
      />
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  view: {
    flexDirection: "row",
    justifyContent: "flex-start"
  },
  safeContainer: {
    flex: 1,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'flex-start',
    width: "100%",
    backgroundColor: "red"
  },
  containernew: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    paddingHorizontal: 12,
    borderRadius: 12
  },
  NameContainer: {
    padding: 5,
  },
  profileContainer: {
    width: 60,
    height: 60,
    borderRadius: 99,
    borderWidth: 1,
    position: 'relative'
  },
  profileAvatar: {
    resizeMode: 'stretch',
    width: "100%",
    height: "100%",
    borderRadius: 99,
  },
  profileName: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'left'
  },
  userType: {
    fontWeight: '500',
    textAlign: 'left'
  },
  unblockBox: {
    paddingHorizontal: 5,
    paddingVertical: 8,
    borderRadius: 5,
    backgroundColor: '#525254',
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: 'space-between',
    width: "100%",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10
  },
  blockedProfileHeader: {
    position: 'absolute',
    bottom: 0,
    left: 2,
    backgroundColor: '#525254',
    paddingHorizontal: 12,
    borderRadius: 5,
    flexDirection: 'row',
    alignItems: "center"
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