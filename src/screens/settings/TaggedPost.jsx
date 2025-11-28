import { useContext, useEffect, useState, useCallback } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { PostManagementServices } from '../../src/hooks/services.js';

import { useRoute } from '@react-navigation/native';
import privateAPI from '../../api/privateAPI.js';
import PostContainer from '.../screens/home/PostContainer.js';
import { ThemeContext } from '../../theme/ThemeProvider.js';

export default function TaggedPost() {
  const { backgroundColor } = useContext(ThemeContext);
  const [pinnedPosts, setPinnedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(null);
  const [error, setError] = useState('');

  const route = useRoute();
  const { PostId, notificationtype } = route.params || {};
  const getTitle = () => {
    switch (notificationtype) {
      case 'post_report':
        return 'Reported Post Details';
      case 'commentlike':
        return 'Liked Post Details';
      case 'comment':
      case 'post_comment':
        return 'Commented Post Details';
      case 'tagged':
        return 'Tagged Post Details';
      case 'like':
        return 'Liked Post Details';
      case 'report_confirmation':
        return 'Reported successfully';
      default:
        return 'Post Details';
    }
  };

  const [userPosts, setUserPosts] = useState([]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      const response = await privateAPI.get(`/user/post/view/${PostId}`);

      if (response.data?.status === 1) {
        setUserPosts([response.data.data]);
      }
    } catch (error) {
      console.error('Error fetching post:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPost();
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
      <View style={styles.titleContainer}>
        <Text style={styles.title}>{getTitle()}</Text>
      </View>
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
              <Text>No tagged post found.</Text>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    backgroundColor: '#fff', // box background
    marginHorizontal: 15,
    marginVertical: 10,
    borderRadius: 10, // smooth corners
    paddingVertical: 5,
    paddingHorizontal: 15,

    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,

    // Shadow for Android
    elevation: 5,
  },

  title: {
    color: '#000',
    fontSize: 22,
    fontWeight: '700',
    paddingBottom: 5,
  },
});
