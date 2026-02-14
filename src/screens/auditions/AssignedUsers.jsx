import Feather from '@react-native-vector-icons/feather';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import React, { useCallback, useContext, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Switch
} from 'react-native';
import { SkeletonList } from '../../../src/components/SkeletonLoader';
import { AuditionServices } from '../../../src/hooks/services';
import { formatDateToDDMMYYY } from '../../../src/utils/utils';
import privateAPI from '../../api/privateAPI';
import { Pressable, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import MaterialIcons from '@react-native-vector-icons/material-icons';

const AssignedUsers = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [headerVisible, setHeaderVisible] = useState(false);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalUser, setModalUser] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [moreModal, setMoreModal] = useState(false);
  const [moreIconPosition, setMoreIconPosition] = useState({ x: 0, y: 0 });
  const [searchText, setSearchText] = useState(''); // Add search state
  const [isSwitchLoading, setIsSwitchLoading] = useState(false);

  // Edit mode states
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedDesignation, setEditedDesignation] = useState('');
  const [editedAccessKey, setEditedAccessKey] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const moreIconRef = useRef(null);
  const navigation = useNavigation();
  const route = useRoute();

  const { userId, companyId } = route.params;
  const theme = useContext(ThemeContext);

  // Filter data based on search text
  const filteredData =
    data?.filter(user => {
      const searchLower = searchText.toLowerCase().trim();
      const userName = user.assignedUserName?.toLowerCase() || '';
      const designation = user.designation?.toLowerCase() || '';

      return userName.includes(searchLower) || designation.includes(searchLower);
    }) || [];

  // Get the switch value based on selected user's status
  const getSwitchValue = () => {
    if (selectedUsers.length === 1) {
      const selectedUser = data?.find(user => user.id === selectedUsers[0]);
      return selectedUser ? selectedUser.status : false;
    }
    return false;
  };

  const toggleSwitch = async () => {
    if (selectedUsers.length !== 1) return;

    setIsSwitchLoading(true); // Start loading

    try {
      const selectedUser = data?.find(user => user.id === selectedUsers[0]);
      if (!selectedUser) return;

      const newStatus = !selectedUser.status;

      if (selectedUser.status === true) {
        const response = await AuditionServices.removeAssignedUser(selectedUsers);
        console.log(response);
      } else if (selectedUser.status === false) {
        const response = await privateAPI.post('/api/companies/assignAccessCode', {
          ownerId: userId,
          companyId: companyId,
          filmHookCode: selectedUser.filmHookCode,
        });
        console.log(response);
      }

      // Update UI after success
      const updatedData = data.map(user =>
        user.id === selectedUser.id ? { ...user, status: newStatus } : user,
      );
      setData(updatedData);
    } catch (error) {
      console.error('Error updating user status:', error);
      Alert.alert('Error', error.message || 'Failed to update user status');
    } finally {
      setIsSwitchLoading(false); // Stop loading
    }
  };

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const fetchCompanies = async () => {
        setLoading(true);
        try {
          const res = await AuditionServices.getAssignedUsers(userId, companyId);
          if (isActive) {
            setData(res);
          }
        } catch (error) {
          console.error('Error fetching assigned users:', error);
          Alert.alert('Error', 'Failed to load users');
        } finally {
          if (isActive) setLoading(false);
        }
      };

      fetchCompanies();

      // cleanup when screen loses focus
      return () => {
        isActive = false;
      };
    }, [userId, companyId])
  );

  // Delete Users Function
  const deleteUsers = async () => {
    if (selectedUsers.length === 0) {
      Alert.alert('Error', 'No users selected for deletion');
      return;
    }

    Alert.alert(
      'Confirm Deletion',
      `Are you sure you want to delete ${selectedUsers.length} user(s)?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: performDelete,
        },
      ],
    );
  };

  const performDelete = async () => {
    setIsDeleting(true);
    try {
      await AuditionServices.deleteAssignedUser(selectedUsers);
      const updatedData = data.filter(user => !selectedUsers.includes(user.id));
      setData(updatedData);
      exitSelectionMode();
      Alert.alert('Success', `${selectedUsers.length} user(s) deleted successfully`);
    } catch (error) {
      Alert.alert('Error', 'Failed to delete users. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleLongPress = item => {
    setSelectionMode(true);
    setHeaderVisible(true);
    setSelectedUsers([item.id]);
  };

  const handlePress = item => {
    if (selectionMode) {
      const isSelected = selectedUsers.includes(item.id);
      if (isSelected) {
        const newSelected = selectedUsers.filter(id => id !== item.id);
        setSelectedUsers(newSelected);

        if (newSelected.length === 0) {
          setSelectionMode(false);
          setHeaderVisible(false);
        }
      } else {
        setSelectedUsers([...selectedUsers, item.id]);
      }
    }
  };

  const exitSelectionMode = () => {
    setSelectionMode(false);
    setSelectedUsers([]);
    setHeaderVisible(false);
  };

  const handleEyePress = () => {
    const selectedUser = data?.find(user => user.id === selectedUsers[0]);
    if (selectedUser) {
      setModalUser(selectedUser);
      setModalVisible(true);
    }
  };

  const handleMorePress = () => {
    if (moreIconRef.current) {
      moreIconRef.current.measure((fx, fy, width, height, px, py) => {
        setMoreIconPosition({
          x: px - 120,
          y: py + height + 5,
        });
        setMoreModal(true);
      });
    }
  };

  const handleEditPress = () => {
    setMoreModal(false);
    setIsEditMode(true);
    setEditedDesignation(modalUser?.designation || '');
    setEditedAccessKey(modalUser?.accessKey || '');
  };

  const handleSaveChanges = async () => {
    if (!editedDesignation.trim()) {
      Alert.alert('Validation Error', 'Designation cannot be empty');
      return;
    }

    if (!editedAccessKey.trim()) {
      Alert.alert('Validation Error', 'Access Key cannot be empty');
      return;
    }

    if (editedAccessKey.length < 6) {
      Alert.alert('Validation Error', 'Access Key must be at least 6 characters');
      return;
    }

    setIsUpdating(true);

    try {
      await AuditionServices.editAccessCode(modalUser.id, {
        designation: editedDesignation,
        accessKey: editedAccessKey,
      });
      const updatedData = data.map(user =>
        user.id === modalUser.id
          ? {
            ...user,
            designation: editedDesignation,
            accessKey: editedAccessKey,
          }
          : user,
      );
      setData(updatedData);

      setModalUser({
        ...modalUser,
        designation: editedDesignation,
        accessKey: editedAccessKey,
      });

      setIsEditMode(false);
      Alert.alert('Success', 'Access code updated successfully');
    } catch (error) {
      console.error('Error updating access code:', error);
      Alert.alert('Error', error.message || 'Failed to update access code');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setEditedDesignation(modalUser?.designation || '');
    setEditedAccessKey(modalUser?.accessKey || '');
  };

  const handleDeletePress = () => {
    setMoreModal(false);
    Alert.alert('Confirm Delete', 'Are you sure you want to delete this user?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await AuditionServices.deleteAssignedUser([modalUser.id]);
            const updatedData = data.filter(user => user.id !== modalUser.id);
            setData(updatedData);
            setModalVisible(false);
            Alert.alert('Success', 'User deleted successfully');
          } catch (error) {
            console.error('Error deleting user:', error);
            Alert.alert('Error', 'Failed to delete user');
          }
        },
      },
    ]);
  };

  const handleDeactivatePress = async () => {
    setMoreModal(false);

    try {
      const response = await AuditionServices.removeAssignedUser([modalUser.id]);
      console.log(response);

      const updatedData = data.map(user =>
        user.id === modalUser.id ? { ...user, status: !user.status } : user,
      );
      setData(updatedData);

      setModalUser({
        ...modalUser,
        status: !modalUser.status,
      });

      Alert.alert('Success', `User ${modalUser.status ? 'deactivated' : 'activated'} successfully`);
    } catch (error) {
      console.error('Error updating user status:', error);
      Alert.alert('Error', 'Failed to update user status');
    }
  };

  const renderUserItem = ({ item }) => {
    const isSelected = selectedUsers.includes(item.id);

    return (
      <TouchableOpacity
        style={[styles.userItem, isSelected && selectionMode && styles.selectedUserItem, { backgroundColor: theme.backgroundColorSecondary }]}
        onLongPress={() => handleLongPress(item)}
        onPress={() => handlePress(item)}
      >
        <View style={styles.userInfo} themed={false}>
          <Image source={item.assignedUserProfilePicture ? { uri: item.assignedUserProfilePicture } : Images.profile3d} style={styles.avatar} />
          <View style={styles.userDetails} themed={false}>
            <Text style={styles.userName}>{item?.assignedUserName}</Text>
            <Text style={styles.userRole}>{item?.designation}</Text>
          </View>
          <View>
            <TouchableOpacity
              style={{
                backgroundColor: !item.status ? '#ef362f' : '#1DB954',
                padding: 2,
                borderRadius: 5,
              }}
            >
              <Text>{!item.status ? 'Inactive' : 'Active'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const emptyComponent = (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>
        {searchText
          ? 'No users found matching your search'
          : 'No assigned users found'}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header with Search and Add User */}
      {!headerVisible && (
        <View style={styles.header}>
          <View style={[styles.searchContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or designation..."
              placeholderTextColor="rgb(145, 145, 145)"
              value={searchText}
              onChangeText={setSearchText}
            />
            <MaterialDesignIcons name="magnify" size={20} color={theme.color} />
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('CreateAccessCode', { companyId, userId })}
          >
            <Feather name="user-plus" size={20} color="#007AFF" />
          </TouchableOpacity>
        </View>
      )}

      {/* Selection Header */}
      {headerVisible && (
        <View style={[styles.row, { justifyContent: "space-between", backgroundColor: theme.backgroundColorSecondary }]}>
          <TouchableOpacity onPress={exitSelectionMode}>
            <MaterialDesignIcons name="close" size={30} color={theme.color} />
          </TouchableOpacity>

          <Text style={styles.selectedCount}>{selectedUsers.length} selected</Text>

          <View style={styles.actionButtons} themed={false}>
            {selectedUsers.length === 1 && (
              <TouchableOpacity onPress={handleEyePress} style={styles.actionButton}>
                <MaterialDesignIcons name="account-eye" size={30} color={theme.color} />
              </TouchableOpacity>
            )}

            {selectedUsers.length === 1 && (
              <View style={styles.switchContainer} themed={false}>
                {isSwitchLoading ? (
                  <ActivityIndicator size="small" color={theme.color} />
                ) : (
                  <Switch
                    trackColor={{ false: '#ef362f', true: '#1DB954' }}
                    ios_backgroundColor="#3e3e3e"
                    onValueChange={toggleSwitch}
                    value={getSwitchValue()}
                    disabled={isSwitchLoading}
                  />
                )}
              </View>
            )}

            <TouchableOpacity
              style={[styles.actionButton, isDeleting && styles.disabledButton]}
              onPress={deleteUsers}
              disabled={isDeleting}
            >
              <MaterialDesignIcons name="trash-can" size={30} color={isDeleting ? '#ccc' : 'red'} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Title */}
      <Text style={styles.title}>List of Assigned Users :-</Text>

      {/* Show skeleton loader while loading */}
      {loading ? (
        <SkeletonList count={5} />
      ) : (
        <FlatList
          data={filteredData}
          renderItem={renderUserItem}
          keyExtractor={item => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
          extraData={selectedUsers}
          ListEmptyComponent={emptyComponent}
        />
      )}

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          setModalVisible(false);
          setIsEditMode(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.header}>
              {modalUser?.assignedUserProfilePicture ? (
                <Image
                  source={{ uri: modalUser.assignedUserProfilePicture }}
                  style={styles.avatar}
                />
              ) : (
                <View style={styles.defaultAvatar}>
                  <MaterialDesignIcons name="person" size={24} color={theme.color} />
                </View>
              )}
              <View style={globals.align_center}>
                <Text style={styles.name}>{modalUser?.assignedUserName}</Text>
                <Text style={styles.status}>{modalUser?.status ? 'Active' : 'Inactive'}</Text>
              </View>
              {!isEditMode && (
                <TouchableOpacity ref={moreIconRef} onPress={handleMorePress}>
                  <Feather name="more-vertical" size={25} color={theme.color} style={styles.pr4} />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.details}>
              <View style={[styles.row, styles.pv4]}>
                <Text style={styles.label}>Fh_Id :</Text>
                <Text> {modalUser?.filmHookCode}</Text>
              </View>

              <View style={[styles.row, styles.pv4]}>
                <Text style={styles.label}>Designation :</Text>
                {isEditMode ? (
                  <TextInput
                    style={styles.editInput}
                    value={editedDesignation}
                    onChangeText={setEditedDesignation}
                    placeholder="Enter designation"
                    placeholderTextColor={'black'}
                    editable={!isUpdating}
                  />
                ) : (
                  <Text> {modalUser?.designation}</Text>
                )}
              </View>

              <View style={[styles.row, styles.pv4]}>
                <Text style={styles.label}>Access code :</Text>
                {isEditMode ? (
                  <TextInput
                    style={styles.editInput}
                    value={editedAccessKey}
                    onChangeText={setEditedAccessKey}
                    placeholder="Enter access key"
                    editable={!isUpdating}
                    autoCapitalize="characters"
                  />
                ) : (
                  <Text> {modalUser?.accessKey}</Text>
                )}
              </View>

              <View style={[styles.row, styles.pv4]}>
                <Text style={styles.label}>Created On :</Text>
                <Text >
                  {' '}
                  {formatDateToDDMMYYY(modalUser?.createdDate)}
                </Text>
              </View>
            </View>

            {isEditMode && (
              <View style={styles.editButtonsContainer}>
                <TouchableOpacity
                  style={[styles.editActionButton, styles.cancelEditButton]}
                  onPress={handleCancelEdit}
                  disabled={isUpdating}
                >
                  <Text style={styles.cancelEditButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.editActionButton,
                    styles.saveEditButton,
                    isUpdating && styles.disabledButton,
                  ]}
                  onPress={handleSaveChanges}
                  disabled={isUpdating}
                >
                  <Text style={styles.saveEditButtonText}>
                    {isUpdating ? 'Saving...' : 'Save Changes'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* More Options Modal */}
      <Modal
        animationType="none"
        transparent={true}
        visible={moreModal}
        onRequestClose={() => setMoreModal(false)}
      >
        <Pressable style={styles.moreModalOverlay} onPress={() => setMoreModal(false)}>
          <View
            style={[
              styles.moreModalContainer,
              {
                position: 'absolute',
                top: moreIconPosition.y,
                left: moreIconPosition.x,
                backgroundColor: theme.backgroundColorSecondary
              },
            ]}
          >
            <TouchableOpacity style={styles.moreModalOption} onPress={handleEditPress}>
              <Text style={styles.moreModalText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.moreModalOption} onPress={handleDeletePress}>
              <Text style={[styles.moreModalText, globals.textRed]}>Delete</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.moreModalOption} onPress={handleDeactivatePress}>
              <Text style={styles.moreModalText}>
                {modalUser?.status ? 'Deactivate' : 'Activate'}
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  pr4: { paddingRight: 10 },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderBottomWidth: 2,
    paddingVertical: 16,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 25,
    paddingHorizontal: 16,
    height: 45,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },

  addButton: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    padding: 10,
    borderRadius: 99,
  },

  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 16,
  },
  listContainer: {
    paddingBottom: 20,
  },
  userItem: {
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedUserItem: {
    borderColor: '#007AFF',
    borderWidth: 1,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 99,
    marginRight: 16,
  },
  defaultAvatar: {
    width: 70,
    height: 70,
    borderRadius: 99,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 4,
    textAlign: 'left',
  },
  userRole: {
    fontSize: 14,
    placeholderTextColor: '#000',
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 10,
    borderRadius: 8,
  },
  selectedCount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  actionButton: {
    padding: 5,
  },
  disabledButton: {
    opacity: 0.5,
  },
  switchContainer: {
    alignItems: 'center',
  },
  label: {
    fontSize: 18,
    marginBottom: 1,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalContainer: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 0,
    width: '100%',
    maxHeight: '80%',
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    direction: 'ltr',
    textAlign: 'left',
  },
  status: {
    fontSize: 14,
    marginLeft: 16,
    marginTop: 4,
  },
  details: {
    padding: 10,
  },
  editInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginLeft: 10,
    fontSize: 14,
  },
  editButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  editActionButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelEditButton: {
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cancelEditButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  saveEditButton: {
    backgroundColor: '#007AFF',
  },
  saveEditButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  moreModalOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  moreModalContainer: {
    borderRadius: 8,
    padding: 8,
    minWidth: 150,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  moreModalOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 4,
  },
  moreModalText: {
    fontSize: 16,
    fontWeight: '500',
  },
  pv4: { paddingVertical: 4 }
});

export default AssignedUsers;
