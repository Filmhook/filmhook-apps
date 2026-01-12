import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import React from 'react';
import { StyleSheet } from 'react-native';
import ImageViewer from 'react-native-image-zoom-viewer';
import { Pressable, Text, View } from '../../components/themed';

export default function CoverPicFullView() {
  const route = useRoute();
  const navigation = useNavigation();
  const { coverPics, activeIndex = 0 } = route.params || {};
  const imageUrls =
    coverPics && Array.isArray(coverPics) && coverPics.length > 0
      ? coverPics.map(pic => ({ url: pic.filePath }))
      : [];

  return (
    <View style={styles.container}>
      <View style={styles.closeButtonContainer}>
        <Pressable
          style={styles.closeButton}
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
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 1,
    padding: 10,
    backgroundColor: 'white',
    borderRadius: 10,
  },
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
});
