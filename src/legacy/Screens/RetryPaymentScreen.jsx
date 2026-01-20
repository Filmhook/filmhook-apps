import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, StyleSheet } from 'react-native';
import privateAPI from '../../api/privateAPI';
import { Text, View } from '../../components/themed';

const RetryPaymentScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const txnid = route.params?.txnid;

  const [loading, setLoading] = useState(true);
  const [paymentData, setPaymentData] = useState(null);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    const fetchPaymentDetails = async () => {
      try {
        const response = await privateAPI.get(`/api/booking/payment/retry-details`, {
          params: { txnid },
        });

        if (response.data.status === 1) {
          setPaymentData(response.data.data);
        } else {
          console.warn('Invalid or expired transaction.');
        }
      } catch (error) {
        console.error('Error fetching payment data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (txnid) {
      fetchPaymentDetails();
    }
  }, [txnid]);

  const handleRetry = async () => {
    if (!paymentData) return;

    setRetrying(true);

    const { amount, name: firstname, email, phone } = paymentData;

    const productinfo = 'Shooting Location Booking';

    try {
      navigation.navigate('PaymentScreen', {
        txnid,
        amount,
        firstname,
        email,
        phone,
        productinfo,
      });
    } catch (error) {
      console.error('Hash generation failed:', error);
      Alert.alert('Error', 'Could not generate payment hash');
    } finally {
      setRetrying(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.view}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!paymentData) {
    return (
      <View style={styles.view}>
        <Text>Unable to load payment data.</Text>
      </View>
    );
  }

  return (
    <View style={styles.view}>
      <Text style={styles.text}>Retry Payment</Text>
      <Text style={styles.text1}>Name: {paymentData.name}</Text>
      <Text>Transaction ID: {paymentData.txnid}</Text>
      <Text>Location: {paymentData.locationName}</Text>
      <Text>Check-In: {paymentData.checkIn}</Text>
      <Text>Check-Out: {paymentData.checkOut}</Text>
      <Text>Amount: ₹{paymentData.amount}</Text>

      <Button
        title={retrying ? 'Processing...' : 'Retry Now'}
        onPress={handleRetry}
        disabled={retrying}
      />
    </View>
  );
};

export default RetryPaymentScreen;

const styles = StyleSheet.create({
  text1: { marginTop: 10 },
  view: { padding: 20 },
  text: { fontSize: 18, fontWeight: 'bold' },

})