import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useContext, useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { ThemeContext } from '../../theme/ThemeProvider';

const GetBookingList = () => {
  const [bookings, setBookings] = useState([]);
  const { backgroundColor, color } = useContext(ThemeContext);

  useEffect(() => {
    const fetchBookings = async () => {
      const userId = await AsyncStorage.getItem('userId');
      try {
        const response = await axios.get(
          'https://filmhookapps.com/user/booking/getBookingsByUserId',
          {
            params: { userId: 3 },
            headers: {
              Authorization: `Bearer ${'eyJhbGciOiJIUzUxMiJ9.eyJ1c2VyTmFtZSI6Inlhc3dhbnRoc2hhbmthcjI3MDVAZ21haWwuY29tIiwidXNlclR5cGUiOiJJbmR1c3RyeVVzZXIiLCJpYXQiOjE3MTU4NDI3MzcsImV4cCI6MTcxNTg0MzkzN30.jXChoWyDalqkocGQ9-y4XJcUjw-NGgRW6zSyiOxbE_kHoaxv_Lrr3DA_Nchvwwv03zzrEGaKGk0KHgAEB1AryA'}`,
            },
          },
        );
        setBookings(response.data.data);
      } catch (error) {
        console.error('Error:', error);
      }
    };

    fetchBookings();
  }, []);

  const handleConfirmBooking = async (bookingId, bookingUserId) => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await axios.post(
        'https://filmhookapps.com/user/booking/updateBookingRequest',
        {
          bookingId,
          currentUserId: 3,
          bookingUserId,
          bookingStatus: 'Confirm',
        },
        {
          headers: {
            Authorization: `Bearer ${'eyJhbGciOiJIUzUxMiJ9.eyJ1c2VyTmFtZSI6Inlhc3dhbnRoc2hhbmthcjI3MDVAZ21haWwuY29tIiwidXNlclR5cGUiOiJJbmR1c3RyeVVzZXIiLCJpYXQiOjE3MTU4NDI3MzcsImV4cCI6MTcxNTg0MzkzN30.jXChoWyDalqkocGQ9-y4XJcUjw-NGgRW6zSyiOxbE_kHoaxv_Lrr3DA_Nchvwwv03zzrEGaKGk0KHgAEB1AryA'}`,
          },
        },
      );
      Alert.alert('Confirm', 'Booking Confirmed');
      console.log('Booking confirmed:', response.data);
      // Refresh bookings after confirmation
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleRejectBooking = async (bookingId, bookingUserId) => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await axios.post(
        'https://filmhookapps.com/user/booking/updateBookingRequest',
        {
          bookingId,
          currentUserId: 3,
          bookingUserId,
          bookingStatus: 'Reject',
        },
        {
          headers: {
            Authorization: `Bearer ${'eyJhbGciOiJIUzUxMiJ9.eyJ1c2VyTmFtZSI6Inlhc3dhbnRoc2hhbmthcjI3MDVAZ21haWwuY29tIiwidXNlclR5cGUiOiJJbmR1c3RyeVVzZXIiLCJpYXQiOjE3MTU4NDI3MzcsImV4cCI6MTcxNTg0MzkzN30.jXChoWyDalqkocGQ9-y4XJcUjw-NGgRW6zSyiOxbE_kHoaxv_Lrr3DA_Nchvwwv03zzrEGaKGk0KHgAEB1AryA'}`,
          },
        },
      );
      Alert.alert('Reject', 'Booking Rejected');
      console.log('Booking rejected:', response.data);
      // Refresh bookings after rejection
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.bookingContainer}>
      <View style={styles.parent}>
        <View
          style={{
            flexDirection: 'row',
            padding: responsiveWidth(1),
            width: responsiveWidth(75),
            flexWrap: 'wrap',
            backgroundColor: '#d8d9db',
            marginTop: responsiveHeight(1),
            elevation: responsiveWidth(2),
            marginBottom: responsiveHeight(2),
          }}
        >
          <View
            style={{
              flexDirection: 'column',
              alignItems: 'flex-start',
              columnGap: responsiveHeight(6),
            }}
          >
            <Text style={styles.lhs}>Project Name</Text>
            <Text style={styles.lhs}>From Date</Text>

            <Text style={styles.lhs}>To Date</Text>
          </View>
          <View
            style={{
              flexDirection: 'column',
              alignItems: 'flex-start',
              columnGap: responsiveHeight(6),
              left: responsiveWidth(10),
            }}
          >
            <Text style={styles.center}>:</Text>
            <Text style={styles.center}>:</Text>

            <Text style={styles.center}>:</Text>
          </View>

          <View
            style={{
              flexDirection: 'column',
              alignItems: 'flex-start',
              columnGap: responsiveHeight(6),
              left: responsiveWidth(15),
            }}
          >
            <Text style={styles.rhs}> {item.projectName}</Text>
            <Text style={styles.rhs}> {item.fromDate}</Text>

            <Text style={styles.rhs}> {item.toDate}</Text>
          </View>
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
          style={[styles.button2, styles.rejectButton]}
          onPress={() => handleRejectBooking(item.bookingId, item.bookingUserId)}
        >
          <Text style={styles.buttonText}>Reject</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Text style={styles.heading}>Booking List</Text>
      <FlatList
        data={bookings}
        renderItem={renderItem}
        keyExtractor={item => item.bookingId.toString()}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    fontFamily: 'Times New Roman',
    color: 'black',
  },
  bookingContainer: {
    marginBottom: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: 'black',
    borderRadius: 5,
    width: responsiveWidth(90),
  },

  buttonContainer: {
    flexDirection: 'row',

    marginTop: 10,
    left: responsiveWidth(30),
  },
  button: {
    padding: 10,
    borderRadius: 10,
  },
  button2: {
    padding: 10,
    borderRadius: 10,
    left: responsiveWidth(10),
  },
  rejectButton: {
    backgroundColor: 'red',
  },
  confirmButton: {
    backgroundColor: 'blue',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  parent: {
    // justifyContent:"center",
    // alignItems:'center'
    left: responsiveWidth(4),
  },
  lhs: {
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '800',
  },
  center: {
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '600',
  },
  rhs: {
    fontSize: responsiveFontSize(2),
    color: 'blue',
    fontWeight: '600',
  },
});

export default GetBookingList;
