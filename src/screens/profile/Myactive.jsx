import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, Text, View } from 'react-native';

import { ThemeContext } from '../../../theme/ThemeProvider.js';
import loginCallInvitation from '../../../callInvitation/loginCallInvitation.js';
import { getCurrentLocation, getUserId } from '../../../../src/utils/utils.js';
import { HomescreenServices } from '../../../../src/hooks/services.js';
import PostContainer from '../.../screens/home/PostContainer.js';
import { DEFAULT_PAGE_SIZE } from '../../../../src/constants/constants.js';

export default function Postfeedcontainor() {
  const navigation = useNavigation();
  const route = useRoute();

  const { backgroundColor } = useContext(ThemeContext);

  const [userPost, setUserPost] = useState([]);
  const [pageNo, setPageNo] = useState(1);
  const [loading, setLoading] = useState(true);
  const [lat, setLat] = useState(0);
  const [lon, setLon] = useState(0);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(null);
  const [hasMoreData, setHasMoreData] = useState(true);

  const handlePostDeleted = deletedPostId => {
    setUserPost(prevPosts => prevPosts.filter(post => post.id !== deletedPostId));
  };

  useEffect(() => {
    const registerCallInvitation = async () => {
      const callUserId = await getUserId();
      const callUserName = await AsyncStorage.getItem('username');
      const profilePic = await AsyncStorage.getItem('profilePic');
      await loginCallInvitation(callUserId, callUserName, navigation, profilePic);
    };
    registerCallInvitation();
  }, []);

  const fetchPosts = async (page = 1, append = false) => {
    const userId = route.params.userId;

    try {
      if (page === 1) {
        setLoading(true);
        setHasMoreData(true);
      } else {
        setIsFetchingMore(true);
      }

      const response = await HomescreenServices.getPostsByUserId(userId, page, DEFAULT_PAGE_SIZE);

      if (response?.status === 1) {
        // Filter posts where user is creator OR is tagged
        const validPosts = response.data.filter(post => {
          if (!post || (!post.id && !post.postId)) return false;

          // Check if user is the creator
          const isCreator = post.userId === parseInt(userId);

          // Check if user is tagged in the post
          const isTagged =
            post.taggedUserss && Array.isArray(post.taggedUserss)
              ? post.taggedUserss.some(taggedUser => taggedUser.userId === parseInt(userId))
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
  };

  const refreshOnFocus = () => {
    setPageNo(1);
    setLoading(true);
    setError(null);
    setUserPost([]);
    fetchPosts(1, false);
    getCurrentLocation(setLat, setLon);
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      refreshOnFocus();
    });

    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    getCurrentLocation(setLat, setLon);
  }, []);

  const handleLoadMore = () => {
    if (!isFetchingMore && hasMoreData) {
      fetchPosts(pageNo, true);
    }
  };

  const renderFooter = () => {
    return isFetchingMore ? (
      <ActivityIndicator size="large" color="#0000ff" style={{ marginVertical: 20 }} />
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
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor }}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor }}>
        <Text>Error: {error}</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor }}>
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
