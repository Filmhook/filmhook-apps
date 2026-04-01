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
const tabs = ['All', 'Unread', 'Industry User', 'Public User'];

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
      return { name: 'user-plus', backgroundColor: '#C8E6C9', color: '#388E3C' };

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
}) => {
  const isSelected = selectedItems.includes(item.id);

  const rightActions = () => (
    <TouchableOpacity style={styles.deleteButton} onPress={() => onDelete(item.id)}>
      <FontAwesome5 name="trash-alt" size={18} color="white" />
    </TouchableOpacity>
  );

  const isReportConfirmation = item?.type === 'report_confirmation';
  const theme = useContext(ThemeContext);
  return (
    <Swipeable renderRightActions={!multiSelectMode ? rightActions : undefined}>
      <TouchableOpacity
        onPress={() => {
          multiSelectMode ? onSelect(item.id) : onPress(item.inAppNotificationId);
        }}
        onLongPress={() => onSelect(item.id)}
        activeOpacity={0.8}
        style={[
          styles.notificationItem,
          { borderColor: theme.borderColor },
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
                  <Image
                    source={
                      isReportConfirmation
                        ? Images.profile3d
                        : item.senderName === 'FIlm-hook'
                          ? Images.FH_logos
                          : item.avatar && item.avatar.trim() !== ''
                            ? { uri: item.avatar }
                            : Images.profile3d
                              ? Images.FH_logos
                              : item.avatar && item.avatar.trim() !== ''
                                ? { uri: item.avatar }
                                : Images.profile3d
                    }
                    style={styles.avatar}
                  />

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
                    <Feather
                      name={icon.name}
                      size={10}
                      color={icon.color}
                    />
                  ) : (
                    <FontAwesome5
                      name={icon.name}
                      size={10}
                      color={icon.color}
                      solid
                    />
                  )}
                </View>
              );
            })()}

          </View>

          {!isReportConfirmation &&
            item.type !== 'post_report' &&
            item.senderName !== 'FIlm-hook' &&
            !item.senderName2 &&
            item.category === 'Industry User' &&
            item.adminReview != null && (
              <View style={styles.ratingBadge}>
                <Text style={styles.ratingText}>{item.adminReview.toFixed(1)}</Text>
                <FontAwesome5 name="star" size={10} color="gold" style={styles.starIcon} />
              </View>
            )}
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

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();

      if (refreshUnseen) {
        refreshUnseen();
      }
    }, []),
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
    n.name.toLowerCase().includes(searchText.toLowerCase()),
  );

  const renderSkeletonLoader = () => {
    return <SkeletonList count={10} />;
  };


  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
      <View style={styles.searchContainer}>
        {searchOpen && (
          <TextInput
            style={styles.searchInput}
            placeholder="Search by username..."
            value={searchText}
            onChangeText={setSearchText}
            placeholderTextColor={'black'}
          />
        )}

        <TouchableOpacity onPress={() => setSearchOpen(!searchOpen)} style={styles.searchButton}>
          {/* <FontAwesome5 name="search" size={16} color="#fff" /> */}
          <Feather name='search' size={16} color="#fff" />
        </TouchableOpacity>
      </View>

      <Text style={styles.header}>Notifications</Text>
      <ScrollView
        themed={false}
        style={styles.tabsRow}
        horizontal
      >
        {tabs.map(tab => (
          <TouchableOpacity themed={false}
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tabButton, activeTab === tab && styles.activeTab]}
          >
            <View themed={false} style={styles.tabRow}>
              <Text themed={false} style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
              {tab === 'Unread' && unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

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
    paddingHorizontal: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    position: 'relative',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 10,
    color: 'black',
  },
  searchButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#00A2E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  tabsRow: {
    flexGrow: 0,
    flexShrink: 0,
    maxHeight: 42,
    marginBottom: 6,
  },
  tabRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  tabButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#e0e0e0',
    marginBottom: 6,
    height: 30
  },
  activeTab: {
    backgroundColor: '#00A2E8',
  },
  tabText: {
    fontSize: 11.5,
    color: '#333',
  },
  activeTabText: {
    fontWeight: 'bold',
    color: '#fff',
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 10,
    borderRadius: 6,
    // shadowColor: 'white',
    // shadowOffset: { width: 0, height: 1 },
    // shadowOpacity: 0.1,
    // shadowRadius: 3,
    // elevation: 2,
    borderWidth: 1,
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    borderWidth: 1,
    borderColor: '#fff',
    zIndex: 2,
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
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
    marginRight: 6,
  },
  ratingText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  starIcon: {
    marginLeft: 2,
  },
  deleteButton: {
    backgroundColor: 'red',
    justifyContent: 'center',
    alignItems: 'center',
    width: 60,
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
  selectedItem: {
    backgroundColor: '#a1a1a1',
  },
  notificationWrapper: {
    flexDirection: 'column',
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
    paddingBottom: 10,
    flex: 1,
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
