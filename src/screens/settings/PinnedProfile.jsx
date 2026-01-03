import { useContext, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';

import FastImage from '@d11/react-native-fast-image';
import { Images } from '../../constants/assetsImports';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const PinnedProfile = ({ onPress }) => {
  const [pinnedProfiles, setPinnedProfiles] = useState([]);
  const { backgroundColor, color } = useContext(ThemeContext);
  const [size, setSize] = useState(0);
  // eslint-disable-next-line no-unused-vars
  const [error, setError] = useState('false')

  const navigation = useNavigation();

  const fetchPinnedProfile = async () => {
    try {
      const response = await privateAPI.post('pin/getAllProfilePin');
      setPinnedProfiles(response.data);
      setSize(response.data.length);
      if (response.data.length === 0) {
        Alert.alert('No Data Found');
      }
    } catch (error) {
      console.error('Error fetching pinned profiles:', error);
      setError(error.message);
    }
  };

  useEffect(() => {
    fetchPinnedProfile();
  }, [size]);

  const Unpinprofile = async postId => {
    try {
      const body = {
        flag: 0,
        pinProfileId: postId,
      };
      await privateAPI.post('/pin/addPin', body);
      fetchPinnedProfile();
      Alert.alert('success', 'Post Unpinned successfully');
    } catch (error) {
      console.log('Error Unpinning post:', error);
    }
  };

  const renderProfile = ({ item }) => (
    <TouchableOpacity onPress={onPress} style={[styles.containernew, { borderColor: color }]}>
      <View style={styles.profileContainer}>
        <Image
          source={item.profilePicUrl ? { uri: item.profilePicUrl } : Images.profile3d}
          style={styles.profileAvatar}
        />
      </View>

      {item.userType === 'Industry User' && (
        <View
          style={styles.ratingSection}
        >
          <Text style={styles.ratingText}>{parseFloat(item.review).toFixed(1)}</Text>
          <FastImage
            source={Images.star}
            style={{ width: responsiveWidth(3), height: responsiveHeight(2) }}
          />
        </View>
      )}

      <View style={styles.NameContainer}>
        <TouchableOpacity
          onPress={() => navigation.navigate('ProfileRoot', { userId: item.pinProfileId })}
        >
          <Text style={[styles.profileName, { color: color }]}>{item.userName}</Text>
        </TouchableOpacity>
        <Text style={[styles.userTypeText, { color: color }]}>
          {item.userType}
        </Text>
        <TouchableOpacity
          style={styles.unpinBox}
          onPress={() => Unpinprofile(item.pinProfileId)}
        >
          <Text style={styles.ratingText}>Unpin</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaProvider
      style={[styles.container, { backgroundColor }]}
    >
      <View style={[styles.header, { backgroundColor, borderColor: color }]}>
        <Text style={[styles.pinnedText, { color: color }]}>
          Pinned Profile
        </Text>
        <Text style={[styles.sizeText, { color: color }]} >
          {size}
        </Text>
      </View>
      <FlatList
        data={pinnedProfiles}
        renderItem={renderProfile}
        keyExtractor={item => item.toString()}
      />
    </SafeAreaProvider >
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
    padding: 12,
    alignItems: 'center',
  },
  profileContainer: {
    width: responsiveWidth(15),
    height: responsiveWidth(15),
    borderRadius: responsiveWidth(15),
    borderWidth: 1,
  },
  profileAvatar: {
    resizeMode: 'cover',
    width: responsiveWidth(15),
    height: responsiveWidth(15),
    borderRadius: responsiveWidth(15),
  },
  profileName: {
    fontSize: responsiveFontSize(2.5),
    color: 'black',
    fontWeight: 'bold',
    width: responsiveWidth(60),
    textAlign: 'left',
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
  ratingSection: {
    position: 'absolute',
    backgroundColor: '#525254',
    padding: responsiveWidth(0.5),
    borderRadius: responsiveWidth(2),
    flexDirection: 'row',
    columnGap: responsiveWidth(2),
    left: responsiveWidth(4.5),
    top: responsiveHeight(6),
  },
  ratingText: {
    color: 'white'
  },
  userTypeText: {
    width: responsiveWidth(60),
    fontWeight: '500'
  },
  unpinBox: {
    position: 'absolute',
    backgroundColor: 'black',
    padding: responsiveWidth(1.5),
    borderRadius: responsiveWidth(2),
    left: responsiveWidth(63),
    top: '65%',
  },
  container: {
    flex: 1,
    padding: responsiveWidth(2),
    alignItems: 'center',
  },
  pinnedText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: 800
  },
  sizeText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '700'
  }
});

export default PinnedProfile;
