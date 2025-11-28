import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
  TextInput,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { FontAwesome5 } from '@react-native-vector-icons/fontawesome5';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import privateAPI from '../api/privateAPI';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { useCallback } from 'react';
import { Images } from '../../src/constants/assetsImports';
import { useNavigation } from '@react-navigation/native';
import { channel } from 'diagnostics_channel';
import { NOTIFICATION_PAGE_SIZE } from '../../src/constants/constants';
import { SkeletonList } from '../../src/components/SkeletonLoader';
const tabs = ['All', 'Unread', 'Industry User', 'Public User'];

const getNotificationIcon = type => {
  switch (type?.toLowerCase()) {
    case 'tagged':
    case 'mention':
      return { name: 'at', backgroundColor: '#D1C4E9', color: '#7E57C2' };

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
      return { name: 'video', backgroundColor: '#F48FB1', color: '#AD1457' };
    case 'post_report':
      return { name: 'exclamation-triangle', backgroundColor: '#FFCDD2', color: '#D32F2F' };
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
      <Icon name="trash" size={18} color="white" />
    </TouchableOpacity>
  );

  const isReportConfirmation = item?.type === 'report_confirmation';

  return (
    <Swipeable renderRightActions={!multiSelectMode ? rightActions : undefined}>
      <TouchableOpacity
        onPress={() => {
          multiSelectMode ? onSelect(item.id) : onPress(item.inAppNotificationId);
        }}
        onLongPress={() => onSelect(item.id)}
        activeOpacity={0.8}
        style={[styles.notificationItem, isSelected && styles.selectedItem]}
      >
        <View style={{ flexDirection: 'column' }}>
          <View style={{ position: 'relative', flexDirection: 'row', marginRight: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {/* 🧩 Case 1: Report type */}
              {item?.type?.toLowerCase() === 'post_report' ? (
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: '#FFCDD2',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon name="exclamation-triangle" size={20} color="#D32F2F" />
                </View>
              ) : (
                // 🧩 Case 2: Normal notification avatar
                <>
                  <Image
                    source={
                      isReportConfirmation
                        ? Images.profile3d // ✅ Default profile for REPORT_CONFIRMATION
                        : item.senderName === 'FIlm-hook'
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
            {getNotificationIcon(item.type) && (
              <View
                style={[
                  styles.iconBadge,
                  { backgroundColor: getNotificationIcon(item.type).backgroundColor },
                ]}
              >
                <Icon
                  name={getNotificationIcon(item.type).name}
                  size={10}
                  color={getNotificationIcon(item.type).color}
                />
              </View>
            )}
          </View>

          {/* ⭐ Rating badge - hide for REPORT_CONFIRMATION */}
          {!isReportConfirmation &&
            item.type !== 'post_report' &&
            item.senderName !== 'FIlm-hook' &&
            !item.senderName2 &&
            item.category === 'Industry User' &&
            item.adminReview != null && (
              <View style={styles.ratingBadge}>
                <Text style={styles.ratingText}>{item.adminReview.toFixed(1)}</Text>
                <Icon name="star" size={10} color="gold" style={{ marginLeft: 2 }} />
              </View>
            )}
        </View>

        {/* Notification text */}
        <View style={styles.notificationTextContainer}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {/* 🧩 Hide senderName for REPORT_CONFIRMATION */}
            {item?.type?.toLowerCase() !== 'post_report' && !isReportConfirmation && (
              <Text style={[styles.userName, { writingDirection: 'rtl' }]}>
                {item.senderName}
                {item.senderName2 ? ` and ${item.senderName2}` : ''}
              </Text>
            )}
            <Text style={[styles.notificationText, { writingDirection: 'ltr' }]}>
              {item.message}
            </Text>
          </View>

          <View style={styles.metaRow}>
            <Text style={styles.timeText}>{item.time}</Text>
            {item.unread && <View style={styles.unreadDot} />}
          </View>
        </View>

        {multiSelectMode && (
          <Icon
            name={isSelected ? 'check-circle' : 'circle'}
            size={18}
            color={isSelected ? '#00A2E8' : '#ccc'}
            style={{ marginLeft: 10 }}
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

    switch (type) {
      case 'comment':
      case 'commentlike':
      case 'tagged':
      case 'post_comment':
      case 'like':
      case 'post_report':
      case 'report_confirmation':
      case 'comment_reply':
        navigation.navigate('TaggedPost', { PostId: item.postId, notificationtype: item.type });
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

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();

      if (refreshUnseen) {
        refreshUnseen();
      }
    }, []),
  );
  return (
    <View style={styles.container}>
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
          <Icon name="search" size={16} color="#fff" />
        </TouchableOpacity>
      </View>

      <Text style={styles.header}>Notifications</Text>

      <ScrollView style={styles.tabsRow} horizontal>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tabButton, activeTab === tab && styles.activeTab]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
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
        ListFooterComponent={isLoading && renderSkeletonLoader()}
        contentContainerStyle={{ paddingBottom: 10 }}
      />
      {multiSelectMode && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
          <TouchableOpacity
            style={{
              backgroundColor: '#00A2E8',
              padding: 10,
              borderRadius: 8,
              flex: 1,
              marginRight: 5,
              alignItems: 'center',
            }}
            onPress={() => {
              const allIds = data.map(item => item.id);
              setSelectedItems(allIds);
            }}
          >
            <Text style={{ color: 'white', fontWeight: 'bold' }}>Select All</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              backgroundColor: 'red',
              padding: 10,
              borderRadius: 8,
              flex: 1,
              marginLeft: 5,
              alignItems: 'center',
            }}
            onPress={deleteSelectedNotifications}
          >
            <Text style={{ color: 'white', fontWeight: 'bold' }}>
              Delete Selected ({selectedItems.length})
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {data.length === 0 && (
        <View style={{ alignItems: 'center', marginTop: 20 }}>
          <Text style={{ color: '#666' }}>No notifications yet.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
    color: 'gray',
  },
  tabsRow: {
    flexDirection: 'row',
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  tabButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#e0e0e0',
    marginBottom: 6,
  },
  activeTab: {
    backgroundColor: '#00A2E8',
  },
  tabText: {
    color: '#333',
    fontSize: 11.5,
  },
  activeTabText: {
    color: 'white',
    fontWeight: 'bold',
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 12,
    marginBottom: 10,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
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
  notificationText: {
    fontSize: 14,
    color: '#333',
  },
  userName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  timeText: {
    fontSize: 12,
    color: '#777',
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
    backgroundColor: '#e0f7fa',
  },
});
