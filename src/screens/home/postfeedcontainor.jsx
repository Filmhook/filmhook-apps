import AsyncStorage from '@react-native-async-storage/async-storage';
import { AntDesign } from '@react-native-vector-icons/ant-design';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet } from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import Seperator from '../../../src/components/Seperator.jsx';
import { DEFAULT_PAGE_SIZE } from '../../../src/constants/constants.js';
import { HomescreenServices } from '../../../src/hooks/services.js';
import { getUserId } from '../../../src/utils/utils.js';
import privateAPI from '../../api/privateAPI.js';
import { Text, View } from '../../components/themed';
import loginCallInvitation from '../../legacy/callInvitation/loginCallInvitation.jsx';
import eventEmitter from '../../legacy/Screens/EventEmitter';
import { usePostStore } from '../../state/zustand/usePostStore.js';
import PostContainer from './PostContainer.jsx';
import StatusPost from './statusPost.jsx';
import Stories from './Stories.jsx';

export default function Postfeedcontainor() {
  const navigation = useNavigation();
  const { userPost, setUserPost, isUploading, setIsUploading } = usePostStore();
  const [pageNo, setPageNo] = useState(1);
  const [loading, setLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(null);
  const watchId = useRef(null);
  const lastLocationRef = useRef(null);
  useEffect(() => {
    const initLocation = async () => {
      try {
        const userId = await getUserId();

        const res = await privateAPI.get(
          `/user/nearby?pageNo=0&pageSize=20&userId=${userId}`
        );

        const users = res.data;

        if (
          users &&
          users.length > 0 &&
          users[0].latitude &&
          users[0].longitude &&
          users[0].visbility
        ) {
          watchId.current = Geolocation.watchPosition(
            position => {
              const { latitude, longitude } = position.coords;

              if (!lastLocationRef.current) {
                lastLocationRef.current = { latitude, longitude };
                saveLocationToBackend(latitude, longitude);
                return;
              }

              const distance = getDistance(
                lastLocationRef.current.latitude,
                lastLocationRef.current.longitude,
                latitude,
                longitude
              );

              if (distance > 100) {
                lastLocationRef.current = { latitude, longitude };
                saveLocationToBackend(latitude, longitude);
              }
            },
            error => console.log("Location error:", error),
            {
              enableHighAccuracy: true,
              distanceFilter: 50,
            }
          );
        }
      } catch (error) {
        console.log("Nearby API error:", error);
      }
    };

    initLocation();

    return () => {
      if (watchId.current !== null) {
        Geolocation.clearWatch(watchId.current);
      }
    };
  }, []);

  const saveLocationToBackend = async (latitude, longitude) => {
    try {
      const userId = await getUserId();

      const payload = {
        userId,
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        visibility: "FOLLOWERS_ONLY"
      };

      await privateAPI.post('/user/saveLocation', payload);

      console.log("Location saved successfully");
    } catch (error) {
      console.log("Save location error:", error);
    }
  };
  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) *
      Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  const handlePostDeleted = useCallback((deletedPostId) => {
    setUserPost(prevPosts => prevPosts.filter(post => post.id !== deletedPostId));
  }, [setUserPost]);

  useFocusEffect(
    useCallback(() => {
      const registerCallInvitation = async () => {
        const callUserId = await getUserId();
        const callUserName = await AsyncStorage.getItem('username');
        const profilePic = await AsyncStorage.getItem('profilePic');
        await loginCallInvitation(callUserId, callUserName, navigation, profilePic);
      };
      registerCallInvitation();
    }, [navigation])
  );

  const fetchPosts = useCallback(async (page = 1, append = false) => {
    const userId = await getUserId();
    try {
      if (page === 1) {
        setLoading(true);
        setError(null);
      } else {
        setIsFetchingMore(true);
      }

      const response = await HomescreenServices.getAllUsersPosts(page, DEFAULT_PAGE_SIZE, userId);

      if (response?.status === 1) {
        const validPosts = response.data.filter(post => post && (post.id || post.postId));
        setUserPost(validPosts, append);
        setPageNo(append ? page + 1 : page + 1);
      } else if (response?.status === -1) {
        setPageNo(1);
      } else {
        setError(response?.message || 'Error fetching posts');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setIsFetchingMore(false);
    }
  }, [setUserPost, setLoading, setIsFetchingMore, setPageNo, setError]);

  // Refresh on focus
  useFocusEffect(
    useCallback(() => {
      setPageNo(1);
      fetchPosts(1, false);
    }, [fetchPosts])
  );

  // Event listeners
  useEffect(() => {
    eventEmitter.addListener('refreshPostfeedContainer', () => {
      fetchPosts(1, false);
    });
    eventEmitter.addListener('uploadFinished', () => {
      setIsUploading(false);
    });
  }, [fetchPosts, setIsUploading]);

  // Memoized handlers
  const handleLoadMore = useCallback(() => {
    if (!isFetchingMore && !loading) {
      fetchPosts(pageNo, true);
    }
  }, [pageNo, isFetchingMore, loading, fetchPosts]);

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setPageNo(1);
    await fetchPosts(1, false);
    setIsRefreshing(false);
  }, [fetchPosts]);

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }, []);

  const renderFooter = useCallback(() => {
    if (isFetchingMore) {
      return <ActivityIndicator size="large" color="#0000ff" style={styles.activityIndicator} />;
    }
    return null;
  }, [isFetchingMore]);

  const HeaderComponent = useCallback(() => (
    <View>
      {isUploading && (
        <View style={styles.uploadPostContainer}>
          <ActivityIndicator size="small" color="#fff" style={styles.activityIndicator} />
          <Text style={styles.text}>Uploading post...</Text>
        </View>
      )}
      <StatusPost />
      <Seperator />
      <Stories refresh={isRefreshing} />
      <Seperator />
    </View>
  ), [isUploading, isRefreshing]);

  const viewabilityConfig = { itemVisiblePercentThreshold: 50 };

  // Loading state
  if (loading && pageNo === 1 && userPost.length === 0) {
    return <ActivityIndicator size="large" color="#0000ff" style={styles.container} />;
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <AntDesign name="close-circle" size={50} color="#FF0000" />
        <Text style={styles.text1}>404</Text>
        <Text style={styles.text2}>Content Unavailable</Text>
        <Text style={styles.text3}>
          We couldn't find the page or resource you requested. It might have been moved or doesn't exist.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={userPost.filter(item => item != null)}
        renderItem={({ item, index }) => {
          if (!item) return null;
          return (
            <PostContainer
              isPaused={{ currentIndex, index }}
              item={item}
              onPostDeleted={handlePostDeleted}
            />
          );
        }}
        extraData={isUploading}
        keyExtractor={(item, index) => item?.id?.toString() || item?.postId?.toString() || `post-${index}`}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        onEndReached={handleLoadMore}
        ListFooterComponent={renderFooter}
        onEndReachedThreshold={0.7}
        ListHeaderComponent={HeaderComponent}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={10}
        removeClippedSubviews={true}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  text3: { fontSize: 15, padding: 10, textAlign: 'center' },
  text2: { marginBottom: 20, fontSize: 15, textAlign: 'center' },
  text1: { fontSize: 50 },
  errorContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    fontWeight: 'bold',
  },
  container: { flex: 1 },
  activityIndicator: { marginRight: 10 },
  text: { fontSize: 16, fontWeight: '600' },
  uploadPostContainer: {
    backgroundColor: '#00A2E8',
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
});