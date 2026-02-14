import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet } from 'react-native';
import { Pressable, Text, TouchableOpacity, View } from '../components/themed';
import { Images } from '../constants/assetsImports';
import { AuditionServices } from '../hooks/services';
import globals from '../styles/globalStyles';
import { ThemeContext } from '../theme/ThemeProvider';
import { getUserId } from '../utils/utils';

const EmptyContainer = () => {
  return (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>Sorry, nothing to show here!</Text>
    </View>
  )
}

const AuditionList = ({ fetchData, header }) => {
  const navigation = useNavigation();
  const [auditionDetails, setAuditionDetails] = useState([]);
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [likedItems, setLikedItems] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [processingLikes, setProcessingLikes] = useState({}); // Track ongoing requests

  const theme = useContext(ThemeContext);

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
    // Prevent multiple clicks if already processing
    if (processingLikes[teamNeedId]) {
      return;
    }

    try {
      setProcessingLikes(prev => ({ ...prev, [teamNeedId]: true }));

      // Optimistically update UI
      setLikedItems(prev => ({
        ...prev,
        [teamNeedId]: !prev[teamNeedId],
      }));

      const result = await AuditionServices.toggleLike(teamNeedId);
      console.log('Like toggled:', result);
    } catch (error) {
      console.error('Failed to toggle like:', error);

      // Revert on error
      setLikedItems(prev => ({
        ...prev,
        [teamNeedId]: !prev[teamNeedId],
      }));
    } finally {
      setProcessingLikes(prev => ({ ...prev, [teamNeedId]: false }));
    }
  };
  function formatDateDDMMYYY(expiryTime) {
    if (!expiryTime) return '';
    const str = expiryTime.toString();
    if (str.includes('-') || str.includes('/')) {
      const sep = str.includes('-') ? '-' : '/';
      const parts = str.split(sep);
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    if (str.length === 8) {
      return `${str.slice(6, 8)}-${str.slice(4, 6)}-${str.slice(0, 4)}`;
    }
    return str;
  }
  console.log('🧾 FlatList data:', auditionDetails);

  return (
    <View style={globals.flex_1}>
      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#00a2e8" />
          <Text style={styles.loaderText}>Loading auditions...</Text>
        </View>
      ) : (
        <FlatList
          data={auditionDetails || []}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          renderItem={({ item, index }) => (
            <View style={[styles.container, { backgroundColor: theme.backgroundColorSecondary }]}>
              <View style={styles.customNotch} />
              <Pressable
                style={[styles.auditionPostContainer, { backgroundColor: theme.backgroundColorSecondary }]}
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
                <View style={styles.contentContainer} themed={false}>
                  <Text style={styles.profileInfo}>
                    Posted by Fh Id: {item.profilePictureFilesOutput?.[0]?.filmHookCode}{' '}
                  </Text>
                  <View style={styles.postedDateContainer} themed={false}>
                    <Text>
                      Posted on: {formatDateDDMMYYY(item.teamNeeds?.[0]?.createdDate?.split('T')[0])}
                    </Text>
                  </View>
                  <Text style={styles.companyName}>
                    {item.productionCompanyName}
                  </Text>
                  <Text style={styles.rolesCount}>
                    No. of Roles Needed :{' '}
                    {item.teamNeeds?.reduce((sum, role) => sum + (role.count || 0), 0)}
                  </Text>
                  {item.nationalShootLocations?.length > 0 && (
                    <Text style={styles.locationsText}>
                      National Shoot Locations: {item.nationalShootLocations.join(', ')}
                    </Text>
                  )}
                  {item.interNationalShootLocations?.length > 0 && (
                    <Text style={styles.locationsText}>
                      International Shoot Locations: {item.interNationalShootLocations.join(', ')}
                    </Text>
                  )}
                  <Text style={styles.shootDate}>
                    Date of Shooting: {formatDateDDMMYYY(item.shootStartDate)} to{' '}
                    {formatDateDDMMYYY(item.shootEndDate)}
                  </Text>
                  <View style={styles.industryContainer} themed={false}>
                    <Text style={styles.industryText}>
                      Industry : {item.industries?.join(', ')}
                    </Text>
                  </View>

                  <View style={styles.movieTypes} themed={false}>
                    <Text>Movie: {item.movieTypes?.join(', ')}</Text>
                  </View>
                  {item.teamNeeds?.map((role, i) => (
                    <View key={i} style={styles.opportunityContainer} themed={false}>
                      <Text>
                        <Text style={styles.opportunityLabel}>Opportunity :</Text>
                        <Text style={styles.opportunityText}>{' '}{role.opportunity}</Text>
                      </Text>
                    </View>
                  ))}
                  <View style={styles.descriptionContainer} themed={false}>
                    <Text>
                      <Text style={styles.descriptionLabel}>Description :{' '}</Text>
                      <Text
                        style={styles.descriptionText}
                        numberOfLines={expandedIndex === index ? undefined : 3}
                        ellipsizeMode="tail"
                      >
                        {item.projectDescription}
                      </Text>
                    </Text>

                    {item.projectDescription?.length > 100 && (
                      <TouchableOpacity onPress={() => toggleExpand(index)}>
                        <Text style={styles.readMoreText}>
                          {expandedIndex === index ? 'Read less' : 'Read more'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>

                <View style={styles.actionsContainer} themed={false}>
                  <View style={styles.row} themed={false}>
                    <TouchableOpacity
                      onPress={() => {
                        if (item.teamNeeds?.length > 0) {
                          handleToggleLike(item.teamNeeds[0].id);
                        } else {
                          console.warn('No teamNeedId found for this item');
                        }
                      }}
                      disabled={processingLikes[item.teamNeeds?.[0]?.id]}
                    >
                      <MaterialDesignIcons
                        name={likedItems[item.teamNeeds?.[0]?.id] ? 'heart' : 'heart-outline'}
                        size={26}
                        color="#E91E63"
                        style={processingLikes[item.teamNeeds?.[0]?.id] && { opacity: 0.5 }}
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
                      themed={false}
                    >
                      <Image source={Images.sharelight} style={styles.icon} />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.logoContainer} themed={false}>
                    <Image
                      source={
                        item?.logoFiles?.[0]?.filePath
                          ? { uri: item.logoFiles[0].filePath }
                          : Images.Caves
                      }
                      style={styles.logoImage}
                      resizeMode="cover"
                    />
                  </View>
                  <View style={styles.companyLogoContainer}>
                    <View style={styles.sponsoredIcon} themed={false}>
                      <Image source={Images.outlineTick} style={styles.sponsoredIcon} />
                    </View>
                    <Text style={styles.sponsoredText}>Sponsored</Text>
                  </View>
                </View>
              </Pressable>
            </View>
          )}
          ListEmptyComponent={EmptyContainer}
          ListHeaderComponent={header || null}
        />
      )}
    </View>
  );
};
export default AuditionList;

