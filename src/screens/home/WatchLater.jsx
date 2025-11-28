import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
  ToastAndroid,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { Images } from '../../../../src/constants/assetsImports';
import { DEFAULT_PAGE_SIZE } from '../../../../src/constants/constants.js';
import { LinkPostServices } from '../../../../src/hooks/services.js';
import { getUserId } from '../../../../src/utils/utils.js';
import { ThemeContext } from '../../../theme/ThemeProvider.js';
import PostContainer from '../PostContainer.js';
import privateAPI from '../../../api/privateAPI.js';

export default function WatchLater() {
  const { width } = useWindowDimensions();
  const { backgroundColor } = useContext(ThemeContext);
  const [linkPosts, setLinkPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pageNo, setPageNo] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [error, setError] = useState('');
  const [currentIndex, setCurrentIndex] = useState(null);

  // ✅ NEW: Watchlist state management (same as LinkPost)
  const [watchlistMap, setWatchlistMap] = useState({});
  const [watchlistPending, setWatchlistPending] = useState({});
  const previousStateRef = useRef({});

  const fetchPosts = useCallback(async (page = 1, append = false) => {
    try {
      const userId = await getUserId();
      if (!append) setLoading(true);
      else setIsFetchingMore(true);

      const response = await LinkPostServices.getWatchLaterList(userId);

      // ✅ Fixed: Check response structure properly
      if (response?.data && Array.isArray(response.data)) {
        setLinkPosts(response.data);
        setHasMore(response.data.length === DEFAULT_PAGE_SIZE);
        setPageNo(prev => (append ? prev + 1 : 2));
      } else if (Array.isArray(response) && response.length > 0) {
        setLinkPosts(response);
        setHasMore(response.length === DEFAULT_PAGE_SIZE);
        setPageNo(prev => (append ? prev + 1 : 2));
      } else {
        setLinkPosts([]);
        setHasMore(false);
        setError(response?.message || 'No posts found');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.message || 'Network error');
    } finally {
      setLoading(false);
      setIsFetchingMore(false);
      setIsRefreshing(false);
    }
  }, []);

  // ✅ NEW: Initialize watchlist status when posts load
  useEffect(() => {
    if (linkPosts.length > 0) {
      const statusMap = {};
      linkPosts.forEach(post => {
        statusMap[post.id] = post.watchLater; // All items here are already in watchlist
      });
      setWatchlistMap(statusMap);
    }
  }, [linkPosts]);

  // ✅ Initial load
  useEffect(() => {
    fetchPosts(1, false);
  }, [fetchPosts]);

  // ✅ Pull to refresh
  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    setPageNo(1);
    fetchPosts(1, false);
  }, [fetchPosts]);

  // ✅ Infinite scroll
  const handleLoadMore = useCallback(() => {
    if (hasMore && !isFetchingMore && !loading) {
      fetchPosts(pageNo, true);
    }
  }, [fetchPosts, pageNo, hasMore, isFetchingMore, loading]);

  // ✅ Handle post removed from watchlist
  const handlePostRemoved = useCallback(id => {
    setLinkPosts(prev => prev.filter(post => post.id !== id));
  }, []);

  // ✅ Track visible index (for video pause, etc.)
  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }, []);

  const viewabilityConfig = { itemVisiblePercentThreshold: 50 };

  // ✅ NEW: Remove from watchlist (optimistic update with rollback)
  const removeFromWatchList = useCallback(
    async postId => {
      // Prevent duplicate requests
      if (watchlistPending[postId]) return;

      try {
        const userId = await getUserId();

        // Store previous state for rollback
        previousStateRef.current[postId] = watchlistMap[postId];

        // Mark as pending
        setWatchlistPending(prev => ({ ...prev, [postId]: true }));

        // Step 1: Optimistic update (remove from UI immediately)
        setWatchlistMap(prev => ({
          ...prev,
          [postId]: false,
        }));

        // Remove post from list
        setLinkPosts(prev => prev.filter(post => post.id !== postId));

        // Step 2: Server request
        const response = await privateAPI.post(
          `/watchLater/toggle?userId=${userId}&Id=${postId}`,
          {},
          { headers: { 'Content-Type': 'application/json' } },
        );

        // Step 3: Validate & sync with server
        if (response?.status === 200) {
          ToastAndroid.show(response.data.message || 'Removed from watchlist', ToastAndroid.SHORT);
        } else {
          // Rollback on error
          setWatchlistMap(prev => ({
            ...prev,
            [postId]: previousStateRef.current[postId],
          }));
          // Re-add post to list
          setLinkPosts(prev => {
            const post = prev.find(p => p.id !== postId);
            if (!post) return prev;
            return [...prev, post];
          });
          Alert.alert('Error', response?.data?.message || 'Failed to remove from watchlist');
        }
      } catch (error) {
        // Rollback on network error
        setWatchlistMap(prev => ({
          ...prev,
          [postId]: previousStateRef.current[postId],
        }));
        Alert.alert('Error', error.message || 'Network error');
      } finally {
        setWatchlistPending(prev => ({ ...prev, [postId]: false }));
      }
    },
    [watchlistMap],
  );

  // ✅ Render post item
  const renderItem = useCallback(
    ({ item, index }) => (
      <View style={{ flex: 1, backgroundColor }}>
        <PostContainer
          key={item.id}
          item={item}
          index={index}
          isPaused={{ currentIndex, index }}
          onPostUnpinned={handlePostRemoved}
          onlyExternalShare={true}
          showSaveToWatchlist={true}
          isInWatchlist={watchlistMap[item.id] || true} // Always true in WatchLater page
          onSaveToWatchlist={removeFromWatchList} // Use remove function
          watchlistPending={watchlistPending[item.id] || false}
        />
      </View>
    ),
    [
      backgroundColor,
      currentIndex,
      handlePostRemoved,
      watchlistMap,
      watchlistPending,
      removeFromWatchList,
    ],
  );

  // ✅ UI render
  return (
    <View style={{ flex: 1, backgroundColor }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#fff',
          paddingVertical: 10,
          paddingHorizontal: 16,
          borderTopWidth: 0.5,
          borderBottomWidth: 0.5,
          borderColor: '#ddd',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          <FastImage
            source={Images.linklight}
            resizeMode={FastImage.resizeMode.contain}
            style={{
              width: width * 0.08,
              height: width * 0.08,
            }}
          />
          <Text
            style={{
              marginLeft: 8,
              fontSize: 16,
              fontWeight: '700',
              color: 'black',
            }}
          >
            Watch Later
          </Text>
        </View>
      </View>

      {loading && !isRefreshing ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <FlatList
          data={linkPosts}
          keyExtractor={(item, index) => item?.id?.toString() || index.toString()}
          renderItem={renderItem}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          viewabilityConfig={viewabilityConfig}
          onViewableItemsChanged={onViewableItemsChanged}
          onMomentumScrollBegin={() => setIsFetchingMore(false)}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
          ListFooterComponent={
            isFetchingMore ? (
              <ActivityIndicator size="small" color="#007AFF" style={{ marginVertical: 12 }} />
            ) : null
          }
          ListEmptyComponent={
            !loading && (
              <View
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: 50,
                }}
              >
                <Text style={{ color: '#555' }}>No posts in watch later.</Text>
              </View>
            )
          }
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 10 }}
        />
      )}
    </View>
  );
}
