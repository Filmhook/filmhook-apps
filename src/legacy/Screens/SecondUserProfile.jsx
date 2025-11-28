import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SecondUserProfile = () => {
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    const getFollowState = async () => {
      try {
        const followState = await AsyncStorage.getItem('isFollowing');
        if (followState !== null) {
          setIsFollowing(JSON.parse(followState));
        }
      } catch (error) {
        console.error('Failed to load follow state:', error);
      }
    };

    getFollowState();
  }, []);

  const handleFollowToggle = async () => {
    try {
      const newFollowState = !isFollowing;
      setIsFollowing(newFollowState);
      await AsyncStorage.setItem('isFollowing', JSON.stringify(newFollowState));
    } catch (error) {
      console.error('Failed to save follow state:', error);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handleFollowToggle}>
        <Text style={styles.followText}>{isFollowing ? 'Following' : 'Follow'}</Text>
      </TouchableOpacity>
      <Text style={styles.profileText}>SecondUserProfile</Text>
    </View>
  );
};

export default SecondUserProfile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5FCFF',
    padding: 20,
  },
  followText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E90FF',
  },
  profileText: {
    marginTop: 20,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
});
