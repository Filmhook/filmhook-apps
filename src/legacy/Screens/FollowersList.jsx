import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, TextInput } from 'react-native';
import {
  responsiveHeight
} from 'react-native-responsive-dimensions';
import { Text, TouchableOpacity, View } from '../../components/themed';
import { UserServices } from '../../hooks/services';
import { ThemeContext } from '../../theme/ThemeProvider';

import MaterialIcons from '@react-native-vector-icons/material-icons';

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


export default function FollowersList({ route }) {
  const navigation = useNavigation();
  const { userId } = route.params;
  const [followersList, setFollowersList] = useState([]);
  const theme = useContext(ThemeContext);
  const [search, setSearch] = useState('');
  const [filteredList, setFilteredList] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [loading, setLoading] = useState(true);

const fetchFollowList = useCallback(async () => {
  try {
    setLoading(true); // 🔥 start loading

    const response = await UserServices.getFollowersList(userId);

    const data =
      response?.filter(e => e.followersRequestStatus === 'Followed') || [];

    setFollowersList(data);
    setFilteredList(data);

  } catch (error) {
    console.log('Fetching Failed', error);
    setFollowersList([]);
  } finally {
    setLoading(false); // 🔥 stop loading
  }
}, [userId]);

  useEffect(() => {
    if (search.trim() === '') {
      setFilteredList(followersList);
    } else {
      const filtered = followersList.filter(item =>
        item.userName?.toLowerCase().includes(search.toLowerCase())
      );
      setFilteredList(filtered);
    }
  }, [search, followersList]);

  // const getProfileImage = url => {
  //   if (url && url.trim() !== '') {
  //     return { uri: url };
  //   }
  //   return Images.profile3d;
  // };
  const handleProfilePress = item => {
    navigation.navigate('ProfileRoot', {
      userId: item.followersRequestSenderId,
      CurrentUserType: item.userType,
      userName: item.userName,
      currentReview: item.review,
      profilePic: item.userProfilePicUrl,
      key: `profile-${item.followersRequestSenderId}-${Date.now()}` // Add this unique key

    });
  };
useEffect(() => {
  fetchFollowList();
}, [fetchFollowList]);

 const renderProfile = ({ item }) => {
  const isValidImage =
    item.userProfilePicUrl &&
    item.userProfilePicUrl.trim() !== '' &&
    item.userProfilePicUrl !== 'null';
  const bgColor = getAvatarColor(item.userName);
  return (
    <TouchableOpacity
      activeOpacity={0.6}
      onPress={() => handleProfilePress(item)}
      style={styles.box}
    >
      <View style={styles.inputContainer}>
      <View style={styles.imageContainer}>
  
  {/* Avatar + Rating Wrapper */}
  <View>
    <View style={styles.imgbg}>
      {isValidImage ? (
        <Image
          source={{ uri: item.userProfilePicUrl }}
          style={styles.photo}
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
    </View>

    {/* ⭐ Rating (ONLY for Industry User) */}
    {item.userType === 'Industry User' && (
      <View style={styles.reviewContainer}>
        <MaterialIcons name="star" size={12} color="#FFD700" />
        <Text style={styles.reviewText}>
          {item.review?.toFixed(1) || '0.0'}
        </Text>
      </View>
    )}
  </View>

  {/* Name */}
  <Text style={styles.title}>{item.userName}</Text>

</View>
      </View>
    </TouchableOpacity>
  );
};
if (loading) {
  return (
    <View style={[styles.headerContainer, { justifyContent: 'center', alignItems: 'center' }]}>
      <ActivityIndicator size="large" color="#03a9f4" />
      <Text style={{ marginTop: 10 }}>Loading Followers...</Text>
    </View>
  );
}
  return (
    <View style={styles.headerContainer}>
      <View style={styles.header}>
     <View style={styles.headerBarRow}>

  {!showSearch ? (
    <>
      {/* 🔙 Back Button */}
      <TouchableOpacity onPress={() => navigation.goBack()}>
      <MaterialIcons name="arrow-back" size={26} color={theme.color} />
      </TouchableOpacity>

      {/* Title */}
      <Text style={styles.headerLabel}>Followers List</Text>

      {/* Search Icon */}
      <TouchableOpacity onPress={() => setShowSearch(true)}>
        <MaterialIcons name="search" size={30} color="#03a9f4" />
      </TouchableOpacity>
    </>
  ) : (
    <View style={[styles.searchContainerFull , { backgroundColor: theme.backgroundColorSecondary }]}>
      <MaterialIcons name="search" size={20} color="#999" />
      <TextInput
      style={[styles.searchInput, { color: theme.color }]}
        placeholder="Search..."
        placeholderTextColor="#999"
        value={search}
        onChangeText={setSearch}
        autoFocus
      />

      <TouchableOpacity onPress={() => {
        setShowSearch(false);
        setSearch('');
      }}>
        <MaterialIcons name="close" size={22} color="#999" />
      </TouchableOpacity>
    </View>
  )}

</View>
      </View>

<FlatList
  data={filteredList}
  renderItem={renderProfile}
  keyExtractor={item => item.followersRequestId.toString()}
  contentContainerStyle={{ flexGrow: 1 }}
  ListEmptyComponent={
    !loading && (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>No Followers Found</Text>
      </View>
    )
  }
/>
    </View>
  );
}

const styles = StyleSheet.create({
  fastImage: { width: 10, height: 10 },
  
  headerLabel: { fontSize: 25, fontWeight: '800', textAlign:"left", flex: 1, marginLeft: 10 },

  headerBar: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
  },
  headerContainer: { flex: 1, padding: 12, },
  reviewText: { fontWeight: '600', fontSize: 12, color:'white' },
divider: {
  width: '100%',
  borderBottomWidth: 1.5,
  borderBottomColor: '#dbd9d9',
  marginVertical: 10,
},
  // reviewContainer: {
  //   position: 'absolute',
  //   flexDirection: "row",
  //   alignItems: "center",
  //   justifyContent: "space-around",
  //   bottom: 0,
  //   left: 15,
  //   paddingHorizontal: 4,
  //   borderRadius: 8,

reviewContainer: {
  position: 'absolute',
  bottom: -6,   // 👈 push slightly below image
  alignSelf: 'center',
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: '#545454',
  paddingHorizontal: 10.5,
  paddingVertical: 1,
  borderBottomLeftRadius: 8,
  borderBottomRightRadius: 8,
  
},


  profileContainer: {
    width: 50,
  height: 50,
  borderRadius: 25,
  borderWidth: 2.5,
  borderColor: 'gray',
  justifyContent: 'center',
  alignItems: 'center',
  overflow: 'hidden',
  },
profileAvatar: {
  width: '100%',
  height: '100%',
  borderRadius: 25,
},
  profileName: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  header: {
    marginBottom: responsiveHeight(1),
    alignItems: 'center',
    justifyContent: 'center',
    padding: 5,
    borderRadius: 5,
    flexDirection: 'column',

  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '92%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 10,
    marginTop: 10,
    height: 45,
  },

  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  headerBarRow: {
  width: '100%',
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  // paddingHorizontal: 10,
},

searchContainerFull: {
  flexDirection: 'row',
  alignItems: 'center',
  flex: 1,
  borderWidth: 1,
  borderColor: '#ccc',
  borderRadius: 10,
  paddingHorizontal: 10,
  height: 45,
},


initialText: {
  fontSize: 24,
  fontWeight: 'bold',
  color: '#fff',
  
},
box: {
  flexDirection: "row",
  width: "100%",
  alignItems: "center",
  paddingHorizontal: 10,
  marginVertical: 6,
},

inputContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  width: "100%",
  borderRadius: 7,
  paddingVertical: 8,
  paddingHorizontal: 10,
  shadowColor: '#aaa',
  shadowOpacity: 0.9,
  shadowOffset: { width: 0, height: 2 },
  shadowRadius: 0,
  elevation: 5,
},

imageContainer: {
  flexDirection: "row",
  alignItems: 'center',
  width: '100%',
},

imgbg: {
  width: 50,
  height: 50,
  borderWidth: 1,
  borderColor: "gray",
  borderRadius: 5,
  overflow: 'hidden', 
  justifyContent: 'center',
  alignItems: 'center',
},

photo: {
  width: '100%',
  height: '100%',
  borderRadius: 5,
},

initialAvatar: {
  width: '100%',
  height: '100%',
  // borderRadius: 5,
  justifyContent: 'center',
  alignItems: 'center',
},


title: {
  fontSize: 16,
  fontWeight: 'bold',
  marginLeft: 12,
},
});
