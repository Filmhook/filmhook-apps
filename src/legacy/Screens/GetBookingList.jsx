import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useContext, useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';

const GetBookingList = () => {
  const [bookings, setBookings] = useState([]);
  const { backgroundColor, color } = useContext(ThemeContext);

  useEffect(() => {
    const fetchBookings = async () => {
      const userId = await AsyncStorage.getItem('userId');
      try {
        const response = await privateAPI.get('user/booking/getBookingsByUserId', {
          params: {
            userId: userId,
          },
        });
        setBookings(response.data.data);
      } catch (error) {
        console.log('Error:', error);
      }
    };

    fetchBookings();
  }, []);

  const handleConfirmBooking = async (bookingId, bookingUserId) => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await privateAPI.post('user/booking/updateBookingRequest', {
        bookingId: bookingId,
        currentUserId: userId,
        bookingUserId: bookingUserId,
        bookingStatus: 'Confirm',
      });
      Alert.alert('Confirm', 'Booking Confirmed');
      console.log('Booking confirmed:', response.data);
    } catch (error) {
      console.log('Error:', error);
    }
  };

  const handleRejectBooking = async (bookingId, bookingUserId) => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await privateAPI.post('user/booking/updateBookingRequest', {
        bookingId: bookingId,
        currentUserId: userId,
        bookingUserId: bookingUserId,
        bookingStatus: 'Reject',
      });
      Alert.alert('Reject', 'Booking Rejected');
      console.log('Booking rejected:', response.data);
    } catch (error) {
      console.log('Error:', error);
    }
  };

  const renderItem = ({ item }) => (
    <View style={[styles.bookingContainer, { borderColor: color }]}>
      <View style={styles.detailsContainer}>
        <View style={styles.row}>
          <Text style={styles.label}>Project Name</Text>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.value}>{item.projectName}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>From Date</Text>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.value}>{item.fromDate}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>To Date</Text>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.value}>{item.toDate}</Text>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.confirmButton]}
          onPress={() => handleConfirmBooking(item.bookingId, item.bookingUserId)}
        >
          <Text style={styles.buttonText}>Confirm</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.rejectButton]}
          onPress={() => handleRejectBooking(item.bookingId, item.bookingUserId)}
        >
          <Text style={styles.buttonText}>Reject</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Text style={[styles.heading, { color: color }]}>Booking List</Text>
      <FlatList
        data={bookings}
        renderItem={renderItem}
        keyExtractor={item => item.bookingId.toString()}
        contentContainerStyle={styles.flatListContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: responsiveWidth(5),
    paddingTop: responsiveHeight(2),
  },
  heading: {
    fontSize: responsiveFontSize(3),
    fontWeight: 'bold',
    marginBottom: responsiveHeight(2),
    fontFamily: 'Times New Roman',
    textAlign: 'center',
  },
  flatListContent: {
    paddingBottom: responsiveHeight(2),
  },
  bookingContainer: {
    marginBottom: responsiveHeight(2),
    padding: responsiveWidth(4),
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  detailsContainer: {
    backgroundColor: '#d8d9db',
    padding: responsiveWidth(3),
    borderRadius: 5,
    marginBottom: responsiveHeight(1.5),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
  },
  label: {
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '800',
    flex: 2,
  },
  colon: {
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '600',
    marginHorizontal: responsiveWidth(2),
  },
  value: {
    fontSize: responsiveFontSize(2),
    color: 'blue',
    fontWeight: '600',
    flex: 3,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: responsiveHeight(1),
  },
  button: {
    paddingVertical: responsiveHeight(1.5),
    paddingHorizontal: responsiveWidth(8),
    borderRadius: 10,
    minWidth: responsiveWidth(35),
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButton: {
    backgroundColor: 'blue',
  },
  rejectButton: {
    backgroundColor: 'red',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: responsiveFontSize(1.8),
  },
});

export default GetBookingList;
