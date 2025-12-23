import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { memo, useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import ModalLib from 'react-native-modal';
import {
  responsiveWidth
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { Images } from '../../constants/assetsImports';
import FontAwesome from '@react-native-vector-icons/fontawesome';

const RELIGIONS = [
  'Christianity',
  'Islam',
  'Hinduism',
  'Buddhism',
  'Sikhism',
  'Judaism',
  'Jainism',
  'Atheist',
  'Agnostic',
  'Shinto',
  "Baha'i Faith",
  'Zoroastrianism',
  'Taoism',
  'Confucianism',
  'Yoruba Religion',
  'Spiritism',
  'Mu-ism',
  'Cheondoism',
  'Hoahaoism',
  'Caodaism',
  'Tenriism',
  'Druze',
  'Spiritual but not Religious',
  'Other',
];

const MARITAL_OPTIONS = [
  'Single',
  'In a relationship',
  'Engaged',
  'Married',
  'In a civil union',
  'Live-in together',
  'Relationship with openness',
  'Separated',
  'Divorced',
  'Widowed',
];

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
  return (
    <View style={styles.listRow}>
      <Label>{label}</Label>
      <View style={{ rowGap: 8, marginRight: 10 }}>
        {Array.isArray(items) &&
          items.map((value, index) => (
            <RightBox key={`${label}-${index}`}>
              {isEditing ? (
                editIndex === index ? (
                  // Inline edit input with save / cancel icons
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TextInput
                      style={[styles.textInput, { flex: 1 }]}
                      value={editValue}
                      onChangeText={onChangeEdit}
                      placeholder={`Edit ${label}`}
                      placeholderTextColor={'black'}
                    />
                    <TouchableOpacity onPress={() => onSaveEdit(index)} style={{ marginLeft: 8 }}>
                      <Ionicons name="check" size={20} color="green" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={onCancelEdit} style={{ marginLeft: 10 }}>
                      <Ionicons name="close" size={20} color="red" />
                    </TouchableOpacity>
                  </View>
                ) : (
                  // Normal view: tap to edit + delete icon
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <TouchableOpacity onPress={() => onEdit(index)} style={{ flex: 1 }}>
                      <Text style={styles.displayText}>{value}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => onDelete(index)} style={{ marginLeft: 12 }}>
                      <Ionicons name="trash" size={18} color="red" />
                    </TouchableOpacity>
                  </View>
                )
              ) : (
                <Text style={styles.displayText}>{value}</Text>
              )}
            </RightBox>
          ))}

        {/* Add button */}
        {isEditing && !addVisible && (
          <TouchableOpacity style={styles.addBtnTouchable} onPress={onAddPress}>
            <Text style={styles.addButton}>Add {label}</Text>
          </TouchableOpacity>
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
                placeholderTextColor={'black'}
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
      const ownId = await AsyncStorage.getItem('userId');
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
      const localUserId = await AsyncStorage.getItem('userId');

      // ✅ Clean all arrays before sending
      const requestBody = {
        userId: localUserId,
        religion,
        caste,
        maritalStatus: marital,
        spouseName: spouse,
        childrenNames: cleanArray(children), // ✅ Filters out empty strings
        motherName: mother,
        fatherName: father,
        brotherNames: cleanArray(brother), // ✅ Filters out empty strings
        sisterNames: cleanArray(sister),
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
      setBrother(cleanArray(updated.brotherNames || requestBody.brotherNames));
      setSister(cleanArray(updated.sisterNames || requestBody.sisterNames));
      setChildren(cleanArray(updated.childrenNames || requestBody.childrenNames));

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
      setBrother(prev => {
        const arr = safeArray(prev).slice();
        arr[index] = '';
        return arr;
      });
      // if editing same index, cancel edit
      if (editBrotherIndex === index) {
        setEditBrotherIndex(null);
        setEditBrotherValue('');
      }
    });
  };

  const handleDeleteSister = index => {
    confirmDelete('Sister', index, () => {
      // For sisters
      setSister(prev => {
        const arr = safeArray(prev).slice();
        arr[index] = '';
        return arr;
      });
      if (editSisterIndex === index) {
        setEditSisterIndex(null);
        setEditSisterValue('');
      }
    });
  };

  const handleDeleteChild = index => {
    confirmDelete('Child', index, () => {
      setChildren(prev => {
        const arr = safeArray(prev).slice();
        arr[index] = '';
        return arr;
      });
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
      <View style={styles.bio_title}>
        <TouchableOpacity style={styles.bio_title_touchable} onPress={toggleExpanded}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <FontAwesome name="user" size={20} color="black" style={{ marginRight: 14 }} />
            <Text style={styles.bio_title_text}>PERSONAL INFORMATION</Text>
          </View>
          <View style={styles.downArrowContainer}>
            <Image
              source={Images.down_arrow}
              style={[styles.downArrow, expanded ? null : { transform: [{ rotate: '-90deg' }] }]}
            />
          </View>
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
          <View style={styles.row}>
            <Label>Religion</Label>
            <TouchableOpacity
              style={styles.rightBox}
              onPress={() => isEditing && setReligionModalVisible(true)}
              activeOpacity={isEditing ? 0.7 : 1}
            >
              <View style={styles.rightBoxContent}>
                <Text style={styles.displayText}>
                  {religion || (isEditing ? 'Select Religion' : 'Not Specified')}
                </Text>
                {isEditing && <Ionicons name="chevron-down" size={18} color="black" />}
              </View>
            </TouchableOpacity>

            <ModalLib
              isVisible={isReligionModalVisible}
              onBackdropPress={() => setReligionModalVisible(false)}
              style={{ justifyContent: 'flex-end', margin: 0 }}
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

          {/* Relationship Status row */}
          <View style={styles.row}>
            <Label>Relationship Status</Label>
            <TouchableOpacity
              style={styles.rightBox}
              onPress={() => isEditing && setMaritalModalVisible(true)}
              activeOpacity={isEditing ? 0.7 : 1}
            >
              <View style={styles.rightBoxContent}>
                <Text style={styles.displayText}>
                  {marital || (isEditing ? 'Select Status' : 'Not Specified')}
                </Text>
                {isEditing && <Ionicons name="chevron-down" size={18} color="black" />}
              </View>
            </TouchableOpacity>

            <ModalLib
              isVisible={isMaritalModalVisible}
              onBackdropPress={() => setMaritalModalVisible(false)}
              style={{ justifyContent: 'flex-end', margin: 0 }}
            >
              <View style={styles.modalContainer}>
                <Text style={styles.modalHeader}>Relationship Status</Text>
                <FlatList
                  data={MARITAL_OPTIONS}
                  keyExtractor={i => i}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.option}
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

          {/* Spouse (if married) */}
          {marital === 'Married' && (isEditing || spouse.trim() !== '') && (
            <View style={styles.row}>
              <Label>Spouse</Label>
              <RightBox>
                {isEditing ? (
                  <TextInput
                    style={styles.textInput}
                    placeholderTextColor={'black'}
                    value={spouse}
                    onChangeText={setSpouse}
                    placeholder="Enter Name"
                  />
                ) : (
                  <Text style={styles.displayText}>{spouse}</Text>
                )}
              </RightBox>
            </View>
          )}

          {marital === 'Married' && (isEditing || children.length > 0) && (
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
            <View style={styles.row}>
              <Label>Mother</Label>
              <RightBox>
                {isEditing ? (
                  <TextInput
                    style={styles.textInput}
                    placeholderTextColor={'black'}
                    value={mother}
                    onChangeText={setMother}
                    placeholder="Enter Name"
                  />
                ) : (
                  <Text style={styles.displayText}>{mother}</Text>
                )}
              </RightBox>
            </View>
          )}

          {/* Father */}
          {(isEditing || father.trim() !== '') && (
            <View style={styles.row}>
              <Label>Father</Label>
              <RightBox>
                {isEditing ? (
                  <TextInput
                    style={styles.textInput}
                    placeholderTextColor={'black'}
                    value={father}
                    onChangeText={setFather}
                    placeholder="Enter Name"
                  />
                ) : (
                  <Text style={styles.displayText}>{father}</Text>
                )}
              </RightBox>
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
  container: { flex: 1 },
  bio_title: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#d3d3d3',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  bio_title_touchable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  bio_title_text: {
    fontWeight: 'bold',
    fontSize: 18,
    color: 'black',
    fontFamily: 'Cochin',
    width: responsiveWidth(70),
    textAlign: 'left',
    right: 2,
  },
  downArrowContainer: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  downArrow: { width: 20, height: 20 },

  editButton: {
    fontSize: 18,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
    alignSelf: 'flex-end',
    paddingRight: 10,
    color: 'black',
  },

  row: {
    flexDirection: 'row',
    marginBottom: 8,
    justifyContent: 'space-between',
    padding: 10,
  },
  leftLabel: {
    justifyContent: 'flex-start',
    alignSelf: 'flex-start',
    width: 110,
  },
  labelText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'black',
  },

  rightBox: {
    justifyContent: 'center',
    paddingHorizontal: 6,
    paddingVertical: 7,
    borderRadius: 5,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
    marginLeft: 8,
    width: 200,
  },
  rightBoxContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  displayText: {
    fontSize: 16,
    color: 'black',
    fontWeight: '500',
  },

  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: 350,
  },
  optionItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#ccc',
  },
  optionText: {
    fontSize: 18,
    color: 'black',
    fontWeight: 'bold',
  },

  modalContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderTopRightRadius: 20,
    borderTopLeftRadius: 20,
    maxHeight: 400,
  },
  modalHeader: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: 'black',
  },
  option: {
    paddingVertical: 4,
    borderBottomWidth: 0.5,
    borderColor: '#ccc',
  },

  dropdownContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  dropdownText: {
    color: 'black',
    fontSize: 16,
    fontWeight: '500',
  },

  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    marginLeft: 10,
  },
  addBtnTouchable: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#00A2E8',
    marginTop: 6,
    paddingVertical: 5,
    paddingHorizontal: 6,
  },
  addButton: {
    fontSize: 16,
    color: 'white',
  },
  addInputWrap: {
    height: 40,
    flex: 1,
    borderRadius: 8,
    justifyContent: 'center',
    borderWidth: 1,
    paddingHorizontal: 5,
    marginTop: 6,
  },
  textInput: {
    color: 'black',
    height: 40,
    fontSize: 16,
    fontWeight: '500',
    paddingHorizontal: 6,
    lineHeight: 16,
    width: responsiveWidth(50),
  },
});
