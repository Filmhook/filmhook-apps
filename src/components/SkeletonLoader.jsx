import React, { useContext, useEffect, useRef } from 'react';

import { Animated, StyleSheet } from 'react-native';
import { ThemeContext } from '../theme/ThemeProvider';
import { View } from './themed';

const SkeletonLoader = () => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const theme = useContext(ThemeContext);
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <View style={styles.skeletonContainer}>
      <View style={[styles.skeletonItem, {backgroundColor: theme.backgroundColor}]}>
        <Animated.View style={[styles.skeletonAvatar, { opacity }]} />
        <View style={styles.skeletonDetails}>
          <Animated.View style={[styles.skeletonName, { opacity }]} />
          <Animated.View style={[styles.skeletonRole, { opacity }]} />
        </View>
        <Animated.View style={[styles.skeletonStatus, { opacity }]} />
      </View>
    </View>
  );
};

const SkeletonList = ({ count = 10 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonLoader key={index} />
      ))}
    </>
  );
};

const styles = StyleSheet.create({
  skeletonContainer: {
    marginBottom: 8,
  },
  skeletonItem: {
    backgroundColor: '#e8e8e8',
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  skeletonAvatar: {
    width: 70,
    height: 70,
    borderRadius: 99,
    backgroundColor: '#ccc',
    marginRight: 16,
  },
  skeletonDetails: {
    flex: 1,
  },
  skeletonName: {
    height: 20,
    backgroundColor: '#ccc',
    borderRadius: 4,
    marginBottom: 8,
    width: '70%',
  },
  skeletonRole: {
    height: 14,
    backgroundColor: '#ccc',
    borderRadius: 4,
    width: '50%',
  },
  skeletonStatus: {
    width: 70,
    height: 30,
    backgroundColor: '#ccc',
    borderRadius: 5,
  },
});

export { SkeletonList, SkeletonLoader };

