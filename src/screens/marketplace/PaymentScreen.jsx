import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import privateAPI from '../../api/privateAPI';
import { View } from '../../components/themed';
// import styles from 'react-native-gifted-chat/src/styles';

const PayUScreen = ({ route, navigation }) => {
  const { txnid, amount, firstname, email, phone, productinfo } = route.params;

  const [htmlForm, setHtmlForm] = useState('');
  const [alertShown, setAlertShown] = useState(false); // Prevent multiple alerts

  useEffect(() => {
    const loadHashAndBuildForm = async () => {
      try {
        const response = await privateAPI.post('/payment/generateHash', {
          txnid,
          amount: amount.toString(),
          productinfo,
          firstname,
          email,
        });

        const hash = response.data.hash;
        console.log(hash, '-==-=-=-=-=-');
        const payuUrl = 'https://test.payu.in/_payment';
        const key = 'zSETn5';
        const surl = `https://success-nine.vercel.app`;
        const furl = `https://failure-kohl.vercel.app`;

        const form = `
          <html>
            <body onload="document.forms[0].submit()">
              <form action="${payuUrl}" method="post">
                <input type="hidden" name="key" value="${key}" />
                <input type="hidden" name="txnid" value="${txnid}" />
                <input type="hidden" name="amount" value="${amount}" />
                <input type="hidden" name="firstname" value="${firstname}" />
                <input type="hidden" name="email" value="${email}" />
                <input type="hidden" name="phone" value="${phone}" />
                <input type="hidden" name="productinfo" value="${productinfo}" />
                <input type="hidden" name="surl" value="${surl}" />
                <input type="hidden" name="furl" value="${furl}" />
                <input type="hidden" name="hash" value="${hash}" />
              </form>
            </body>
          </html>
        `;

        setHtmlForm(form);
      } catch (err) {
        console.error('Hash gen or form build error:', err);
      }
    };

    loadHashAndBuildForm();
  });

  const failurePayment = async () => {
    try {
      await privateAPI.post(`/api/booking/send-booking-email`, {
        txnid,
        status: 'Failure',
      });
      navigation.goBack();
    } catch (error) {
      console.error('Error sending failure mail:', error);
      Alert.alert('Error', 'Failed to notify backend about failure.');
    }
  };

  const SuccessPayment = async () => {
    try {
      await privateAPI.post(`/api/booking/send-booking-email`, {
        txnid,
        status: 'Success',
      });
      navigation.goBack();
    } catch (error) {
      console.error('Error sending failure mail:', error);
      Alert.alert('Error', 'Failed to notify backend about failure.');
    }
  };

  const handleNavigationChange = navState => {
    const url = navState.url;
    if (!alertShown) {
      if (url.includes('success-nine')) {
        setAlertShown(true);
        Alert.alert('Payment Successful', '🎉 Your payment was successful!', [
          { text: 'OK', onPress: () => SuccessPayment() },
        ]);
      } else if (url.includes('failure-kohl')) {
        setAlertShown(true);
        Alert.alert('Payment Failed', '❌ Your payment could not be completed.', [
          { text: 'OK', onPress: () => failurePayment() },
        ]);
      }
    }
  };

  if (!htmlForm) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <WebView
      originWhitelist={['*']}
      source={{ html: htmlForm, baseUrl: '' }}
      onNavigationStateChange={handleNavigationChange}
    />
  );
};

export default PayUScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center'
  }
})
