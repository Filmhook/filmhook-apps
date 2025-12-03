// ==================== hooks/useNotifications.js ====================
import { useCallback, useEffect, useState } from 'react';
import privateAPI from '../api/privateAPI';

export const useNotifications = () => {
  const [unseenCount, setUnseenCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchUnseenCount = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await privateAPI.get('/chat/getInAppNotification?page=0&size=20');
      const count = response?.data?.data?.unseenCount ?? 0;
      setUnseenCount(count);
    } catch (err) {
      console.error('Error fetching unseenCount:', err);
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUnseenCount();
  }, [fetchUnseenCount]);

  return { 
    unseenCount, 
    isLoading, 
    error, 
    refreshCount: fetchUnseenCount 
  };
};
