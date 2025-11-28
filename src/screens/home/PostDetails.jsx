import { useContext, useEffect, useState, useCallback } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { ThemeContext } from '../theme/ThemeProvider.js';
import { PostManagementServices } from '../../src/hooks/services.js';
import PostContainer from '../screens/home/PostContainer.js';
import privateAPI from '../api/privateAPI.js';
import { useRoute } from '@react-navigation/native';

export default function Postfeedcontainer() {
  const { backgroundColor } = useContext(ThemeContext);
  const [pinnedPosts, setPinnedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(null);
  const [error, setError] = useState('');
  const [userPosts, setUserPosts] = useState();

  const route = useRoute();
  const { postId } = route.params || {};

  const fetchUserPost = async () => {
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
    } catch (error) {
      console.error('Fetching Failed in user post:', error.message);
      Alert.alert('Error', error.message || 'Failed to load post.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserPost();
  }, []);

  const onRefresh = async () => {
    setIsRefreshing(true);
    setPageNo(1);
    await fetchPosts(1, false);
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
    <View style={{ flex: 1, backgroundColor }}>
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

const styles = StyleSheet.create({
  title: {
    color: 'black',
    fontSize: 22,
    fontWeight: '700',
    paddingHorizontal: 20,
    borderBottomColor: 'black',
    borderBottomWidth: 2,
  },
});
