import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const StarRating = ({ maxStars = 5, initialRating = 0, onRatingChange }) => {
  const handleStarPress = index => {
    const newRating = index + 1;
    onRatingChange && onRatingChange(newRating);
  };

  return (
    <View style={styles.container}>
      {Array.from({ length: maxStars }).map((_, index) => (
        <TouchableOpacity key={index} onPress={() => handleStarPress(index)}>
          <Svg
            height="24"
            width="24"
            viewBox="0 0 24 24"
            fill={index < initialRating ? '#FFD700' : 'none'}
            stroke="#FFD700"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.73 5.82 22 7 14.14 2 9.27l6.91-1L12 2z" />
          </Svg>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default StarRating;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row'
  }
})
