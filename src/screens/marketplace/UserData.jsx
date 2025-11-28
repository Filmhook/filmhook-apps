import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Alert,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import privateAPI from '../../api/privateAPI';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import FastImage from '@d11/react-native-fast-image';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from '../../../src/constants/assetsImports';

const UserData = ({ route }) => {
  const { selectedIndIds, selectedIds, selectedProfessionId, platfornId, selectedSubProfession } =
    route.params;
  console.log(
    'check',
    selectedIndIds,
    selectedIds,
    selectedProfessionId,
    platfornId,
    selectedSubProfession,
  );

  const { backgroundColor, color } = useContext(ThemeContext);
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState([]);
  const [expandedCategories, setExpandedCategories] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredData, setFilteredData] = useState([]);
  const [loginUserId, setLoginedUserId] = useState();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const loginUserId = await AsyncStorage.getItem('id');
        setLoginedUserId(loginUserId);

        const response = await privateAPI.post('user/getFinalUserList', {
          industryIds: selectedIndIds,
          platformId: platfornId,
          professionIds: selectedProfessionId,
          subProfessionIds: selectedSubProfession,
        });

        const jsonData = response.data;
        if (jsonData.status === 1 && jsonData.data) {
          const categories = Object.keys(jsonData.data);
          setUserData(
            categories.map(category => ({
              category,
              data: jsonData.data[category],
            })),
          );
        } else if (jsonData.status === -1) {
          Alert.alert('Message', jsonData.message || 'User(s) not found for all criteria...');
        } else {
          console.log('Error fetching user data');
        }
      } catch (error) {
        console.log('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedIndIds, platfornId, selectedProfessionId, selectedSubProfession]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredData(userData);
    } else {
      const filtered = userData
        .map(categoryItem => {
          const filteredUsers = categoryItem.data.filter(user =>
            user.name.toLowerCase().includes(searchQuery.toLowerCase()),
          );

          const categoryMatch = categoryItem.category
            .toLowerCase()
            .includes(searchQuery.toLowerCase());

          if (categoryMatch || filteredUsers.length > 0) {
            return {
              ...categoryItem,
              data: filteredUsers.length > 0 ? filteredUsers : categoryItem.data,
            };
          }
          return null;
        })
        .filter(Boolean);

      setFilteredData(filtered);
    }
  }, [searchQuery, userData]);

  return (
    <View style={[styles.container, { backgroundColor }]}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color="gray" style={{ marginHorizontal: 10 }} />
        <TextInput
          style={styles.searchBar}
          placeholder="Search by name..."
          placeholderTextColor="gray"
          value={searchQuery}
          onChangeText={text => setSearchQuery(text)}
        />
        <Icon name="filter" size={22} color="gray" style={{ marginHorizontal: 10 }} />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#6200EE" style={{ marginTop: 100 }} />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {filteredData.map(({ category, data }) => (
            <View key={category} style={styles.categoryContainer}>
              {/* Header */}
              <View style={styles.headerRow}>
                <Text style={styles.categoryTitle}>{category}</Text>
                {/* <TouchableOpacity>
                  <Text style={styles.viewAll}>View all</Text>
                </TouchableOpacity> */}
              </View>

              {/* Grid */}
              <FlatList
                data={data}
                numColumns={2}
                keyExtractor={item => item.userId?.toString()}
                scrollEnabled={false}
                contentContainerStyle={styles.gridContainer}
                renderItem={({ item: user }) => (
                  <TouchableOpacity
                    key={user.userId}
                    onPress={() =>
                      navigation.navigate('ProfileRoot', {
                        userId: user.userId,
                        userName: user.userName,
                        currentReview: user.adminReview,
                        CurrentUserType: user.userType,
                        CurrentProfile: user.userProfilePic,
                      })
                    }
                    style={styles.card}
                  >
                    {/* Background Watermark */}
                    <Image source={Images.app_logo} style={styles.watermark} />

                    {/* Profile */}
                    <Image
                      source={
                        user.userProfilePic
                          ? { uri: user.userProfilePic }
                          : require('../../Assets/Userprofile_And_Fonts/Filmhook_UserProfileNew.png')
                      }
                      style={styles.profileImage}
                    />

                    {/* Rating - now placed below the profile pic */}
                    <View style={styles.ratingBoxInline}>
                      <Text style={styles.ratingTextInline}>
                        {parseFloat(user.adminReview || 0).toFixed(1)}
                      </Text>
                      <Text style={styles.starInline}>★</Text>
                    </View>

                    {/* Online Dot (keeps top-right of card) */}
                    {user?.userOnlineStatus && <View style={styles.onlineDot} />}

                    {/* Name */}
                    <Text style={styles.name}>{user.name}</Text>

                    {/* Info */}
                    <View style={styles.infoSection}>
                      <View style={styles.infoRow}>
                        <FastImage source={Images.ExperienceNew} style={styles.icon} />
                        <Text style={styles.infoText}>{user.experience || 'N/A'} Years Exp.</Text>
                      </View>

                      <View style={styles.infoRow}>
                        <FastImage
                          source={Images.movies_icon_removebg_preview}
                          style={styles.icon}
                        />
                        <Text style={styles.infoText}>{user.moviesCount || 0} Movies</Text>
                      </View>

                      <View style={styles.infoRow}>
                        <FastImage source={Images.BookingNew} style={styles.icon} />
                        <Text style={styles.infoText}>{user.dob || '—'}</Text>
                      </View>

                      {/* Conditional NetWorth / Salary */}
                      <View style={styles.infoRow}>
                        <FastImage
                          source={
                            ['CO-PRODUCER', 'PRODUCER', 'ASSOCIATE PRODUCER', 'FINANCIER'].includes(
                              category,
                            )
                              ? Images.movies_icon_removebg_preview
                              : Images.Salary
                          }
                          style={styles.icon}
                        />
                        <Text style={styles.infoText}>
                          {['CO-PRODUCER', 'PRODUCER', 'ASSOCIATE PRODUCER', 'FINANCIER'].includes(
                            category,
                          )
                            ? `${user.netWorth || 'N/A'} Net Worth`
                            : `${user.dailySalary || 'N/A'} Salary`}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                )}
              />
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

export default UserData;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E9E9E9',
    borderRadius: 10,
    margin: 15,
    paddingHorizontal: 5,
  },
  searchBar: {
    flex: 1,
    height: 40,
    color: 'black',
    fontSize: 16,
  },
  categoryContainer: {
    marginBottom: 25,
    paddingHorizontal: 10,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    alignItems: 'center',
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  viewAll: {
    fontSize: 14,
    color: '#007BFF',
    fontWeight: '500',
  },
  gridContainer: {
    justifyContent: 'center',
  },
  card: {
    flex: 1 / 2,
    backgroundColor: '#f9f9f9',
    margin: 5,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    position: 'relative',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 1, height: 1 },
  },
  watermark: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0.05,
    resizeMode: 'contain',
  },
  profileImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginTop: 10,
  },
  ratingBoxInline: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'black',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    bottom: 5,
  },
  ratingTextInline: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
  },
  starInline: {
    color: '#FFD700',
    fontSize: 12,
    marginLeft: 4,
  },
  onlineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#00FF00',
    position: 'absolute',
    top: 12,
    left: 12,
  },
  name: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 4,
    textAlign: 'center',
  },
  infoSection: {
    marginTop: 2,
    width: '100%',
    paddingHorizontal: 25,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 3,
  },
  icon: {
    width: 15,
    height: 15,
    resizeMode: 'contain',
    marginRight: 8,
  },
  infoText: {
    fontSize: 11,
    color: '#000',
    fontWeight: '500',
  },
});
