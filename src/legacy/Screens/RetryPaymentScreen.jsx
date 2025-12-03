// import React, { useEffect, useState } from 'react';
// import { View, Text, ActivityIndicator, Button } from 'react-native';
// import { useRoute } from '@react-navigation/native';
// import privateAPI from '../../api/privateAPI';

// const RetryPaymentScreen = () => {
//     const route = useRoute();
//     const txnid = route.params?.txnid;
//     const [loading, setLoading] = useState(true);
//     const [paymentData, setPaymentData] = useState(null);

//     useEffect(() => {
//         const fetchPaymentDetails = async () => {
//             try {
//                 const response = await privateAPI.get(`/api/booking/payment/retry-details`, {
//                     params: { txnid },
//                 });

//                 if (response.data.status === 1) {
//                     setPaymentData(response.data.data);
//                 } else {
//                     console.warn('Invalid or expired transaction.');
//                 }
//             } catch (error) {
//                 console.error('Error fetching payment data:', error);
//             } finally {
//                 setLoading(false);
//             }
//         };

//         if (txnid) {
//             fetchPaymentDetails();
//         }
//     }, [txnid]);

//     const handleRetry = () => {
//         // Implement retry logic (e.g., redirect to payment gateway)
//         console.log('Retrying payment for:', txnid);
//     };

//     if (loading) {
//         return (
//             <View style={{ padding: 20 }}>
//                 <ActivityIndicator size="large" />
//             </View>
//         );
//     }

//     if (!paymentData) {
//         return (
//             <View style={{ padding: 20 }}>
//                 <Text>Unable to load payment data.</Text>
//             </View>
//         );
//     }

//     return (
//         <View style={{ padding: 20 }}>
//             <Text style={{ fontSize: 18, fontWeight: 'bold', color: 'black' }}>Retry Payment</Text>
//             <Text style={{ marginTop: 10 }}>Name: {paymentData.name}</Text>
//             <Text>Transaction ID: {paymentData.txnid}</Text>
//             <Text>Location: {paymentData.locationName}</Text>
//             <Text>Check-In: {paymentData.checkIn}</Text>
//             <Text>Check-Out: {paymentData.checkOut}</Text>
//             <Text>Amount: ₹{paymentData.amount}</Text>

//             <Button title="Retry Now" onPress={handleRetry} style={{ marginTop: 20 }} />
//         </View>
//     );
// };

// export default RetryPaymentScreen;

import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, Button, Alert } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import privateAPI from '../../api/privateAPI';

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
      // const hashResponse = await privateAPI.post('/payment/generateHash', {
      //     txnid,
      //     amount,
      //     productinfo,
      //     firstname,
      //     email,
      // });

      // const hash = hashResponse.data.hash;

      // if (!hash) {
      //     Alert.alert('Error', 'Failed to generate hash');
      //     setRetrying(false);
      //     return;
      // }

      navigation.navigate('PaymentScreen', {
        txnid,
        amount,
        firstname,
        email,
        phone,
        // hash,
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
      <View style={{ padding: 20 }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!paymentData) {
    return (
      <View style={{ padding: 20 }}>
        <Text>Unable to load payment data.</Text>
      </View>
    );
  }

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 18, fontWeight: 'bold', color: 'black' }}>Retry Payment</Text>
      <Text style={{ marginTop: 10 }}>Name: {paymentData.name}</Text>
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
