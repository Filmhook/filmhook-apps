import React, { useEffect } from 'react';
import { StatusBar, StyleSheet } from 'react-native';

// import Video from 'react-native-fast-video';
import Video from 'react-native-video';
import { View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
const LoadingScreen = ({ navigation }) => {
  useEffect(() => {
    const timeout = setTimeout(() => {
      navigation.navigate('SignUpRoot');
    }, 3500);

    return () => clearTimeout(timeout);
  }, [navigation]);
  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <Video
        source={Images.splashVideo}
        style={styles.video}
        resizeMode="stretch"
        repeat={false}
        onError={error => console.log(error)}
        onBuffer={buffer => console.log(buffer)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  video: {
    width: '100%',
    height: '100%',
  },
});

export default LoadingScreen;
