import { useRoute } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import privateAPI from '../../api/privateAPI.js';
import PostContainer from '../home/PostContainer.jsx';

function EmptyComponent({ loading, error }) {
  return loading ? (
    <ActivityIndicator size="large" color="#0000ff" style={styles.loadingIndicator} />
  ) : error ? (
    <View style={styles.centerContainer}>
      <Text>Error: {error}</Text>
    </View>
  ) : (
    <View style={styles.centerContainer}>
      <Text>No pinned posts found.</Text>
    </View>
  );
}

export default function Postfeedcontainer() {
  const [pinnedPosts, setPinnedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(null);
  const [error, setError] = useState('');
  const [userPosts, setUserPosts] = useState();

  const route = useRoute();
  const { postId } = route.params || {};

  const fetchUserPost = useCallback(async () => {
    try {
      const response = await privateAPI.get(`/user/post/view/${postId}`);
      const post = response?.data?.data;

      if (response?.data?.status === 1 && post) {
        const safePost = {
          ...post,
          postFiles: Array.isArray(post.postFiles) ? post.postFiles : [],
          taggedUsers: Array.isArray(post.taggedUserss) ? post.taggedUserss : [],
          userProfilePic: post.userProfilePic || null,
          description: post.description || '',
          userName: post.userName || 'Unknown User',
          locationName: post.locationName || '',
        };

        setUserPosts([safePost]);
        console.log('Fetched User Post', safePost);
      } else {
        throw new Error('Post not found or invalid response');
      }
    } catch (err) {
      console.error('Fetching Failed in user post:', err.message);
      Alert.alert('Error', err.message || 'Failed to load post.');
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    fetchUserPost();
  }, [fetchUserPost]);

  const onRefresh = async () => {
    setIsRefreshing(true);
    setIsRefreshing(false);
  };

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }, []);

  const handlePostUnpinned = useCallback(unpinnedPostId => {
    setPinnedPosts(prevPosts => prevPosts.filter(post => post.id !== unpinnedPostId));
  }, []);

  const viewabilityConfig = { itemVisiblePercentThreshold: 50 };
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Shared Post</Text>
      <FlatList
        data={userPosts}
        renderItem={({ item, index }) => (
          <PostContainer
            key={item.id}
            isPaused={{ currentIndex, index }}
            item={item}
            onPostUnpinned={handlePostUnpinned}
          />
        )}
        keyExtractor={item => item?.id?.toString() || Math.random().toString()}
        onEndReachedThreshold={0.5}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={<EmptyComponent loading={loading} error={error} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },
  title: {
    color: 'black',
    fontSize: 22,
    fontWeight: '700',
    paddingHorizontal: 20,
    borderBottomColor: 'black',
    borderBottomWidth: 2,
  },
  loadingIndicator: {
    marginTop: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
