import React from 'react';
import { Image } from 'react-native';
import { View, StyleSheet, Dimensions } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

const { width, height } = Dimensions.get('window');

const Homepostfullview = ({ route }) => {
  const { filePath } = route.params;
  console.log('filepath', filePath);

  return (
    <View style={styles.container}>
      <Image source={{ uri: filePath }} style={styles.profileImage} resizeMode="stretch" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // width:'100%',
    // height:'50%',
  },
  profileImage: {
    width: width,
    height: '50%', // Adjusted height to 80%
    resizeMode: 'stretch', // Ensure the image maintains its aspect ratio
  },
});

export default Homepostfullview;

// import React from 'react';
// import { View, StyleSheet, Dimensions } from 'react-native';
// import FastImage from "@d11/react-native-fast-image";

// const { width, height } = Dimensions.get('window');

// const Homepostfullview = ({ route }) => {
//   const { filePaths } = route.params;
//   console.log("filePaths", filePaths);

//   const renderItem = ({ item }) => (
//     <View style={styles.slide}>
//       <FastImage
//         source={{ uri: item }}
//         style={styles.profileImage}
//         resizeMode={FastImage.resizeMode.contain}
//       />
//     </View>
//   );

//   return (
//     <View style={styles.container}>
//       <Carousel
//         data={filePaths}
//         renderItem={renderItem}
//         sliderWidth={width}
//         itemWidth={width}
//         layout={'default'}
//       />
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
//   slide: {
//     justifyContent: 'center',
//     alignItems: 'center',
//     width: width,
//     height: height,
//   },
//   profileImage: {
//     width: width,
//     height: height,
//   },
// });

// export default Homepostfullview;
