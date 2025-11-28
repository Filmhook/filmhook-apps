import React, { useState, useEffect } from 'react';
import { ActivityIndicator, View, StyleSheet, Alert } from 'react-native';
import WebView from 'react-native-webview';
import privateAPI from '../../api/privateAPI';
const getQueryParams = url => {
  const params = {};
  try {
    const queryString = url.split('?')[1] || '';
    const pairs = queryString.split('&');
    for (let pair of pairs) {
      if (!pair) continue;
      const [key, value] = pair.split('=');
      params[decodeURIComponent(key)] = decodeURIComponent(value || '');
    }
  } catch (err) {
    console.error('Error parsing query params:', err);
  }
  return params;
};

const PayUScreen = ({ route, navigation }) => {
  const {
    txnid,
    amount,
    firstname,
    email,
    phone,
    productinfo,
    hash,
    key,
    savedProjectId,
    userId,
    liveDays,
    teamNeed,
  } = route.params;
  console.log('============routeparams==============', route.params);
  const [htmlForm, setHtmlForm] = useState('');
  const [alertShown, setAlertShown] = useState(false);
  const [surl, setSurl] = useState('');
  const [furl, setFurl] = useState('');

  useEffect(() => {
    const buildForm = () => {
      const payuUrl = 'https://test.payu.in/_payment';
      const successUrl = `https://filmhookapps.com/audition/payment-success?txnid=${txnid}`;
      const failureUrl = `https://filmhookapps.com/audition/payment-failure?txnid=${txnid}`;

      setSurl(successUrl);
      setFurl(failureUrl);

      const form = `
  <html>
    <body onload="document.forms[0].submit()">
      <form action="${payuUrl}" method="post">
        <input type="hidden" name="key" value="${key}" />
        <input type="hidden" name="txnid" value="${txnid}" />
        <input type="hidden" name="amount" value="${Number(amount).toFixed(2)}" />
        <input type="hidden" name="productinfo" value="${productinfo}" />
        <input type="hidden" name="firstname" value="${firstname}" />
        <input type="hidden" name="email" value="${email}" />
        <input type="hidden" name="phone" value="${phone}" />
        <input type="hidden" name="surl" value="${successUrl}" />
        <input type="hidden" name="furl" value="${failureUrl}" />
        <input type="hidden" name="hash" value="${hash}" />
      </form>
    </body>
  </html>
`;

      setHtmlForm(form);
    };

    buildForm();
  }, [txnid, amount, firstname, email, phone, productinfo, hash, key]);

  // ✅ Backend API failure
  const failurePayment = async (errorMessage = 'Payment failed') => {
    try {
      await privateAPI.post('/audition/payment-failure', null, {
        params: { txnid, errorMessage },
      });
      navigation.replace('AuditionPayment', {
        txnid,
        amount,
        firstname,
        email,
        phone,
        productinfo,
        hash,
        key,
        savedProjectId,
        userId,
        liveDays,
        teamNeed,
      });
    } catch (error) {
      console.error('Error sending failure info:', error);
      Alert.alert('Error', 'Failed to notify backend about failure.');
    }
  };

  // ✅ Backend API success
  const successPayment = async () => {
    try {
      await privateAPI.post('/audition/payment-success', null, {
        params: { txnid },
      });
      navigation.replace('SearchBars');
    } catch (error) {
      console.error('Error sending success info:', error);
      Alert.alert('Error', 'Failed to notify backend about success.');
    }
  };

  const handleUrlCheck = url => {
    const lowerUrl = url.toLowerCase();

    if (!alertShown) {
      // ✅ Success
      if (surl && lowerUrl.startsWith(surl.toLowerCase())) {
        setAlertShown(true);
        Alert.alert('Payment Successful', '🎉 Your payment was successful!', [
          { text: 'OK', onPress: () => successPayment() },
        ]);
        return false;
      }

      // ✅ Failure with PayU redirect
      if (furl && lowerUrl.startsWith(furl.toLowerCase())) {
        setAlertShown(true);

        const params = getQueryParams(url);
        const errorMessage = params.errorMessage || 'Payment failed';

        failurePayment(errorMessage);

        Alert.alert('Payment Failed', errorMessage, [
          {
            text: 'OK',
            onPress: () =>
              navigation.replace('AuditionPayment', {
                txnid,
                amount,
                firstname,
                email,
                phone,
                productinfo,
                hash,
                key,
                savedProjectId,
                userId,
                liveDays,
                teamNeed,
              }),
          },
        ]);
        return false;
      }

      if (
        lowerUrl.includes('cancel') ||
        lowerUrl.includes('failed') ||
        lowerUrl.includes('failure') ||
        lowerUrl.includes('status=0')
      ) {
        setAlertShown(true);

        failurePayment('Transaction cancelled by user');

        Alert.alert('Payment Failed', '⚠️ Transaction was cancelled or failed.', [
          {
            text: 'OK',
            onPress: () =>
              navigation.replace('AuditionPayment', {
                txnid,
                amount,
                firstname,
                email,
                phone,
                productinfo,
                hash,
                key,
                savedProjectId,
                userId,
                liveDays,
              }),
          },
        ]);
        return false;
      }
    }

    return true;
  };

  if (!htmlForm) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <WebView
      originWhitelist={['*']}
      source={{ html: htmlForm, baseUrl: '' }}
      style={{ flex: 1 }}
      onNavigationStateChange={navState => handleUrlCheck(navState.url)}
      onShouldStartLoadWithRequest={request => handleUrlCheck(request.url)}
    />
  );
};

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default PayUScreen;
