import FastImage from '@d11/react-native-fast-image';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useRoute } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import {
  Button,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { HomescreenServices } from '../../hooks/services';
import { ThemeContext } from '../../theme/ThemeProvider';

const TagPeople = ({ navigation }) => {
  const route = useRoute();
  const fromScreen = route.params?.fromScreen;
  const [searchText, setSearchText] = useState('');
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectedUserNames, setSelectedUserNames] = useState([]);

  const { backgroundColor, color } = useContext(ThemeContext);

  useEffect(() => {
    getUsers();
  }, []);

  const getUsers = async () => {
    try {
      const data = await HomescreenServices.fetchUsers();
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleSearch = text => {
    setSearchText(text);
    if (text) {
      const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(text.toLowerCase()),
      );
      setUsers(filteredUsers);
    } else {
      getUsers();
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
    updateParentComponent(updatedSelectedUsers, updatedSelectedUserNames);
  };

  const updateParentComponent = (selectedUserIds, selectedUserNames) => {
    const userIdsString = selectedUserIds.join(',');
    const userNamesString = selectedUserNames.join(',');
    console.log('Updating parent component with selected user IDs:', userIdsString);
    console.log('Updating parent component with selected user names:', userNamesString);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.userItem, selectedUsers.includes(item.userId) && styles.selectedUserItem]}
      onPress={() => handleSelectUser(item.userId, item.name)}
    >
      <FastImage style={styles.icon} source={{ uri: item.profilePicOutput?.filePath }} />
      <Text style={[styles.username, { color: color }]}>{item.name}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search..."
          placeholderTextColor="gray"
          value={searchText}
          onChangeText={handleSearch}
        />
        <MaterialDesignIcons name="search" size={20} color="gray" style={styles.icon1} />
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
      <Button
        title="Go back"
        color={'#00A2E8'}
        onPress={() => {
          const {
            isEditMode,
            currentTaggedUsers = [],
            currentTaggedUserNames = [],
          } = route.params || {};

          let finalSelectedUsers, finalSelectedUserNames;

          if (isEditMode) {
            finalSelectedUsers = [...new Set([...currentTaggedUsers, ...selectedUsers])];
            finalSelectedUserNames = [...currentTaggedUserNames, ...selectedUserNames];
          } else {
            finalSelectedUsers = selectedUsers;
            finalSelectedUserNames = selectedUserNames;
          }

          navigation.navigate(fromScreen, {
            selectedUsers: finalSelectedUsers,
            selectedUserNames: finalSelectedUserNames,
          });
        }}
      />
    </View>
  );
};

export default TagPeople;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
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
  searchText: {
    flex: 1,
    height: '100%',
    color: 'black',
    fontSize: responsiveFontSize(2),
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
  searchBar2: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  searchInput: {
    borderRadius: responsiveWidth(2),
    width: '86%',
    textAlign: 'center',
    margin: responsiveHeight(0.8),
    backgroundColor: 'lightgray',
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '400',
    height: responsiveHeight(5.4),
  },
});
