import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';
import WebView from 'react-native-webview';
import privateAPI from '../../api/privateAPI';

const FORM_DATA_KEY = 'PROJECT_FORM_DATA';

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

  const [htmlForm, setHtmlForm] = useState('');
  const [alertShown, setAlertShown] = useState(false);
  const [surl, setSurl] = useState('');
  const [furl, setFurl] = useState('');
  const processingRef = useRef(false);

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

  // ✅ Handle payment failure - PRESERVE form data
  const failurePayment = async (errorMessage = 'Payment failed') => {
    if (processingRef.current) return;
    processingRef.current = true;

    try {
      console.log('❌ Payment failed - preserving form data');
      
      // Notify backend about failure
      await privateAPI.post('/audition/payment-failure', null, {
        params: { txnid, errorMessage },
      });

      // Navigate back WITHOUT clearing form - go directly to the previous screen
      navigation.goBack();
      
      // Set params after navigation
      setTimeout(() => {
        navigation.setParams({
          paymentStatus: 'failed',
          errorMessage: errorMessage
        });
      }, 100);

    } catch (error) {
      console.error('Error sending failure info:', error);
      navigation.goBack();
    }
  };
  
  // ✅ Handle payment success - CLEAR form data IMMEDIATELY
  const successPayment = async () => {
    if (processingRef.current) return;
    processingRef.current = true;

    try {
      console.log('✅ Payment successful - CLEARING form data NOW');
      
      // 1. IMMEDIATELY Clear AsyncStorage FIRST
      await AsyncStorage.removeItem(FORM_DATA_KEY);
      console.log('🔥 AsyncStorage cleared with key:', FORM_DATA_KEY);
      
      // 2. Also clear any other potential keys
      await AsyncStorage.removeItem('PROJECTFORMDATA');
      await AsyncStorage.removeItem('projectFormData');
      
      // 3. Notify backend about success
      await privateAPI.post('/audition/payment-success', null, { 
        params: { txnid } 
      });

      console.log('✅ Backend notified, AsyncStorage cleared');

      // 4. Navigate using reset to completely clear the stack
      navigation.reset({
        index: 0,
        routes: [
          { 
            name: 'SearchBars' // Or your main screen
          }
        ],
      });

      // 5. Show success message
      setTimeout(() => {
        Alert.alert(
          'Success',
          'Payment completed successfully! Starting fresh.',
          [{ text: 'OK' }]
        );
      }, 500);

    } catch (error) {
      console.error('❌ Error in success payment:', error);
      
      // Still try to clear and navigate even on error
      await AsyncStorage.removeItem(FORM_DATA_KEY);
      navigation.reset({
        index: 0,
        routes: [{ name: 'SearchBars' }],
      });
    }
  };

  const handleUrlCheck = url => {
    const lowerUrl = url.toLowerCase();

    if (!alertShown) {
      // ✅ Success detection
      if (surl && lowerUrl.startsWith(surl.toLowerCase())) {
        setAlertShown(true);
        console.log('🎉 SUCCESS URL DETECTED');
        
        Alert.alert(
          'Payment Successful', 
          '🎉 Your payment was successful!', 
          [
            { 
              text: 'OK', 
              onPress: () => successPayment() 
            }
          ],
          { cancelable: false }
        );
        return false;
      }

      // ✅ Failure detection with PayU redirect
      if (furl && lowerUrl.startsWith(furl.toLowerCase())) {
        setAlertShown(true);
        console.log('❌ FAILURE URL DETECTED');

        const params = getQueryParams(url);
        const errorMessage = params.errorMessage || 'Payment failed';

        Alert.alert(
          'Payment Failed', 
          errorMessage, 
          [
            {
              text: 'OK',
              onPress: () => failurePayment(errorMessage)
            }
          ],
          { cancelable: false }
        );
        return false;
      }

      // ✅ Cancel/Failure keyword detection
      if (
        lowerUrl.includes('cancel') ||
        lowerUrl.includes('failed') ||
        lowerUrl.includes('failure') ||
        lowerUrl.includes('status=0')
      ) {
        setAlertShown(true);
        console.log('❌ CANCEL/FAIL KEYWORD DETECTED');

        Alert.alert(
          'Payment Cancelled', 
          '⚠️ Transaction was cancelled or failed.', 
          [
            {
              text: 'OK',
              onPress: () => failurePayment('Transaction cancelled by user')
            }
          ],
          { cancelable: false }
        );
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