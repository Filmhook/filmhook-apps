// ==================== hooks/useProfilePicture.js ====================
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import privateAPI from '../api/privateAPI';
import eventEmitter from '../legacy/Screens/EventEmitter';

export const useProfilePicture = () => {
  const [filePath, setFilePath] = useState(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfilePicture = async () => {
      try {
        setIsLoading(true);
        const id = await AsyncStorage.getItem('userId');

        if (id) {
          const response = await privateAPI.post('/user/getProfilePic', {
            userId: Number(id),
          });

          const responseData = response?.data;

          if (responseData?.status === 1 && responseData?.data?.filePath) {
            setFilePath(responseData.data.filePath);
          } else {
            setFilePath(null);
          }
        }
      } catch (err) {
        console.error('Error fetching profile picture:', err);
        setFilePath(null);
        setError(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfilePicture();

    // Listen for profile pic updates via event emitter
    const handleProfilePicUpdate = (newProfilePic) => {
      setFilePath(newProfilePic);
    };

    eventEmitter.on('updateProfilePic', handleProfilePicUpdate);

    return () => {
      eventEmitter.removeListener('updateProfilePic', handleProfilePicUpdate);
    };
  }, []);

  return { filePath, isLoading, error };
};
