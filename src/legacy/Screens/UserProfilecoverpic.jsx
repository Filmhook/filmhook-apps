import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, Dimensions } from 'react-native';
import privateAPI from '../../api/privateAPI';
import ImageViewer from 'react-native-image-zoom-viewer';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function UserProfileCoverPic({ route }) {
  const { userId } = route.params;
  const [coverPics, setCoverPics] = useState([]);
  const [noCoverPics, setNoCoverPics] = useState(false);

  useEffect(() => {
    const fetchCoverPics = async () => {
      try {
        const response = await privateAPI.post('user/getCoverPic', { userId });
        const data = response.data;
        console.log('data', data);
        if (data.status === 1 && Array.isArray(data.data) && data.data.length > 0) {
          const coverImages = data.data.map(pic => ({ url: pic.filePath }));
          setCoverPics(coverImages);
          setNoCoverPics(false);
        } else {
          setNoCoverPics(true);
        }
      } catch (error) {
        console.log('Error fetching cover pictures:', error);
        setNoCoverPics(true);
      }
    };

    fetchCoverPics();
  }, [userId]);

  return (
    <View style={styles.container}>
      {coverPics.length > 0 ? (
        <ImageViewer
          imageUrls={coverPics}
          style={styles.imageViewer}
          backgroundColor="#fff"
          enableSwipeDown={true}
        />
      ) : (
        <View style={styles.slide}>
          <Text style={styles.noCoverText}>No cover pics available</Text>
        </View>
      )}
    </View>
  );
}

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
