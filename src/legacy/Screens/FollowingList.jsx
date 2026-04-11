import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, TextInput } from 'react-native';
import privateAPI from '../../api/privateAPI';
import { Text, TouchableOpacity, View } from '../../components/themed';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from './../../constants/assetsImports';

const getAvatarColor = (name = '') => {
  const colors = ['#eae4e4','#e91e63','#9c27b0','#673ab7','#6674c5','#2196f3','#03a9f4','#00bcd4','#009688','#4caf50','#8bc34a','#cddc39','#ffc107','#ff9800','#ff5722'];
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

export default function FollowingList({ route }) {
  const navigation = useNavigation();
  const { userId } = route.params;
  const [followersList, setFollowersList] = useState([]);
  const theme = useContext(ThemeContext);
const [search, setSearch] = useState('');
const [filteredList, setFilteredList] = useState([]);
const [showSearch, setShowSearch] = useState(false);
const [loading, setLoading] = useState(true);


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

 const fetchFollowList = useCallback(async () => {
  try {
    setLoading(true); // 🔥 start loading

    const response = await privateAPI.get(
      `friendRequest/getFriendRequest?userId=${userId}`
    );

    const data = response.data.data;

    const followedUsers = data.followingList.filter(
      user => user.followersRequestStatus === 'Followed',
    );

    setFollowersList(followedUsers);
    setFilteredList(followedUsers);

  } catch (error) {
    console.log('Fetching Failed', error);
  } finally {
    setLoading(false); // 🔥 stop loading
  }
}, [userId]);

useEffect(() => {
  fetchFollowList();
}, [fetchFollowList]);

  const getProfileImage = url => {
    if (url && url.trim() !== '') {
      return { uri: url };
    }
    return Images.defaultProfile || Images.profile3d;
  };

  const handleProfilePress = item => {
    navigation.navigate('ProfileRoot', {
      userId: item.followersRequestReceiverId,
      userType: item.userType,
      userName: item.userName,
      review: item.review,
      profilePic: item.userProfilePicUrl,
      key: `profile-${item.followersRequestSenderId}-${Date.now()}` 

    });
  };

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
    
            <View style={styles.imageContainer}>

  {/* Avatar + Rating Wrapper */}
  <View style={{ position: 'relative' }}>
    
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
      <Text style={{ marginTop: 10 }}>Loading Following...</Text>
    </View>
  );
}
  return (

    <View style={styles.headerContainer}>
     <View style={styles.headerBarRow}>

  {!showSearch ? (
    <>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <MaterialIcons name="arrow-back" size={26} color={theme.color} />
      </TouchableOpacity>

      <Text style={[styles.headerLabel, { color: theme.color }]}>
        Following List
      </Text>

      <TouchableOpacity onPress={() => setShowSearch(true)}>
        <MaterialIcons name="search" size={26} color="#03a9f4" />
      </TouchableOpacity>
    </>
  ) : (
    <View style={[styles.searchContainerFull, { backgroundColor: theme.backgroundColorSecondary }]}>
      <MaterialIcons name="search" size={20} color={theme.color} />

      <TextInput
        style={[styles.searchInput, { color: theme.color }]}
        placeholder="Search..."
        placeholderTextColor={theme.color === '#fff' ? '#aaa' : '#666'}
        value={search}
        onChangeText={setSearch}
        autoFocus
      />

      <TouchableOpacity onPress={() => {
        setShowSearch(false);
        setSearch('');
      }}>
        <MaterialIcons name="close" size={22} color={theme.color} />
      </TouchableOpacity>
    </View>
  )}


</View>

<FlatList
  data={filteredList}
  renderItem={renderProfile}
  keyExtractor={item => item.followersRequestId.toString()}
  contentContainerStyle={{ flexGrow: 1 }}
  ListEmptyComponent={
    !loading && (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: 16, color: '#888' }}>
          No Following Found
        </Text>
      </View>
    )
  }
/>
    </View>
    
    

  );
}

const styles = StyleSheet.create({
  headerContainer: {
    flex: 1,
    padding: 12,
  },

  // 🔥 HEADER
  headerBarRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  headerLabel: {
    fontSize: 22,
    fontWeight: '800',
    flex: 1,
    marginLeft: 10,
  },

  // 🔍 SEARCH BAR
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

  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
reviewContainer: {
  position: 'absolute',
  bottom: -6,
  alignSelf: 'center',
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: '#545454',
  paddingHorizontal: 10,
  paddingVertical: 1,
  borderBottomLeftRadius: 8,
  borderBottomRightRadius: 8,
},

reviewText: {
  color: '#fff',
  fontSize: 12,
  fontWeight: '700',
  marginLeft: 2,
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
initialText: {
  fontSize: 24,
  fontWeight: 'bold',
  color: '#fff',
  
},
title: {
  fontSize: 16,
  fontWeight: 'bold',
  marginLeft: 12,
},
});
