import FastImage from '@d11/react-native-fast-image';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useRoute } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';

import Ionicons from '@react-native-vector-icons/ionicons';
import {
  FlatList,
  Pressable,
  StyleSheet,
} from 'react-native';
import {
  responsiveHeight,
  responsiveWidth
} from 'react-native-responsive-dimensions';
import { SkeletonList } from '../../components/SkeletonLoader';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { HomescreenServices } from '../../hooks/services';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';


const getAvatarColor = (name = '') => {
  const colors = ['#eae4e4', '#e91e63', '#9c27b0', '#572f9c', '#6674c5', '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50', '#8bc34a', '#cddc39', '#ffc107', '#ff9800', '#ff5722'];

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

  return `rgb(${Math.max(0, r - 80)}, ${Math.max(0, g - 80)}, ${Math.max(0, b - 80)})`;
};

const getInitial = (name) => {
  if (!name || name.trim() === '') return '?';
  return name.trim().charAt(0).toUpperCase();
};

const TagPeople = ({ navigation }) => {
  const route = useRoute();
  const [searchText, setSearchText] = useState('');
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectedUserNames, setSelectedUserNames] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { color } = useContext(ThemeContext);
  const theme = useContext(ThemeContext);

  useEffect(() => {
    getUsers();
  }, []);



  const getUsers = async () => {
    try {
      setIsLoading(true);
      const data = await HomescreenServices.fetchUsers();
      setAllUsers(data);
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setIsLoading(false);
    }
  };
 const handleSearch = (text) => {
  setSearchText(text);

  if (text.trim() === '') {
    setUsers(allUsers);
  } else {
    const filtered = allUsers.filter(item =>
      item.name?.toLowerCase().includes(text.toLowerCase())
    );
    setUsers(filtered);
  }
};
  const handleSelectUser = (userId, userName) => {
    let updatedSelectedUsers = [...selectedUsers];
    let updatedSelectedUserNames = [...selectedUserNames];
    if (updatedSelectedUsers.includes(userId)) {
      updatedSelectedUsers = updatedSelectedUsers.filter(id => id !== userId);
      updatedSelectedUserNames = updatedSelectedUserNames.filter(name => name !== userName);
    } else {
      updatedSelectedUsers.push(userId);
      updatedSelectedUserNames.push(userName);
    }
    setSelectedUsers(updatedSelectedUsers);
    setSelectedUserNames(updatedSelectedUserNames);
  };

  const renderItem = ({ item }) => {
    const isIndustryUser = item.userType === 'Industry User';
    const rating = item.adminReview;
const bgColor = getAvatarColor(item.name);
const textColor = getTextColor(bgColor);
    return (
      <TouchableOpacity
        style={[
          styles.userItem,
          selectedUsers.includes(item.userId) && styles.selectedUserItem,
        ]}
        onPress={() => handleSelectUser(item.userId, item.name)}
      >
        {/* LEFT: Profile + Rating */}
        <View style={styles.avatarContainer} themed={false}>
         {item.profilePicOutput?.filePath ? (
  <FastImage
    style={styles.initialAvatar}
    source={{ uri: item.profilePicOutput.filePath }}
  />
) : (
  <View style={[styles.initialAvatar, { backgroundColor: bgColor }]}>
    <Text style={[styles.initialText, { color: textColor }]}>
      {getInitial(item.name)}
    </Text>
  </View>
)}

          {/* ⭐ Rating BELOW profile pic */}
          {isIndustryUser && rating != null && (
            <View style={styles.ratingContainer}>
              <Text style={styles.ratingText}>⭐ {rating.toFixed(1)}</Text>
            </View>
          )}
        </View>

        {/* RIGHT: Name + Type */}
        <View style={styles.userInfo} >
          <Text style={[styles.username, { color }]}>{item.name}</Text>
          <Text style={styles.userType}>{item.userType}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={[styles.searchContainerFull, { backgroundColor: theme.backgroundColorSecondary }]}>
  <MaterialIcons name="search" size={20} color="#999" />

  <TextInput
    style={[styles.searchInput, { color: color }]}
    placeholder="Search..."
    placeholderTextColor="#999"
    value={searchText}
    onChangeText={handleSearch}
  />

  {searchText !== '' && (
    <TouchableOpacity onPress={() => handleSearch('')}>
      <MaterialIcons name="close" size={20} color="#999" />
    </TouchableOpacity>
  )}
</View>

      <FlatList
        contentContainerStyle={globals.mt_10}
        data={isLoading ? Array(10).fill({}) : users}
        renderItem={isLoading ? ({ index }) => <SkeletonList key={index} /> : renderItem}
        keyExtractor={(item, index) => isLoading ? index.toString() : item.userId.toString()}
        extraData={selectedUsers}
      />
      <View style={styles.selectedUserNamesContainer}>
        {selectedUserNames.map((name, index) => (
          <View key={index} style={styles.selectedUserChip}>
            <Text style={styles.selectedUserName}>
              @{name}
            </Text>
          </View>
        ))}
      </View>

      <Pressable
        onPress={() => {
          const {
            currentTaggedUsers = [],
            currentTaggedUserNames = [],
            selectedMedia,
            description,
            isEditMode,
            postIdUd,
            onDone,
          } = route.params || {};

          let finalSelectedUsers = [];
          let finalSelectedUserNames = [];

          if (isEditMode) {
            finalSelectedUsers = [
              ...new Set([...currentTaggedUsers, ...selectedUsers]),
            ];

            finalSelectedUserNames = [
              ...new Set([...currentTaggedUserNames, ...selectedUserNames]),
            ];
          } else {
            finalSelectedUsers = selectedUsers;
            finalSelectedUserNames = selectedUserNames;
          }

          onDone?.({
            taggedUsers: finalSelectedUsers,
            taggedUserNames: finalSelectedUserNames,
            selectedMedia,
            description,
            postIdUd,
          });

          navigation.goBack();
        }}
        style={[styles.pressable, globals.bgColorPrimary]}
      >

        <Text style={styles.goBack}>
          Continue
        </Text>
      </Pressable>

    </View>
  );
};

