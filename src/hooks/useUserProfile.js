// ==================== hooks/useUserProfile.js ====================
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import privateAPI from '../api/privateAPI';
import { UserServices } from '../hooks/services';
import { getUserId } from '../utils/utils';

export const useUserProfile = () => {
  const [userId, setUserId] = useState(null);
  const [userType, setUserType] = useState('');
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adminRating, setadminRating] = useState('');

  // Fetch userId
  useEffect(() => {
    const fetchUserId = async () => {
      try {
        const id = await getUserId();
        setUserId(id);
      } catch (err) {
        console.error('Error fetching userId:', err);
        setError(err);
      }
    };
    fetchUserId();
  }, []);

  // Fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      if (!userId) return;

      try {
        setIsLoading(true);
        const response = await privateAPI.post('user/getUserId', { userId });

        const data = response?.data?.data;
        setUserData(data);
        setUserType(data?.userType || '');
        setadminRating(parseFloat(data?.adminRating) || 0);
        // Store admin review
        const response2 = await UserServices.fetchUserDetails(userId);
        const reviewValue = response2?.adminReview ?? 0;
        const numericReview = parseFloat(reviewValue);

        if (!isNaN(numericReview)) {
          await AsyncStorage.setItem('review', numericReview.toString());
        }
      } catch (err) {
        console.error('Error fetching user data:', err);
        setError(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, [userId]);

  return { userId, userType, userData, adminRating, isLoading, error };
};
