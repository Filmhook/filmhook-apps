import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, Dimensions } from 'react-native';
import privateAPI from '../../api/privateAPI';
import ImageViewer from 'react-native-image-zoom-viewer';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const UserProfilefullview = ({ route }) => {
  const { userId } = route.params;
  console.log('Userprofile', userId);
  const [imageURLs, setImageURLs] = useState([]);
  const [noProfilePic, setNoProfilePic] = useState(false);

  useEffect(() => {
    const fetchProfilePic = async () => {
      try {
        const response = await privateAPI.post('user/getProfilePic', { userId });
        const data = response.data;
        if (data.status === 1 && data.data) {
          setImageURLs([{ url: data.data.filePath }]);
          setNoProfilePic(false);
        } else {
          setNoProfilePic(true);
        }
      } catch (error) {
        console.log('Error fetching profile picture:', error);
        setNoProfilePic(true);
      }
    };

    fetchProfilePic();
  }, [userId]);

  return (
    <View style={styles.container}>
      {imageURLs.length > 0 ? (
        <ImageViewer
          imageUrls={imageURLs}
          style={styles.imageViewer}
          backgroundColor="#fff"
          enableSwipeDown={true}
        />
      ) : (
        <View style={styles.slide}>
          <Text style={styles.noCoverText}>No profile pic available</Text>
        </View>
      )}
    </View>
  );
};

export default UserProfilefullview;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noCoverText: {
    fontSize: 16,
    color: '#333',
  },
  imageViewer: {
    width: screenWidth,
    height: screenHeight,
  },
});
