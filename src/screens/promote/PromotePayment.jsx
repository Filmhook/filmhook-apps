import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, Linking, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import privateAPI from '../../api/privateAPI';
import { PAYMENT_STATUS } from '../../constants/constants';
import { PromoteServices } from '../../hooks/services';
import { getUserId } from '../../utils/utils';

let ACTIVE_PAYMENT = null;

const PromotePayment = ({ route, navigation }) => {
  const [htmlForm, setHtmlForm] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const hasInitialized = useRef(false);
  const webViewRef = useRef(null);
  const [currentTxnid, setCurrentTxnid] = useState(null);

  const promoteId = route.params?.promoteId || ACTIVE_PAYMENT?.promoteId;
  const amount = route.params?.amount || ACTIVE_PAYMENT?.amount || 1;
  const existingTxnid = route.params?.existingTxnid;

  console.log('💳 Render:', {
    promoteId,
    amount,
    existingTxnid,
    fromRoute: route.params?.promoteId,
    fromCache: ACTIVE_PAYMENT?.promoteId
  });

  // ✅ Store valid promoteId in module cache
  useEffect(() => {
    if (route.params?.promoteId) {
      ACTIVE_PAYMENT = {
        promoteId: route.params.promoteId,
        amount: route.params.amount || 1,
      };
      console.log('✅ Stored active payment:', ACTIVE_PAYMENT);
    }
  }, [route.params?.promoteId]);

  // ✅ Listen for deep links
  useEffect(() => {
    const handleDeepLink = (event) => {
      const url = event.url;
      console.log('🔗 Deep link received:', url);
      handlePaymentCallback(url);
    };

    const subscription = Linking.addEventListener('url', handleDeepLink);

    if (!global.hasCheckedInitialURL) {
      global.hasCheckedInitialURL = true;
      Linking.getInitialURL().then((url) => {
        if (url) {
          console.log('🔗 Initial deep link:', url);
          handlePaymentCallback(url);
        }
      });
    }

    return () => {
      subscription.remove();
    };
  }, []);

  // ✅ Handle Android back button
  useEffect(() => {
    const backAction = () => {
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
            onPress: () => {
              console.log('❌ User cancelled payment via back button');
              ACTIVE_PAYMENT = null;

              // ✅ Use ENUM status
              navigation.replace('PaymentStatus', {
                status: PAYMENT_STATUS.USER_CANCELLED,
                txnid: currentTxnid || existingTxnid || 'CANCELLED',
                promoteId: promoteId,
                amount: amount.toString(),
                date: new Date().toISOString(),
              });
            },
            style: 'destructive',
          },
        ],
        { cancelable: false }
      );
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, [navigation, currentTxnid, existingTxnid, promoteId, amount]);

  // ✅ Load payment ONCE
  useEffect(() => {
    if (hasInitialized.current) {
      console.log('⏭️ Already initialized, skipping...');
      return;
    }

    if (!promoteId) {
      console.error('❌ No promoteId available');
      Alert.alert('Error', 'Payment information missing', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
      return;
    }

    hasInitialized.current = true;
    console.log('🚀 Loading payment for ID:', promoteId);
    loadHashAndBuildForm();
  }, [promoteId]);

  // ✅ Cleanup on unmount
  useEffect(() => {
    return () => {
      console.log('🧹 Component unmounting');
      ACTIVE_PAYMENT = null;
    };
  }, []);

  const loadHashAndBuildForm = async () => {
    try {
      const fullName = await AsyncStorage.getItem('username');
      const email = await AsyncStorage.getItem('mail');
      const userId = await getUserId();
      const timestamp = new Date().getTime();

      const cleanTxnid = existingTxnid || `TXN${userId}${timestamp}`;
      setCurrentTxnid(cleanTxnid);

      const cleanAmount = amount.toString();
      const productinfo = 'Promote';
      const cleanFirstname = fullName?.trim() || 'User';
      const cleanEmail = email?.trim() || 'user@filmhook.com';
      const mobileNumber = await AsyncStorage.getItem("mobileNumber");
      const address = await AsyncStorage.getItem("livingPlace");


      // ✅ Step 1: Create transaction record BEFORE hash generation
      if (!existingTxnid) {
        console.log('📝 Creating transaction history:', { userId, promoteId, txnid: cleanTxnid });
        try {
          const txnResponse = await PromoteServices.saveTransaction(userId, promoteId, cleanTxnid)
          console.log('✅ Transaction history created:', txnResponse?.data);
        } catch (txnError) {
          console.error('❌ Transaction history failed:', txnError.message);
          Alert.alert('Error', 'Failed to initialize transaction record', [
            { text: 'OK', onPress: () => navigation.goBack() },
          ]);
          return; // 🛑 Block hash generation if DB record fails
        }
      }

      console.log('📤 Sending to hash API:', {
        txnid: cleanTxnid,
        amount: cleanAmount,
        productinfo,
        firstname: cleanFirstname,
        email: cleanEmail,
        udf1: promoteId.toString(),
        udf2: mobileNumber.toString(),
        udf3: address,
        isRetry: !!existingTxnid
      });



      const response = await privateAPI.post('/payment/generateHash', {
        txnid: cleanTxnid,
        amount: cleanAmount,
        productinfo: productinfo,
        firstname: cleanFirstname,
        email: cleanEmail,
        udf1: promoteId.toString(),
        udf2: mobileNumber.toString(),
        udf3: address
      });

      const hash = response.data.hash;
      console.log('✅ Hash Generated:', hash);

      const payuUrl = 'https://test.payu.in/_payment';
      const key = 'zSETn5';
      // const surl = `https://filmhookapps.com/api/promote/payment/success`;
      // const furl = `https://filmhookapps.com/api/promote/payment/failure`;
      const surl = `http://192.168.0.21:8080/api/promote/payment/success`;
      const furl = `http://192.168.0.21:8080/api/promote/payment/failure`;

      const form = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body {
                font-family: Arial, sans-serif;
                display: flex;
                justify-content: center;
                align-items: center;
                height: 100vh;
                margin: 0;
                background: #f5f5f5;
              }
              .loader { text-align: center; }
              .spinner {
                border: 4px solid #f3f3f3;
                border-top: 4px solid #00a2e8;
                border-radius: 50%;
                width: 40px;
                height: 40px;
                animation: spin 1s linear infinite;
                margin: 0 auto 20px;
              }
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            </style>
          </head>
          <body onload="document.forms[0].submit()">
            <div class="loader">
              <div class="spinner"></div>
              <p>${existingTxnid ? 'Retrying payment...' : 'Redirecting to payment gateway...'}</p>
            </div>
            
            <form action="${payuUrl}" method="post">
              <input type="hidden" name="key" value="${key}" />
              <input type="hidden" name="txnid" value="${cleanTxnid}" />
              <input type="hidden" name="amount" value="${cleanAmount}" />
              <input type="hidden" name="firstname" value="${cleanFirstname}" />
              <input type="hidden" name="email" value="${cleanEmail}" />
              <input type="hidden" name="productinfo" value="${productinfo}" />
              <input type="hidden" name="surl" value="${surl}" />
              <input type="hidden" name="furl" value="${furl}" />
              <input type="hidden" name="hash" value="${hash}" />
              <input type="hidden" name="udf1" value="${promoteId}" />
              <input type="hidden" name="udf2" value="${mobileNumber}" />
              <input type="hidden" name="udf3" value="${address}" />
            </form>
          </body>
        </html>
      `;
      setHtmlForm(form);
    } catch (err) {
      console.error('❌ Hash generation error:', err);
      Alert.alert('Error', 'Failed to initialize payment', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    }
  };

  const handleShouldStartLoadWithRequest = (request) => {
    const url = request.url;
    console.log('🌐🌐🌐 WebView trying to navigate to:', url);

    if (url.startsWith('filmhook://')) {
      console.log('✅✅✅ DEEP LINK CAUGHT:', url);
      handlePaymentCallback(url);
      return false;
    }

    const externalSchemes = ['upi://', 'tez://', 'phonepe://', 'paytm://', 'gpay://', 'bhim://'];
    const matchedScheme = externalSchemes.find(scheme => url.startsWith(scheme));

    if (matchedScheme) {
      console.log('🚀 Attempting to open external payment app:', url);

      Linking.canOpenURL(url)
        .then((supported) => {
          if (supported) {
            console.log('✅ App available, opening...');
            return Linking.openURL(url);
          } else {
            console.warn('⚠️ No app found for:', matchedScheme);

            const appNames = {
              'upi://': 'UPI app',
              'phonepe://': 'PhonePe',
              'gpay://': 'Google Pay',
              'paytm://': 'Paytm',
              'tez://': 'Google Pay',
              'bhim://': 'BHIM'
            };

            const appName = appNames[matchedScheme] || 'payment app';

            Alert.alert(
              `${appName} Not Found`,
              `Please install ${appName} or choose another payment method.`,
              [{ text: 'OK' }]
            );
          }
        })
        .catch((err) => {
          console.error('❌ Error opening payment app:', err.message);
        });

      return false;
    }

    return true;
  };

  // ✅ UPDATED: Extract status from URL
  const handlePaymentCallback = async (url) => {
    if (isProcessing) {
      console.log('⏳ Already processing, ignoring duplicate callback');
      return;
    }

    console.log('📍 Payment callback URL:', url);

    // Parse all parameters from URL
    let txnid = null;
    let amount = null;
    let paymentStatus = null;
    let timestamp = null;
    let realStatus = null;


    try {
      const parsedUrl = new URL(url);
      txnid = parsedUrl.searchParams.get('txnid');
      amount = parsedUrl.searchParams.get('amount');
      paymentStatus = parsedUrl.searchParams.get('status'); // ✅ Get status from URL
      timestamp = parsedUrl.searchParams.get('time');
      realStatus = parsedUrl.searchParams.get('realStatus');
      console.log('💳 Extracted params:', { txnid, amount, paymentStatus, timestamp, realStatus });
    } catch (e) {
      console.error('❌ Error parsing URL:', e);
    }

    setIsProcessing(true);

    // ✅ Map backend status to our ENUM
    let mappedStatus = PAYMENT_STATUS.FAILED; // Default

    if (paymentStatus) {
      // Backend sends exact ENUM values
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
          // Fallback: Check URL path
          if (url.includes('promote-payment-success')) {
            mappedStatus = PAYMENT_STATUS.SUCCESS;
          } else if (url.includes('promote-payment-failure')) {
            mappedStatus = PAYMENT_STATUS.FAILED;
          }
      }
    } else {
      // Fallback if no status in URL
      if (url.includes('promote-payment-success')) {
        mappedStatus = PAYMENT_STATUS.SUCCESS;
      } else if (url.includes('promote-payment-failure')) {
        mappedStatus = PAYMENT_STATUS.FAILED;
      }
    }

    console.log('🎯 Mapped status:', mappedStatus);

    try {
      navigation.replace('PaymentStatus', {
        status: mappedStatus,
        txnid: txnid,
        promoteId: promoteId,
        amount: amount || '1',
        realStatus: realStatus,
        date: timestamp ? new Date(parseInt(timestamp, 10)).toISOString() : new Date().toISOString()
      });
    } catch (err) {
      console.error('❌ Error processing callback:', err);

      navigation.replace('PaymentStatus', {
        status: mappedStatus,
        txnid: txnid,
        promoteId: promoteId,
        amount: amount || '1',
        realStatus: realStatus,
        date: new Date().toISOString()
      });
    } finally {
      ACTIVE_PAYMENT = null;
      setIsProcessing(false);
    }
  };

  const handleWebViewNavigationStateChange = (navState) => {
    console.log('📍 WebView navigation:', navState.url);

    if (webViewRef.current && navState.canGoBack) {
      console.log('✅ Can go back within WebView');
    }
  };

  if (!promoteId) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#00a2e8" />
        <Text style={styles.indicatorText}>Loading...</Text>
      </View>
    );
  }

  if (!htmlForm) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#00a2e8" />
        <Text style={styles.indicatorText}>
          Initializing Payment #{promoteId}
        </Text>
      </View>
    );
  }

  return (
    <WebView
      ref={webViewRef}
      key={promoteId}
      originWhitelist={['*']}
      source={{ html: htmlForm }}
      onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
      onNavigationStateChange={handleWebViewNavigationStateChange}
      javaScriptEnabled={true}
      domStorageEnabled={true}
      startInLoadingState={true}
      setSupportMultipleWindows={false}
      renderLoading={() => (
        <View style={styles.container}>
          <ActivityIndicator size="large" color="#00a2e8" />
        </View>
      )}
    />
  );
};

const styles = StyleSheet.create({
  indicatorText: { marginTop: 10, color: '#999' },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});

export default PromotePayment;
