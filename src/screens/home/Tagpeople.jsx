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
  const handleSearch = text => {
    if (!allUsers.length) {
      return;
    }
    setSearchText(text);

    if (text.trim()) {
      const searchLower = text.toLowerCase().trim();

      const filteredUsers = allUsers.filter(user => {
        if (!user.name) return false;

        const nameLower = user.name.toLowerCase();

        // Check if name starts with search text
        if (nameLower.startsWith(searchLower)) return true;

        // Check if any word in the name starts with search text
        const words = nameLower.split(' ');
        return words.some(word => word.startsWith(searchLower));
      });

      setUsers(filteredUsers);
    } else {
      setUsers(allUsers);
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
          <FastImage
            style={styles.icon}
            source={
              item.profilePicOutput?.filePath
                ? { uri: item.profilePicOutput.filePath }
                : Images.profile3d
            }
          />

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
      <View style={[styles.searchBar, { backgroundColor: theme.backgroundColorSecondary }]}>
        <MaterialIcons name="search" size={30} color="#00a2e8" style={styles.icon1} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by user..."
          placeholderTextColor="gray"
          value={searchText}
          onChangeText={handleSearch}
          editable={!isLoading}
        />
        <Ionicons name="funnel-outline" size={20} color="#00a2e8" />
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
    borderBottomWidth: 1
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
    borderRadius: 16,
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
    borderRadius: responsiveWidth(2),
    margin: 4,
    // backgroundColor: 'lightgray',
    // color: 'black',
    fontSize: 16,
    fontWeight: '400',
    width: "80%"
  },
  avatarContainer: {
    alignItems: 'center',
    marginRight: 12,
  },

  ratingContainer: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: '#000',
    bottom: 10,
    right: 5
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

});