const styles = StyleSheet.create({
  emptyText: { fontSize: 16 },
  emptyContainer: { alignItems: 'center', marginTop: 50, flex: 1 },
  container: { marginTop: 10, position: 'relative', marginBottom: 10 },
  auditionPostContainer: {
    width: '100%',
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
    left: 0,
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
  contentContainer: {
    width: '80%',
  },
  profileInfo: {
    // For "Posted by Fh Id" text container
  },
  postedDateContainer: {},
  companyName: {
    fontSize: 24,
    fontWeight: '600',
  },
  rolesCount: {
    marginBottom: 8,
  },
  locationsText: {
    marginBottom: 8,
  },
  shootDate: {
    marginBottom: 8,
  },
  industryContainer: {
    marginBottom: 8,
  },
  industryText: {
    fontSize: 16,
    fontWeight: 600,
  },
  movieTypes: {
    marginBottom: 8,
  },
  opportunityContainer: {
    marginBottom: 8,
  },
  opportunityLabel: {},
  opportunityText: {
    fontSize: 16,
    fontWeight: '600',
  },
  descriptionContainer: {},
  descriptionLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  descriptionText: {
    fontSize: 14,
    lineHeight: 20,
  },
  readMoreText: {
    color: '#00A2E8',
    marginTop: 4,
    fontWeight: '600',
  },
  actionsContainer: {
    width: '20%',
  },
  logoContainer: {
    width: 70,
    height: 70,
    marginBottom: 8,
    borderRadius: 4,
  },
  logoImage: {
    width: '100%',
    height: '100%',
    borderRadius: 4,
  },
  sponsoredIcon: {
    width: 15,
    height: 15,
  },
  sponsoredText: {
    fontSize: 9,
    color: 'white',
  },

});
