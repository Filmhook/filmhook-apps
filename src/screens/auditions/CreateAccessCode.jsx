import { useRoute } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  ScrollView,
  Keyboard,
  StyleSheet,
  Modal,
  FlatList,
  Alert,
} from 'react-native';
import { responsiveWidth } from 'react-native-responsive-dimensions';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { AuditionServices } from '../../../src/hooks/services';
import { ActivityIndicator } from 'react-native';

const CreateAccessCode = () => {
  const route = useRoute();
  const { companyId, userId, ownerId } = route.params;
  const [mainVisible, setMainVisible] = useState(false);
  const [optionsVisible, setOptionsVisible] = useState(false);
  const [data, setData] = useState();
  const [selectedItem, setSelectedItem] = useState(null);
  const [users, setUsers] = useState([
    { id: 'admin', fhId: '', designation: '', accessKey: '' },
    { id: 1, fhId: '', designation: '', accessKey: '' },
  ]);

  const updateUserField = async (id, field, value) => {
    setUsers(prevUsers => prevUsers.map(u => (u.id === id ? { ...u, [field]: value } : u)));

    // When user enters 14 characters in FH ID field
    if (field === 'fhId' && value.length === 14) {
      try {
        const res = await AuditionServices.getUserByFhid(value);

        if (res?.status === 1 && res?.data?.length > 0) {
          const userData = res.data[0];
          const fetchedCode = userData.filmHookCode;

          Alert.alert('✅ FH ID Found', `FilmHook Code: ${fetchedCode}`);

          // Save the filmHookCode (or user info) to the current user entry
          setUsers(prev =>
            prev.map(u =>
              u.id === id ? { ...u, fetchedFilmHookCode: fetchedCode, fetchedUser: userData } : u,
            ),
          );
        } else {
          Alert.alert('⚠️ Not Found', 'No user found for this FH ID.');
        }
      } catch (error) {
        Alert.alert('❌ Error', 'Failed to fetch FH ID details.');
      }
    }
  };

  const addUser = () => {
    setUsers([...users, { id: users.length + 1, fhId: '', designation: '', accessKey: '' }]);
  };

  const removeUser = id => {
    setUsers(users.filter(u => u.id !== id));
  };

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    // Regex for strong password: min 8 chars, 1 uppercase, 1 number, 1 special char
    const strongRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    for (const user of users) {
      if (!user.fhId.trim()) {
        alert(`Please enter FH Id for ${user.id === 'admin' ? 'Admin User' : 'User'}`);
        return;
      }
      if (!user.designation.trim()) {
        alert(`Please enter Designation for ${user.id === 'admin' ? 'Admin User' : 'User'}`);
        return;
      }
      if (!user.accessKey.trim()) {
        alert(`Please create Access Code for ${user.id === 'admin' ? 'Admin User' : 'User'}`);
        return;
      }
      if (!strongRegex.test(user.accessKey)) {
        alert(
          `Access Code for ${
            user.id === 'admin' ? 'Admin User' : 'User'
          } must be at least 8 characters long and include:\n- 1 uppercase letter\n- 1 number\n- 1 special character`,
        );
        return;
      }
    }

    setIsSaving(true);
    try {
      for (const user of users) {
        const payload = {
          ownerId: Number(userId),
          companyId: Number(companyId),
          filmHookCode: user.fhId,
          designation: user.designation || 'subAdmin',
          accessKey: user.accessKey,
        };
        await AuditionServices.assignAccessCode(payload);
      }

      //     if (navigation && typeof navigation.goBack === 'function') {
      //     navigation.goBack();
      // }
      alert('All users saved successfully!');
    } catch (error) {
      const backendMessage =
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong. Please try again.';

      alert(backendMessage);
      console.error('Failed to assign access codes:', error.response?.data || error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const renderUserBlock = (label, user, removable = false, showActions = false) => (
    <View key={user.id} style={styles.card}>
      <Text style={styles.sectionTitle}>{label}</Text>

      {/* FH ID */}
      <View style={styles.labelRow}>
        <Text style={styles.label}>Set the Primary {label}</Text>
        <Ionicons name="information-circle-outline" size={16} color="#00A2E8" />
      </View>
      <View style={styles.inputRow}>
        <TextInput
          placeholder="Search your Fh Id Number"
          placeholderTextColor={'black'}
          value={user.fhId}
          onChangeText={text => updateUserField(user.id, 'fhId', text)}
          style={{ flex: 1, paddingVertical: 6, borderRadius: 6, color: 'black' }}
        />
        <Ionicons name="search" size={25} color="#888" />
      </View>

      {/* FilmHook Code Display — Tappable */}
      {user.fetchedFilmHookCode && (
        <TouchableOpacity
          onPress={() => updateUserField(user.id, 'fhId', user.fetchedFilmHookCode)}
          activeOpacity={0.7}
        >
          <Text style={{ color: 'green', marginTop: 5, textDecorationLine: 'underline' }}>
            FilmHook Code: {user.fetchedFilmHookCode}
          </Text>
        </TouchableOpacity>
      )}

      {/* Designation */}
      <View style={styles.labelRow}>
        <Text style={styles.label}>Mention your Designation</Text>
        <Ionicons name="information-circle-outline" size={16} color="#00A2E8" />
      </View>
      <TextInput
        placeholder="Enter your Designation"
        placeholderTextColor={'black'}
        value={user.designation}
        onChangeText={text => updateUserField(user.id, 'designation', text)}
        style={styles.inputBox}
      />

      {/* Access Code */}
      <View style={styles.labelRow}>
        <Text style={styles.label}>Generate Access Code</Text>
        <Ionicons name="information-circle-outline" size={16} color="#00A2E8" />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <TextInput
          placeholder="Create Code"
          placeholderTextColor={'black'}
          value={user.accessKey}
          onChangeText={text => updateUserField(user.id, 'accessKey', text)}
          style={[styles.input, { flex: 0.8 }]}
        />
        {showActions && (
          <TouchableOpacity onPress={addUser} style={{ flex: 0.2, alignItems: 'center' }}>
            <Ionicons name="person-add" size={22} color="#00A2E8" />
          </TouchableOpacity>
        )}
      </View>

      {/* Save button only for last card */}
      {showActions && (
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingRight: 75 }}>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={isSaving}>
            {isSaving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveBtnText}>SAVE</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Trash (delete user) */}
      {removable && (
        <TouchableOpacity onPress={() => removeUser(user.id)} style={styles.trashIcon}>
          <Ionicons name="trash" size={20} color="red" />
        </TouchableOpacity>
      )}
    </View>
  );

  const fetchAssingdata = async () => {
    try {
      const respons = await AuditionServices.getAssignedUsers(ownerId, companyId);

      if (!respons || (Array.isArray(respons) && respons.length === 0)) {
        setData([]);
        return;
      }
      setData(respons);
    } catch (error) {
      console.log('failed to fetch company:', error);
      Alert.alert('Error', 'Failed to fetch assigned data');
    }
  };

  const openOptions = item => {
    setSelectedItem(item);
    setOptionsVisible(true);
  };

  const closeOptions = () => {
    setSelectedItem(null);
    setOptionsVisible(false);
  };

  const onDelete = item => {
    Alert.alert(
      'Delete',
      `Are you sure you want to delete ${item.id}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await AuditionServices.deleteUserByRole(item.id);
              await fetchAssingdata(); // refresh
              closeOptions();
            } catch (error) {
              console.error('onDelete error:', error);
              Alert.alert('Error', 'Failed to delete');
            }
          },
        },
      ],
      { cancelable: true },
    );
  };

  const onRemove = item => {
    Alert.alert('Remove Access', `Are you sure you want to remove access for roleId=${item.id}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await AuditionServices.removeAccess(item.id);
            await fetchAssingdata();
            closeOptions();
          } catch (error) {
            Alert.alert('Error', 'Failed to remove access');
          }
        },
      },
    ]);
  };

  const toggleActive = id => {
    setData(prev => prev.map(i => (i.id === id ? { ...i, status: !i.status } : i)));
  };

  const handleOpenModal = async () => {
    await fetchAssingdata();
    setMainVisible(true);
  };

  const renderItem = ({ item }) => (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      style={{ flex: 1 }}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 60 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          {/* Header */}
          <View style={styles.cardHeader}>
            <Text style={styles.fhText}>{item.filmHookCode}</Text>

            <TouchableOpacity
              onPress={() => openOptions(item)}
              style={styles.dotsBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.dotsText}>⋮</Text>
            </TouchableOpacity>
          </View>

          {/* Details */}
          <View style={styles.detailsContainer}>
            <Text style={styles.label}>
              Designation: <Text style={styles.value}>{item.designation}</Text>
            </Text>
            <Text style={styles.label}>
              Access Code: <Text style={styles.value}>{item.accessKey || '—'}</Text>
            </Text>
            <Text style={styles.label}>
              Film Hook Code: <Text style={styles.value}>{item.filmHookCode}</Text>
            </Text>
            <Text style={styles.label}>
              Assigned User: <Text style={styles.value}>{item.assignedUserName}</Text>
            </Text>
          </View>

          {/* Active/Inactive Button */}
          <TouchableOpacity
            style={[styles.activeBtn, item.status ? styles.activeTrue : styles.activeFalse]}
            onPress={() => toggleActive(item.id)}
            activeOpacity={0.8}
          >
            <Text style={styles.activeBtnText}>{item.status ? 'Active' : 'Inactive'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      // Adjust this offset (e.g., 90) to ensure the top header doesn't get covered on iOS.
      // Use 0 if you don't have a fixed header/nav bar.
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      style={{ flex: 1 }} // It must take up the full space
    >
      {/* 2. TouchableWithoutFeedback wraps ScrollView to dismiss keyboard on tap outside input. */}
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 60 }}
          keyboardShouldPersistTaps="handled" // Important for ensuring taps on buttons/links work when keyboard is open
          showsVerticalScrollIndicator={false}
          style={styles.container}
        >
          <Text style={styles.header}>Create Access Code</Text>

          <View style={{ justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 }}>
            {/* Modal with list of items */}
            <Modal
              visible={mainVisible}
              transparent
              animationType="slide"
              onRequestClose={() => setMainVisible(false)}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>Already Created Access Code</Text>

                  {/* FlatList with scroll */}
                  <FlatList
                    data={data}
                    keyExtractor={item => item.id.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={{ paddingBottom: 16 }}
                    showsVerticalScrollIndicator={true} // optional
                    ListEmptyComponent={() => (
                      <View style={{ padding: 20, alignItems: 'center' }}>
                        <Text style={{ fontSize: 16, color: '#666' }}>No data found</Text>
                      </View>
                    )}
                  />

                  {/* Close button at bottom */}
                  <TouchableOpacity style={styles.closeBtn} onPress={() => setMainVisible(false)}>
                    <Text style={{ color: '#fff' }}>Close</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>

            {/* Options modal (Delete / Remove) */}
            <Modal
              visible={optionsVisible}
              transparent
              animationType="fade"
              onRequestClose={closeOptions}
            >
              <View style={styles.optionsOverlay}>
                <View style={styles.optionsBox}>
                  <Text style={styles.optionsTitle}>
                    {selectedItem ? selectedItem.filmHookCode : ''}
                  </Text>

                  <TouchableOpacity
                    style={styles.optionRow}
                    onPress={() => selectedItem && onDelete(selectedItem)}
                  >
                    <Text style={styles.optionText}>Delete</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.optionRow}
                    onPress={() => selectedItem && onRemove(selectedItem)}
                  >
                    <Text style={styles.optionText}>Access Remove</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.optionRow, { marginTop: 8 }]}
                    onPress={closeOptions}
                  >
                    <Text style={[styles.optionText, { color: '#888' }]}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
          </View>

          {/* Dynamic users */}
          {users.map((user, index) => {
            const isLast = index === users.length - 1;
            const isAdmin = user.id === 'admin';

            return renderUserBlock(
              isAdmin ? 'Admin User' : `User ${index}`,
              user,
              !isAdmin,
              isLast,
            );
          })}
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default CreateAccessCode;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#555',
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    padding: 12,
    marginBottom: 16,
  },
  card: {
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: 'black',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  label: {
    marginRight: 4,
    color: 'gray',
    fontWeight: 'bold',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'gray',
    borderRadius: 6,
    marginBottom: 8,
    paddingHorizontal: 8,
    width: '80%',
  },
  input: {
    paddingVertical: 6,
    borderWidth: 1.5,
    borderColor: 'gray',
    borderRadius: 6,
    width: '80%',
    color: 'black',
  },
  inputBox: {
    borderWidth: 1.5,
    borderColor: 'gray',
    borderRadius: 6,
    marginBottom: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    width: '80%',
    color: 'black',
  },
  saveBtn: {
    backgroundColor: '#00A2E8',
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 10,
    width: '25%',
    justifyContent: 'flex-end',
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  trashIcon: {
    position: 'absolute',
    top: 8,
    right: 36,
  },

  openButton: { padding: 10, borderWidth: 1, borderRadius: 6, backgroundColor: '#fff' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    height: '80%',
    width: '100%',
  },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 10, textAlign: 'center' },
  card: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
    backgroundColor: '#fafafa',
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fhText: { fontWeight: '700', fontSize: 16 },
  dotsBtn: { padding: 6 },
  dotsText: { fontSize: 20 },
  label: { marginTop: 6, color: '#333' },
  value: { fontWeight: '600' },
  activeBtn: {
    marginTop: 10,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  activeTrue: { backgroundColor: '#2e7d32' },
  activeFalse: { backgroundColor: '#9e9e9e' },
  activeBtnText: { color: '#fff', fontWeight: '600' },
  closeBtn: {
    marginTop: 12,
    backgroundColor: '#222',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  optionsOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionsBox: {
    width: 260,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    alignItems: 'stretch',
  },
  optionsTitle: { fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  optionRow: { paddingVertical: 12, borderTopWidth: 1, borderColor: '#eee', alignItems: 'center' },
  optionText: { fontSize: 16 },
});
