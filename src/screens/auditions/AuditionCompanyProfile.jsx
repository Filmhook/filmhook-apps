import { useRoute } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { AuditionServices } from '../../../src/hooks/services';
import { View } from '../../components/themed';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getCurrentAddress } from '../../utils/utils';
import AuditionListHeader from './AuditionListHeader';
import AuditionPostCard from './AuditionPostCard';

const AuditionCompanyProfile = () => {
  const [auditions, setAuditions] = useState([]);
  const [filteredAuditions, setFilteredAuditions] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);
  const [address, setAddress] = useState(null);
  const route = useRoute();
  const theme = useContext(ThemeContext);
  const { companyId, teamLeadId, professionId, companyLogo } = route.params;
  const filterAndSortAuditions = (auditions, searchText) => {
    if (!searchText.trim()) return auditions;

    const searchTerms = searchText
      .toLowerCase()
      .split(' ')
      .filter(term => term.length > 0);
    const matchingAuditions = auditions.filter(audition => {
      return audition.teamNeeds?.some(role => {
        const searchableFields = [
          role.professionName,
          role.subProfessionName,
          `${role.professionName} - ${role.subProfessionName}`,
        ].filter(Boolean);

        const combinedText = searchableFields.join(' ').toLowerCase();
        return searchTerms.every(term => combinedText.includes(term));
      });
    });

    return matchingAuditions.sort((a, b) => {
      const aMatches =
        a.teamNeeds?.filter(role => {
          const searchableFields = [
            role.professionName,
            role.subProfessionName,
            `${role.professionName} - ${role.subProfessionName}`,
          ].filter(Boolean);

          const combinedText = searchableFields.join(' ').toLowerCase();
          return searchTerms.every(term => combinedText.includes(term));
        }).length || 0;

      const bMatches =
        b.teamNeeds?.filter(role => {
          const searchableFields = [
            role.professionName,
            role.subProfessionName,
            `${role.professionName} - ${role.subProfessionName}`,
          ].filter(Boolean);

          const combinedText = searchableFields.join(' ').toLowerCase();
          return searchTerms.every(term => combinedText.includes(term));
        }).length || 0;

      return bMatches - aMatches;
    });
  };

  useEffect(() => {
    const loadAddress = async () => {
      try {
        const addr = await getCurrentAddress();
        if (addr) setAddress(addr);
      } catch (error) {
        console.log('getCurrentAddress error:', error);
      }
    };
    loadAddress();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await AuditionServices.fetchAuditionsByCompany(
          companyId,
          teamLeadId,
          professionId,
        );
        setAuditions(response);
        setFilteredAuditions(response);
      } catch (error) {
        console.error('Error fetching company auditions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [companyId, professionId, teamLeadId]);

  useEffect(() => {
    const filtered = filterAndSortAuditions(auditions, searchText);
    setFilteredAuditions(filtered);
  }, [searchText, auditions]);

  if (loading) {
    return <ActivityIndicator size="large" style={globals.mt_15} />;
  }

  return (
    <View style={styles.container} >
      <AuditionListHeader
        searchText={searchText}
        setSearchText={setSearchText}
        address={address}
        color={theme.color}
      />

      <AuditionPostCard data={filteredAuditions} companyLogo={companyLogo} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingVertical: 10 },

})

export default AuditionCompanyProfile;
