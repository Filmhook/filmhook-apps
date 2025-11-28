import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';

const Checkbox = ({ checked, onPress }) => (
  <TouchableOpacity style={styles.checkboxContainer} onPress={onPress}>
    <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
      {checked && <Text style={styles.checkmark}>✓</Text>}
    </View>
  </TouchableOpacity>
);

const RecruitmentRequirements = () => {
  const [publicUser, setPublicUser] = useState(true);
  const [industryUser, setIndustryUser] = useState(false);
  const [bothUsers, setBothUsers] = useState(false);

  const navigation = useNavigation();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>
        List your auditions and recruitment requirements. This platform ensures visibility among
        verified with any kind of industry professionals, helping production companies connect with
        the most suitable talent efficiently any time.
      </Text>

      <Text>
        Select the type of experienced users required to production project and start posting
        multiple casting calls or job roles to build the perfect creative team.
      </Text>
      {/* Public User Only Section */}
      <View style={styles.section}>
        <View style={styles.headerRow}>
          <Checkbox checked={publicUser} onPress={() => setPublicUser(!publicUser)} />
          <Text style={styles.headerText}>PUBLIC USER ONLY</Text>
        </View>
        <Text style={styles.descriptionText}>
          This section is for entry-level user with no prior experience in the relevant fields.
          These candidates are also known as "Freshers" or "Newcomers."
        </Text>
      </View>

      {/* Industry User Only Section */}
      <View style={styles.section}>
        <View style={styles.headerRow}>
          <Checkbox checked={industryUser} onPress={() => setIndustryUser(!industryUser)} />
          <Text style={styles.headerText}>INDUSTRY USER ONLY</Text>
        </View>
        <Text style={styles.descriptionText}>
          This section is for experienced professionals only or individuals with minimum experience
          in their respective fields, also known as "Experienced Professional Talents."
        </Text>
      </View>

      {/* Both Users Section */}
      <View style={styles.section}>
        <View style={styles.headerRow}>
          <Checkbox checked={bothUsers} onPress={() => setBothUsers(!bothUsers)} />
          <Text style={styles.headerText}>BOTH PUBLIC AND INDUSTRY USERS</Text>
        </View>
        <Text style={styles.descriptionText}>
          This section allows you to select both entry-level and experienced users. Entry-level
          candidates, also called 'Freshers' or 'Newcomers,' have no prior experience, while
          experienced professionals, or 'Professional Talents,' bring relevant industry expertise to
          the project needs.
        </Text>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
        <TouchableOpacity
          onPress={() => navigation.navigate('AuditionCart')}
          style={{
            backgroundColor: '#00a2e8',
            padding: 10,
            borderRadius: 8,
            width: '48%',
            alignItems: 'center',
          }}
        >
          <Text style={{ color: 'white', fontWeight: 'bold' }}>Prev</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.navigate('ChooseCountry')}
          style={{
            backgroundColor: '#00a2e8',
            padding: 10,
            borderRadius: 8,
            width: '48%',
            alignItems: 'center',
          }}
        >
          <Text style={{ color: 'white', fontWeight: 'bold' }}>Next</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#000',
    textAlign: 'justify',
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    marginTop: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  checkboxContainer: {
    marginRight: 12,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#2196F3',
    borderRadius: 4,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  headerText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
    flex: 1,
  },
  descriptionText: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginLeft: 32, // Aligns with the text after checkbox
  },
});

export default RecruitmentRequirements;
