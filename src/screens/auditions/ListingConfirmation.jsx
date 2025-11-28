import { Image, StyleSheet, Text, Touchable, View } from 'react-native';
import React from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Images } from '../../../src/constants/assetsImports';
import { ScrollView } from 'react-native-gesture-handler';
import { TouchableOpacity } from 'react-native';

const ListingConfirmation = () => {
  const route = useRoute();
  const {
    selectedCountry,
    selectedCountry2,
    industries,
    industries2,
    isDubbed,
    selectedPlatform,
    roles,
    companyId,
    companyName,
  } = route.params || {};

  const navigation = useNavigation();

  // Add this configuration at the top of your component
  const PROFESSION_FIELD_CONFIG = {
    ACTOR: {
      role: 'role',
      count: 'count',
      characterName: 'characterName',
      gender: 'gender',
      ageFrom: 'minAge',
      ageTo: 'maxAge',
      ethnicity: 'ethnicity',
      heightMin: 'minHeight',
      heightMax: 'maxHeight',
      bodyType: 'bodyType',
      regionalDemonyms: 'regionalDescription',
      opportunity: 'opportunity',
      experienceYears: 'experienceYears',
      rolesResponsibilities: 'rolesDescription',
      salary: 'salaryAmount',
      salaryType: 'salaryPeriod',
      paymentMode: 'paymentMode',
      workDays: 'workingDays',
      facilitiesProvided: 'facilities',
      subProfessionId: 'subProfessionId',
      professionId: 'professionId',
    },
    DIRECTOR: {
      role: 'role',
      count: 'count',
      opportunity: 'opportunity',
      rolesResponsibilities: 'rolesDescription',
      salary: 'salaryAmount',
      salaryType: 'salaryPeriod',
      paymentMode: 'paymentMode',
      workDays: 'workingDays',
      facilitiesProvided: 'facilities',
      subProfessionId: 'subProfessionId',
      professionId: 'professionId',
    },
    // Add more professions as needed
    CINEMATOGRAPHER: {
      role: 'role',
      count: 'count',
      experienceYears: 'experienceYears',
      rolesResponsibilities: 'rolesDescription',
      salary: 'salaryAmount',
      salaryType: 'salaryPeriod',
      paymentMode: 'paymentMode',
      workDays: 'workingDays',
      facilitiesProvided: 'facilities',
      subProfessionId: 'subProfessionId',
      professionId: 'professionId',
    },
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View>
        <Text style={styles.title}>You're listing:</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
          <Image
            source={Images.listingIcon}
            style={{ width: 100, height: 100, resizeMode: 'contain' }}
          />
        </View>
        <Text style={styles.title2}>
          Specified fully by listing of selected country and Mulitple Industries listed below:
        </Text>

        <View>
          <View style={styles.boxContainer}>
            <Text style={styles.label}>Primary Country</Text>
            <Image source={{ uri: selectedCountry.filePath }} style={{ width: 40, height: 40 }} />
            <Text style={styles.boxTitle}>{selectedCountry ? selectedCountry.name : 'None'}</Text>
          </View>
          <View>
            {industries && industries.length > 0 ? (
              industries.map((ind, idx) => (
                <View style={styles.boxContainer} key={idx}>
                  <Text style={styles.label}>Primary Industry</Text>
                  <Image source={{ uri: ind.iconFilePath }} style={{ width: 40, height: 40 }} />
                  <Text style={styles.boxTitle} key={idx}>
                    {ind.industryName}
                  </Text>
                </View>
              ))
            ) : (
              <Text>None</Text>
            )}
          </View>
          {isDubbed && (
            <>
              <View style={styles.boxContainer}>
                <Text style={styles.label}>Dubbed Country</Text>
                <Image
                  source={{ uri: selectedCountry2 ? selectedCountry2.filePath : null }}
                  style={{ width: 40, height: 40 }}
                />
                <Text style={styles.boxTitle}>
                  {' '}
                  {selectedCountry2 ? selectedCountry2.name : 'None'}
                </Text>
              </View>
              <View>
                {industries2 && industries2.length > 0 ? (
                  industries2.map((ind, idx) => (
                    <View style={styles.boxContainer} key={idx}>
                      <Text style={styles.label}>Dubbed Industry</Text>
                      <Image source={{ uri: ind.iconFilePath }} style={{ width: 40, height: 40 }} />
                      <Text style={styles.boxTitle} key={idx}>
                        {ind.industryName}
                      </Text>
                    </View>
                  ))
                ) : (
                  <Text>None</Text>
                )}
              </View>
            </>
          )}

          <View style={styles.boxContainer}>
            <Text style={styles.label}>Platform</Text>
            <Image
              source={{ uri: selectedPlatform ? selectedPlatform.iconFilePath : null }}
              style={{ width: 40, height: 40 }}
            />
            <Text style={styles.boxTitle}>
              {' '}
              {selectedPlatform ? selectedPlatform.platformName : 'None'}
            </Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={{
          backgroundColor: '#00a2e8',
          padding: 16,
          borderRadius: 8,
          marginTop: 20,
          width: '100%',
        }}
        onPress={() => {
          navigation.navigate('ProjectDetailsForm', {
            roles,
            selectedCountry,
            selectedCountry2,
            industries,
            industries2,
            isDubbed,
            selectedPlatform,
            companyId,
            companyName,
          });
          console.log(companyName, '0999999');
        }}
      >
        <Text style={{ color: '#fff', fontSize: 16, fontWeight: 'bold', textAlign: 'center' }}>
          Next
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default ListingConfirmation;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
    color: '#000',
  },
  title2: {
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 16,
    textAlign: 'justify',
    color: '#000',
  },
  boxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 2,
    padding: 12,
    borderRadius: 8,
    gap: 10,
    position: 'relative',
  },
  boxTitle: { fontSize: 20, fontWeight: 'bold', color: 'black' },
  label: {
    position: 'absolute',
    top: -10,
    left: 10,
    backgroundColor: 'white',
    paddingHorizontal: 6,
    fontSize: 12,
    color: 'black',
  },
});
