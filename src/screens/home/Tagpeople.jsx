import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Button,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import privateAPI from '../../../api/privateAPI';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { ThemeContext } from '../../../theme/ThemeProvider';
import { HomescreenServices } from '../../../../src/hooks/services';
import { useRoute } from '@react-navigation/native';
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
      getUsers(); // Reset to full user list if search text is cleared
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

    // Call a function or update state in a parent component
    updateParentComponent(updatedSelectedUsers, updatedSelectedUserNames);
  };

  const updateParentComponent = (selectedUserIds, selectedUserNames) => {
    // Convert the selectedUserIds array to a comma-separated string
    const userIdsString = selectedUserIds.join(',');
    // Convert the selectedUserNames array to a comma-separated string
    const userNamesString = selectedUserNames.join(',');
    // Logic to update the parent component or call an API with selectedUserIds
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
          style={{
            borderRadius: responsiveWidth(2),
            width: '86%',
            textAlign: 'center',
            margin: responsiveHeight(0.8),
            backgroundColor: 'lightgray',
            color: 'black',
            fontSize: responsiveFontSize(2),
            fontWeight: '400',
            height: responsiveHeight(5.4),
          }}
          placeholder="Search..."
          placeholderTextColor="gray"
          value={searchText}
          onChangeText={handleSearch}
        />
        <Icon name="search" size={20} color="gray" style={styles.icon1} />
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
          // Fix: Add currentTaggedUserNames to destructuring
          const {
            isEditMode,
            currentTaggedUsers = [],
            currentTaggedUserNames = [], // ✅ Add this line
          } = route.params || {};

          let finalSelectedUsers, finalSelectedUserNames;

          if (isEditMode) {
            // For edit mode: send all current selections (new + existing)
            finalSelectedUsers = [...new Set([...currentTaggedUsers, ...selectedUsers])];
            finalSelectedUserNames = [...currentTaggedUserNames, ...selectedUserNames];
          } else {
            // For new post: send only newly selected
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
    flexDirection: 'row', // Align items horizontally
    alignItems: 'center',
    width: '98%',
    height: responsiveHeight(5.4),
    // marginTop: '3%',
    backgroundColor: 'lightgray',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(2),
  },
  searchText: {
    flex: 1, // Take up the remaining space
    height: '100%',
    color: 'black',
    fontSize: responsiveFontSize(2),
    paddingHorizontal: responsiveWidth(2),
  },
  icon1: {
    marginLeft: responsiveWidth(2), // Space between text and icon
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    // borderBottomWidth: 1,
    // borderBottomColor: '#ccc',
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
});
