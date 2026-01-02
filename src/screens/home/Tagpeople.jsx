import FastImage from '@d11/react-native-fast-image';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useRoute } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import {
  responsiveHeight,
  responsiveWidth
} from 'react-native-responsive-dimensions';
import { Images } from '../../constants/assetsImports';
import { HomescreenServices } from '../../hooks/services';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';

const TagPeople = ({ navigation }) => {
  const route = useRoute();
  const fromScreen = route.params?.fromScreen;
  const [searchText, setSearchText] = useState('');
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectedUserNames, setSelectedUserNames] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const { color } = useContext(ThemeContext);

  useEffect(() => {
    getUsers();
  }, []);

  const getUsers = async () => {
    try {
      const data = await HomescreenServices.fetchUsers();
      setAllUsers(data);
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleSearch = text => {
    setSearchText(text);

    if (text.trim()) {
      const filteredUsers = allUsers.filter(user =>
        user.name?.toLowerCase().includes(text.toLowerCase())
      );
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

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.userItem, selectedUsers.includes(item.userId) && styles.selectedUserItem]}
      onPress={() => handleSelectUser(item.userId, item.name)}
    >
      <FastImage style={styles.icon} source={item.profilePicOutput?.filePath ? { uri: item.profilePicOutput?.filePath } : Images.profile3d} />
      <Text style={[styles.username, { color: color }]}>{item.name}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search..."
          placeholderTextColor="gray"
          value={searchText}
          onChangeText={handleSearch}
        />
        <MaterialDesignIcons name="magnify" size={30} color="gray" style={styles.icon1} />
      </View>

      <FlatList
        data={users}
        renderItem={renderItem}
        keyExtractor={item => item.userId.toString()}
        extraData={selectedUsers}
      />

      <View style={styles.selectedUserNamesContainer}>
        {selectedUserNames.map((name, index) => (
          <Text key={index} style={styles.selectedUserName}>
            @{name}
          </Text>
        ))}
      </View>
      <Pressable
        onPress={() => {
          const {
            isEditMode,
            currentTaggedUsers = [],
            currentTaggedUserNames = [],
          } = route.params || {};

          let finalSelectedUsers, finalSelectedUserNames;

          if (isEditMode) {
            finalSelectedUsers = [
              ...new Set([...currentTaggedUsers, ...selectedUsers]),
            ];
            finalSelectedUserNames = [
              ...currentTaggedUserNames,
              ...selectedUserNames,
            ];
          } else {
            finalSelectedUsers = selectedUsers;
            finalSelectedUserNames = selectedUserNames;
          }
          navigation.navigate(fromScreen, {
            selectedUsers: finalSelectedUsers,
            selectedUserNames: finalSelectedUserNames,
          });
        }}
        style={[styles.pressable, globals.bgColorPrimary]}
      >
        <Text style={styles.goBack}>
          Go back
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
    padding: 16,
    backgroundColor: "white"
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '98%',
    height: responsiveHeight(5.4),
    backgroundColor: 'lightgray',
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
  },
  selectedUserItem: {
    backgroundColor: '#e0e0e0',
  },
  username: {
    fontSize: 16,
    color: 'black',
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
  selectedUserName: {
    fontSize: 16,
    color: '#333',
    marginRight: 10,
    marginBottom: 10,
  },
  searchInput: {
    borderRadius: responsiveWidth(2),
    margin: 4,
    backgroundColor: 'lightgray',
    color: 'black',
    fontSize: 16,
    fontWeight: '400',
    width: "80%"
  },
});
