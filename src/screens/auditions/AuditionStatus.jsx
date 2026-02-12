import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import { SkeletonList } from '../../../src/components/SkeletonLoader';
import { AuditionServices } from '../../../src/hooks/services';
import { getUserId } from '../../../src/utils/utils';
import privateAPI from '../../api/privateAPI';
<<<<<<< Updated upstream
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeContext } from '../../theme/ThemeProvider';
=======
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { ThemeContext } from '../../theme/ThemeProvider';
// import { SafeAreaProvider } from '../../components/themed';
>>>>>>> Stashed changes

const AuditionStatus = () => {
  const [projects, setProjects] = useState([]);
  const [expandedProjects, setExpandedProjects] = useState({});
  const [searchText, setSearchText] = useState('');
  const [filterVisible, setFilterVisible] = useState(false);
  const [filterStatus, setFilterStatus] = useState(null);
  const [isDataLoading, setIsDataLoading] = useState(true); // Added loading state

  // Single form data state for all editable fields
  const [projectFormData, setProjectFormData] = useState({});
  const [professionFormData, setProfessionFormData] = useState({});
  const [currentEditingProject, setCurrentEditingProject] = useState(null);
  const [currentEditingProfession, setCurrentEditingProfession] = useState(null);
  const { color } = useContext(ThemeContext);

  const route = useRoute();
  const navigation = useNavigation(); // Added navigation
  const { id } = route.params;
  const [isLoading, setIsLoading] = useState(false);
  const { backgroundColor } = useContext(ThemeContext); 

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setIsDataLoading(true); // Start loading
        const data = await AuditionServices.fetchAudtionPoststatus(id);
        setProjects(data || []); // Ensure it's never null
      } catch (error) {
        console.error(error);
        setProjects([]); // Set empty array on error
      } finally {
        setIsDataLoading(false); // End loading
      }
    };
    fetchPosts();
  }, [id]);

  const toggleProject = projectId => {
    setExpandedProjects(prevExpanded => {
      const newExpanded = {
        ...prevExpanded,
        [projectId]: !prevExpanded[projectId],
      };

      // Initialize form data when expanding a project
      const project = projects.find(p => p.id === projectId);
      if (project && !prevExpanded[projectId]) {
        setCurrentEditingProject(project);
        setProjectFormData({
          shootStartDate: project.shootStartDate || '',
          shootEndDate: project.shootEndDate || '',
          projectDescription: project.projectDescription || '',
        });
      }

      return newExpanded;
    });
  };

  const handleEdit = profession => {
    setCurrentEditingProfession(profession);
    setProfessionFormData({
      ...profession,
    });
  };

  const handleFilterSelect = status => {
    setFilterStatus(status);
    setFilterVisible(false);
  };

  const handleProjectFieldChange = (field, value) => {
    setProjectFormData(prevData => ({
      ...prevData,
      [field]: value,
    }));
  };

  const handleProfessionFieldChange = (field, value) => {
    setProfessionFormData(prevData => ({
      ...prevData,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    if (!currentEditingProject) {
      Alert.alert('Error', 'No project selected for editing');
      return;
    }

    try {
      setIsLoading(true);
      const userId = await getUserId();
      // 🔹 Get the freshest project data before building the update
      const freshData = await AuditionServices.fetchAudtionPoststatus(id);
      const freshProject = freshData.find(p => p.id === currentEditingProject.id);

      if (!freshProject) {
        Alert.alert('Error', 'Project not found');
        return;
      }

      console.log('🔹 Fresh project teamNeeds count:', freshProject.teamNeeds?.length);
      console.log(
        '🔹 Old currentEditingProject teamNeeds count:',
        currentEditingProject.teamNeeds?.length,
      );

      // Build teamNeeds array using FRESH data - preserve all existing objects
      const teamNeeds = (freshProject.teamNeeds || []).map(teamNeed => {
        // If this is the teamNeed being edited, merge the form data
        if (currentEditingProfession && teamNeed.id === currentEditingProfession.id) {
          const updatedTeamNeed = { ...teamNeed }; // Start with fresh original data

          // Only override fields that have been explicitly changed
          if (professionFormData.count !== undefined && professionFormData.count !== '') {
            updatedTeamNeed.count = professionFormData.count;
          }
          if (
            professionFormData.characterName !== undefined &&
            professionFormData.characterName !== ''
          ) {
            updatedTeamNeed.characterName = professionFormData.characterName;
          }
          if (professionFormData.gender !== undefined && professionFormData.gender !== '') {
            updatedTeamNeed.gender = professionFormData.gender;
          }
          if (professionFormData.ageFrom !== undefined && professionFormData.ageFrom !== '') {
            updatedTeamNeed.ageFrom = professionFormData.ageFrom;
          }
          if (professionFormData.ageTo !== undefined && professionFormData.ageTo !== '') {
            updatedTeamNeed.ageTo = professionFormData.ageTo;
          }
          if (professionFormData.ethnicity !== undefined && professionFormData.ethnicity !== '') {
            updatedTeamNeed.ethnicity = professionFormData.ethnicity;
          }
          if (professionFormData.heightMin !== undefined && professionFormData.heightMin !== '') {
            updatedTeamNeed.heightMin = professionFormData.heightMin;
          }
          if (professionFormData.heightMax !== undefined && professionFormData.heightMax !== '') {
            updatedTeamNeed.heightMax = professionFormData.heightMax;
          }
          if (professionFormData.bodyType !== undefined && professionFormData.bodyType !== '') {
            updatedTeamNeed.bodyType = professionFormData.bodyType;
          }
          if (professionFormData.regionalDemonyms !== undefined) {
            updatedTeamNeed.regionalDemonyms = professionFormData.regionalDemonyms;
          }
          if (
            professionFormData.opportunity !== undefined &&
            professionFormData.opportunity !== ''
          ) {
            updatedTeamNeed.opportunity = professionFormData.opportunity;
          }
          if (
            professionFormData.experienceYears !== undefined &&
            professionFormData.experienceYears !== ''
          ) {
            updatedTeamNeed.experienceYears = professionFormData.experienceYears;
          }
          if (professionFormData.rolesResponsibilities !== undefined) {
            updatedTeamNeed.rolesResponsibilities = professionFormData.rolesResponsibilities;
          }
          if (professionFormData.salary !== undefined && professionFormData.salary !== '') {
            updatedTeamNeed.salary = professionFormData.salary;
          }
          if (professionFormData.salaryType !== undefined && professionFormData.salaryType !== '') {
            updatedTeamNeed.salaryType = professionFormData.salaryType;
          }
          if (
            professionFormData.paymentMode !== undefined &&
            professionFormData.paymentMode !== ''
          ) {
            updatedTeamNeed.paymentMode = professionFormData.paymentMode;
          }
          if (professionFormData.workDays !== undefined && professionFormData.workDays !== '') {
            updatedTeamNeed.workDays = professionFormData.workDays;
          }
          if (professionFormData.facilitiesProvided !== undefined) {
            updatedTeamNeed.facilitiesProvided = professionFormData.facilitiesProvided;
          }

          return updatedTeamNeed;
        }

        // Return unchanged teamNeed for others
        return { ...teamNeed };
      });

      const Details = {
        id: freshProject.id,
        productionCompanyName: freshProject.productionCompanyName,
        projectTitle: freshProject.projectTitle,
        country: freshProject.country,
        industries: freshProject.industries,
        dubbedCountry: freshProject.dubbedCountry,
        dubbedIndustries: freshProject.dubbedIndustries,
        platforms: freshProject.platforms,
        movieTypes: freshProject.movieTypes,
        themeMovieTypes: freshProject.themeMovieTypes,
        nationalShootLocations: freshProject.nationalShootLocations,
        interNationalShootLocations: freshProject.interNationalShootLocations,
        auditionFullAddress: freshProject.auditionFullAddress,
        locationWebsite: freshProject.locationWebsite,
        shootStartDate: projectFormData.shootStartDate || freshProject.shootStartDate,
        shootEndDate: projectFormData.shootEndDate || freshProject.shootEndDate,
        projectDescription: projectFormData.projectDescription || freshProject.projectDescription,
        companyId: freshProject.companyId,
        teamNeeds: teamNeeds, // This preserves ALL current objects
      };

      console.log('=== DEBUGGING INFO ===');
      console.log('Fresh project teamNeeds count:', freshProject.teamNeeds?.length);
      console.log('Updated teamNeeds count:', teamNeeds.length);
      console.log('Currently editing profession ID:', currentEditingProfession?.id);
      console.log(
        'TeamNeeds IDs:',
        teamNeeds.map(tn => ({ id: tn.id, profession: tn.professionName })),
      );

      const payload = new FormData();
      payload.append('auditionDetails', {
        name: 'auditionDetails',
        type: 'application/json',
        string: JSON.stringify(Details),
      });

      const response = await privateAPI.post('/audition/saveAuditions', payload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('✅ Upload successful:', response.data);
      Alert.alert('Success', 'Audition details saved successfully!');

      setCurrentEditingProfession(null);
      setProfessionFormData({});

      // Update with fresh data again
      const finalData = await AuditionServices.fetchAudtionPoststatus(id);
      setProjects(finalData);

      // 🔹 Navigate to ProjectDetailsForm after successful update
      navigation.navigate('AuditionRoot', {
        screen: 'BillSummary',
        params: {
          savedProjectId: freshProject.id,
          userId: userId,
        },
      });
    } catch (error) {
      console.error('❌ Upload failed:', error.response?.data || error.message);
      Alert.alert('Error', 'Save failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemove = async (teamNeedId, companyId) => {
    Alert.alert('Confirm Delete', 'Are you sure you want to remove this team need?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Yes, Remove',
        onPress: async () => {
          try {
            const userId = await getUserId();
            if (!userId) throw new Error('User ID not found in storage');
            setIsLoading(true);

            const res = await AuditionServices.deleteAuditionTeamNeed(
              teamNeedId,
              userId,
              companyId,
            );

            console.log('✅ Deleted successfully:', res);
            Alert.alert('Success', 'Role removed successfully!');

            // Refresh the data
            const data = await AuditionServices.fetchAudtionPoststatus(id);
            setProjects(data);

            // 🔹 UPDATE: Also update currentEditingProject with fresh data
            if (currentEditingProject) {
              const updatedProject = data.find(p => p.id === currentEditingProject.id);
              if (updatedProject) {
                setCurrentEditingProject(updatedProject);
                console.log('Updated currentEditingProject with fresh data after delete');
                console.log('New teamNeeds count:', updatedProject.teamNeeds?.length);
              }
            }
          } catch (error) {
            console.error('❌ Delete failed:', error);
            Alert.alert('Error', 'Failed to remove this role. Please try again.');
          } finally {
            setIsLoading(false);
          }
        },
      },
    ]);
  };

  // 🔹 Skeleton Loading Component
  const renderSkeleton = () => <SkeletonList />;

  // 🔹 Show skeleton while loading
  if (isDataLoading) {
    return renderSkeleton();
  }

  return (
    <SafeAreaProvider style={[styles.container, { backgroundColor }]}>
      {/* Top Search + Filter */}
      <View style={styles.searchFilterRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search..."
          placeholderTextColor="#999"
          value={searchText}
          onChangeText={setSearchText}
        />
        <TouchableOpacity style={styles.filterButton} onPress={() => setFilterVisible(true)}>
<<<<<<< Updated upstream
          <MaterialIcons name="filter-list" size={28} color={color} />
=======
          <MaterialIcons name="filter-list" size={28} color="#808080" />
>>>>>>> Stashed changes
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {projects &&
          projects
            .filter(project => {
              const matchesSearch = (project.projectTitle?.toLowerCase() || '').includes(
                searchText.toLowerCase(),
              );
              const matchesPayment = filterStatus
                ? (project.paymentStatus?.toLowerCase() || '') === filterStatus.toLowerCase()
                : true;
              return matchesSearch && matchesPayment;
            })
            .map(project => {
              const isExpanded = expandedProjects[project.id];
              const filteredProfessions = project.teamNeeds || [];
              // 🔹 Check if payment is successful to hide editing options
              const isPaymentSuccessful = project.paymentStatus === 'SUCCESS';

              return (
                <View key={project.id} style={{ marginTop: 10 }}>
                  {/* Project Header */}
                  <TouchableOpacity
                    style={styles.headerCard}
                    onPress={() => toggleProject(project.id)}
                    activeOpacity={0.8}
                  >
<<<<<<< Updated upstream
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                      <View style={{ flexDirection: 'column' }}>
                        <Text style={styles.projectTitle}>{project.projectTitle}</Text>
                        <Text style={styles.projectDescription}>{project.projectDescription}</Text>
                        <Text
                          style={[
                            styles.paymentStatus,
                            project.paymentStatus === 'SUCCESS'
                              ? { color: 'green' }
                              : project.paymentStatus === 'FAILED'
                                ? { color: 'red' }
                                : { color: 'orange' },
                          ]}
                        >
                          Status: {project.paymentStatus}
                        </Text>
                      </View>
                      <MaterialIcons
                        name={isExpanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                        size={28}
                        color={color}
                      />
=======
                    <View style={{ flex: 1 }}>
                      <Text style={styles.projectTitle}>{project.projectTitle}</Text>
                      <Text style={styles.projectDescription}>{project.projectDescription}</Text>
                      <Text
                        style={[
                          styles.paymentStatus,
                          project.paymentStatus === 'SUCCESS'
                            ? { color: 'green' }
                            : project.paymentStatus === 'FAILED'
                              ? { color: 'red' }
                              : { color: 'orange' },
                        ]}
                      >
                        Status: {project.paymentStatus}
                      </Text>
>>>>>>> Stashed changes
                    </View>
                  </TouchableOpacity>

                  {/* Expanded Section */}
                  {isExpanded && (
                    <View style={styles.expandedContent}>
                      {/* Project-level Editable Fields - Only show if payment is not successful */}
                      {!isPaymentSuccessful && (
                        <View style={styles.professionCard}>
                          <Text style={styles.sectionTitle}>Project Information</Text>

                          <View style={styles.row}>
                            <Text style={styles.label}>Shoot Start Date</Text>
                            <TextInput
                              style={styles.input}
                              placeholder="MM-DD-YYYY"
                              placeholderTextColor={'black'}
                              value={projectFormData.shootStartDate || ''}
                              onChangeText={val => handleProjectFieldChange('shootStartDate', val)}
                            />
                          </View>

                          <View style={styles.row}>
                            <Text style={styles.label}>Shoot End Date</Text>
                            <TextInput
                              style={styles.input}
                              placeholder="MM-DD-YYYY"
                              placeholderTextColor={'black'}
                              value={projectFormData.shootEndDate || ''}
                              onChangeText={val => handleProjectFieldChange('shootEndDate', val)}
                            />
                          </View>

                          <View style={styles.row}>
                            <Text style={styles.label}>Project Description</Text>
                            <TextInput
                              style={styles.input2}
                              placeholder="Project Description"
                              placeholderTextColor={'black'}
                              multiline
                              value={projectFormData.projectDescription || ''}
                              onChangeText={val =>
                                handleProjectFieldChange('projectDescription', val)
                              }
                            />
                          </View>
                        </View>
                      )}

                      {/* Profession Cards */}
                      {filteredProfessions.map(profession => (
                        <View key={profession.id} style={styles.professionCard}>
                          <View style={styles.professionInfo}>
                            <Text style={styles.professionLabel}>
                              Profession: {profession.professionName}
                            </Text>
                            <Text style={styles.professionLabel}>
                              Sub-Profession: {profession.subProfessionName}
                            </Text>
                            <Text style={styles.professionLabel}>
                              No of requirements: {profession.count}
                            </Text>

                            {/* <Text
                            style={[
                              styles.paymentStatus,
                              project.paymentStatus === "SUCCESS"
                                ? { color: "green" }
                                : project.paymentStatus === "FAILED"
                                  ? { color: "red" }
                                  : { color: "orange" },
                            ]}
                          >
                            Payment Status: {project.paymentStatus}
                          </Text> */}

                            {/* Show editing fields when this profession is being edited AND payment is not successful */}
                            {!isPaymentSuccessful &&
                              currentEditingProfession?.id === profession.id && (
                                <View style={styles.editingFields}>
                                  {profession.professionName?.toLowerCase() === 'actor' ? (
                                    <>
                                      <View style={styles.row}>
                                        <Text style={styles.label}>Character</Text>
                                        <TextInput
                                          style={styles.input}
                                          placeholder="Character Name"
                                          placeholderTextColor={'black'}
                                          value={professionFormData.characterName || ''}
                                          onChangeText={val =>
                                            handleProfessionFieldChange('characterName', val)
                                          }
                                        />
                                      </View>

                                      <View style={styles.row}>
                                        <Text style={styles.label}>Age From</Text>
                                        <TextInput
                                          style={styles.input}
                                          placeholder="Age From"
                                          placeholderTextColor={'black'}
                                          value={String(professionFormData.ageFrom || '')}
                                          onChangeText={val =>
                                            handleProfessionFieldChange('ageFrom', val)
                                          }
                                        />
                                      </View>

                                      <View style={styles.row}>
                                        <Text style={styles.label}>Age To</Text>
                                        <TextInput
                                          style={styles.input}
                                          placeholder="Age To"
                                          placeholderTextColor={'black'}
                                          value={String(professionFormData.ageTo || '')}
                                          onChangeText={val =>
                                            handleProfessionFieldChange('ageTo', val)
                                          }
                                        />
                                      </View>

                                      <View style={styles.row}>
                                        <Text style={styles.label}>Ethnicity</Text>
                                        <TextInput
                                          style={styles.input}
                                          placeholder="Ethnicity"
                                          placeholderTextColor={'black'}
                                          value={professionFormData.ethnicity || ''}
                                          onChangeText={val =>
                                            handleProfessionFieldChange('ethnicity', val)
                                          }
                                        />
                                      </View>

                                      <View style={styles.row}>
                                        <Text style={styles.label}>Height Min</Text>
                                        <TextInput
                                          style={styles.input}
                                          placeholder="Height Min"
                                          placeholderTextColor={'black'}
                                          value={String(professionFormData.heightMin || '')}
                                          onChangeText={val =>
                                            handleProfessionFieldChange('heightMin', val)
                                          }
                                        />
                                      </View>

                                      <View style={styles.row}>
                                        <Text style={styles.label}>Height Max</Text>
                                        <TextInput
                                          style={styles.input}
                                          placeholder="Height Max"
                                          placeholderTextColor={'black'}
                                          value={String(professionFormData.heightMax || '')}
                                          onChangeText={val =>
                                            handleProfessionFieldChange('heightMax', val)
                                          }
                                        />
                                      </View>

                                      <View style={styles.row}>
                                        <Text style={styles.label}>Body Type</Text>
                                        <TextInput
                                          style={styles.input}
                                          placeholder="Body Type"
                                          placeholderTextColor={'black'}
                                          value={professionFormData.bodyType || ''}
                                          onChangeText={val =>
                                            handleProfessionFieldChange('bodyType', val)
                                          }
                                        />
                                      </View>
                                    </>
                                  ) : null}

                                  {/* Common fields for all professions */}
                                  <View style={styles.row}>
                                    <Text style={styles.label}>Opportunity</Text>
                                    <TextInput
                                      style={styles.input}
                                      placeholder="Opportunity"
                                      placeholderTextColor={'black'}
                                      value={professionFormData.opportunity || ''}
                                      onChangeText={val =>
                                        handleProfessionFieldChange('opportunity', val)
                                      }
                                    />
                                  </View>

                                  <View style={styles.row}>
                                    <Text style={styles.label}>Experience (Years)</Text>
                                    <TextInput
                                      style={styles.input}
                                      placeholder="Experience (Years)"
                                      placeholderTextColor={'black'}
                                      value={String(professionFormData.experienceYears || '')}
                                      onChangeText={val =>
                                        handleProfessionFieldChange('experienceYears', val)
                                      }
                                    />
                                  </View>

                                  <View style={styles.row}>
                                    <Text style={styles.label}>Description</Text>
                                    <TextInput
                                      style={[
                                        styles.input1,
                                        {},
                                      ]}
                                      placeholder="Roles & Responsibilities"
                                      placeholderTextColor={'black'}
                                      multiline
                                      value={
                                        professionFormData.rolesResponsibilities?.join(', ') || ''
                                      }
                                      onChangeText={val =>
                                        handleProfessionFieldChange('rolesResponsibilities', [val])
                                      }
                                    />
                                  </View>

                                  <View style={styles.row}>
                                    <Text style={styles.label}>Salary</Text>
                                    <TextInput
                                      style={styles.input}
                                      placeholder="Salary"
                                      placeholderTextColor={'black'}
                                      value={String(professionFormData.salary || '')}
                                      onChangeText={val =>
                                        handleProfessionFieldChange('salary', val)
                                      }
                                    />
                                  </View>

                                  <View style={styles.row}>
                                    <Text style={styles.label}>Work Days</Text>
                                    <TextInput
                                      style={styles.input}
                                      placeholder="Days of Shoot"
                                      placeholderTextColor={'black'}
                                      value={String(professionFormData.workDays || '')}
                                      onChangeText={val =>
                                        handleProfessionFieldChange('workDays', val)
                                      }
                                    />
                                  </View>
                                </View>
                              )}
                          </View>

                          {/* Action buttons - Only show if payment is not successful */}
                          {!isPaymentSuccessful && (
                            <View style={styles.actionButtons}>
                              <TouchableOpacity
                                style={styles.editButton}
                                onPress={() => handleEdit(profession)}
                                activeOpacity={0.7}
                              >
                                <MaterialIcons name="edit" size={16} color="#456e99ff" />
                                <Text style={styles.editText}>
                                  {currentEditingProfession?.id === profession.id
                                    ? 'Cancel Edit'
                                    : 'Edit'}
                                </Text>
                              </TouchableOpacity>

                              <TouchableOpacity
                                style={styles.removeButton}
                                onPress={() => handleRemove(profession.id, project.companyId)}
                                activeOpacity={0.7}
                              >
                                <MaterialIcons name="close" size={16} color="#FF3B30" />
                                <Text style={styles.removeText}>Remove</Text>
                              </TouchableOpacity>
                            </View>
                          )}
                        </View>
                      ))}

                      {/* Save Button - Only show if payment is not successful */}
                      {!isPaymentSuccessful && (
                        <TouchableOpacity
                          style={[styles.saveButton, isLoading && styles.disabledButton]}
                          onPress={handleSave}
                          disabled={isLoading}
                          activeOpacity={0.7}
                        >
                          <Text style={styles.saveButtonText}>
                            {isLoading ? 'Saving...' : 'Save Changes'}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </View>
              );
            })}
      </ScrollView>

      {/* Filter Modal */}
      <Modal
        transparent
        visible={filterVisible}
        animationType="fade"
        onRequestClose={() => setFilterVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setFilterVisible(false)}>
          <View style={styles.modalOverlay} />
        </TouchableWithoutFeedback>
        <View style={styles.modalContent}>
          {['Success', 'Failed', 'Pending', 'Paynow', 'Expired'].map(status => (
            <TouchableOpacity
              key={status}
              style={styles.modalOption}
              onPress={() => handleFilterSelect(status)}
            >
              <Text style={styles.modalOptionText}>{status}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Modal>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
<<<<<<< Updated upstream
  container: { flex: 1 },
=======
  container: { flex: 1, },
>>>>>>> Stashed changes
  scrollView: { flex: 1, paddingHorizontal: 16 },
  searchFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  searchInput: {
    flex: 1,
    height: 45,
    backgroundColor: '#e9ecef',
    borderRadius: 25,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#333',
  },
  filterButton: { marginLeft: 12, padding: 6 },
  headerCard: {
    // backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,

    elevation: 4,
  },
  projectTitle: { fontSize: 20, fontWeight: '700' },
  projectDescription: { fontSize: 15, color: '#666', fontWeight: '400' },
  expandedContent: { paddingBottom: 20 },
  professionCard: {
    // backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 3,
  },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  professionInfo: { marginBottom: 16 },
  professionLabel: { fontSize: 16, marginBottom: 4, fontWeight: '500' },
  editingFields: { marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    flex: 1,
    justifyContent: 'center',
  },
  removeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    flex: 1,
    justifyContent: 'center',
  },
  editText: { color: '#007AFF', fontSize: 16, marginLeft: 6, fontWeight: '600' },
  removeText: { color: '#FF3B30', fontSize: 16, marginLeft: 6, fontWeight: '600' },
  saveButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 10,
    elevation: 2,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    paddingRight: 10,
  },
  input: {
    flex: 2,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    // color: 'black',
  },
  input1: {
    flex: 2,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    height: 60,
    textAlignVertical: 'top'
  },
  input2: {
    flex: 2,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    height: 80,
    textAlignVertical: 'top'
  },
  modalContent: {
    position: 'absolute',
    top: 70,
    right: 20,
    // backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 10,
    width: 150,
    elevation: 5,
  },
  modalOption: { paddingVertical: 12, paddingHorizontal: 16 },
  modalOptionText: { fontSize: 16, color: '#333' },
  paymentStatus: { fontSize: 16, fontWeight: '500' },
});

export default AuditionStatus;
