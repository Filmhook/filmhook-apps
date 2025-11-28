import React from 'react';
import { Pressable, StyleSheet, View, Dimensions, Text, ActivityIndicator } from 'react-native';
import ImageViewer from 'react-native-image-zoom-viewer';
import { Feather } from '@react-native-vector-icons/feather';
import { useRoute, useNavigation } from '@react-navigation/native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function CoverPicFullView() {
  const route = useRoute();
  const navigation = useNavigation();
  const { coverPics, activeIndex = 0 } = route.params || {};

  console.log(route, '////receiving///');

  // Add null/undefined check before mapping
  const imageUrls =
    coverPics && Array.isArray(coverPics) && coverPics.length > 0
      ? coverPics.map(pic => ({ url: pic.filePath }))
      : [];

  console.log(imageUrls, 'Imageurl');

  return (
    <View style={styles.container}>
      <View style={styles.closeButtonContainer}>
        {/* <Text style={styles.closeButtonText}>Close</Text> */}
        <Pressable
          style={{
            position: 'absolute',
            top: 40,
            right: 20,
            zIndex: 1,
            padding: 10,
            backgroundColor: 'white',
            borderRadius: 10,
          }}
          onPress={() => navigation.goBack()}
        >
          <Feather name="x" color="#00a2e8" size={30} />
        </Pressable>
      </View>
      {imageUrls.length > 0 ? (
        <ImageViewer
          imageUrls={imageUrls}
          index={activeIndex}
          backgroundColor="#fff"
          enableSwipeDown={true}
          onSwipeDown={() => navigation.goBack()}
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
  indicator: {
    position: 'absolute',
    top: 50,
    alignSelf: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  indicatorText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
