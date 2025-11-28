// SkeletonCard.js
import { useRef, useEffect } from 'react';
import { Animated, View, StyleSheet } from 'react-native';

/**
 * Creates a reusable skeleton loading animation
 * @param {Object} options - Animation options
 * @param {number} options.duration - Animation duration (default: 800)
 * @param {Array} options.colors - Array of colors for shimmer effect
 * @returns {Object} Animation value and backgroundColor interpolation
 */
export const useSkeletonAnimation = (options = {}) => {
  const { duration = 800, colors = ['#e0e0e0', '#f5f5f5'] } = options;
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, {
          toValue: 1,
          duration,
          useNativeDriver: false,
        }),
        Animated.timing(shimmer, {
          toValue: 0,
          duration,
          useNativeDriver: false,
        }),
      ]),
    ).start();
  }, [shimmer, duration]);

  const backgroundColor = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: colors,
  });

  return { shimmer, backgroundColor };
};

/**
 * Generic SkeletonCard component
 * @param {Object} props - Component props
 * @param {Object} props.style - Custom styles
 * @param {number} props.imageSize - Size of skeleton image (default: 50)
 * @param {Array} props.lines - Array of line widths (default: ['70%', '40%'])
 */
const SkeletonCard = ({ style = {}, imageSize = 50, lines = ['70%', '40%'] }) => {
  const { backgroundColor } = useSkeletonAnimation();

  const styles = StyleSheet.create({
    skeletonCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 10,
      marginVertical: 6,
      backgroundColor: '#fff',
      borderRadius: 8,
      ...style,
    },
    skeletonImage: {
      width: imageSize,
      height: imageSize,
      borderRadius: 8,
    },
    skeletonTextWrapper: {
      marginLeft: 10,
      flex: 1,
    },
    skeletonLine: {
      height: 12,
      borderRadius: 6,
      marginVertical: 4,
    },
  });

  return (
    <View style={styles.skeletonCard}>
      <Animated.View style={[styles.skeletonImage, { backgroundColor }]} />
      <View style={styles.skeletonTextWrapper}>
        {lines.map((width, index) => (
          <Animated.View key={index} style={[styles.skeletonLine, { backgroundColor, width }]} />
        ))}
      </View>
    </View>
  );
};

export default SkeletonCard;
