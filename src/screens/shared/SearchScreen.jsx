import { Feather } from '@react-native-vector-icons/feather';
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import _ from 'lodash';
import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Keyboard,
  StyleSheet,
  TextInput
} from 'react-native';
import Modal from 'react-native-modal';
import {
  responsiveFontSize
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Text, TouchableOpacity, View } from '../../components/themed';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';
const getAvatarColor = (name = '') => {
  const colors = [
    '#f44336', '#e91e63', '#9c27b0', '#572f9c',
    '#6674c5', '#2196f3', '#03a9f4', '#00bcd4',
    '#009688', '#4caf50', '#8bc34a', '#cddc39',
    '#ffc107', '#ff9800', '#ff5722'
  ];

  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }

  return colors[sum % colors.length];
};

const getTextColor = (bgColor) => {
  const color = bgColor.replace('#', '');
  const r = parseInt(color.substring(0, 2), 16);
  const g = parseInt(color.substring(2, 4), 16);
  const b = parseInt(color.substring(4, 6), 16);
  const darken = (val) => Math.max(0, val - 80);

  return `rgb(${darken(r)}, ${darken(g)}, ${darken(b)})`;
};
const SearchScreen = () => {
  const [searchKey, setSearchKey] = useState('');
  const [results, setResults] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [showAllRecent, setShowAllRecent] = useState(false);
  const [userId, setUserId] = useState(null);
  const [imageErrors, setImageErrors] = useState({});
  const navigation = useNavigation();
  const { backgroundColor } = useContext(ThemeContext);
  const theme = useContext(ThemeContext)
  useEffect(() => {
    const loadUserIdAndFetchRecentSearches = async () => {
      try {
        const id = await getUserId();
        if (id) {
          setUserId(id);
          fetchRecentSearchesFromAPI(id);
        } else {
          console.warn('No userId found in AsyncStorage');
        }
      } catch (err) {
        console.error('Failed to load userId:', err);
      }
    };

    loadUserIdAndFetchRecentSearches();
  }, []);

  const fetchRecentSearchesFromAPI = async id => {
    try {
      const response = await privateAPI.get(`/api/user/recent/${id}`);
      console.log('Fresh API response:', response.data);
      setRecentSearches(response.data || []);
    } catch (error) {
      console.error('Error fetching recent search history from API:', error);
    }
  };
  const saveSearchToAPI = async searchedUserId => {
    if (!userId) return;
    console.log(userId, searchedUserId, "++++++++++++++++")
    try {
      await privateAPI.post(
        `/api/user/recent/search/save?userId=${userId}&searchedUserId=${searchedUserId}&source=search`);
      fetchRecentSearchesFromAPI(userId);
    } catch (error) {
      console.error('Error saving search to API:', error);
    }
  };
  const fetchData = useCallback(
    async query => {
      if (!query) {
        setResults([]);
        return;
      }
      try {
        const response = await privateAPI.get(
          `/user/getUserByName?name=${query}`
        );
        setResults(response.data.data);
      } catch (error) {
        console.log('Error fetching data:', error);
      }
    },
    []
  );

  const debouncedFetchData = useMemo(
    () => _.debounce(fetchData, 500),
    [fetchData]
  );

  useEffect(() => {
    if (searchKey.trim().length < 2) {
      setResults([]);
      return;
    }
    debouncedFetchData(searchKey);
  }, [searchKey, debouncedFetchData]);

  const isPinned = userId => {
    return recentSearches.some(user => user.userId === userId && user.pinProfile === true);
  };

  const addRecentSearch = item => {
    saveSearchToAPI(item.userId);
  };

  const handlePress = (userId, name, userType, adminReview, profilePicUrl) => {
    addRecentSearch({ userId, name, userType, adminReview, profilePicUrl });
    saveSearchToAPI(userId);
    fetchRecentSearchesFromAPI(userId);
    navigation.navigate('ProfileRoot', {
      userId,
      userName: name,
      CurrentUserType: userType,
      currentReview: adminReview,
      key: `profile-${userId}-${Date.now()}` 
    });
  };

  const handleBackPress = () => {
    navigation.goBack();
    Keyboard.dismiss();
  };

  const handleMoreOptions = item => {
    setSelectedItem(item);
    setModalVisible(true);
  };

  const handleDelete = async () => {
    try {
      await deleteTargetUserFromAPI(selectedItem.userId);
      fetchRecentSearchesFromAPI(userId);

      setModalVisible(false);
    } catch (error) {
      console.error('Error deleting selected user from search history:', error);
    }
  };

  const deleteAllSearchesFromAPI = async () => {
    if (!userId) return;
    try {
      await privateAPI.delete('/api/user/recent/deleteAll', {
        params: { userId },
      });
    } catch (error) {
      console.error('Error deleting all recent searches from API:', error);
    }
  };

  const deleteTargetUserFromAPI = async targetUserId => {
    if (!userId) return;
    try {
      await privateAPI.delete('/api/user/recent/delete', {
        params: {
          userId,
          targetUserId,
          source: 'search',
        },
      });
    } catch (error) {
      console.error('Error deleting target user from API:', error);
    }
  };

  const handleDeleteByX = async targetUserId => {
    try {
      await deleteTargetUserFromAPI(targetUserId);
      const updatedRecent = recentSearches.filter(user => user.userId !== targetUserId);
      setRecentSearches(updatedRecent);
    } catch (error) {
      console.error('Error deleting user from recent history:', error);
    }
  };

  const handleClearAll = async () => {
    try {
      await deleteAllSearchesFromAPI();
      fetchRecentSearchesFromAPI(userId);
    } catch (error) {
      console.error('Error clearing all search history:', error);
    }
  };

  const handleUnpin = async () => {
    if (!userId || !selectedItem) return;

    try {
      await privateAPI.post(
        '/api/user/recent/pin',
        {},
        {
          params: {
            userId,
            targetUserId: selectedItem.userId,
            source: 'search',
            pin: false,
          },
        },
      );
      fetchRecentSearchesFromAPI(userId);
    } catch (error) {
      console.error('Error unpinning user:', error);
    }

    setModalVisible(false);
  };

  const handlePin = async () => {
    if (!userId || !selectedItem) return;
    try {
      await privateAPI.post(
        '/api/user/recent/pin',
        {},
        {
          params: {
            userId,
            targetUserId: selectedItem.userId,
            source: 'search',
            pin: true,
          },
        },
      );
      fetchRecentSearchesFromAPI(userId);
    } catch (error) {
      console.error('Error pinning user:', error);
    }
    setModalVisible(false);
  };

  const renderItem = item => {
    const hasImageError = imageErrors[item.userId];
    const handleImageError = () => {
      setImageErrors(prev => ({ ...prev, [item.userId]: true }));
    };

    return (
      <View style={styles.item}>
        <TouchableOpacity
          onPress={() =>
            handlePress(item.userId, item.name, item.userType, item.adminReview, item.profilePicUrl)
          }
          style={styles.touchableOpacity}
        >
          <View style={styles.view}>
            {!hasImageError && item.profilePicUrl && item.profilePicUrl.trim() !== '' ? (
              <Image
                source={{ uri: item.profilePicUrl }}
                style={styles.profilePic}
                onError={handleImageError}
              />
            ) : (
              <View
                style={[
                  styles.profilePic,
                  {
                    backgroundColor: getAvatarColor(item.name),
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderWidth: 1,
                    borderColor: 'gray',
                    borderRadius: 5, // ✅ squar
                  },
                ]}
              >
                <Text
                  style={{
                    color: getTextColor(getAvatarColor(item.name)),
                    fontWeight: 'bold',
                    fontSize: 16,
                  }}
                >
                  {item.name ? item.name.charAt(0).toUpperCase() : '?'}
                </Text>
              </View>
            )}

            {item.userType === 'Industry User' && item.adminReview ? (
              <View style={styles.reviewBadge}>
             
                <MaterialIcons name="star" size={14} color="#FFD700" style={globals.mr_3} />
                   <Text style={styles.adminReview}>{item.adminReview.toFixed(1)}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.nameContainer}>
            <View style={styles.rowSpaceBetween}>
              <View>
                <Text style={styles.userName}>{item.name}</Text>
                <Text style={styles.userType}>{item.userType}</Text>
              </View>
              <View>
                {item.lastInteractionTime && (
                  <Text style={styles.timeText}>{item.lastInteractionTime}</Text>
                )}
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {showAllRecent ? (
          <TouchableOpacity onPress={() => handleDeleteByX(item.userId)}>
            <Feather name="x" size={20} color="red" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => handleMoreOptions(item)} style={globals.p_12}>
            <MaterialDesignIcons
              name={isPinned(item.userId) ? 'pin' : 'dots-vertical'}
              size={20}
              color={isPinned(item.userId) ? '#00A2E8' : 'gray'}
            />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const unifiedList = recentSearches;

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBackPress} style={{ top:5}}>
          <MaterialIcons name="arrow-back" size={26} color={theme.color} />
        </TouchableOpacity>

        <View style={[styles.searchContainer, { backgroundColor: theme.backgroundColorSecondary }]}>

          <MaterialIcons name="search" size={22} color="gray" />

       <TextInput
  style={[
    styles.searchInput,
    { color: theme.color } // ✅ dynamic color
  ]}
  placeholder="Search by Username..."
  placeholderTextColor="gray"
  value={searchKey}
  onChangeText={setSearchKey}
/>

          {searchKey.length > 0 && (
            <TouchableOpacity onPress={() => setSearchKey('')}>
              <MaterialIcons name="close" size={20} color="gray" />
            </TouchableOpacity>
          )}

        </View>
      </View>

      {(searchKey.trim() !== '' || unifiedList.length > 0) && (
        <View style={styles.recentHeader}>
          <Text style={styles.sectionTitle}>Recent History</Text>
          <TouchableOpacity onPress={() => setShowAllRecent(!showAllRecent)}>
            <Text style={styles.seeAll}>{showAllRecent ? 'Hide' : 'View all'}</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={
          searchKey.trim() === ''
            ? showAllRecent
              ? unifiedList
              : unifiedList.slice(0, 5)
            : results
        }
        keyExtractor={item => item.userId.toString()}
        renderItem={({ item }) => renderItem(item)}
      />

      {showAllRecent && searchKey.trim() === '' && unifiedList.length > 0 && (
        <TouchableOpacity style={styles.clearAllButton} onPress={handleClearAll}>
          <Text style={styles.clearAllText}>Clear All</Text>
        </TouchableOpacity>
      )}

      <Modal
        isVisible={modalVisible}
        onBackdropPress={() => setModalVisible(false)}
        onBackButtonPress={() => setModalVisible(false)}
        style={styles.modal}
      >
        <View style={styles.modalContent}>
          {isPinned(selectedItem?.userId) ? (
            <TouchableOpacity onPress={handleUnpin} style={styles.modalOption}>
              <MaterialIcons name="pin" size={18} color="#00A2E8" style={styles.modalIcon} />
              <Text style={styles.modalOptionText}>Unpin User Search</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={handlePin} style={styles.modalOption}>
              {/* <MaterialIcons name="push-pin" size={18} color="#00A2E8" style={styles.modalIcon} /> */}
              <Text style={styles.modalOptionText}>Pin Profile</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity onPress={handleDelete} style={styles.modalOption}>
            {/* <MaterialIcons name="trash-can" size={18} color="red" style={styles.modalIcon} /> */}
            <Text style={styles.modalOptionText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  nameContainer: { width: "80%" },
  modal: { justifyContent: 'flex-end', margin: 0 },
  view: { alignItems: 'center', marginRight: 10,   position: 'relative', },
  touchableOpacity: { flexDirection: 'row', width: "80%", alignItems: 'center' },
  container: { flex: 1, padding: 15 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '92%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 10,
    marginTop: 10,
    height: 45,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: 'black', // important
  },

  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    justifyContent: 'space-between',
  },

  profilePic: { width: 40, height: 40, borderRadius: 5, marginRight: 10 },
  userName: { fontSize: 16, fontWeight: 'bold' },
  sectionTitle: { fontWeight: 'bold', fontSize: responsiveFontSize(2) },
  seeAll: { color: '#00A2E8', fontSize: responsiveFontSize(1.8) },
  recentHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  clearAllButton: {
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: '#FF3333',
    paddingVertical: 10,
    borderRadius: 8,
  },

  clearAllText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  modalContent: {
    padding: 20,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomColor: '#ddd',
    borderBottomWidth: 1,
  },
  modalOptionText: { fontSize: 18, fontWeight: '600', marginLeft: 10 },
  modalIcon: { width: 22 },
  userType: { fontSize: 13, color: '#00A2E8', marginTop: 2 },

  reviewBadge: {
    position: 'absolute',        // 👈 NEW
  backgroundColor: '#545454',  // 👈 NEW
  paddingHorizontal: 2.5,
  borderEndEndRadius: 5,
  borderStartEndRadius: 5,
  bottom: -5,                  // 👈 move below image
  left: -1,
  zIndex: 10,

  flexDirection: 'row',
  alignItems: 'center',

  borderWidth: 0,  
  },
  adminReview: {
  fontSize: 12,
  textAlign:'center',
  color: '#fff',       // 👈 NEW (white text)
  fontWeight: '600',
  paddingHorizontal: 2,
  },
  rowSpaceBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  timeText: {
    fontSize: 14,
  }
});
export default SearchScreen;


