import AsyncStorage from '@react-native-async-storage/async-storage';
import privateAPI from './privateAPI';

const refreshToken = async () => {
  try {
    const token = await AsyncStorage.getItem('token');
    const response = await privateAPI.post('user/refreshToken', {
      token: token,
    });
    console.log('Refresh token response:', response.data);
    const newToken = response.data.jwt;
    return newToken;
  } catch (error) {
    console.error('Error refreshing token:', error.message);
    return null;
  }
};
export default refreshToken;
