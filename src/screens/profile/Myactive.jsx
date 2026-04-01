import { useFocusEffect, useRoute } from '@react-navigation/native';
import LottieView from 'lottie-react-native';
import { useCallback, useContext, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { PostSkeletonList } from '../../components/PostSkeletonLoader';
import { Text, View } from '../../components/themed';
import { HomescreenServices } from '../../hooks/services';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';
import PostContainer from '../home/PostContainer.jsx';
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
    const routeUserId = route.params?.userId;
    const loginUserId = await getUserId();


    try {
      if (page === 1) {
        setLoading(true);
        setHasMoreData(true);
      } else {
        setIsFetchingMore(true);
      }

      const response = await HomescreenServices.getPostsByUserId(routeUserId, page, 30);

      if (response?.status === 1) {

        let validPosts = [];


        if (Number(loginUserId) === Number(routeUserId)) {

          validPosts = response.data.filter(post => {
            if (!post || (!post.id && !post.postId)) return false;

            const parsedUserId = Number(routeUserId);

            const isCreator = post.userId === parsedUserId;

            const isTagged =
              post.taggedUserss && Array.isArray(post.taggedUserss)
                ? post.taggedUserss.some(taggedUser => taggedUser.userId === parsedUserId)
                : false;

            return isCreator || isTagged;
          });

        }
        // ✅ If viewing someone else's profile
        else {
          validPosts = response.data || [];
        }

        if (append) {
          setUserPost(prev => [...prev, ...validPosts]);
          setPageNo(page + 1);
        } else {
          setUserPost(validPosts);
          setPageNo(2);
        }

        if (validPosts.length < 50) {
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
  }, [fetchPosts]);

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
        contentContainerStyle={{ flex: 1 }}
        data={userPost}
        renderItem={({ item, index }) => (
          <PostContainer
            isVisible={currentIndex === index}  // ✅ Pass boolean directly
            item={item}
            onPostDeleted={handlePostDeleted}
          />
        )}
        keyExtractor={item =>
          item?.id?.toString() || item?.postId?.toString() || `post-${Math.random()}`
        }
        onViewableItemsChanged={onViewableItemsChanged}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <LottieView
              source={require('../../assets/empty_container.json')}
              autoPlay
              loop
              style={styles.lottieAnimation}
            />
            <Text style={styles.emptyTitle}>No Posts Yet</Text>
            <Text style={styles.emptySubtitle}>Posts will appear here</Text>
          </View>
        )}
        viewabilityConfig={viewabilityConfig}
        onEndReached={handleLoadMore}
        ListFooterComponent={renderFooter}
        onEndReachedThreshold={0.7}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lottieAnimation: {
    width: 220,
    height: 220,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#555',
    marginTop: 10,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#999',
    marginTop: 6,
  },
})