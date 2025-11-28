// components/AuditionList.js
import React, { useEffect, useState } from 'react';
import { FlatList, View, Image, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Images } from '../constants/assetsImports';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { TouchableOpacity } from 'react-native';
import { AuditionServices } from '../hooks/services';
import { Share, Linking } from 'react-native';
import { formatDate, formatDateToDDMMYYY, getUserId } from '../utils/utils';
import { useNavigation } from '@react-navigation/native';

const AuditionList = ({ fetchData, header }) => {
  const navigation = useNavigation();
  const [auditionDetails, setAuditionDetails] = useState([]);
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [likedItems, setLikedItems] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const data = await fetchData();
        const initialLikedState = {};
        if (Array.isArray(data)) {
          data.forEach(item => {
            item.teamNeeds?.forEach(role => {
              initialLikedState[role.id] = role.liked || false;
            });
          });
          setLikedItems(initialLikedState);
          setAuditionDetails(data);
        } else {
          setLikedItems({});
          setAuditionDetails([]);
        }
      } catch (error) {
        console.error('Error loading data:', error);
        setLikedItems({});
        setAuditionDetails([]);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [fetchData]);

  const toggleExpand = index => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  const handleToggleLike = async teamNeedId => {
    try {
      const result = await AuditionServices.toggleLike(teamNeedId);
      console.log('Like toggled:', result);

      setLikedItems(prev => ({
        ...prev,
        [teamNeedId]: !prev[teamNeedId],
      }));
    } catch (error) {
      console.error('Failed to toggle like:', error);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchData();

        // Initialize liked state based on API response
        const initialLikedState = {};
        data.forEach(item => {
          item.teamNeeds?.forEach(role => {
            initialLikedState[role.id] = role.liked || false;
          });
        });

        setLikedItems(initialLikedState);
        setAuditionDetails(data);
      } catch (error) {
        console.error(error);
      }
    };
    loadData();
  }, [fetchData]);

  function formatDateDDMMYYY(expiryTime) {
    if (!expiryTime) return '';

    const str = expiryTime.toString();

    // Handle YYYY-MM-DD or YYYY/MM/DD
    if (str.includes('-') || str.includes('/')) {
      const sep = str.includes('-') ? '-' : '/';
      const parts = str.split(sep);
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }

    // Handle YYYYMMDD format
    if (str.length === 8) {
      return `${str.slice(6, 8)}-${str.slice(4, 6)}-${str.slice(0, 4)}`;
    }

    return str;
  }

  return isLoading ? (
    <View style={styles.loaderContainer}>
      <ActivityIndicator size="large" color="#00a2e8" />
      <Text style={styles.loaderText}>Loading auditions...</Text>
    </View>
  ) : (
    <FlatList
      data={auditionDetails || []}
      keyExtractor={(item, index) => index.toString()}
      renderItem={({ item, index }) => (
        <View
          style={{ paddingHorizontal: 16, marginTop: 10, position: 'relative', marginBottom: 10 }}
        >
          <View style={styles.customNotch} />

          <TouchableOpacity
            activeOpacity={1}
            style={styles.auditionPostContainer}
            onPress={async () => {
              const teamNeed = item.teamNeeds?.[0];
              if (teamNeed) {
                try {
                  const userId = await getUserId();
                  if (userId) {
                    const res = await AuditionServices.addView(userId, teamNeed.id);
                    console.log('View logged:', res);
                    navigation.navigate('AuditionCompanyProfile', {
                      companyId: item.companyId,
                      teamLeadId: teamNeed.id,
                      professionId: teamNeed.professionId,
                      companyLogo: item.logoFiles?.[0]?.filePath,
                    });
                  } else {
                    console.warn('No userId found in storage');
                  }
                } catch (error) {
                  console.error('Failed to log view:', error);
                }
              }
            }}
          >
            <View style={{ width: '80%' }}>
              <Text style={{ color: 'black' }}>
                Posted by Fh Id: {item.profilePictureFilesOutput?.[0]?.filmHookCode}{' '}
              </Text>
              <View>
                <Text style={{ color: 'black' }}>
                  Posted on: {formatDateDDMMYYY(item.teamNeeds?.[0]?.createdDate?.split('T')[0])}
                </Text>
              </View>
              <Text style={{ color: 'black', fontSize: 24, fontWeight: '600' }}>
                {item.productionCompanyName}
              </Text>
              <Text style={{ marginBottom: 8, color: 'black' }}>
                No. of Roles Needed :{' '}
                {item.teamNeeds?.reduce((sum, role) => sum + (role.count || 0), 0)}
              </Text>
              {item.nationalShootLocations?.length > 0 && (
                <Text style={{ marginBottom: 8, color: 'black' }}>
                  National Shoot Locations: {item.nationalShootLocations.join(', ')}
                </Text>
              )}
              {item.interNationalShootLocations?.length > 0 && (
                <Text style={{ marginBottom: 8, color: 'black' }}>
                  International Shoot Locations: {item.interNationalShootLocations.join(', ')}
                </Text>
              )}
              <Text style={{ marginBottom: 8, color: 'black' }}>
                Date of Shooting: {formatDateDDMMYYY(item.shootStartDate)} to{' '}
                {formatDateDDMMYYY(item.shootEndDate)}
              </Text>
              <View style={{ marginBottom: 8, color: 'black' }}>
                <Text style={{ color: 'black' }}>
                  Industry :{' '}
                  <Text style={{ fontSize: 16, fontWeight: 600 }}>
                    {item.industries?.join(', ')}
                  </Text>
                </Text>
              </View>

              <View>
                <Text style={{ color: 'black', marginBottom: 8 }}>
                  Movie: {item.movieTypes?.join(', ')}
                </Text>
              </View>
              {item.teamNeeds?.map((role, i) => (
                <View key={i}>
                  <Text style={{ marginBottom: 8 }}>
                    <Text style={{ color: 'black' }}>Opportunity :</Text>
                    <Text style={{ color: 'black', fontSize: 16, fontWeight: '600' }}>
                      {' '}
                      {role.opportunity}
                    </Text>
                  </Text>
                </View>
              ))}
              <View>
                <Text>
                  <Text style={{ color: 'black', fontSize: 15, fontWeight: '500' }}>
                    Description :{' '}
                  </Text>
                  <Text
                    style={{ color: 'black', fontSize: 14, lineHeight: 20 }}
                    numberOfLines={expandedIndex === index ? undefined : 3}
                    ellipsizeMode="tail"
                  >
                    {item.projectDescription}
                  </Text>
                </Text>

                {item.projectDescription?.length > 100 && (
                  <TouchableOpacity onPress={() => toggleExpand(index)}>
                    <Text style={{ color: '#00A2E8', marginTop: 4, fontWeight: '600' }}>
                      {expandedIndex === index ? 'Read less' : 'Read more'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <View style={{ width: '20%' }}>
              <View style={styles.row}>
                <TouchableOpacity
                  onPress={() => {
                    if (item.teamNeeds?.length > 0) {
                      handleToggleLike(item.teamNeeds[0].id);
                    } else {
                      console.warn('No teamNeedId found for this item');
                    }
                  }}
                >
                  <Icon
                    name={likedItems[item.teamNeeds?.[0]?.id] ? 'heart' : 'heart-outline'}
                    size={26}
                    color="#E91E63"
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    const teamNeed = item.teamNeeds?.[0];
                    if (teamNeed) {
                      AuditionServices.onSharePress(
                        item.companyId,
                        teamNeed.id,
                        teamNeed.professionId,
                      );
                    } else {
                      console.warn('No teamNeed found for this audition');
                    }
                  }}
                >
                  <Image source={Images.sharelight} style={styles.icon} />
                </TouchableOpacity>
              </View>

              <View style={{ width: 60, height: 60, marginBottom: 8, borderRadius: 4 }}>
                <Image
                  source={
                    item?.logoFiles?.[0]?.filePath
                      ? { uri: item.logoFiles[0].filePath }
                      : Images.Caves
                  }
                  style={{ width: '100%', height: '100%', borderRadius: 4 }}
                  resizeMode="cover"
                />
              </View>
              <View style={styles.companyLogoContainer}>
                <View style={{ width: 15, height: 15 }}>
                  <Image source={Images.outlineTick} style={{ width: '100%', height: '100%' }} />
                </View>
                <Text style={{ fontSize: 9, color: 'white' }}>Sponsored</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>
      )}
      ListEmptyComponent={() => (
        <View style={{ alignItems: 'center', marginTop: 50 }}>
          <Text style={{ color: 'gray', fontSize: 16 }}>Sorry, nothing to show here!</Text>
        </View>
      )}
      ListHeaderComponent={header || null}
    />
  );
};
export default AuditionList;

const styles = StyleSheet.create({
  auditionPostContainer: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 10,
    borderWidth: 3,
    borderRadius: 10,
    borderColor: '#03a9f4',
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  customNotch: {
    position: 'absolute',
    width: '100%',
    height: 30,
    top: -10,
    left: 16,
    backgroundColor: '#00daff',
    borderRadius: 10,
    borderColor: '#03a9f4',
    borderWidth: 3,
  },
  companyLogoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00a2e8',
    paddingHorizontal: 1,
    paddingVertical: 0.5,
    borderRadius: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginBottom: 10,
  },
  icon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 12,
    fontSize: 16,
    color: '#00a2e8',
    fontWeight: '500',
  },
});
