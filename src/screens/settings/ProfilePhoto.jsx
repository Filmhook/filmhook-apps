import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import {
  StyleSheet,
} from 'react-native';
import { Images } from '../../../src/constants/assetsImports';
import { UserServices } from '../../../src/hooks/services';
import privateAPI from '../../api/privateAPI';
import { getUserId } from '../../utils/utils';
import { Text, TouchableOpacity, View } from '../../components/themed';

export default function Profilephoto() {
  const [userName, setUsername] = useState('');
  const [filePath, setFilePath] = useState(null);
  const [filmCode, setFilmCode] = useState('');
  const [userType, setUserType] = useState('');
  const [review, setReview] = useState();
  const navigation = useNavigation();

  const handleProfileNavigation = () => {
    navigation.navigate('User Profile');
  };

  useEffect(() => {
    const fetchUserType = async () => {
      const value = await AsyncStorage.getItem('userType');
      const review = await AsyncStorage.getItem('review');
      const userId = await AsyncStorage.getItem('userId');
      const response = await UserServices.getUsersById(userId);
      const name = response.data?.name;
      setUsername(name);
      setUserType(value);
      setReview(review);

      const type = await AsyncStorage.getItem('FhCode');
      setFilmCode(type);
    };
    fetchUserType();
  }, []);

  const fetchProfilePicture = async () => {
    try {
      const userId = await getUserId();
      const requestData = { userId };

      const response = await privateAPI.post('user/getProfilePic', requestData);
      const data = response.data;

      if (data.status === 1) {
        setFilePath(data.data.filePath);
      } else {
        setFilePath(null);
      }
    } catch (error) {
      console.log('Error fetching profile picture:', error);
      setFilePath(null);
    }
  };

  useEffect(() => {
    fetchProfilePicture();
  }, []);

  if (filePath === undefined) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.mainContainer}>
        <TouchableOpacity onPress={handleProfileNavigation}>
          {filePath ? (
            <FastImage
              source={{ uri: filePath }}
              style={styles.userImg}
              resizeMode={FastImage.resizeMode.cover}
            />
          ) : (
            <FastImage
              source={Images.Filmhook_UserProfileNew}
              resizeMode={FastImage.resizeMode.stretch}
              style={styles.userProfile}
            />
          )}
        </TouchableOpacity>
      </View>

      {userType === 'Industry User' && (
        <View style={styles.reviewContainer}>
          <Text style={styles.reviewText}>{parseFloat(review).toFixed(1)}</Text>
          <FastImage
            source={Images.star}
            style={styles.starIcon}
          />
        </View>
      )}

      {userType === 'Industry User' && (
        <>
          <View style={styles.userType}>
            <Text style={styles.userName}>{userName}</Text>
            <Text style={styles.userTypeText}>
              {userType}
            </Text>
            <Text style={styles.filmCodeText}>{filmCode}</Text>
          </View>
        </>
      )}

      {userType === 'Public User' && (
        <>
          <View style={styles.userType}>
            <Text style={styles.userName}>{userName}</Text>
            <Text style={styles.userTypeText}>
              {userType}
            </Text>
            <Text style={styles.filmCodeText}>{filmCode}</Text>
          </View>
        </>

      )}
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    width: 135,
    height: 155,
    justifyContent: 'center',
    backgroundColor: '#07a4f5',
    borderRadius: 10,
    alignItems: 'center'
  },
  container: {
    height: 150,
    width: '100%',
    // borderRadius: 50,
    alignItems: 'center',
  },
  userImg: {
    width: 130,
    height: 150,
    borderRadius: 10
  },
  userProfile: {
    width: '100%',
    height: '100%'
  },
  reviewContainer: {
    backgroundColor: "black",
    flexDirection: "row",
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: -4,
    paddingHorizontal: 12,
    columnGap: 2,
    borderRadius: 5,
    zIndex: 999
  },

  reviewText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 20,
  },
  userType: {
    flexDirection: 'column',
    alignItems: 'center'
  },
  userName: {
    fontSize: 20,
    fontWeight: 800,
    marginTop: 3
  },
  userTypeText: {
    color: '#00a2e8',
    fontWeight: 600,
    fontSize: 16
  },
  starIcon: {
    width: 20,
    height: 20
  },

  filmCodeText: {
    fontWeight: '500',
    fontSize: 16,
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'row',
  },
});