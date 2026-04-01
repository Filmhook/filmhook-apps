import { useCallback, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet } from 'react-native';


import { useRoute } from '@react-navigation/native';
import privateAPI from '../../api/privateAPI.js';
import { ThemeContext } from '../../theme/ThemeProvider.jsx';
import PostContainer from './../home/PostContainer.jsx';
import { View } from '../../components/themed/View.jsx';
import { Text } from '../../components/themed/Text.jsx';

function EmptyListComponent({ loading, error }) {
  if (loading) {
    return <ActivityIndicator size="large" color="#0000ff" style={styles.loadingIndicator} />;
  }
  if (error) {
    return (
      <View style={styles.centeredContainer}>
        <Text>Error: {error}</Text>
      </View>
    );
  }
  return (
    <View style={styles.centeredContainer}>
      <Text>No tagged post found.</Text>
    </View>
  );
}

export default function TaggedPost() {
  const { backgroundColor } = useContext(ThemeContext);
  const [, setPinnedPosts] = useState([]);
  // eslint-disable-next-line no-unused-vars
  const [pageNo, setPageNo] = useState('');
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(null);
  const error = '';

  const route = useRoute();
  const { PostId, notificationtype, openComments } = route.params || {};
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
  });

  const onRefresh = async () => {
    setIsRefreshing(true);
    setPageNo(1);
    await fetchPost(1, false);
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
    <View style={[styles.container, { backgroundColor }]}>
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
            isVisible={currentIndex === index}  // ✅ Pass boolean directly
            openComments={openComments && index === 0} // ✅ only first item
          />
        )}
        keyExtractor={item => item?.id?.toString() || Math.random().toString()}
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
    flex: 1
  },
  titleContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginVertical: 10,
    borderRadius: 10,
    paddingVertical: 5,
    paddingHorizontal: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },

  title: {
    color: '#000',
    fontSize: 22,
    fontWeight: '700',
    paddingBottom: 5,
  },
  loadingIndicator: {
    marginTop: 20,
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
