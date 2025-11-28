import React from 'react';
import { View, Button } from 'react-native';

const PaymentHome = ({ navigation }) => {
  const payUBaseUrl = 'https://test.payu.in/_payment'; // Use sandbox URL for testing
  // For live mode: "https://secure.payu.in/_payment"

  const initiatePayU = async () => {
    const paymentData = {
      txnid: '123456789',
      amount: '100.00',
      productinfo: 'Test Product',
      firstname: 'John',
      email: 'john@example.com',
    };

    try {
      const response = await fetch('http://your-backend-url/api/payu/generateHash', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentData),
      });

      const data = await response.json();
      const hash = data.hash;

      const payUUrl = `https://test.payu.in/_payment?key=yourMerchantKey&txnid=${paymentData.txnid}&amount=${paymentData.amount}&productinfo=${paymentData.productinfo}&firstname=${paymentData.firstname}&email=${paymentData.email}&hash=${hash}`;

      navigation.navigate('PayUScreen', { paymentUrl: payUUrl });
    } catch (error) {
      console.error('Error generating hash:', error);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Button
        title="Pay with PayU"
        onPress={() => navigation.navigate('PayUScreen', { paymentUrl: payUBaseUrl })}
      />
    </View>
  );
};

export default PaymentHome;
