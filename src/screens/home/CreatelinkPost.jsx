import AsyncStorage from '@react-native-async-storage/async-storage';
import Feather from '@react-native-vector-icons/feather';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import React, { useCallback, useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  ToastAndroid,
} from 'react-native';
import GetLocation from 'react-native-get-location';
import { PERMISSIONS, request } from 'react-native-permissions';
import { responsiveHeight } from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import {
  ScrollView,
  Text, TextInput, TouchableOpacity, View
} from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import eventEmitter from '../../legacy/Screens/EventEmitter';
import { usePostStore } from '../../state/zustand/usePostStore';
import { ThemeContext } from '../../theme/ThemeProvider';

const CreateLinkPost = ({ route }) => {
  const { selectedUsers = [], selectedUserNames = [] } = route.params || {};
  const [link, setLink] = useState('');
  console.log("link=====", link)
  const [videoId, setVideoId] = useState(null);
  const [data, setData] = useState('');
  const navigation = useNavigation();
  const [selectedVisibility, setSelectedVisibility] = useState('public');
  const [isLoading, setIsLoading] = useState(false);
  const { setSaveUserPost } = usePostStore(s => s);
  const [userLoading, setUserLoading] = useState(true);
  const [review, setReview] = useState(null);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState(null);
  const theme = useContext(ThemeContext);

  useEffect(() => {
    const loadReview = async () => {
      try {
        const savedReview = await AsyncStorage.getItem('review');
        if (savedReview !== null) {
          setReview(savedReview);
        }
      } catch (error) {
        console.log('Error loading review:', error);
      }
    };

    loadReview();
  }, []);
  const handleTextChange = text => {
    setLink(text);
    const id = extractYouTubeId(text);
    if (id) setVideoId(id);
    else setVideoId(null);
  };

  const extractYouTubeId = url => {
    const regex = /(?:v=|\.be\/)([^&\n?#]+)/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  useEffect(() => {
    const fetchData = async () => {
      const userId = await AsyncStorage.getItem('userId');
      const url = 'user/getUserId';
      const payload = { userId };

      try {
        setUserLoading(true);
        const response = await privateAPI.post(url, payload);
        setData(response.data.data);
      } catch (error) {
        console.log('Error fetching user:', error);
      } finally {
        setUserLoading(false);
      }
    };

    fetchData();
  }, []);


  const requestLocationPermission = useCallback(async () => {
    try {
      let permission;
      if (Platform.OS === 'ios') {
        permission = PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
      } else {
        permission = PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
      }

      const result = await request(permission);
      if (result === 'granted') {
        getLocation();
      } else {
        console.log('Location permission denied');
      }
    } catch (err) {
      console.log('Error requesting location permission', err);
    }
  }, [getLocation]);

  useEffect(() => {
    requestLocationPermission();
  }, [requestLocationPermission]);

  const handleRemoveTaggedUser = (index) => {
    const updatedUserNames = [...selectedUserNames];
    const updatedUsers = [...selectedUsers];

    updatedUserNames.splice(index, 1);
    updatedUsers.splice(index, 1);

    navigation.setParams({
      selectedUsers: updatedUsers,
      selectedUserNames: updatedUserNames,
    });
  };
  const getLocation = useCallback(async () => {
    setLoading(true);

    GetLocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 60000,
    })
      .then(location => {
        setLoading(false);
        setLocation(location);
        fetchAddress(location.latitude, location.longitude);
        console.log(location.latitude, location.longitude);
      })
      .catch(error => {
        setLoading(false);
        console.log('Error getting location', error);
      });
  }, []);

  const fetchAddress = async (latitude, longitude) => {
    const API_KEY = 'AIzaSyBgODGGAZDPgnGCEG31x3kOEtYaTTMz9rE';
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${API_KEY}`;

    try {
      const response = await axios.get(url);
      const address = response.data.results[4].formatted_address;
      setAddress(address);
    } catch (err) {
      console.log('Error fetching address:', err);
    }
  };

  const handlePost = async () => {
    try {
      setIsLoading(true);
      const userId = await AsyncStorage.getItem('userId');

      // ✅ Validation
      if (!link.trim()) {
        setIsLoading(false);
        Alert.alert('Error', 'Please paste at least one YouTube link.');
        return;
      }

      const formData = new FormData();
      formData.append('userId', userId);
      formData.append('taggedUsers', selectedUsers);
      formData.append('postLinkUrl', link.trim());
      formData.append('latitude', location?.latitude ?? '');
      formData.append('longitude', location?.longitude ?? '');
      formData.append('address', address ?? '');

      formData.append('privateOrPublic', selectedVisibility === 'Private');

      // ✅ API call
      const response = await privateAPI.post('user/post/savePost', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.status === 200 && response.data.status === 1) {
        const responsePost = response.data.data;
        setSaveUserPost(responsePost);
        ToastAndroid.show('Post created successfully ✅', ToastAndroid.SHORT);

        setIsLoading(false);
        eventEmitter.emit('refreshPostfeedContainer');

        // Small delay ensures Toast finishes and navigation context is ready
        setTimeout(() => {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Tabbar' }],
          });
        }, 800);
      } else {
        setIsLoading(false);
        Alert.alert('Failed', response.data.message || 'Unable to create post.');
      }
    } catch (error) {
      setIsLoading(false);
      console.error('Error creating post:', error);
      Alert.alert('Error', error.message || 'Something went wrong while creating post.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.backgroundColor }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={80}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Ionicons name="create-outline" size={20} color="#000" />
          <Text style={styles.headerText}>Create Link Post</Text>
        </View>

        {userLoading ? (
          <SkeletonLoader count={10} />
        ) : (
          <View style={styles.userInfo}>
            <View style={styles.avatarContainer}>
              <Image
                source={
                  data?.userProfilePic && data.userProfilePic.trim() !== ''
                    ? { uri: data.userProfilePic }
                    : Images.profile3d
                }
                style={styles.avatar}
              />
              <View style={styles.ratingBadge}>
                <Text style={styles.ratingText}>{review}⭐</Text>
              </View>
            </View>
            <View style={styles.innerContainer}>
              <Text style={styles.userName}>{data.userName}</Text>
              <Text style={styles.userType}>{data.professionNames}</Text>
              <View style={styles.loaderContainer}>
                <Text style={styles.userLocation}>📍 </Text>

                {loading ? (
                  <ActivityIndicator size="small" color="#00a2e8" />
                ) : (
                  <Text style={styles.userLocation}>
                    {address || 'Fetching location...'}
                  </Text>
                )}
              </View>
            </View>
          </View>
        )}

        <View style={styles.taggedUserNamesContainerMain}>
          {selectedUserNames.map((name, index) => (
            <View
              key={index}
              style={styles.taggedUserNamesContainer}>
              <Text
                style={styles.taggedUsers}>
                @{name.trim()}
              </Text>

              <Pressable onPress={() => handleRemoveTaggedUser(index)}>
                <Feather name='x' size={20} color="red" />
              </Pressable>
            </View>
          ))}
        </View>
        {/* Input */}
        <TextInput
          style={styles.input}
          placeholder="Paste YouTube link..."
          placeholderTextColor="rgb(145, 145, 145)"
          multiline
          onChangeText={handleTextChange}
          value={link}
        />

        {videoId && (
          <View style={styles.videoPreview}>
            <Image
              source={{ uri: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` }}
              style={styles.thumbnail}
            />
            <View style={styles.playIconContainer}>
              <Ionicons name="play-circle" size={50} color="white" />
            </View>
          </View>
        )}

        <View style={styles.visibilityRow}>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('Tagpeople', {
                currentTaggedUsers: selectedUsers,
                currentTaggedUserNames: selectedUserNames,
                onDone: ({ taggedUsers, taggedUserNames }) => {
                  navigation.setParams({
                    selectedUsers: taggedUsers,
                    selectedUserNames: taggedUserNames,
                  });
                },
              })
            }
          >
            <FontAwesome name="tag" size={30} color="#00a2e8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.iconContainer,
              selectedVisibility === 'public' && styles.selectedIconContainer,
            ]}
            onPress={() => setSelectedVisibility('public')}
          >
            <FontAwesome
              name="globe"
              size={28}
              color={selectedVisibility === 'public' ? '#fff' : '#00a2e8'}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.iconContainer,
              selectedVisibility === 'private' && styles.selectedIconContainer,
            ]}
            onPress={() => setSelectedVisibility('private')}
          >
            <Ionicons
              name="lock-closed-outline"
              size={28}
              color={selectedVisibility === 'private' ? '#fff' : '#00a2e8'}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.postButton} onPress={handlePost}>
            {isLoading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Text style={styles.postText}>Post</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default CreateLinkPost;

const styles = StyleSheet.create({
  taggedUserNamesContainerMain: {
    flexDirection: "row",
    width: "100%",
    flexWrap: "wrap",
    marginLeft: 6,
  },
  taggedUserNamesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    margin: 4,
    backgroundColor: "#E0F7FA",
    borderRadius: 10,
    columnGap: 6
  },
  taggedUsers: {
    color: 'blue',
    fontSize: responsiveHeight(2),
    fontWeight: '500',
  },
  innerContainer: { flex: 1, marginLeft: 10 },
  loaderContainer: { flexDirection: 'row', alignItems: 'center' },
  container: { flex: 1, paddingHorizontal: 12 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#ddd',
  },
  headerText: { fontSize: 18, fontWeight: '600', marginLeft: 6 },
  userInfo: { flexDirection: 'row', alignItems: 'center', marginTop: 15 },
  avatarContainer: { alignItems: 'center' },
  avatar: { width: 55, height: 55, borderRadius: 30, borderWidth: 3, borderColor: '#00a2e8' },
  ratingBadge: {
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 8,
    bottom: 10,
    borderWidth: 1
  },
  ratingText: { fontSize: 12, fontWeight: '600' },
  userName: { fontSize: 16, fontWeight: 'bold', },
  userType: { fontSize: 13 },
  userLocation: { fontSize: 12 },
  input: {
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 10,
    textAlignVertical: 'top',
    color:"#00a2e8"
  },
  videoPreview: {
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  thumbnail: { width: '100%', height: 220, borderRadius: 10 },
  playIconContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)'
  },
  visibilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    justifyContent: 'space-around',
  },
  iconContainer: {
    padding: 8,
    borderRadius: 8,
  },
  selectedIconContainer: {
    backgroundColor: '#00a2e8',
  },
  postButton: {
    backgroundColor: '#00a2e8',
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
  postText: { fontWeight: 'bold' },

});
