import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import privateAPI from '../../api/privateAPI';

// ✅ Match your existing ENUM pattern
const PAYMENT_STATUS = {
  SUCCESS: 'SUCCESS',
  FAILED: 'FAILED',
  USER_DROPPED: 'USER_DROPPED',
  USER_CANCELLED: 'USER_CANCELLED',
  BOUNCED: 'BOUNCED',
  PENDING: 'PENDING',
};

const PayUScreen = () => {
  const [loading, setLoading] = useState(false);
  const [htmlForm, setHtmlForm] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const route = useRoute();
  const navigation = useNavigation();
  const BASE_URL = "https://filmhookapps.com";
  const webViewRef = useRef(null);
  const webViewCanGoBack = useRef(false); // ✅ Track WebView internal history

  console.log('PayUScreen params:', route.params);
  console.log('teamNeed:', route.params.teamNeed);

  const handleNavigationStateChange = (navState) => {
    console.log('📍 WebView navigation:', navState.url);
    webViewCanGoBack.current = navState.canGoBack;
  };


  useEffect(() => {
    const backAction = () => {
      if (webViewCanGoBack.current) {
        // ✅ WebView has internal pages — go back within PayU
        console.log('⬅️ Going back within WebView');
        webViewRef.current?.goBack();
        return true;
      }

      // ✅ WebView is at root — show cancel alert
      Alert.alert(
        'Cancel Payment?',
        'Are you sure you want to cancel this payment? You will need to start again.',
        [
          {
            text: 'Continue Payment',
            onPress: () => null,
            style: 'cancel',
          },
          {
            text: 'Cancel Payment',
            style: 'destructive',
            onPress: () => {
              console.log('❌ User cancelled audition payment via back button');
              navigation.replace('PaymentStatus', {
                status: PAYMENT_STATUS.USER_CANCELLED,
                txnid: newPaymentData?.txnid || 'CANCELLED',
                amount: newPaymentData?.totalAmount?.toString() || '0',
                realStatus: 'Payment Cancelled by User',
                savedProjectId,
                userId,
                liveDays,
                teamNeed,
                date: new Date().toISOString(),
              });
            },
          },
        ],
        { cancelable: false }
      );
      return true;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [navigation, newPaymentData, savedProjectId, userId, liveDays, teamNeed]);
  const newPaymentData = route.params?.newPaymentData;
  const { savedProjectId, userId, liveDays, teamNeed } = route.params || {};

  // ✅ Deeplink callback handler — mirrors your promote payment pattern
  const handlePaymentCallback = (url) => {
    if (isProcessing) {
      console.log('⏳ Already processing, ignoring duplicate callback');
      return false;
    }

    console.log('📍 Audition Payment callback URL:', url);

    let txnid = null;
    let amount = null;
    let paymentStatus = null;
    let timestamp = null;
    let realStatus = null;

    try {
      const parsedUrl = new URL(url);
      txnid = parsedUrl.searchParams.get('txnid');
      amount = parsedUrl.searchParams.get('amount');
      paymentStatus = parsedUrl.searchParams.get('status');
      timestamp = parsedUrl.searchParams.get('time');
      realStatus = parsedUrl.searchParams.get('realStatus');
      console.log('💳 Extracted params:', { txnid, amount, paymentStatus, timestamp, realStatus });
    } catch (e) {
      console.error('❌ Error parsing URL:', e);
    }

    setIsProcessing(true);

    // ✅ Map backend status to ENUM
    let mappedStatus = PAYMENT_STATUS.FAILED;

    if (paymentStatus) {
      switch (paymentStatus.toUpperCase()) {
        case 'SUCCESS':
          mappedStatus = PAYMENT_STATUS.SUCCESS;
          break;
        case 'PAYMENT FAILED':
        case 'FAILED':
          mappedStatus = PAYMENT_STATUS.FAILED;
          break;
        case 'USER DROPPED':
        case 'DROPPED':
          mappedStatus = PAYMENT_STATUS.USER_DROPPED;
          break;
        case 'USER CANCELLED':
        case 'CANCELLED':
          mappedStatus = PAYMENT_STATUS.USER_CANCELLED;
          break;
        case 'BOUNCED':
          mappedStatus = PAYMENT_STATUS.BOUNCED;
          break;
        case 'PENDING':
          mappedStatus = PAYMENT_STATUS.PENDING;
          break;
        default:
          // ✅ Fallback: Check URL path for audition-specific deeplinks
          if (url.includes('audition-payment-success')) {
            mappedStatus = PAYMENT_STATUS.SUCCESS;
          } else if (url.includes('audition-payment-failure')) {
            mappedStatus = PAYMENT_STATUS.FAILED;
          }
      }
    } else {
      // ✅ Fallback if no status param in URL
      if (url.includes('audition-payment-success')) {
        mappedStatus = PAYMENT_STATUS.SUCCESS;
      } else if (url.includes('audition-payment-failure')) {
        mappedStatus = PAYMENT_STATUS.FAILED;
      }
    }

    console.log('🎯 Mapped status:', mappedStatus);

    try {
      navigation.replace('PaymentStatus', {
        status: mappedStatus,
        txnid: txnid || newPaymentData?.txnid,
        amount: amount || newPaymentData?.totalAmount || '0',
        realStatus: realStatus,
        savedProjectId,
        userId,
        liveDays,
        teamNeed,
        date: timestamp
          ? new Date(parseInt(timestamp, 10)).toISOString()
          : new Date().toISOString(),
      });
    } catch (err) {
      console.error('❌ Error navigating to PaymentStatus:', err);
      navigation.replace('PaymentStatus', {
        status: mappedStatus,
        txnid: txnid || newPaymentData?.txnid,
        amount: amount || newPaymentData?.totalAmount || '0',
        realStatus: realStatus,
        savedProjectId,
        userId,
        liveDays,
        teamNeed,
        date: new Date().toISOString(),
      });
    } finally {
      setIsProcessing(false);
    }

    return false; // ✅ Stop WebView from loading the deeplink URL
  };

  const startPayment = async () => {
    try {
      setLoading(true);

      const data = newPaymentData;
      if (!data) {
        Alert.alert("Error", "Payment data missing");
        setLoading(false);
        return;
      }

      const response = await privateAPI.post("/payment/generateHash", {
        txnid: data.txnid,
        amount: data.totalAmount,
        productinfo: data.productinfo,
        firstname: data.firstname,
        email: data.email,
        udf1: data.projectId,
        udf2: data.phoneNumber,
        udf3: "kavya",
      });

      const hash = response.data.hash;
      console.log("Generated Hash:", hash);

      const payuUrl = "https://test.payu.in/_payment";
      const surl = `${BASE_URL}/audition/auditionPayment/success`;
      const furl = `${BASE_URL}/audition/auditionPayment/failure`;

      const form = `
        <html>
          <body onload="document.forms[0].submit()">
            <form action="${payuUrl}" method="post">
              <input type="hidden" name="key" value="${data.key}" />
              <input type="hidden" name="txnid" value="${data.txnid}" />
              <input type="hidden" name="amount" value="${data.totalAmount}" />
              <input type="hidden" name="firstname" value="${data.firstname}" />
              <input type="hidden" name="email" value="${data.email}" />
              <input type="hidden" name="phone" value="${data.phoneNumber}" />
              <input type="hidden" name="productinfo" value="${data.productinfo}" />
              <input type="hidden" name="surl" value="${surl}" />
              <input type="hidden" name="furl" value="${furl}" />
              <input type="hidden" name="hash" value="${hash}" />
              <input type="hidden" name="udf1" value="${data.projectId}" />
              <input type="hidden" name="udf2" value="${data.phoneNumber}" />
              <input type="hidden" name="udf3" value="kavya" />
            </form>
          </body>
        </html>
      `;

      setHtmlForm(form);
      setLoading(false);

    } catch (error) {
      console.log("Payment Error:", error?.response?.data || error.message);
      Alert.alert("Error", "Something went wrong");
      setLoading(false);
    }
  };

  useEffect(() => {
    startPayment();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
        <Text>Creating Payment...</Text>
      </View>
    );
  }

  if (htmlForm) {
    return (
      <WebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={{ html: htmlForm }}
        javaScriptEnabled
        domStorageEnabled
        onNavigationStateChange={handleNavigationStateChange} // ✅ tracks canGoBack
        onShouldStartLoadWithRequest={(request) => {
          const url = request.url;
          console.log("URL HIT:", url);

          // ✅ Intercept deeplinks and extract params
          if (
            url.startsWith("filmhook://audition-payment-success") ||
            url.startsWith("filmhook://audition-payment-failure")
          ) {
            return handlePaymentCallback(url); // returns false → stops WebView
          }

          return true; // ✅ Allow all other URLs (PayU pages)
        }}
      />
    );
  }

  return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }} />;
};

export default PayUScreen;
