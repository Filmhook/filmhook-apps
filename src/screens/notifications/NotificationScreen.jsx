import Feather from '@react-native-vector-icons/feather';
import FontAwesome from '@react-native-vector-icons/fontawesome';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import React, { useCallback, useContext, useState } from 'react';
import {
  Alert,
  Image,
  StyleSheet,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import privateAPI from '../../api/privateAPI';
import { SkeletonList } from '../../components/SkeletonLoader';
import { FlatList, ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { NOTIFICATION_PAGE_SIZE } from '../../constants/constants';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from './../../constants/assetsImports';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import {
  responsiveHeight
} from 'react-native-responsive-dimensions';

import { BackHandler } from 'react-native';


const tabs = ['All', 'Unread', 'Industry User', 'Public User'];
const getAvatarColor = (name = '') => {
  const colors = ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#6674c5', '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50', '#8bc34a', '#cddc39', '#ffc107', '#ff9800', '#ff5722'];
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
const getNotificationIcon = type => {
  switch (type?.toLowerCase()) {
    case 'tagged':
    case 'mention':
      return {
        library: 'feather',
        name: 'at-sign',
        backgroundColor: '#D1C4E9',
        color: '#7E57C2',
      };

    case 'follow':
      return {  library: 'material', name: 'person-add-alt-1', backgroundColor: '#C8E6C9', color: '#388E3C' };

    case 'like':
      return { name: 'heart', backgroundColor: '#FFCDD2', color: '#E53935' };
    case 'comment':
    case 'commentlike':
    case 'post_comment':
    case 'comment_reply':
      return { name: 'comment-dots', backgroundColor: '#BBDEFB', color: '#1E88E5' };
    case 'rating':
      return { name: 'star', backgroundColor: '#FFE082', color: '#FBC02D' };

    case 'offer':
      return { name: 'handshake', backgroundColor: '#FFE0B2', color: '#FB8C00' };

    case 'action':
      return { name: 'exclamation-circle', backgroundColor: '#F8BBD0', color: '#C2185B' };

    case 'live':
      return { library: 'feather', name: 'video', backgroundColor: '#F48FB1', color: '#AD1457' };
    case 'post_report':
      return { name: 'times-circle', backgroundColor: '#FFCDD2', color: '#D32F2F', };
    case 'report_confirmation':
      return { name: 'check-circle', backgroundColor: '#C8E6C9', color: '#2E7D32' };

    default:
      return { name: 'bell', backgroundColor: '#E0E0E0', color: '#000' };
  }
};

const NotificationItem = ({
  item,
  onDelete,
  onPress,
  onSelect,
  multiSelectMode,
  selectedItems,
  swipeableRefs,
}) => {
  const rowRef = React.useRef(null);

  React.useEffect(() => {
    if (rowRef.current) {
      swipeableRefs.current[item.id] = rowRef.current;
    }

    return () => {
      delete swipeableRefs.current[item.id];
    };
  }, [item.id]);

  const isSelected = selectedItems.includes(item.id);

  const rightActions = () => (
    <TouchableOpacity style={styles.deleteButton} onPress={() => onDelete(item.id)}>
      <FontAwesome5 name="trash-alt" size={18} color="white" />
    </TouchableOpacity>
  );

  const isReportConfirmation = item?.type === 'report_confirmation';
  const isFilmHook =
    item.senderName?.toLowerCase() === 'film-hook';

  const hasImage =
    item.avatar &&
    item.avatar.trim() !== '' &&
    item.avatar !== 'null';

  const bgColor = getAvatarColor(item.senderName);
  const theme = useContext(ThemeContext);
  return (
    <Swipeable
      ref={rowRef}
      enabled={!multiSelectMode}
      friction={1.2}
      overshootRight={false}
      rightThreshold={30}

      onSwipeableWillOpen={() => {
        if (multiSelectMode) return;
        Object.values(swipeableRefs.current).forEach(ref => {
          if (
            ref &&
            ref !== rowRef.current &&
            typeof ref.close === 'function'
          ) {
            ref.close();
          }
        });
      }}

      renderRightActions={!multiSelectMode ? rightActions : undefined}
    >
      <TouchableOpacity
        onPress={() => {
          multiSelectMode ? onSelect(item.id) : onPress(item.inAppNotificationId);
        }}
        onLongPress={() => onSelect(item.id)}
        activeOpacity={0.8}
        style={[
          styles.notificationItem, { backgroundColor: theme.backgroundColorSecondary },
          isSelected && styles.selectedItem
        ]}
      >
        <View themed={false} style={styles.notificationWrapper}>
          <View themed={false} style={styles.rowWrapper}>
            <View themed={false} style={styles.rowCenter}>
              {item?.type?.toLowerCase() === 'post_report' ? (
                <View themed={false} style={styles.reportIconWrapper}>
                  <FontAwesome name='warning' size={20} color='#D32F2F' />
                </View>
              ) : (
                <>
                  <View style={styles.avatar}>
                    {isFilmHook ? (
                      <Image source={Images.FH_logos} style={styles.avatarImage} />
                    ) : hasImage ? (
                      <Image source={{ uri: item.avatar }} style={styles.avatarImage} />
                    ) : (
                      <View style={[styles.initialAvatar, { backgroundColor: bgColor }]}>
                        <Text style={[styles.initialText, { color: getTextColor(bgColor) }]}>
                          {item.senderName?.charAt(0)?.toUpperCase() || '?'}
                        </Text>
                      </View>
                    )}

                    {/* ⭐ ADD THIS BLOCK */}
                    {!isReportConfirmation &&
                      item.category === 'Industry User' &&
                      item.adminReview != null && (
                        <View style={styles.ratingContent}>
                       <FontAwesome name="star" size={9} color="#FFD700" style={{ marginRight: -4}} />
                          <Text style={styles.ratingOverlayText}>
                            {item.adminReview.toFixed(1)}
                          </Text>

                        </View>
                      )}
                  </View>
                  {!isReportConfirmation && item.senderName2 ? (
                    <Image
                      source={
                        item.avatar2 && item.avatar2.trim() !== ''
                          ? { uri: item.avatar2 }
                          : Images.profile3d
                      }
                      style={[styles.avatar, styles.avatarOverlay]}
                    />
                  ) : null}
                </>
              )}
            </View>

            {/* Small icon badge */}
            {getNotificationIcon(item.type) && (() => {
              const icon = getNotificationIcon(item.type);

              return (
                <View
                  style={[
                    styles.iconBadge,
                    { backgroundColor: icon.backgroundColor },
                  ]}
                >
               {icon.library === 'feather' ? (
  <Feather name={icon.name} size={10} color={icon.color} />
) : icon.library === 'material' ? (
  <MaterialIcons name={icon.name} size={10} color={icon.color} />
) : (
  <FontAwesome5 name={icon.name} size={10} color={icon.color} solid />
)}
                </View>
              );
            })()}

          </View>


        </View>

        {/* Notification text */}
        <View themed={false} style={styles.notificationTextContainer}>
          <View themed={false} style={styles.textRow}>
            {/* 🧩 Hide senderName for REPORT_CONFIRMATION */}
            {item?.type?.toLowerCase() !== 'post_report' && !isReportConfirmation && (
              <Text style={styles.userName}>
                {item.senderName}
                {item.senderName2 ? ` and ${item.senderName2}` : ''}
              </Text>
            )}
            <Text style={styles.notificationText}>
              {item.message}
            </Text>
          </View>

          <View themed={false} style={styles.metaRow}>
            <Text style={styles.timeText}>{item.time}</Text>
            {item.unread && <View style={styles.unreadDot} />}
          </View>
        </View>

        {multiSelectMode && (
          <FontAwesome5
            name={isSelected ? 'check-circle' : 'circle'}
            size={18}
            color={isSelected ? '#00A2E8' : '#ccc'}
            style={styles.selectionIcon}
          />
        )}
      </TouchableOpacity>
    </Swipeable>
  );
};

export default function NotificationScreen() {
  const [activeTab, setActiveTab] = useState('All');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const swipeableRefs = React.useRef({});

  const route = useRoute();
  const refreshUnseen = route.params?.refreshUnseen;

  const [data, setData] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [multiSelectMode, setMultiSelectMode] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  const handleBackPress = () => {
    if (multiSelectMode) {
      setMultiSelectMode(false);
      setSelectedItems([]);
      return true; // ⛔ stop going back
    }
    return false; // ✅ allow normal back
  }


  const onRefresh = async () => {
    setRefreshing(true);
    await fetchNotifications(0, false);
    setRefreshing(false);
  };
  const theme = useContext(ThemeContext);
  const fetchNotifications = async (pageNum = 0, append = false) => {
    if (isLoading || !hasMore) return;

    try {
      setIsLoading(true);

      const res = await privateAPI.get(
        `/chat/getInAppNotification?page=${pageNum}&size=${NOTIFICATION_PAGE_SIZE}`,
      );
      const { status, data: responseData } = res.data;

      if (
        status === 1 &&
        responseData.notifications &&
        typeof responseData.notifications === 'object'
      ) {
        const allNotifications = Object.values(responseData.notifications).flat();

        const mapped = allNotifications.map(n => ({
          id: n.inAppNotificationId?.toString() || String(n.id),
          inAppNotificationId: n.inAppNotificationId,
          name: n.senderName || 'Unknown',
          senderName: n.senderName || '',
          senderName2: n.senderName2 || '',
          message: n.message,
          time: timeAgo(n.createdOn),
          avatar: n.profilePicUrl || '',
          avatar2: n.profilePicUrl2 || '',
          type: n.userType?.toLowerCase() || 'other',
          category: n.profession || 'Public User',
          unread: !n.isRead,
          adminReview: n.adminReview,
          postId: n.postId,
          Id: n.id,
        }));

        console.log(mapped, '/////////////////////////');

        setData(prev => (append ? [...prev, ...mapped] : mapped));
        setHasMore(responseData.currentPage + 1 < responseData.totalPages);
        setPage(responseData.currentPage + 1);
        setUnreadCount(responseData.unreadCount || 0);

      } else {
        console.warn('No notifications found.');
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error.response?.data || error.message);
      setHasMore(false);
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    if (multiSelectMode) {
      Object.values(swipeableRefs.current).forEach(ref => {
        if (ref && typeof ref.close === 'function') {
          ref.close();
        }
      });
    }
  }, [multiSelectMode]);
  useFocusEffect(
    useCallback(() => {
      // 🔥 Fetch notifications
      fetchNotifications();

      if (refreshUnseen) {
        refreshUnseen();
      }

      // 🔥 Handle back press
      const onBackPress = () => {
        if (multiSelectMode) {
          setMultiSelectMode(false);
          setSelectedItems([]);
          return true;
        }
        return false;
      };

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress
      );

      return () => subscription.remove();
    }, [multiSelectMode])
  );
  const timeAgo = timestamp => {
    const now = new Date();
    const past = new Date(timestamp);
    const diffInMs = now - past;

    const mins = Math.floor(diffInMs / (1000 * 60));

    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m`;

    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;

    const days = Math.floor(hrs / 24);
    return `${days}d`;
  };

  const markNotificationAsRead = async notificationId => {
    setData(prevData =>
      prevData.map(item =>
        item.id === String(notificationId) ? { ...item, unread: false } : item,
      ),
    );

    setUnreadCount(prevCount => {
      const notif = data.find(item => item.id === String(notificationId));
      if (notif && notif.unread) {
        return Math.max(prevCount - 1, 0);
      }
      return prevCount;
    });

    try {
      await privateAPI.post('/chat/updateInAppNotification', {
        inAppNotificationId: notificationId,
      });
    } catch (error) {
      console.error('Error updating notification:', error.response?.data || error.message);
    }
  };

  const onSelect = id => {
    setMultiSelectMode(true);

    setSelectedItems(prev => {
      if (prev.includes(id)) {
        const next = prev.filter(i => i !== id);
        if (next.length === 0) setMultiSelectMode(false);
        return next;
      } else {
        return [...prev, id];
      }
    });
  };

  const handleDelete = id => {
    const item = data.find(n => n.id === id);
    if (!item) return;

    Alert.alert('Delete', 'Are you sure you want to delete this notification?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            const response = await privateAPI.delete('/notifications/deleteSelected', {
              data: {
                receiverIds: [item.inAppNotificationId],
              },
            });
            console.log('Single delete response:', response.data);
            Toast.show({
              type: 'success',
              text1: 'Notification deleted',
            });
            setData(prev => prev.filter(n => n.id !== id));
            if (item.unread) {
              setUnreadCount(prev => (prev > 0 ? prev - 1 : 0));
            }
          } catch (error) {
            console.error('Error deleting notification:', error.response?.data || error.message);
          }
        },
      },
    ]);
  };

  const deleteSelectedNotifications = async () => {
    const idsToDelete = data
      .filter(item => selectedItems.includes(item.id))
      .map(item => item.inAppNotificationId);

    if (idsToDelete.length === 0) return;

    Alert.alert(
      'Delete Notifications',
      `Are you sure you want to delete ${idsToDelete.length} notification(s)?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              const response = await privateAPI.delete('/notifications/deleteSelected', {
                data: {
                  receiverIds: idsToDelete,
                },
              });
              console.log('Multi delete response:', response.data);

              setData(prev => prev.filter(item => !selectedItems.includes(item.id)));
              const unreadDeleted = data.filter(
                item => selectedItems.includes(item.id) && item.unread,
              ).length;

              setUnreadCount(prev => Math.max(prev - unreadDeleted, 0));
              setSelectedItems([]);
              setMultiSelectMode(false);
              Toast.show({
                type: 'success',
                text1: 'Selected notifications deleted',
              });
            } catch (error) {
              console.error('Error deleting notifications:', error.response?.data || error.message);
            }
          },
        },
      ],
    );
  };

  const handleNotificationPress = async (notificationId, item) => {
    await markNotificationAsRead(notificationId);

    const type = item.type?.toLowerCase();

    console.log('Notification Type:', type);
    console.log('Full Item:', item);

    const commentTypes = ['comment', 'commentlike', 'post_comment', 'comment_reply'];

    switch (type) {
      case 'comment':
      case 'commentlike':
      case 'post_comment':
      case 'like':
      case 'post_report':
      case 'report_confirmation':
      case 'comment_reply':
        navigation.navigate('TaggedPost', {
          PostId: item.postId,
          notificationtype: item.type,
          openComments: commentTypes.includes(type), // ✅ true for comment-related types, false for like/post_report/report_confirmation
        });
        break;

      case 'tagged':
        navigation.navigate('TaggedPost', {
          PostId: item.postId,
          notificationtype: item.type,
          openComments: false,
        });
        break;

      case 'follow':
        navigation.navigate('UserProfileScreen', { userId: item.senderId });
        break;

      case 'audition':
        navigation.navigate('AuditionDetailScreen', { auditionId: item.auditionId });
        break;

      case 'live':
        try {
          const response = await privateAPI.get(`/live/${item.Id}`);
          if (response?.data?.status === 1) {
            const hostLiveInfo = response.data.data;
            navigation.navigate('GoLiveAudience', { item: hostLiveInfo });
          } else {
            console.warn('Live session not found.');
          }
        } catch (error) {
          console.error('Error fetching live details:', error);
        }
        break;

      case 'shooting_location_expiry':
        try {
          const res = await privateAPI.get(`/api/shooting-location/${item.Id}/property`);
          if (res?.data) {
            navigation.navigate('ShootingLocationCardFullView', {
              locationDetails: res.data,
            });
          } else {
            console.warn('Shooting location not found.');
          }
        } catch (err) {
          console.error('Error fetching shooting location details:', err);
        }
        break;

      case 'promotion_expiry':
        try {
          const res = await privateAPI.get(`/user/post/${item.postId}`);
          if (res?.data?.status === 1 && res.data.data) {
            const postData = res.data.data;
            navigation.navigate('Home', {
              screen: 'Selectyourgoal',
              params: {
                promote: postData.postId,
                imageUrls: postData.postFiles?.[0]?.filePath || null,
                id: postData.userId,
                description: postData.description,
              },
            });
          } else {
            console.warn('Post not found.');
          }
        } catch (err) {
          console.error('Error fetching post for promotion expiry:', err);
        }
        break;

      default:
        navigation.navigate('NotificationDetailScreen', {
          notificationId: item.inAppNotificationId,
        });
    }
  };

  const filteredByTab =
    activeTab === 'All'
      ? data
      : activeTab === 'Unread'
        ? data.filter(n => n.unread)
        : activeTab === 'Industry User'
          ? data.filter(n => n.category === 'Industry User')
          : activeTab === 'Public User'
            ? data.filter(n => n.category === 'Public User')
            : data;

  const filtered = filteredByTab.filter(n =>
    n.senderName.toLowerCase().includes(searchText.toLowerCase()),
  );

  const renderSkeletonLoader = () => {
    return <SkeletonList count={10} />;
  };


  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
      <View style={styles.header}>
        <View style={styles.headerBarRow}>

          {!searchOpen ? (
            <>
              {/* 🔙 Back Button (optional) */}
              <TouchableOpacity
                onPress={() => {
                  if (multiSelectMode) {
                    setMultiSelectMode(false);
                    setSelectedItems([]);
                  } else {
                    navigation.goBack();
                  }
                }}
              >
                <MaterialIcons name="arrow-back" size={26} color={theme.color} />
              </TouchableOpacity>

              {/* Title */}
              <Text style={styles.headerLabel}>Notifications</Text>

              {/* 🔍 Search Icon */}
              <TouchableOpacity onPress={() => setSearchOpen(true)}>
                <MaterialIcons name="search" size={28} color="#03a9f4" />
              </TouchableOpacity>
            </>
          ) : (
            <View style={[styles.searchContainerFull, { backgroundColor: theme.backgroundColorSecondary }]}>

              <MaterialIcons name="search" size={20} color="#999" />

              <TextInput
                style={[styles.searchInput, { color: theme.color }]}
                placeholder="Search by username..."
                placeholderTextColor="#999"
                value={searchText}
                onChangeText={setSearchText}
                autoFocus
              />

              <TouchableOpacity
                onPress={() => {
                  setSearchOpen(false);
                  setSearchText('');
                }}
              >
                <MaterialIcons name="close" size={22} color="#999" />
              </TouchableOpacity>

            </View>
          )}

        </View>
      </View>
      <View style={{ height: 50 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContent}
        >
          {tabs.map(tab => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={styles.tabButton}
            >
              <View style={styles.tabContainer}>
 <View style={styles.tabRow}>
                <Text
                  style={[
                    styles.tabText,
                    activeTab === tab && styles.activeTabText
                  ]}
                >
                  {tab}
                </Text>
 {tab === 'Unread' && unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
                </View>
                
                   )}
                   </View>
                {/* 🔥 UNDERLINE */}
                {activeTab === tab && <View style={styles.underline} />}

              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}

        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <NotificationItem
            item={item}
            onDelete={handleDelete}
            onPress={() => handleNotificationPress(item.inAppNotificationId, item)}
            onSelect={onSelect}
            multiSelectMode={multiSelectMode}
            selectedItems={selectedItems}
            swipeableRefs={swipeableRefs}
          />
        )}
        refreshing={refreshing}
        onRefresh={onRefresh}
        onEndReached={() => fetchNotifications(page, true)}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyStateContainer}>
              <Text style={styles.emptyStateText}>No notifications yet.</Text>
            </View>
          ) : (
            renderSkeletonLoader()
          )
        }
        contentContainerStyle={styles.listContent}
      />
      {multiSelectMode && (
        <View style={styles.bulkActionRow}>
          <TouchableOpacity
            style={[styles.actionButton, styles.selectAllButton]}
            onPress={() => {
              const allIds = data.map(item => item.id);
              setSelectedItems(allIds);
            }}
          >
            <Text style={styles.actionButtonText}>Select All</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButtonaction]}
            onPress={deleteSelectedNotifications}
          >
            <Text style={styles.actionButtonText}>
              Delete Selected ({selectedItems.length})
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    paddingTop: 14,
    //  paddingHorizontal: 16,
  },
  header: {
    marginBottom: responsiveHeight(3),
    alignItems: 'center',
    justifyContent: 'center',
    padding: 5,
  },

  headerBarRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerLabel: {
    fontSize: 22,
    fontWeight: 'bold',
    flex: 1,
    marginLeft: 10,
  },

  searchContainerFull: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 45,
  },

  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  tabsRow: {
    flexGrow: 0,
    flexShrink: 0,
    maxHeight: 42,
    marginBottom: 10,
    paddingHorizontal: 20,
  },
  tabRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  tabButton: {
    paddingHorizontal: 12,
    alignItems: 'center',
  },

  tabContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  tabRow: {
  flexDirection: 'row',
  alignItems: 'center',
},

  tabsContent: {
    // flexGrow: 1,
    flexDirection: 'row',   // 🔥 KEY LINE
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  tabText: {
    fontSize: 16,
    color: '#777',
    fontWeight: '900',
  },

  activeTabText: {
    color: '#00A2E8',
    fontWeight: '900',
  },

  underline: {
    marginTop: 4,
    height: 2,
    alignSelf: 'center',   // 🔥 centers under text
    width: 40,          // 🔥 not too small
    paddingHorizontal: 10, // 🔥 grows with text feel
    backgroundColor: '#00A2E8',
    borderRadius: 2,
  },
  notificationItem: {
    width: '100%',
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',

    marginVertical: 3,
    paddingVertical: 7,
    paddingHorizontal: 10,

    // 🔥 smooth soft shadow (like your image)
    shadowColor: '#101010',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#fff',
    overflow: 'hidden', // 🔥 MUST
    zIndex: 2,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },

  initialAvatar: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  initialText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  avatarOverlay: {
    position: 'absolute',
    left: 10,
    zIndex: 1,
    top: -15,
  },
  notificationTextContainer: {
    flex: 1,
  },
  textRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  notificationText: {
    fontSize: 14,
    writingDirection: 'ltr'
  },
  userName: {
    fontSize: 14,
    fontWeight: 'bold',
    writingDirection: 'rtl'
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  timeText: {
    fontSize: 12,
  },
  selectionIcon: {
    marginLeft: 10,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#00A2E8',
    marginLeft: 8,
  },


  ratingContent: {
  position: 'absolute',
  paddingHorizontal: 3,   // 👈 reduce a bit
  borderEndEndRadius: 5,
  borderStartEndRadius: 5,
  backgroundColor: '#545454',
  bottom: 0,
  right: 0,
  zIndex: 10,
  flexDirection: 'row',
  alignItems: 'center',
  },

  ratingOverlayText: {
      fontSize: 9.5,        // 👈 slightly smaller
  color: '#fff',
  fontWeight: '600',
  marginLeft: 5, 
  },
  deleteButton: {
    backgroundColor: 'red',
    justifyContent: 'center',
    alignItems: 'center',
    width: 60,
    marginVertical: 3,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
  },
  iconBadge: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'white',
    zIndex: 4,
  },
  unreadBadge: {
    backgroundColor: 'red',
    marginLeft: 6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  unreadBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  // selectedItem: {
  //   backgroundColor: '#cc0d0d',
  // },
  notificationWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },

  rowWrapper: {
    position: 'relative',
    flexDirection: 'row',
    marginRight: 12,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reportIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFCDD2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: 10,
    paddingBottom: 10,
    // flexGrow: 1,
  },
  bulkActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  actionButton: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },

  selectAllButton: {
    backgroundColor: '#00A2E8',
    marginRight: 5,
  },

  deleteButtonaction: {
    backgroundColor: 'red',
    marginLeft: 5,
  },

  actionButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  emptyStateContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  emptyStateText: {
    color: '#666',
    fontSize: 14,
  },
  
});
