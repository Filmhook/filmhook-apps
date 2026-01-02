import { memo, useCallback, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { ThemeContext } from '../../theme/ThemeProvider.jsx';
import { PostManagementServices } from './../../../src/hooks/services.js';
import PostContainer from './../home/PostContainer.jsx';

const EmptyListComponent = memo(({ loading, error }) => {
  if (loading) {
    return <ActivityIndicator size="large" color="#0000ff" style={styles.loadingIndicator} />;
  }
  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text>Error: {error}</Text>
      </View>
    );
  }
  return (
    <View style={styles.centerContainer}>
      <Text>No pinned posts found.</Text>
    </View>
  );
});

export default function Postfeedcontainer() {
  const { backgroundColor } = useContext(ThemeContext);
  const [pinnedPosts, setPinnedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(null);
  // eslint-disable-next-line no-unused-vars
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
    <View style={[styles.container, { backgroundColor }]}>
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
        ListEmptyComponent={<EmptyListComponent loading={loading} error={error} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingIndicator: {
    marginTop: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
})
