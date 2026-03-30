import Feather from '@react-native-vector-icons/feather';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { memo, useCallback, useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet
} from 'react-native';
import ModalLib from 'react-native-modal';
import {
  responsiveHeight,
  responsiveWidth
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Pressable, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import { MARITAL_OPTIONS, RELIGIONS } from '../../utils/data';
import { getUserId } from '../../utils/utils';


// ---------- Small reusable UI pieces ----------
const RightBox = memo(({ children }) => <View style={styles.rightBox}>{children}</View>);

const Label = ({ children }) => (
  <View style={styles.leftLabel}>
    <Text style={styles.labelText}>{children}</Text>
  </View>
);

// ---------- List Column Component with Inline Editing ----------
const ListColumn = ({
  label,
  items,
  isEditing,
  addVisible,
  onAddPress,
  onAddCancel,
  newValue,
  onChangeNew,
  onAddConfirm,
  onDelete = () => { },
  onEdit = () => { },
  editIndex,
  editValue,
  onChangeEdit,
  onSaveEdit,
  onCancelEdit,
}) => {
  const theme = useContext(ThemeContext);

  return (
    <View style={styles.listContainer}>
      <View style={styles.leftContainer}>
        <Text style={styles.labelText}>{label}</Text>
      </View>

      <View style={[styles.rightContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
        {Array.isArray(items) &&
          items
            .filter(value => value && value.trim() !== '')  // ✅ skip empty strings
            .map((value, index) => (
              <View key={`${label}-${index}`} themed={false} style={styles.ph5}>
                {isEditing ? (
                  editIndex === index ? (
                    <View themed={false} style={[globals.fdRow, globals.align_center, globals.justify_between]}>
                      <TextInput
                        value={editValue}
                        onChangeText={onChangeEdit}
                        placeholder={`Edit ${label}`}
                        placeholderTextColor="gray"
                        style={styles.textInput}
                      />
                      <View themed={false} style={[globals.fdRow, globals.align_center, globals.ml_20]}>
                        <TouchableOpacity onPress={() => onSaveEdit(index)}>
                          <Feather name="check" size={20} color="green" />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={onCancelEdit} style={globals.ml_20}>
                          <Ionicons name="close" size={20} color="red" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ) : (
                    <View themed={false} style={[globals.fdRow, globals.justify_between]}>
                      <TouchableOpacity onPress={() => onEdit(index)} style={styles.w75}>
                        <Text>{index + 1}. {value}</Text>
                      </TouchableOpacity>
                      <View themed={false} style={[globals.fdRow, styles.editButtonGroup]}>
                        <TouchableOpacity onPress={() => onDelete(index)}>
                          <Ionicons name="trash" size={18} color="red" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  )
                ) : (
                  <Text style={styles.displayText}>{index + 1}. {value}</Text>
                )}
              </View>
            ))}

        {/* ✅ Always visible + button in edit mode — works even when list is empty */}
        {isEditing && !addVisible && (
          <Pressable onPress={onAddPress} style={{ flexDirection: "row", alignSelf: 'flex-start', paddingVertical: 4 }}>
            <Feather name='plus-circle' size={20} color={theme.color} />
            <Text>Add</Text>
          </Pressable>
        )}

        {/* Add input */}
        {isEditing && addVisible && (
          <>
            <View style={styles.addInputWrap}>
              <TextInput
                style={styles.textInput}
                placeholder={`Enter ${label} name`}
                value={newValue}
                onChangeText={onChangeNew}
                placeholderTextColor="gray"
              />
            </View>
            {newValue?.trim() ? (
              <TouchableOpacity style={styles.addBtnTouchable} onPress={onAddConfirm}>
                <Text style={styles.addButton}>Add</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.addBtnTouchable} onPress={onAddCancel}>
                <Text style={styles.addButton}>Cancel</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>
    </View>
  );
};
// ---------- Main Component ----------
export default function Professionalinfo({ userId }) {
  // UI state
  const [expanded, setExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  // Data fields
  const [religion, setReligion] = useState('');
  const [caste, setCaste] = useState('');
  const [marital, setMarital] = useState('');
  const [spouse, setSpouse] = useState('');
  const [mother, setMother] = useState('');
  const [father, setFather] = useState('');

  // Arrays (always arrays)
  const [brother, setBrother] = useState([]);
  const [sister, setSister] = useState([]);
  const [children, setChildren] = useState([]);

  // add toggles
  const [showAddBrother, setShowAddBrother] = useState(false);
  const [showAddSister, setShowAddSister] = useState(false);
  const [showAddChildren, setShowAddChildren] = useState(false);

  // new values
  const [newBrother, setNewBrother] = useState('');
  const [newSister, setNewSister] = useState('');
  const [newChild, setNewChild] = useState('');

  // inline edit states (separate per list — best practice)
  const [editBrotherIndex, setEditBrotherIndex] = useState(null);
  const [editBrotherValue, setEditBrotherValue] = useState('');

  const [editSisterIndex, setEditSisterIndex] = useState(null);
  const [editSisterValue, setEditSisterValue] = useState('');

  const [editChildIndex, setEditChildIndex] = useState(null);
  const [editChildValue, setEditChildValue] = useState('');

  // modals
  const [isMaritalModalVisible, setMaritalModalVisible] = useState(false);
  const [isReligionModalVisible, setReligionModalVisible] = useState(false);

  const [ownerId, setOwnerId] = useState(null);
  const theme = useContext(ThemeContext);

  // ---------- Helpers ----------
  const safeArray = v => (Array.isArray(v) ? v : []);

  const addToArraySafely = (setter, value) => setter(prev => [...safeArray(prev), value]);

  const confirmDelete = (label, index, onConfirm) => {
    Alert.alert(
      'Delete',
      `Remove ${label}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: onConfirm },
      ],
      { cancelable: true },
    );
  };

  // ---------- Fetch ----------
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const ownId = await getUserId();
      setOwnerId(ownId);

      const response = await privateAPI.get(`user/getUserByUserId?userId=${userId}`);
      const data = response?.data?.data || {};

      setReligion(data.religion || '');
      setCaste(data.caste || '');
      setMarital(data.maritalStatus || '');
      setSpouse(data.spouseName || '');
      setMother(data.motherName || '');
      setFather(data.fatherName || '');

      // ✅ Ensure arrays are properly initialized
      setBrother(Array.isArray(data.brotherNames) ? data.brotherNames : []);
      setSister(Array.isArray(data.sisterNames) ? data.sisterNames : []);
      setChildren(Array.isArray(data.childrenNames) ? data.childrenNames : []);

      console.log('Children loaded:', data.childrenNames); // Debug log
    } catch (err) {
      console.log('fetchData error', err?.message || err);
      Alert.alert('Error', err?.message || 'Failed to fetch personal info');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ---------- Update (PUT) ----------

  const cleanArray = arr => {
    return safeArray(arr).filter(
      item =>
        item && // Remove falsy values
        typeof item === 'string' && // Ensure it's a string
        item.trim() !== '', // Remove empty/whitespace strings
    );
  };

  const handleUpdatePersonalInfo = async () => {
    setLoading(true);
    try {
      const localUserId = await getUserId();

      // ✅ Clean all arrays before sending
      const cleanedBrother = cleanArray(brother);
      const cleanedSister = cleanArray(sister);
      const cleanedChildren = cleanArray(children);

      const requestBody = {
        userId: localUserId,
        religion,
        caste,
        maritalStatus: marital,
        spouseName: spouse,
        childrenNames: cleanedChildren.length > 0 ? cleanedChildren : [''],  // ← changed
        motherName: mother,
        fatherName: father,
        brotherNames: cleanedBrother.length > 0 ? cleanedBrother : [''],     // ← changed
        sisterNames: cleanedSister.length > 0 ? cleanedSister : [''],        // ← changed
      };

      console.log('Cleaned request:', requestBody); // ✅ Debug log

      const response = await privateAPI.put('/user/updatePersonalInfo', requestBody);
      const updated = response?.data?.data || {};

      // Sync UI from cleaned/server response
      setReligion(updated.religion || requestBody.religion || '');
      setCaste(updated.caste || requestBody.caste || '');
      setMarital(updated.maritalStatus || requestBody.maritalStatus || '');
      setSpouse(updated.spouseName || requestBody.spouseName || '');
      setMother(updated.motherName || requestBody.motherName || '');
      setFather(updated.fatherName || requestBody.fatherName || '');

      // ✅ Update state with cleaned arrays
      setBrother(cleanedBrother);
      setSister(cleanedSister);
      setChildren(cleanedChildren);
      setIsEditing(false);

      setShowAddBrother(false);
      setShowAddSister(false);
      setShowAddChildren(false);

      // Reset inline edits
      setEditBrotherIndex(null);
      setEditBrotherValue('');
      setEditSisterIndex(null);
      setEditSisterValue('');
      setEditChildIndex(null);
      setEditChildValue('');

      Alert.alert('Success', 'Personal info updated successfully');
      fetchData();
    } catch (err) {
      console.log('update error', err);
      Alert.alert('Error', err?.response?.data?.message || err?.message || 'Failed to update');
    } finally {
      setLoading(false);
    }
  };

  // ---------- ADD handlers (safe) ----------
  const handleAddBrother = () => {
    if (!newBrother?.trim()) return setShowAddBrother(false);
    addToArraySafely(setBrother, newBrother.trim());
    setNewBrother('');
    setShowAddBrother(false);
  };

  const handleAddSister = () => {
    if (!newSister?.trim()) return setShowAddSister(false);
    addToArraySafely(setSister, newSister.trim());
    setNewSister('');
    setShowAddSister(false);
  };

  const handleAddChild = () => {
    if (!newChild?.trim()) return setShowAddChildren(false);
    addToArraySafely(setChildren, newChild.trim());
    setNewChild('');
    setShowAddChildren(false);
  };

  // ---------- DELETE handlers ----------
  const handleDeleteBrother = index => {
    confirmDelete('Brother', index, () => {
      setBrother(prev => safeArray(prev).filter((_, i) => i !== index));
      if (editBrotherIndex === index) {
        setEditBrotherIndex(null);
        setEditBrotherValue('');
      }
    });
  };

  const handleDeleteSister = index => {
    confirmDelete('Sister', index, () => {
      setSister(prev => safeArray(prev).filter((_, i) => i !== index));
      if (editSisterIndex === index) {
        setEditSisterIndex(null);
        setEditSisterValue('');
      }
    });
  };

  const handleDeleteChild = index => {
    confirmDelete('Child', index, () => {
      setChildren(prev => safeArray(prev).filter((_, i) => i !== index));
      if (editChildIndex === index) {
        setEditChildIndex(null);
        setEditChildValue('');
      }
    });
  };

  // ---------- EDIT handlers (start/save/cancel) ----------
  // Brother
  const startEditBrother = index => {
    setEditBrotherIndex(index);
    setEditBrotherValue(brother?.[index] ?? '');
    // ensure other list edits canceled
    setEditSisterIndex(null);
    setEditSisterValue('');
    setEditChildIndex(null);
    setEditChildValue('');
  };
  const saveEditBrother = index => {
    const v = (editBrotherValue || '').trim();
    if (!v) {
      Alert.alert('Validation', 'Name cannot be empty');
      return;
    }
    setBrother(prev => {
      const arr = safeArray(prev).slice();
      arr[index] = v;
      return arr;
    });
    setEditBrotherIndex(null);
    setEditBrotherValue('');
  };
  const cancelEditBrother = () => {
    setEditBrotherIndex(null);
    setEditBrotherValue('');
  };

  // Sister
  const startEditSister = index => {
    setEditSisterIndex(index);
    setEditSisterValue(sister?.[index] ?? '');
    setEditBrotherIndex(null);
    setEditBrotherValue('');
    setEditChildIndex(null);
    setEditChildValue('');
  };
  const saveEditSister = index => {
    const v = (editSisterValue || '').trim();
    if (!v) {
      Alert.alert('Validation', 'Name cannot be empty');
      return;
    }
    setSister(prev => {
      const arr = safeArray(prev).slice();
      arr[index] = v;
      return arr;
    });
    setEditSisterIndex(null);
    setEditSisterValue('');
  };
  const cancelEditSister = () => {
    setEditSisterIndex(null);
    setEditSisterValue('');
  };

  // Child
  const startEditChild = index => {
    setEditChildIndex(index);
    setEditChildValue(children?.[index] ?? '');
    setEditBrotherIndex(null);
    setEditBrotherValue('');
    setEditSisterIndex(null);
    setEditSisterValue('');
  };
  const saveEditChild = index => {
    const v = (editChildValue || '').trim();
    if (!v) {
      Alert.alert('Validation', 'Name cannot be empty');
      return;
    }
    setChildren(prev => {
      const arr = safeArray(prev).slice();
      arr[index] = v;
      return arr;
    });
    setEditChildIndex(null);
    setEditChildValue('');
  };
  const cancelEditChild = () => {
    setEditChildIndex(null);
    setEditChildValue('');
  };

  // ---------- UI toggles ----------
  const toggleExpanded = () => setExpanded(s => !s);
  const toggleEditing = () => setIsEditing(s => !s);

  // ---------- Render ----------
  return (
    <View style={styles.container}>
      <View style={[styles.bio_title, { backgroundColor: theme.backgroundColorSecondary }]}>
        <TouchableOpacity style={styles.bio_title_touchable} onPress={toggleExpanded}>
          <View style={[globals.fdRow, globals.align_center, globals.gap_10]} themed={false}>
            <Image
              source={Images.PersonalInformation}
              style={{ width: 20, height: 20, resizeMode: 'contain' }}
            />
            <Text style={styles.bio_title_text}>PERSONAL INFORMATION</Text>
          </View>
          <Feather
            name={expanded ? "chevron-up" : "chevron-down"}
            size={22}
            color={theme.color}
            style={styles.downArrow}
          />
        </TouchableOpacity>
      </View>

      {expanded && (
        <View style={{ paddingHorizontal: 6 }}>
          <View style={{ alignSelf: 'flex-end' }}>
            {userId === ownerId && (
              <TouchableOpacity onPress={isEditing ? handleUpdatePersonalInfo : toggleEditing}>
                <Text style={styles.editButton}>{isEditing ? 'Save' : 'Edit'}</Text>
              </TouchableOpacity>
            )}
          </View>

          {loading && <ActivityIndicator size="small" style={{ marginVertical: 8 }} />}

          {/* Religion row */}
          <View style={styles.listContainer}>
            <View style={styles.leftContainer}>
              <Text style={styles.labelText}>Religion</Text>
            </View>
            <Pressable
              style={[styles.rightContainer, globals.fdRow, globals.justify_between, globals.align_center, { backgroundColor: theme.backgroundColorSecondary }]}
              onPress={() => isEditing && setReligionModalVisible(true)}
            >
              <Text style={styles.displayText}>
                {religion || (isEditing ? 'Select Religion' : 'Not Specified')}
              </Text>
              {isEditing && <Ionicons name="chevron-down" size={18} color={theme.color} />}
            </Pressable>

            <ModalLib
              isVisible={isReligionModalVisible}
              onBackdropPress={() => setReligionModalVisible(false)}
              style={styles.modalLib}
            >
              <View style={styles.modalContainer}>
                <FlatList
                  data={RELIGIONS}
                  keyExtractor={i => i}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.optionItem}
                      onPress={() => {
                        setReligion(item);
                        setReligionModalVisible(false);
                      }}
                    >
                      <Text style={styles.optionText}>{item}</Text>
                    </TouchableOpacity>
                  )}
                />
              </View>
            </ModalLib>
          </View>

          {/* Caste row */}
          {(isEditing || caste.trim() !== '') && (
            <View style={styles.listContainer}>
              <View style={styles.leftContainer}>
                <Text style={styles.labelText}>Caste</Text>
              </View>
              <View style={[styles.rightContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
                {isEditing ? (
                  <TextInput
                    style={styles.textInput}
                    placeholderTextColor="gray"
                    value={caste}
                    onChangeText={setCaste}
                    placeholder="Enter Caste"
                  />
                ) : (
                  <Text style={styles.displayText}>{caste}</Text>
                )}
              </View>
            </View>
          )}

          {/* Relationship Status row */}
          <View style={styles.listContainer}>
            <View style={styles.leftContainer}>
              <Text style={styles.labelText}>Relationship Status</Text>
            </View>
            <Pressable
              style={[styles.rightContainer, globals.fdRow, globals.justify_between, globals.align_center, { backgroundColor: theme.backgroundColorSecondary }]}
              onPress={() => isEditing && setMaritalModalVisible(true)}
            >
              <Text style={styles.displayText}>
                {marital || (isEditing ? 'Select Status' : 'Not Specified')}
              </Text>
              {isEditing && <Ionicons name="chevron-down" size={18} color={theme.color} />}
            </Pressable>

            <ModalLib
              isVisible={isMaritalModalVisible}
              onBackdropPress={() => setMaritalModalVisible(false)}
              style={styles.modalLib}
            >
              <View style={styles.modalContainer}>
                <FlatList
                  data={MARITAL_OPTIONS}
                  keyExtractor={i => i}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.optionItem}
                      onPress={() => {
                        setMarital(item);
                        setMaritalModalVisible(false);
                      }}
                    >
                      <Text style={styles.optionText}>{item}</Text>
                    </TouchableOpacity>
                  )}
                />
              </View>
            </ModalLib>
          </View>

          {/* Spouse — always show in edit mode */}
          {(isEditing || (marital === 'Married' && spouse.trim() !== '')) && (
            <View style={styles.listContainer}>
              <View style={styles.leftContainer}>
                <Text style={styles.labelText}>Spouse</Text>
              </View>
              <View style={[styles.rightContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
                {isEditing ? (
                  <TextInput
                    style={styles.textInput}
                    placeholderTextColor="gray"
                    value={spouse}
                    onChangeText={setSpouse}
                    placeholder="Enter Name"
                  />
                ) : (
                  <Text style={styles.displayText}>{spouse}</Text>
                )}
              </View>
            </View>
          )}

          {/* Children — always show in edit mode */}
          {(isEditing || (marital === 'Married' && children.length > 0)) && (
            <ListColumn
              label="Child"
              items={children}
              isEditing={isEditing}
              addVisible={showAddChildren}
              onAddPress={() => setShowAddChildren(true)}
              onAddCancel={() => setShowAddChildren(false)}
              newValue={newChild}
              onChangeNew={setNewChild}
              onAddConfirm={handleAddChild}
              onDelete={handleDeleteChild}
              onEdit={startEditChild}
              editIndex={editChildIndex}
              editValue={editChildValue}
              onChangeEdit={setEditChildValue}
              onSaveEdit={saveEditChild}
              onCancelEdit={cancelEditChild}
            />
          )}

          {/* Mother */}
          {(isEditing || mother.trim() !== '') && (
            <View style={styles.listContainer}>
              <View style={styles.leftContainer}>
                <Text style={styles.labelText}>Mother</Text>
              </View>
              <View style={[styles.rightContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
                {isEditing ? (
                  <TextInput
                    style={styles.textInput}
                    placeholderTextColor="gray"
                    value={mother}
                    onChangeText={setMother}
                    placeholder="Enter Name"
                  />
                ) : (
                  <Text style={styles.displayText}>{mother}</Text>
                )}
              </View>
            </View>
          )}

          {/* Father */}
          {(isEditing || father.trim() !== '') && (
            <View style={styles.listContainer}>
              <View style={styles.leftContainer}>
                <Text style={styles.labelText}>Father</Text>
              </View>
              <View style={[styles.rightContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
                {isEditing ? (
                  <TextInput
                    style={styles.textInput}
                    placeholderTextColor="gray"
                    value={father}
                    onChangeText={setFather}
                    placeholder="Enter Name"
                  />
                ) : (
                  <Text style={styles.displayText}>{father}</Text>
                )}
              </View>
            </View>
          )}

          {/* Brother list */}
          {(isEditing || brother.some(name => name.trim() !== '')) && (
            <ListColumn
              label="Brother"
              items={brother}
              isEditing={isEditing}
              addVisible={showAddBrother}
              onAddPress={() => setShowAddBrother(true)}
              onAddCancel={() => setShowAddBrother(false)}
              newValue={newBrother}
              onChangeNew={setNewBrother}
              onAddConfirm={handleAddBrother}
              onDelete={handleDeleteBrother}
              onEdit={startEditBrother}
              editIndex={editBrotherIndex}
              editValue={editBrotherValue}
              onChangeEdit={setEditBrotherValue}
              onSaveEdit={saveEditBrother}
              onCancelEdit={cancelEditBrother}
            />
          )}

          {/* Sister list */}
          {(isEditing || sister.some(name => name.trim() !== '')) && (
            <ListColumn
              label="Sister"
              items={sister}
              isEditing={isEditing}
              addVisible={showAddSister}
              onAddPress={() => setShowAddSister(true)}
              onAddCancel={() => setShowAddSister(false)}
              newValue={newSister}
              onChangeNew={setNewSister}
              onAddConfirm={handleAddSister}
              onDelete={handleDeleteSister}
              onEdit={startEditSister}
              editIndex={editSisterIndex}
              editValue={editSisterValue}
              onChangeEdit={setEditSisterValue}
              onSaveEdit={saveEditSister}
              onCancelEdit={cancelEditSister}
            />
          )}
        </View>
      )}
    </View>
  );
}

// ---------- Styles ----------
const styles = StyleSheet.create({
  w75: { width: "75%" },
  ph5: { paddingVertical: 5 },
  ph8: { paddingHorizontal: 6 },
  modalLib: { justifyContent: 'flex-end', margin: 0 },
  editButton: {
    fontSize: 18,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
    alignSelf: 'flex-end',
    paddingRight: 10,
    marginVertical: 12
  },
  bio_title: {
    width: '100%',
    flexDirection: 'row',
    padding: responsiveWidth(2),
    borderRadius: 8,
    marginTop: responsiveHeight(1),
  },
  bio_title_touchable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },

  bio_title_text: {
    fontWeight: 'bold',
    fontSize: 14,
    fontFamily: 'Cochin',
    width: responsiveWidth(70),
    textAlign: 'left',
    right: 2,
  },
  listContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: "center",
  },
  leftContainer: {
    width: "30%",
  },
  labelText: {
    fontSize: 16,
    fontWeight: 'bold',
  },

  rightContainer: {
    width: "70%",
    paddingHorizontal: 5,
    paddingVertical: 6,        // ← was 12, reduced so TextInput breathes naturally
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
    marginVertical: 8,
  },
  editButtonGroup: {
    justifyContent: "space-between",
    width: "25%"
  },
  optionItem: {
    padding: 12,
  },
  modalContainer: {
    maxHeight: "60%",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12
  },
  textInput: {
    flex: 1,
    minHeight: 40,
    paddingHorizontal: 8,
    paddingVertical: 8,
    fontSize: 15,
    color: 'inherit',
  },
  displayText: {
    fontSize: 15,
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
});
