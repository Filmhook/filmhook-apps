import Feather from '@react-native-vector-icons/feather';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useCallback, useContext, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  ToastAndroid
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { ActivityIndicator } from 'react-native-paper';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';


const ProfessionAtIndustry = ({ userId }) => {
  const [companyName, setCompanyName] = useState('');
  const [designation, setDesignation] = useState('');
  const [companyLocation, setCompanyLocation] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [currentlyWorking, setCurrentlyWorking] = useState(false);
  const [workExperiences, setWorkExperiences] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [ownerId, setOwnerId] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);


  const theme = useContext(ThemeContext);


  const formatDate = date => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };


  const formatDateForAPI = date => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Format date for calendar component (YYYY-MM-DD)
  const formatDateForCalendar = date => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };


  const initializeForm = (item = null) => {
    if (item) {
      setCompanyName(item.companyName);
      setDesignation(item.designation);
      setCompanyLocation(item.companyLocation);
      setStartDate(new Date(item.startDate));
      setEndDate(item.endDate ? new Date(item.endDate) : new Date());
      setCurrentlyWorking(item.currentlyWorking);
      setEditingItem(item);
      setIsEditMode(true);
    } else {
      setCompanyName('');
      setDesignation('');
      setCompanyLocation('');
      setStartDate(new Date());
      setEndDate(new Date());
      setCurrentlyWorking(false);
      setEditingItem(null);
      setIsEditMode(false);
    }
    setShowForm(true);
  };


  const fetchWorkExperiences = useCallback(async () => {
    setLoading(true);
    try {
      const response = await privateAPI.get(`/api/user-work-experience/${userId}`);
      if (response.status === 200) {
        setWorkExperiences(response.data.data);
      } else if (response.status === 404) setWorkExperiences([]);
    } catch (error) {
      console.error('Error fetching work experiences:', error);
      setWorkExperiences([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);


  useEffect(() => {
    const fetchData = async () => {
      const loginId = await getUserId();
      loginId === userId ? setOwnerId(true) : setOwnerId(false);
    };
    fetchData();
  }, [userId]);


  useEffect(() => {
    if (modalVisible && userId) {
      fetchWorkExperiences();
    }
  }, [fetchWorkExperiences, modalVisible, userId]);


  const handleDelete = item => {
    Alert.alert(
      'Delete Work Experience',
      `Are you sure you want to delete your experience at ${item.companyName}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => confirmDelete(item.id),
        },
      ],
    );
  };


  const confirmDelete = async id => {
    setLoading(true);
    try {
      await privateAPI.delete(`/api/user-work-experience/delete/${id}`);
      ToastAndroid.show('Experience deleted successfully!', ToastAndroid.SHORT);
      fetchWorkExperiences();
    } catch (error) {
      console.error('Error deleting work experience:', error);
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Failed to delete experience. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };


  const handleSubmit = async () => {
    if (!companyName.trim()) {
      Alert.alert('Validation Error', 'Company Name is required.');
      return;
    }
    if (!designation.trim()) {
      Alert.alert('Validation Error', 'Designation is required.');
      return;
    }
    if (!companyLocation.trim()) {
      Alert.alert('Validation Error', 'Company Location is required.');
      return;
    }


    const requestData = {
      companyName: companyName.trim(),
      designation: designation.trim(),
      companyLocation: companyLocation.trim(),
      startDate: formatDateForAPI(startDate),
      endDate: currentlyWorking ? null : formatDateForAPI(endDate),
      currentlyWorking: currentlyWorking,
      userId: parseInt(userId, 10) || Number(userId),
    };


    if (isEditMode && editingItem) {
      requestData.id = parseInt(editingItem.id, 10);
    }


    try {
      setLoading(true)
      const url = isEditMode
        ? '/api/user-work-experience/update'
        : '/api/user-work-experience/save';
      const method = isEditMode ? 'put' : 'post';


      const response = await privateAPI[method](url, requestData, {
        headers: {
          'Content-Type': 'application/json',
        },
      });


      if (response.status === 200 || response.status === 201) {
        const message = isEditMode
          ? 'Experience updated successfully!'
          : 'Experience added successfully!';
        ToastAndroid.show(message, ToastAndroid.LONG);
        initializeForm();
        setShowForm(false);
        fetchWorkExperiences();
        setLoading(false)
      }
    } catch (error) {
      setLoading(false)
      console.error('Error submitting work experience:', error);
      console.error('Error response:', error.response?.data);
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Failed to submit details. Please try again.',
      );
    }
  };


  const toggleModal = () => {
    setModalVisible(true);
  };


  const renderWorkExperience = ({ item }) => (
    <View style={styles.experienceCard}>
      <View style={styles.experienceHeader}>
        <View style={styles.companyNameContainer}>
          <MaterialDesignIcons
            name="domain"
            size={22}
            color={theme.color}
            style={styles.companyIcon}
          />
          <Text style={styles.companyName}>{item.companyName}</Text>
        </View>
        <View style={styles.cardActions}>
          {item.currentlyWorking && (
            <View style={styles.currentBadge}>
              <Text style={styles.currentBadgeText}>Current</Text>
            </View>
          )}
          {ownerId && (
            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.editButton} onPress={() => initializeForm(item)}>
                <MaterialDesignIcons name="pencil" size={18} color={theme.color} />
              </TouchableOpacity>


              <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(item)}>
                <MaterialDesignIcons name="delete" size={18} color="#dc3545" />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>


      <View style={styles.experienceDetails}>
        <View style={styles.detailRow}>
          <MaterialDesignIcons name="briefcase" size={16} color={theme.color} />
          <Text style={styles.designation}>{item.designation}</Text>
        </View>


        <View style={styles.detailRow}>
          <MaterialDesignIcons name="map-marker" size={16} color={theme.color} />
          <Text style={styles.location}>{item.companyLocation}</Text>
        </View>


        <View style={styles.detailRow}>
          <MaterialDesignIcons name="calendar-range" size={16} color={theme.color} />
          <Text style={styles.dates}>
            {formatDate(new Date(item.startDate))} to{' '}
            {item.currentlyWorking ? 'Present' : formatDate(new Date(item.endDate))}
          </Text>
        </View>
      </View>
    </View>
  );


  return (
    <View style={styles.container}>
      <View style={[styles.bio_title, { backgroundColor: theme.backgroundColorSecondary }]}>
        <TouchableOpacity style={styles.bio_title_touchable} onPress={toggleModal}>
          <View style={[globals.fdRow, globals.align_center, globals.gap_10]} themed={false}>
            <Image
              source={Images.ProfessionoutofIndustry}
              style={{ width: 20, height: 20, resizeMode: 'contain' }}
            />
            <Text style={styles.bio_title_text}>PROFESSION OUT OF INDUSTRY</Text>
          </View>
          <Feather
            name="chevron-down"
            size={22}
            color={theme.color}
          />
        </TouchableOpacity>
      </View>


      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Work Experience</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeButton}>
                <MaterialDesignIcons name="close" size={26} color={theme.color} />
              </TouchableOpacity>
            </View>


            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
              {showForm && (
                <View style={styles.formContainer}>
                  <View style={styles.formCard}>
                    <Text style={styles.formTitle}>
                      {isEditMode ? 'Edit Experience' : 'Add New Experience'}
                    </Text>


                    <View style={styles.inputGroup}>
                      <Text style={styles.label}>Company Name *</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Enter Company Name"
                        placeholderTextColor="#9e9e9e"
                        value={companyName}
                        onChangeText={setCompanyName}
                      />
                    </View>


                    <View style={styles.inputGroup}>
                      <Text style={styles.label}>Designation *</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Enter Designation"
                        placeholderTextColor="#9e9e9e"
                        value={designation}
                        onChangeText={setDesignation}
                      />
                    </View>


                    <View style={styles.inputGroup}>
                      <Text style={styles.label}>Company Location *</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Enter Area or City"
                        placeholderTextColor="#9e9e9e"
                        value={companyLocation}
                        onChangeText={setCompanyLocation}
                      />
                    </View>


                    <View style={styles.dateRow}>
                      <View style={[styles.inputGroup, styles.date]}>
                        <Text style={styles.label}>Start Date *</Text>
                        <TouchableOpacity
                          style={styles.dateBox}
                          onPress={() => setShowStartPicker(true)}
                        >
                          <MaterialDesignIcons name="calendar" size={18} color={theme.color} />
                          <Text style={styles.dateText}>{formatDate(startDate)}</Text>
                        </TouchableOpacity>
                      </View>


                      <View style={[styles.inputGroup, styles.date]}>
                        <Text style={styles.label}>End Date</Text>
                        {currentlyWorking ? (
                          <View style={styles.presentBox}>
                            <Text style={styles.presentText}>Present</Text>
                          </View>
                        ) : (
                          <TouchableOpacity
                            style={styles.dateBox}
                            onPress={() => setShowEndPicker(true)}
                          >
                            <MaterialDesignIcons name="calendar" size={18} color={theme.color} />
                            <Text style={styles.dateText}>{formatDate(endDate)}</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>

                    {/* Start Date Calendar Modal */}
                    <Modal
                      visible={showStartPicker}
                      transparent={true}
                      animationType="fade"
                      onRequestClose={() => setShowStartPicker(false)}
                    >
                      <View style={styles.calendarModalContainer}>
                        <View style={styles.calendarModalContent}>
                          <View style={styles.calendarHeader}>
                            <Text style={styles.calendarHeaderText}>Select Start Date</Text>
                            <TouchableOpacity onPress={() => setShowStartPicker(false)}>
                              <MaterialDesignIcons name="close" size={24} color={theme.color} />
                            </TouchableOpacity>
                          </View>
                          <Calendar
                            current={formatDateForCalendar(startDate)}
                            onDayPress={(day) => {
                              setStartDate(new Date(day.dateString));
                              setShowStartPicker(false);
                            }}
                            markedDates={{
                              [formatDateForCalendar(startDate)]: {
                                selected: true,
                                selectedColor: '#1a73e8'
                              }
                            }}
                            minDate={'1960-01-01'}
                            maxDate={formatDateForCalendar(new Date())}
                            theme={{
                              backgroundColor: theme.backgroundColor,
                              calendarBackground: theme.backgroundColor,
                              textSectionTitleColor: theme.color,
                              selectedDayBackgroundColor: '#1a73e8',
                              selectedDayTextColor: '#ffffff',
                              todayTextColor: '#1a73e8',
                              dayTextColor: theme.color,
                              textDisabledColor: '#888',
                              monthTextColor: theme.color,
                              arrowColor: theme.color,
                            }}
                          />
                        </View>
                      </View>
                    </Modal>

                    {/* End Date Calendar Modal */}
                    <Modal
                      visible={showEndPicker}
                      transparent={true}
                      animationType="fade"
                      onRequestClose={() => setShowEndPicker(false)}
                    >
                      <View style={styles.calendarModalContainer}>
                        <View style={styles.calendarModalContent}>
                          <View style={styles.calendarHeader}>
                            <Text style={styles.calendarHeaderText}>Select End Date</Text>
                            <TouchableOpacity onPress={() => setShowEndPicker(false)}>
                              <MaterialDesignIcons name="close" size={24} color={theme.color} />
                            </TouchableOpacity>
                          </View>
                          <Calendar
                            current={formatDateForCalendar(endDate)}
                            onDayPress={(day) => {
                              setEndDate(new Date(day.dateString));
                              setShowEndPicker(false);
                            }}
                            markedDates={{
                              [formatDateForCalendar(endDate)]: {
                                selected: true,
                                selectedColor: '#1a73e8'
                              }
                            }}
                            minDate={formatDateForCalendar(startDate)}
                            maxDate={formatDateForCalendar(new Date())}
                            theme={{
                              backgroundColor: theme.backgroundColor,
                              calendarBackground: theme.backgroundColor,
                              textSectionTitleColor: theme.color,
                              selectedDayBackgroundColor: '#1a73e8',
                              selectedDayTextColor: '#ffffff',
                              todayTextColor: '#1a73e8',
                              dayTextColor: theme.color,
                              textDisabledColor: '#888',
                              monthTextColor: theme.color,
                              arrowColor: theme.color,
                            }}
                          />
                        </View>
                      </View>
                    </Modal>


                    <View style={styles.switchContainer}>
                      <Switch
                        value={currentlyWorking}
                        onValueChange={setCurrentlyWorking}
                        trackColor={{ false: '#e0e0e0', true: '#a8d4ff' }}
                        thumbColor={currentlyWorking ? '#1a73e8' : '#f4f4f4'}
                      />
                      <Text style={styles.switchLabel}>I currently work here</Text>
                    </View>


                    <View style={styles.buttonRow}>
                      <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => setShowForm(false)}
                      >
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                      </TouchableOpacity>


                      <Pressable style={[styles.submitButton]} onPress={handleSubmit} disabled={loading}>
                        {loading ? <ActivityIndicator color='#fff' size={20} />
                          : (<Text style={styles.submitButtonText}>
                            {isEditMode ? 'Update Experience' : 'Save Experience'}
                          </Text>)}
                      </Pressable>
                    </View>
                  </View>
                </View>
              )}


              <View style={styles.experiencesSection}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Work History</Text>
                  {ownerId && (
                    <TouchableOpacity
                      onPress={() => (ownerId ? initializeForm() : null)}
                      style={styles.addButton}
                    >
                      <MaterialDesignIcons name="plus" size={20} color="white" />
                      <Text style={styles.addButtonText} themed={false}>Add</Text>
                    </TouchableOpacity>
                  )}
                </View>


                {loading ? (
                  <View style={styles.loadingContainer}>
                    <MaterialDesignIcons name="loading" size={32} color={theme.color} />
                    <Text style={styles.loadingText}>Loading experiences...</Text>
                  </View>
                ) : workExperiences.length > 0 ? (
                  <View style={styles.listWrapper}>
                    <FlatList
                      data={workExperiences}
                      renderItem={renderWorkExperience}
                      keyExtractor={item => item.id?.toString() || Math.random().toString()}
                      scrollEnabled={false}
                      nestedScrollEnabled={true}
                    />
                  </View>
                ) : (
                  <View style={styles.emptyContainer}>
                    <MaterialDesignIcons name="briefcase-outline" size={64} color={theme.color} />
                    <Text style={styles.emptyTitle}>No Work Experience Yet</Text>
                    {ownerId && (
                      <Text style={styles.emptySubtitle}>
                        Add your first work experience to get started
                      </Text>
                    )}
                  </View>
                )}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    marginTop: responsiveHeight(1),
  },
  bio_title: {
    width: '100%',
    flexDirection: 'row',
    padding: responsiveWidth(2),
    borderRadius: 8,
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


  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '95%',
    paddingTop: 0,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(5),
    paddingVertical: responsiveHeight(2),
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#e8eaed',
  },
  modalTitle: {
    fontSize: responsiveFontSize(2.6),
    fontWeight: '700',
  },
  closeButton: {
    padding: 4,
  },
  scrollContent: {
    paddingHorizontal: responsiveWidth(5),
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(4),
  },
  formContainer: {
    marginBottom: responsiveHeight(3),
  },
  formCard: {
    borderRadius: 16,
    padding: responsiveWidth(5),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  formTitle: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
    marginBottom: responsiveHeight(2.5),
  },
  inputGroup: {
    marginBottom: responsiveHeight(2.2),
  },
  label: {
    fontSize: responsiveFontSize(1.75),
    fontWeight: '600',
    marginBottom: responsiveHeight(0.8),
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#e8eaed',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: responsiveFontSize(1.85),
  },
  dateRow: {
    flexDirection: 'row',
    marginBottom: responsiveHeight(2.2),
  },
  dateBox: {
    borderColor: '#e8eaed',
    borderWidth: 1.5,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dateText: {
    fontSize: responsiveFontSize(1.85),
    flex: 1,
  },
  presentBox: {
    borderColor: '#4caf50',
    borderWidth: 1.5,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  presentText: {
    fontSize: responsiveFontSize(1.85),
    color: '#2e7d32',
    fontWeight: '600',
    textAlign: 'center',
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveHeight(3),
    padding: responsiveWidth(3),
    borderRadius: 10,
  },
  switchLabel: {
    fontSize: responsiveFontSize(1.85),
    marginLeft: 12,
    fontWeight: '500',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#e8eaed',
    paddingVertical: responsiveHeight(1.8),
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: responsiveFontSize(1.9),
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#1a73e8',
    paddingVertical: responsiveHeight(1.8),
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#1a73e8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonText: {
    fontSize: responsiveFontSize(1.9),
    fontWeight: '700',
    color: "white"
  },
  experiencesSection: {
    marginTop: responsiveHeight(1),
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(2),
  },
  sectionTitle: {
    fontSize: responsiveFontSize(2.3),
    fontWeight: '700',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a73e8',
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1.2),
    borderRadius: 20,
    gap: 6,
    shadowColor: '#1a73e8',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 5,
  },
  addButtonText: {
    fontSize: responsiveFontSize(1.75),
    fontWeight: '700',
    color: 'white'
  },
  listWrapper: {
    gap: responsiveHeight(1.5),
  },
  experienceCard: {
    padding: responsiveWidth(4.5),
    borderRadius: 16,
    marginBottom: responsiveHeight(1.5),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#1a73e8',
  },
  experienceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: responsiveHeight(1.5),
  },
  companyNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  companyIcon: {
    marginRight: 10,
  },
  companyName: {
    fontSize: responsiveFontSize(2.1),
    fontWeight: '700',
    flex: 1,
  },
  currentBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#4caf50',
  },
  currentBadgeText: {
    color: '#2e7d32',
    fontSize: responsiveFontSize(1.4),
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  experienceDetails: {
    gap: responsiveHeight(1),
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  designation: {
    fontSize: responsiveFontSize(1.85),
    fontWeight: '600',
  },
  location: {
    fontSize: responsiveFontSize(1.75),
  },
  dates: {
    fontSize: responsiveFontSize(1.65),
    fontStyle: 'italic',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: responsiveHeight(6),
  },
  loadingText: {
    marginTop: responsiveHeight(2),
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: responsiveHeight(8),
    borderRadius: 16,
    marginTop: responsiveHeight(2),
  },
  emptyTitle: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
    marginTop: responsiveHeight(2),
  },
  emptySubtitle: {
    fontSize: responsiveFontSize(1.75),
    color: '#5f6368',
    marginTop: responsiveHeight(1),
    textAlign: 'center',
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e3f2fd',
  },
  deleteButton: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffebee',
  },
  date: { flex: 1, marginRight: 8 },

  // Calendar Modal Styles
  calendarModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  calendarModalContent: {
    width: '90%',
    borderRadius: 16,
    padding: responsiveWidth(4),
    maxHeight: '70%',
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
  },
  calendarHeaderText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '700',
  },
});


export default ProfessionAtIndustry;