export default TagPeople;

const styles = StyleSheet.create({
  pressable: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  goBack: { color: '#fff', fontSize: 16, fontWeight: '600' },
  container: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '98%',
    height: responsiveHeight(5.4),
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(2),
  },
  icon1: {
    marginLeft: responsiveWidth(2),
  },
userItem: {

   flexDirection: 'row',
  alignItems: 'center',
  padding: 10,
  borderBottomWidth: 1,
  borderBottomColor: '#eee',
},
  // selectedUserItem: {
  //   // backgroundColor: '#e0e0e0',
  //   borderColor:"#1e88e5",
  //   borderWidth:1
  // },
  username: {
    fontSize: 16,
  },
  icon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 10,
  },
  selectedUserNamesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 16,
  },

  selectedUserChip: {
    backgroundColor: '#1e88e5',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
  },

  selectedUserName: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '500',
  },

  searchInput: {
    borderRadius: responsiveWidth(1),
    margin: 2,
    fontSize: 16,
    fontWeight: '400',
    width: "80%"
  },
  avatarContainer: {
     position: 'relative',
    marginRight: 12,
  },

  ratingContainer: {
     position: 'absolute',
    paddingHorizontal: 4.5,
    // paddingVertical: 2,
    borderEndEndRadius: 5,
    borderStartEndRadius: 5,
    backgroundColor: '#545454',
    bottom: -5,
    right: 10,
     zIndex: 10,
  },

  ratingText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },

  userInfo: {
    flex: 1,
    justifyContent: 'center',
  },

  userType: {
    fontSize: 13,
    marginTop: 2,
  },
  
  initialAvatar: {
  width: 45,
  height:45,
  borderRadius: 5,
  alignItems: 'center',
  borderColor:"#ccc",
  borderWidth: 1,
  justifyContent: 'center',
  marginRight: 10,
},

initialText: {
  fontSize: 20,
  fontWeight: '700',
},
searchContainerFull: {
  flexDirection: 'row',
  alignItems: 'center',
  width: '100%',
  borderWidth: 1,
  borderColor: '#ccc',
  borderRadius: 8,
  paddingHorizontal: 10,
  height: 45,
},

});