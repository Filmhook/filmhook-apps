import FastImage from '@d11/react-native-fast-image';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { DEFAULT_PAGE_SIZE } from '../../../src/constants/constants';
import { HomescreenServices } from '../../../src/hooks/services';
import { getUserId } from '../../../src/utils/utils';
import privateAPI from '../../api/privateAPI.js';
import { Images } from '../../constants/assetsImports';
import PostContainer from '../home/PostContainer';

export default function LinkPost() {
  const { width } = useWindowDimensions();
  const [linkPosts, setLinkPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pageNo, setPageNo] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [error, setError] = useState('');
  const [currentIndex, setCurrentIndex] = useState(null);

  const navigation = useNavigation();

  // ✅ Main API call
  const fetchPosts = useCallback(async (page = 1, append = false) => {
    try {
      const userId = await getUserId();
      if (!append) setLoading(true);
      else setIsFetchingMore(true);

      const response = await HomescreenServices.getAllUsersPosts(page, 100, userId);

      if (response?.status === 1 && Array.isArray(response.data)) {
        const validPosts = response.data.filter(post => {
          if (!post?.postLinkUrl) return false;

          const cleanUrl = String(post.postLinkUrl).trim();

          return cleanUrl.length > 0 && cleanUrl.startsWith('https://filmhookapps.com/media/');
        });

        console.log('validPosts============', JSON.stringify(validPosts));

        setLinkPosts(prev => (append ? [...prev, ...validPosts] : validPosts));
        setHasMore(validPosts.length === DEFAULT_PAGE_SIZE);
        setPageNo(prev => (append ? prev + 1 : 2));
      } else {
        setError(response?.message || 'Error fetching posts');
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

  // ✅ Handle post unpin
  const handlePostUnpinned = useCallback(id => {
    setLinkPosts(prev => prev.filter(post => post.id !== id));
  }, []);

  // ✅ Track visible index
  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }, []);

  const viewabilityConfig = { itemVisiblePercentThreshold: 50 };

  // ✅ Handle watch later toggle with optimistic update
  const handleWatchLaterToggle = useCallback(async postId => {
    try {
      setLoading(true);
      const userId = await getUserId();

      // Optimistic update - toggle local state immediately
      setLinkPosts(prev =>
        prev.map(post => (post.id === postId ? { ...post, watchLater: !post.watchLater } : post)),
      );

      const response = await privateAPI.post(
        `/watchLater/toggle?userId=${userId}&Id=${postId}`,
        {},
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );

      if (response?.status === 200) {
        // Update with server response to ensure sync
        setLinkPosts(prev =>
          prev.map(post =>
            post.id === postId ? { ...post, watchLater: response.data.watchLater } : post,
          ),
        );
        fetchPosts();
        ToastAndroid.show(response.data.message, ToastAndroid.SHORT);
      } else {
        // Revert on error
        setLinkPosts(prev =>
          prev.map(post => (post.id === postId ? { ...post, watchLater: !post.watchLater } : post)),
        );
        Alert.alert('Error', response?.data.message || 'Failed to update Watch Later');
        setLoading(false);
      }
      setLoading(false);
    } catch (err) {
      // Revert on error
      setLinkPosts(prev =>
        prev.map(post => (post.id === postId ? { ...post, watchLater: !post.watchLater } : post)),
      );
      setLoading(false);
      console.error('Watch later error:', err);
      Alert.alert('Error', err.message || 'Network error');
    }
  }, [fetchPosts]);

  // ✅ Render post item
  const renderItem = useCallback(
    ({ item, index }) => {
      return (
        <View style={styles.container}>
          <PostContainer
            key={item.id}
            item={item}
            index={index}
            isPaused={{ currentIndex, index }}
            onPostUnpinned={handlePostUnpinned}
            onlyExternalShare={true}
            showSaveToWatchlist={true}
            isInWatchlist={item.watchLater || false}
            onSaveToWatchlist={handleWatchLaterToggle}
          />
        </View>
      );
    },
    [currentIndex, handlePostUnpinned, handleWatchLaterToggle],
  );

  // ✅ UI render
  return (
    <View style={styles.container}>
      <View
        style={styles.containerInner}
      >
        <View style={styles.imageContainer}>
          <FastImage
            source={Images.linklight}
            resizeMode={FastImage.resizeMode.contain}
            style={{
              width: width * 0.08,
              height: width * 0.08,
            }}
          />
          <Text
            style={styles.linkText}
          >
            Link
          </Text>
        </View>

        <View
          style={styles.buttonGroup}
        >
          <TouchableOpacity
            onPress={() => navigation.navigate('WatchLater')}
            style={styles.watchlaterButton}
          >
            <Feather name="bookmark" size={20} color="#007AFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.createLinkPost}
            onPress={() => navigation.navigate('CreateLinkPost')}
          >
            <Text
              style={styles.linkHere}
              numberOfLines={1}
            >
              Post a Link here
            </Text>

            <FastImage
              source={Images.write_icon_148501_removebg}
              style={{
                width: width * 0.06,
                height: width * 0.06,
              }}
              resizeMode={FastImage.resizeMode.contain}
            />
          </TouchableOpacity>
        </View>
      </View>

      {loading && !isRefreshing ? (
        <View style={styles.loaderContainer}>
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
              <ActivityIndicator size="small" color="#007AFF" />
            ) : null
          }
          ListEmptyComponent={
            !loading && (
              <View
                style={styles.emptyContainer}
              >
                <Text style={styles.emptyText}>No link posts found.</Text>
              </View>
            )
          }
        />
      )}
    </View>
  );
}


const styles = StyleSheet.create({
  emptyText: { color: '#555' },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 50,
    flexGrow: 1,
    paddingBottom: 10
  },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  linkHere: {
    color: '#007AFF',
    fontSize: 15,
    fontWeight: '600',
    marginRight: 8,
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  createLinkPost: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  watchlaterButton: {
    backgroundColor: 'white',
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  buttonGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flex: 2,
  },
  linkText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '700',
    color: 'black',
  },
  imageContainer: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  containerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: '#ddd',
  },
  container: { flex: 1, backgroundColor: "white" },
})