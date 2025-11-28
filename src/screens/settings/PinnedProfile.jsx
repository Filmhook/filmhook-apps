import { useContext, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  SafeAreaView,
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
import { Images } from '../../../src/constants/assetsImports';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';
import { useNavigation } from '@react-navigation/native';

const PinnedProfile = ({ onPress }) => {
  const [pinnedProfiles, setPinnedProfiles] = useState([]);
  const { backgroundColor, color } = useContext(ThemeContext);
  const [size, setSize] = useState(0);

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
      const response = await privateAPI.post('/pin/addPin', body);
      fetchPinnedProfile();
      Alert.alert('success', 'Post Unpinned successfully');
    } catch (error) {
      console.log('Error Unpinning post:', error);
    }
  };

  const renderProfile = ({ item }) => (
    <TouchableOpacity onPress={onPress} style={[styles.containernew, { borderColor: color }]}>
      {/* <Text>{item.profilePicUrl}</Text> */}
      <View style={styles.profileContainer}>
        <Image
          source={item.profilePicUrl ? { uri: item.profilePicUrl } : Images.profile3d}
          style={styles.profileAvatar}
        />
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
        <TouchableOpacity
          onPress={() => navigation.navigate('ProfileRoot', { userId: item.pinProfileId })}
        >
          <Text style={[styles.profileName, { color: color }]}>{item.userName}</Text>
        </TouchableOpacity>
        <Text style={{ color: color, width: responsiveWidth(60), fontWeight: '500' }}>
          {item.userType}
        </Text>
        <TouchableOpacity
          style={{
            position: 'absolute',
            backgroundColor: 'black',
            padding: responsiveWidth(1.5),
            borderRadius: responsiveWidth(2),
            left: responsiveWidth(63),
            top: '65%',
          }}
          onPress={() => Unpinprofile(item.pinProfileId)}
        >
          <Text style={{ color: 'white' }}>Unpin</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView
      style={{ flex: 1, padding: responsiveWidth(2), alignItems: 'center', backgroundColor }}
    >
      <View style={[styles.header, { backgroundColor, borderColor: color }]}>
        <Text style={{ color: color, fontSize: responsiveFontSize(2.5), fontWeight: '800' }}>
          Pinned Profile
        </Text>
        <Text style={{ fontSize: responsiveFontSize(2), color: color, fontWeight: '700' }}>
          {size}
        </Text>
      </View>
      <FlatList
        data={pinnedProfiles}
        renderItem={renderProfile}
        keyExtractor={item => item.toString()}
      />
    </SafeAreaView>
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
  container: {
    paddingVertical: 24,
    paddingHorizontal: 0,
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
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
  flatlistContent: {
    flexGrow: 1,
  },
  errorText: {
    fontSize: 16,
    color: 'red',
    alignSelf: 'center',
  },
  profile: {
    width: responsiveWidth(98),
  },
});

export default PinnedProfile;
