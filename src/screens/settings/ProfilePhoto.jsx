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
import { Text, TouchableOpacity, View } from '../../components/themed';
import { getUserId } from '../../utils/utils';


const getAvatarColor = (name = '') => {
  const colors = [
    '#eae4e4','#e91e63','#9c27b0','#572f9c',
    '#6674c5','#2196f3','#03a9f4','#00bcd4',
    '#009688','#4caf50','#8bc34a','#cddc39',
    '#ffc107','#ff9800','#ff5722'
  ];

  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }

  return colors[sum % colors.length];
};

const getTextColor = (bgColor) => {
  const color = bgColor.replace('#', '');
  const r = parseInt(color.substring(0, 2), 16);
  const g = parseInt(color.substring(2, 4), 16);
  const b = parseInt(color.substring(4, 6), 16);

  const darken = (val) => Math.max(0, val - 80);

  return `rgb(${darken(r)}, ${darken(g)}, ${darken(b)})`;
};

const getInitial = (name) => {
  if (!name || name.trim() === '') return '?';
  return name.trim().charAt(0).toUpperCase();
};
export default function Profilephoto() {
  const [userName, setUsername] = useState('');
  const [filePath, setFilePath] = useState(null);
  const [filmCode, setFilmCode] = useState('');
  const [userType, setUserType] = useState('');
  const [review, setReview] = useState();
  const navigation = useNavigation();
const bgColor = getAvatarColor(userName);
const textColor = getTextColor(bgColor);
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
          {filePath && filePath.trim() !== "" ? (
  <FastImage
    source={{ uri: filePath }}
    style={styles.userImg}
    resizeMode={FastImage.resizeMode.cover}
    onError={() => setFilePath(null)}
  />
) : (
  <View
    style={[
      styles.userImg,
      {
        backgroundColor: bgColor,
        justifyContent: 'center',
        alignItems: 'center',
      },
    ]}
  >
    <Text
      style={{
        color: textColor,
        fontSize: 70,
        fontWeight: 'bold',
      }}
    >
      {getInitial(userName)}
    </Text>
  </View>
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
    width: 155,
    height: 155,
    justifyContent: 'center',
    backgroundColor: '#ccc',
    borderWidth: 1,
     borderColor: '#ccc',
    borderRadius: 10,
    alignItems: 'center'
  },
  container: {
    height: 150,
    width: '100%',
    alignItems: 'center',
  },
  userImg: {
    width: 150,
    height: 150,
    borderRadius: 10
  },
  reviewContainer: {
    backgroundColor: "#545454",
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
   fontWeight: '800',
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