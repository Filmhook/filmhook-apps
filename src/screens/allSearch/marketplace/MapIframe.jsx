import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState } from 'react';
import { Alert, StyleSheet } from 'react-native';

import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../../api/privateAPI';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { Text, TextInput, TouchableOpacity, View } from '../../../components/themed';

const ReviewForm = ({ propertyId }) => {
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRating = star => {
    setRating(star);
  };

  const submitReview = async () => {
    try {
      if (!rating || !reviewText.trim()) {
        Alert.alert('Validation', 'Please give a rating and write a review.');
        return;
      }

      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');
      const payload = {
        propertyId: propertyId,
        userId: Number(userId),
        rating: rating,
        reviewText: reviewText,
      };

      console.log('Review Payload:', payload);

      const response = await privateAPI.post('/api/shooting-location/review', payload);
      console.log('Response:', response.data);

      Alert.alert('Success', 'Review submitted successfully!');
      setRating(0);
      setReviewText('');
    } catch (error) {
      console.error('Error submitting review:', error);
      Alert.alert('Error', 'Something went wrong while submitting the review.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Write a Review</Text>

      {/* ⭐ Rating Section */}
      <View style={styles.ratingContainer}>
        {[1, 2, 3, 4, 5].map(star => (
          <TouchableOpacity key={star} onPress={() => handleRating(star)}>
            <MaterialIcons
              name={star <= rating ? 'star' : 'star-o'}
              size={responsiveFontSize(3)}
              color={star <= rating ? '#FFD700' : '#A9A9A9'}
              style={styles.starIcon}
            />
          </TouchableOpacity>
        ))}
      </View>

      {/* ✍️ Review Text */}
      <TextInput
        style={styles.textInput}
        placeholder="Write your review..."
        placeholderTextColor="#888"
        multiline
        value={reviewText}
        onChangeText={setReviewText}
      />

      {/* 📤 Submit Button */}
      <TouchableOpacity
        style={[styles.submitButton, loading && styles.submitDisable]}
        onPress={submitReview}
        disabled={loading}
      >
        <Text style={styles.submitText}>{loading ? 'Submitting...' : 'Submit Review'}</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ReviewForm;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(3),
    padding: responsiveWidth(5),
    margin: responsiveWidth(4),
    elevation: 3,
  },
  heading: {
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
    marginBottom: responsiveHeight(1.5),
    color: '#222',
  },
  ratingContainer: {
    flexDirection: 'row',
    marginBottom: responsiveHeight(2),
  },
  starIcon: {
    marginHorizontal: 5,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: responsiveWidth(2),
    minHeight: responsiveHeight(15),
    textAlignVertical: 'top',
    padding: responsiveWidth(3),
    fontSize: responsiveFontSize(1.8),
    color: '#000',
    marginBottom: responsiveHeight(2),
  },
  submitButton: {
    backgroundColor: '#007AFF',
    borderRadius: responsiveWidth(2),
    paddingVertical: responsiveHeight(1.5),
    alignItems: 'center',
    opacity: 1
  },
  submitText: {
    color: '#fff',
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
  },
  submitDisable: {
    backgroundColor: '#007AFF',
    borderRadius: responsiveWidth(2),
    paddingVertical: responsiveHeight(1.5),
    alignItems: 'center',
    opacity: 0.6
  }
});
