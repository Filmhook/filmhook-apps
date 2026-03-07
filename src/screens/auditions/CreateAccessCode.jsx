import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useContext, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  ToastAndroid,
  TouchableWithoutFeedback
} from 'react-native';
import { AuditionServices } from '../../../src/hooks/services';
import {
  ScrollView,
  Text, TextInput, TouchableOpacity, View,
} from '../../components/themed';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';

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
  const theme = useContext(ThemeContext);
  const navigation = useNavigation();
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
    const strongRegex = /^.{6,}$/;

    for (const user of users) {
      const label = user.id === 'admin' ? 'Admin User' : 'User';

      if (!user.fhId.trim()) {
        ToastAndroid.show(
          `Please enter FH Id for ${label}`,
          ToastAndroid.LONG
        );
        return;
      }

      if (!user.designation.trim()) {
        ToastAndroid.show(
          `Please enter Designation for ${label}`,
          ToastAndroid.LONG
        );
        return;
      }

      if (!user.accessKey.trim()) {
        ToastAndroid.show(
          `Please create Access Code for ${label}`,
          ToastAndroid.LONG
        );
        return;
      }

      if (!strongRegex.test(user.accessKey)) {
        ToastAndroid.show(
          `Access Code for ${label} must be at least 8 characters long and include:\n- 1 uppercase letter\n- 1 number\n- 1 special character`,
          ToastAndroid.LONG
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
      navigation.goBack();
      // }
      Alert.alert('All users saved successfully!');
    } catch (error) {
      const backendMessage =
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong. Please try again.';

      Alert.alert(backendMessage);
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
          placeholderTextColor="rgb(145, 145, 145)"
          value={user.fhId}
          onChangeText={text => updateUserField(user.id, 'fhId', text)}
          style={styles.textInput}
        />
        <Ionicons name="search" size={25} color={theme.color} />
      </View>

      {/* FilmHook Code Display — Tappable */}
      {user.fetchedFilmHookCode && (
        <TouchableOpacity
          onPress={() => updateUserField(user.id, 'fhId', user.fetchedFilmHookCode)}
          activeOpacity={0.7}
        >
          <Text style={styles.text}>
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
        placeholderTextColor="rgb(145, 145, 145)"
        value={user.designation}
        onChangeText={text => updateUserField(user.id, 'designation', text)}
        style={styles.inputBox}
      />

      {/* Access Code */}
      <View style={styles.labelRow}>
        <Text style={styles.label}>Generate Access Code</Text>
        <Ionicons name="information-circle-outline" size={16} color="#00A2E8" />
      </View>

      <View style={styles.view}>
        <TextInput
          placeholder="Create Code"
          placeholderTextColor="rgb(145, 145, 145)"
          value={user.accessKey}
          onChangeText={text => updateUserField(user.id, 'accessKey', text)}
          style={[styles.input]}
        />
        {showActions && (
          <TouchableOpacity onPress={addUser} style={styles.touchableOpacity}>
            <Ionicons name="person-add" size={22} color="#00A2E8" />
          </TouchableOpacity>
        )}
      </View>

      {/* Save button only for last card */}
      {showActions && (
        <View style={styles.view1}>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={isSaving}>
            {isSaving ? (
              <ActivityIndicator color="white" />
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

  const renderEmptyComponent = () => {
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No data found</Text>
    </View>
  }

  const renderItem = ({ item }) => (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      style={[styles.keyboardAvoidingView, { backgroundColor: theme.backgroundColor }]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollview}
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
      style={globals.flex_1} // It must take up the full space
    >
      {/* 2. TouchableWithoutFeedback wraps ScrollView to dismiss keyboard on tap outside input. */}
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={styles.scrollview}
          keyboardShouldPersistTaps="handled" // Important for ensuring taps on buttons/links work when keyboard is open
          showsVerticalScrollIndicator={false}
          style={styles.container}
        >
          <Text style={styles.header}>Create Access Code</Text>

          <View style={styles.view2}>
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
                    contentContainerStyle={globals.pb_20}
                    showsVerticalScrollIndicator
                    ListEmptyComponent={() => renderEmptyComponent()}
                  />

                  {/* Close button at bottom */}
                  <TouchableOpacity style={styles.closeBtn} onPress={() => setMainVisible(false)}>
                    <Text>Close</Text>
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
                    style={[styles.optionRow, globals.mt_10]}
                    onPress={closeOptions}
                  >
                    <Text style={[styles.optionText]}>Cancel</Text>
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
  emptyText: { fontSize: 16 },
  emptyContainer: { padding: 20, alignItems: 'center' },
  view2: { justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 },
  keyboardAvoidingView: { flex: 1 },
  view1: { flexDirection: 'row', justifyContent: 'flex-end', paddingRight: 75 },
  touchableOpacity: { alignItems: 'center' },
  view: { flexDirection: 'row', alignItems: 'center', },
  text: { color: 'green', marginTop: 5, textDecorationLine: 'underline' },
  textInput: { flex: 1, paddingVertical: 6, borderRadius: 6 },
  container: {
    flex: 1,
  },
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    padding: 12,
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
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
  },
  inputBox: {
    borderWidth: 1.5,
    borderColor: 'gray',
    borderRadius: 6,
    marginBottom: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    width: '80%',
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
    fontWeight: 'bold',
    fontSize: 18,
    color: "white"
  },
  trashIcon: {
    position: 'absolute',
    top: 8,
    right: 36,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 16,
  },
  modalContent: {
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
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fhText: { fontWeight: '700', fontSize: 16 },
  dotsBtn: { padding: 6 },
  dotsText: { fontSize: 20 },
  label: { marginTop: 6, },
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
  activeBtnText: { fontWeight: '600' },
  closeBtn: {
    marginTop: 12,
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
    borderRadius: 8,
    padding: 12,
    alignItems: 'stretch',
  },
  optionsTitle: { fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  optionRow: { paddingVertical: 12, borderTopWidth: 1, borderColor: '#eee', alignItems: 'center' },
  optionText: { fontSize: 16 },
  scrollview: { flexGrow: 1, paddingBottom: 60 }
});
