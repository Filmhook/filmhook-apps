import { useContext, useEffect, useState, useCallback } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, Text, View } from 'react-native';
import { ThemeContext } from '../../theme/ThemeProvider.js';
import PostContainer from '.../screens/home/PostContainer';
import { PostManagementServices } from './../../../src/hooks/services.js';

export default function Postfeedcontainer() {
  const { backgroundColor } = useContext(ThemeContext);
  const [pinnedPosts, setPinnedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(null);
  const [pageNo, setPageNo] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState('');

  const getPinnedPosts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await PostManagementServices.getPinnedPosts();
      const posts = response
        .map(item => item.postWebModel)
        .filter(post => post !== null && post !== undefined);
      setPinnedPosts(posts);
      setHasMore(false);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  const handlePostUnpinned = useCallback(unpinnedPostId => {
    setPinnedPosts(prevPosts => prevPosts.filter(post => post.id !== unpinnedPostId));
  }, []);

  useEffect(() => {
    getPinnedPosts();
  }, [getPinnedPosts]);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    getPinnedPosts();
  }, [getPinnedPosts]);

  const handleLoadMore = useCallback(() => {
    if (hasMore) {
      setLoading(true);
      setPageNo(prev => prev + 1);
    }
  }, [hasMore]);

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }, []);

  const viewabilityConfig = { itemVisiblePercentThreshold: 50 };
  return (
    <View style={{ flex: 1, backgroundColor }}>
      <FlatList
        data={pinnedPosts}
        renderItem={({ item, index }) => (
          <PostContainer
            key={item.id}
            isPaused={{ currentIndex, index }}
            item={item}
            onPostUnpinned={handlePostUnpinned}
          />
        )}
        keyExtractor={item => item?.id?.toString() || Math.random().toString()}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={() => {
          return loading ? (
            <ActivityIndicator size="large" color="#0000ff" style={{ marginTop: 20 }} />
          ) : error ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <Text>Error: {error}</Text>
            </View>
          ) : (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <Text>No pinned posts found.</Text>
            </View>
          );
        }}
      />
    </View>
  );
}
