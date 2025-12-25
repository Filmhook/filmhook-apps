import AsyncStorage from '@react-native-async-storage/async-storage';
import { AntDesign } from '@react-native-vector-icons/ant-design';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Seperator from '../../../src/components/Seperator.jsx';
import { DEFAULT_PAGE_SIZE } from '../../../src/constants/constants.js';
import { HomescreenServices } from '../../../src/hooks/services.js';
import { getCurrentLocation, getUserId } from '../../../src/utils/utils.js';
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
  const [lat, setLat] = useState(0);
  const [lon, setLon] = useState(0);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(null);

  const handlePostDeleted = useCallback((deletedPostId) => {
    setUserPost(prevPosts => prevPosts.filter(post => post.id !== deletedPostId));
  }, [setUserPost]);

  // Register call invitation on focus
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

  // Fetch posts with proper state management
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
      getCurrentLocation(setLat, setLon);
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

  // Error state
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <AntDesign name="closecircleo" size={50} color="#FF0000" />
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
        data={userPost.filter(item => item != null)} // ✅ Filter nulls
        renderItem={({ item, index }) => {
          if (!item) return null; // ✅ Guard clause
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
  activityIndicator1: { marginVertical: 20 },
  text3: { color: '#585858', fontSize: 15, padding: 10, textAlign: 'center' },
  text2: { color: '#000', marginBottom: 20, fontSize: 15, textAlign: 'center' },
  text1: { color: '#000', fontSize: 50 },
  errorContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    fontWeight: 'bold',
  },
  container: { flex: 1, backgroundColor: "white" },
  activityIndicator: { marginRight: 10 },
  text: { color: '#fff', fontSize: 16, fontWeight: '600' },
  uploadPostContainer: {
    backgroundColor: '#00A2E8',
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
});