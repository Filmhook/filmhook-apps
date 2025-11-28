import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import AuditionListHeader from './AuditionListHeader';
import AuditionPostCard from './AuditionPostCard';
import { AuditionServices } from '../../../src/hooks/services';
import { useRoute } from '@react-navigation/native';

const AuditionCompanyProfile = () => {
  const [auditions, setAuditions] = useState([]);
  const [filteredAuditions, setFilteredAuditions] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);
  const route = useRoute();
  const { companyId, teamLeadId, professionId, companyLogo } = route.params;

  // Enhanced search function with priority sorting
  const filterAndSortAuditions = (auditions, searchText) => {
    if (!searchText.trim()) return auditions;

    const searchTerms = searchText
      .toLowerCase()
      .split(' ')
      .filter(term => term.length > 0);

    // First, filter auditions that have matching roles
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

    // Sort matching auditions by relevance (number of matching roles)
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

      return bMatches - aMatches; // Sort by most matches first
    });
  };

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
  }, []);

  // Apply search filtering with priority sorting
  useEffect(() => {
    const filtered = filterAndSortAuditions(auditions, searchText);
    setFilteredAuditions(filtered);
  }, [searchText, auditions]);

  if (loading) {
    return <ActivityIndicator size="large" style={{ marginTop: 20 }} />;
  }

  return (
    <View>
      <View style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
        <AuditionListHeader
          searchText={searchText}
          setSearchText={setSearchText}
          address={auditions[0]?.address || 'Location not specified'}
          color="#333"
        />
      </View>
      <AuditionPostCard data={filteredAuditions} companyLogo={companyLogo} />
    </View>
  );
};

export default AuditionCompanyProfile;
