import FastImage from '@d11/react-native-fast-image';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import { useContext, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import privateAPI from '../../api/privateAPI';
import { Text, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';


const getAvatarColor = (name = '') => {
  const colors = [
    '#eae4e4', '#e91e63', '#9c27b0', '#572f9c',
    '#6674c5', '#2196f3', '#03a9f4', '#00bcd4',
    '#009688', '#4caf50', '#8bc34a', '#cddc39',
    '#ffc107', '#ff9800', '#ff5722'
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

const PinnedProfile = ({ onPress }) => {
  const [pinnedProfiles, setPinnedProfiles] = useState([]);
  console.log("pinnedprofiles", pinnedProfiles)
  const [size, setSize] = useState(0);
  // eslint-disable-next-line no-unused-vars
  const [error, setError] = useState('false')

  const navigation = useNavigation();
  const { color } = useContext(ThemeContext);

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
  const renderProfile = ({ item }) => {
    const isValidImage =
      item.profilePicUrl &&
      item.profilePicUrl.trim() !== '' &&
      item.profilePicUrl !== 'null';
    console.log("item.userType", item.userType)
    const bgColor = getAvatarColor(item.userName);

    return (
      <View style={styles.containernew}>
        <TouchableOpacity
          onPress={onPress}
          style={styles.subcontainer}
        >
          {/* Avatar */}
          <View style={styles.profileContainer}>
            {isValidImage ? (
              <Image
                source={{ uri: item.profilePicUrl }}
                style={styles.profileAvatar}
              />
            ) : (
              <View
                style={[
                  styles.initialAvatar,
                  { backgroundColor: bgColor }
                ]}
              >
                <Text
                  style={[
                    styles.initialText,
                    { color: getTextColor(bgColor) }
                  ]}
                >
                  {item.userName?.trim()?.charAt(0)?.toUpperCase() || '?'}
                </Text>
              </View>
            )}

            {/* ⭐ Rating */}
            {item.userType === 'Industry User' && (

              <View style={styles.ratingSection}>

                <FastImage
                  source={Images.star}
                  style={{
                    width: 10,
                    height: 10,
                  }}
                />
                <Text style={styles.ratingText}>
                  {parseFloat(item.review).toFixed(1)}
                </Text>
              </View>
            )}
          </View>

          {/* Name + Actions */}
          <View style={styles.NameContainer}>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('ProfileRoot', {
                  userId: item.pinProfileId
                })
              }
            >
              <Text style={styles.profileName}>
                {item.userName}
              </Text>
            </TouchableOpacity>

            <Text style={styles.userTypeText}>
              {item.userType}
            </Text>

            <TouchableOpacity
              style={styles.unpinBox}
              onPress={() => Unpinprofile(item.pinProfileId)}
            >
              <Image
                source={Images.pin}
                style={{ width: 30, height: 30, marginTop: -15 }}
              />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </View>
    );
  };
  return (
    <SafeAreaProvider
    >
      <View style={styles.container}>
        <View style={styles.header}>

          {/* LEFT SIDE */}
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>

            <MaterialIcons
              name="arrow-back"
              size={22}
              color={color}
              onPress={() => navigation.goBack()}
              style={{ marginRight: 10 }}
            />

            <Text style={styles.pinnedText}>
              Pinned Profile
            </Text>
          </View>

          {/* RIGHT SIDE */}
          <Text style={styles.sizeText}>{size}</Text>

        </View>
        <FlatList
          data={pinnedProfiles}
          renderItem={renderProfile}
          contentContainerStyle={{ paddingTop: 10 }}

          keyExtractor={(item, index) =>
            item.pinProfileId
              ? `${item.pinProfileId}-${index}`
              : index.toString()
          }
        />
      </View>
    </SafeAreaProvider >
  );
};

const styles = StyleSheet.create({
  containernew: {
    // 👈 light soft grey (like country list)

    // Soft shadow (important)
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginHorizontal: 12,
    marginBottom: 10,
    borderRadius: 12,
  },
  subcontainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileContainer: {
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
  },


  initialAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialText: {
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
  },
  NameContainer: {
    padding: 6,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  // profileContainer: {
  //   width: responsiveWidth(15),
  //   height: responsiveWidth(15),
  //   borderRadius: responsiveWidth(15),
  //   borderWidth: 1,
  // },
  profileAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
  },
  profileName: {
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
    width: responsiveWidth(60),
    textAlign: 'left',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',

    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1.5),

    width: '100%',

    borderBottomWidth: 0.2,
    borderBottomColor: '#ccc',
  },

  ratingSection: {
    position: 'absolute',
    bottom: -6,                // 👈 pushes below image
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#545454',
    paddingHorizontal: 7.3,   // 👈 reduced
    paddingVertical: 1,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
  },
  ratingText: {
    fontWeight: '600',
    fontSize: 12,
    color: '#fff',
    marginLeft: 5,
  },
  userTypeText: {
    width: responsiveWidth(60),
    fontWeight: '500'
  },
  unpinBox: {
    position: 'absolute',
    padding: responsiveWidth(1.5),
    borderRadius: responsiveWidth(2),
    left: responsiveWidth(68),
    top: '65%',
  },
  container: {
    flex: 1,

  },
  pinnedText: {
    fontSize: 22,
    fontWeight: '600',
  },

  sizeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#000',

    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,

  },


});

export default PinnedProfile;
