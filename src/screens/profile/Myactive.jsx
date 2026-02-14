import { useFocusEffect, useRoute } from '@react-navigation/native';
import { useCallback, useContext, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { PostSkeletonList } from '../../components/PostSkeletonLoader';
import { Text, View } from '../../components/themed';
import { DEFAULT_PAGE_SIZE } from '../../constants/constants';
import { HomescreenServices } from '../../hooks/services';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import PostContainer from '../home/PostContainer';

export default function Postfeedcontainor() {
  const route = useRoute();
  const [userPost, setUserPost] = useState([]);
  const [pageNo, setPageNo] = useState(1);
  const [loading, setLoading] = useState(true);

  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(null);
  const [hasMoreData, setHasMoreData] = useState(true);
  const theme = useContext(ThemeContext);

  const handlePostDeleted = deletedPostId => {
    setUserPost(prevPosts => prevPosts.filter(post => post.id !== deletedPostId));
  };

  const fetchPosts = useCallback(async (page = 1, append = false) => {
    const userId = route.params?.userId;  // Add optional chaining for safety
    try {
      if (page === 1) {
        setLoading(true);
        setHasMoreData(true);
      } else {
        setIsFetchingMore(true);
      }

      const response = await HomescreenServices.getPostsByUserId(userId, page, DEFAULT_PAGE_SIZE);
      if (response?.status === 1) {
        const validPosts = response.data.filter(post => {
          if (!post || (!post.id && !post.postId)) return false;
          const parsedUserId = parseInt(userId, 10);
          const isCreator = post.userId === parsedUserId;
          const isTagged =
            post.taggedUserss && Array.isArray(post.taggedUserss)
              ? post.taggedUserss.some(taggedUser => taggedUser.userId === parsedUserId)
              : false;

          return isCreator || isTagged;
        });

        if (append) {
          setUserPost(prevPosts => [...prevPosts, ...validPosts]);
          setPageNo(page + 1);
        } else {
          setUserPost(validPosts);
          setPageNo(2);
        }

        if (validPosts.length < DEFAULT_PAGE_SIZE) {
          setHasMoreData(false);
        }
      } else if (response?.status === -1) {
        setHasMoreData(false);
      } else {
        setError(response?.message || 'Error fetching posts');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setIsFetchingMore(false);
    }
  }, [route.params?.userId, setUserPost, setPageNo, setHasMoreData, setError, setLoading, setIsFetchingMore]);


  const refreshOnFocus = useCallback(() => {
    setPageNo(1);
    setLoading(true);
    setError(null);
    setUserPost([]);
    fetchPosts(1, false);
  }, [fetchPosts]);  // Depend on fetchPosts if it stabilizes; adjust deps as needed

  useFocusEffect(
    useCallback(() => {
      refreshOnFocus();
    }, [refreshOnFocus])
  );


  const handleLoadMore = () => {
    if (!isFetchingMore && hasMoreData) {
      fetchPosts(pageNo, true);
    }
  };

  const renderFooter = () => {
    return isFetchingMore ? (
      <ActivityIndicator size="large" color={theme.color} style={globals.mv_12} />
    ) : null;
  };

  const onViewableItemsChanged = ({ viewableItems }) => {
    if (viewableItems.length > 0) {
      const index = viewableItems[0].index;
      setCurrentIndex(index);
    }
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    setPageNo(1);
    setUserPost([]);
    await fetchPosts(1, false);
    setIsRefreshing(false);
  };

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50,
  };

  if (loading && pageNo === 1) {
    return (
      <PostSkeletonList />
    );
  }

  if (error) {
    return (
      <View style={styles.loaderContainer}>
        <Text>Error: {error}</Text>
      </View>
    );
  }

  return (
    <View style={globals.flex_1}>
      <FlatList
        data={userPost}
        renderItem={({ item, index }) => (
          <PostContainer
            isPaused={{ currentIndex, index }}
            item={item}
            onPostDeleted={handlePostDeleted}
          />
        )}
        keyExtractor={item =>
          item?.id?.toString() || item?.postId?.toString() || `post-${Math.random()}`
        }
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        onEndReached={handleLoadMore}
        ListFooterComponent={renderFooter}
        onEndReachedThreshold={0.7}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

})