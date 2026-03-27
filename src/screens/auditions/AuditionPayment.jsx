import Feather from '@react-native-vector-icons/feather';
import Ionicons from '@react-native-vector-icons/ionicons';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import React, { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet
} from 'react-native';
import privateAPI from '../../api/privateAPI';
import { Text, TouchableOpacity, View } from '../../components/themed';
import { ThemeContext } from '../../theme/ThemeProvider';
import MaterialIcons from '@react-native-vector-icons/material-icons';

const AuditionPayment = ({ route, navigation }) => {
  const params = route?.params || {};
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
  } = params;
  const transactionId = route.params?.transactionId || route.params?.txnid;
  const [loading, setLoading] = useState(false);
  const [paymentData, setPaymentData] = useState(null);
  const theme = useContext(ThemeContext);

  useEffect(() => {
    const fetchPayment = async () => {
      if (!transactionId) return;
      setLoading(true);
      try {
        const response = await privateAPI.get(`/audition/payment/${transactionId}`);
        console.log('Payment details response:', response.data);
        setPaymentData(response.data?.data || null);
      } catch (error) {
        console.error('Error fetching payment details:', error);
        Alert.alert('Error', 'Failed to fetch payment details. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchPayment();
  }, [transactionId]);

  const generateTransactionId = () => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000000);
    return `TXN${timestamp}${random}`;
  };

  const handlePayment = async () => {
    try {
      setLoading(true);

      if (txnid && hash && key) {
        navigation.navigate('PayUScreen', {
          txnid,
          amount,
          firstname,
          email,
          phone,
          productinfo,
          hash,
          key,
          liveDays,
          savedProjectId,
          userId,
          teamNeed,
        });
        return;
      }

      if (paymentData) {
        navigation.navigate('PayUScreen', {
          txnid: paymentData.txnid,
          amount: paymentData.totalAmount,
          firstname: paymentData.firstname,
          email: paymentData.email,
          phone: paymentData.phoneNumber,
          productinfo: paymentData.productinfo,
          hash: paymentData.paymentHash,
          key: paymentData.key,
          liveDays,
          savedProjectId,
          userId,
          teamNeed,
        });
        return;
      }

      const txnidNew = generateTransactionId();
      const payload = {
        projectId: savedProjectId,
        userId,
        selectedDays: liveDays,
        totalAmount: 236.55,
        totalTeamNeed: 1,
        txnid: txnidNew,
      };

      const res = await privateAPI.post('/audition/createPayment', payload);

      if (res.data?.data) {
        const newPaymentData = res.data.data;
        navigation.navigate('PayUScreen', {
          txnid: newPaymentData.txnid,
          amount: newPaymentData.totalAmount,
          firstname: newPaymentData.firstname,
          email: newPaymentData.email,
          phone: newPaymentData.phoneNumber,
          productinfo: newPaymentData.productinfo,
          hash: newPaymentData.paymentHash,
          key: newPaymentData.key,
          liveDays,
          savedProjectId,
          userId,
          teamNeed,
        });
      } else {
        Alert.alert('Payment Failed', 'Unable to process payment. Please try again.');
      }
    } catch (err) {
      console.error('Payment error:', err);
      Alert.alert('Error', 'Something went wrong. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const getPaymentAmount = () => {
    return paymentData?.totalAmount;
  };

  const isRetryPayment = paymentData || txnid;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={theme.color} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Payment Status Card */}
        <View style={styles.statusCard}>
          <Text style={styles.statusTitle}>
            {isRetryPayment ? 'Payment Failed' : 'Complete Your Payment'}
          </Text>

          <Text style={styles.statusSubtitle}>
            {isRetryPayment
              ? 'Your previous payment was unsuccessful. Please retry to continue.'
              : 'Secure your audition spot with a quick payment'}
          </Text>
        </View>

        {/* Payment Details Card */}
        <View style={styles.detailsCard}>
          <View style={styles.detailsHeader}>
            <Ionicons name="receipt" size={24} color={theme.color} />
            <Text style={styles.detailsTitle}>Payment Details</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Audition Days</Text>
            <Text style={styles.detailValue}>{liveDays}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Team Members</Text>
            <Text style={styles.detailValue}>{teamNeed}</Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalAmount}>₹{getPaymentAmount()}</Text>
          </View>
        </View>

        {/* Security Badge */}
        <View style={styles.securityBadge}>
          <MaterialIcons name="security" size={20} color="#4CAF50" />
          <Text style={styles.securityText}>Secured with 256-bit SSL encryption</Text>
        </View>
      </ScrollView>

      {/* Fixed Bottom Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={[styles.payButton, loading && styles.payButtonDisabled]}
          onPress={handlePayment}
          disabled={loading}
        >
          {loading ? (
            <View style={styles.loadingContainer} themed={false}>
              <ActivityIndicator color={theme.color} size="small" />
              <Text style={styles.loadingText}>Processing...</Text>
            </View>
          ) : (
            <View style={styles.buttonContent} themed={false}>
              <MaterialDesignIcons name="lock" size={20} color={theme.color} />
              <Text style={styles.buttonText}>
                {isRetryPayment ? 'Retry Payment' : 'Pay Securely'}
              </Text>
              <Text style={styles.buttonAmount}>₹{getPaymentAmount()}</Text>
            </View>
          )}
        </TouchableOpacity>

        <Text style={styles.footerText}>By continuing, you agree to our Terms & Conditions</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 140,
  },
  statusCard: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  statusSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  detailsCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  detailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  detailsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 14,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  separator: {
    height: 1,
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#007AFF',
  },
  securityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  securityText: {
    fontSize: 12,
    color: '#4CAF50',
    marginLeft: 6,
    fontWeight: '500',
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  payButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    marginBottom: 12,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  payButtonDisabled: {
    backgroundColor: '#B0B0B0',
    shadowOpacity: 0.1,
  },
  buttonContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
    marginRight: 12,
  },
  buttonAmount: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  loadingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  footerText: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
  },
});

export default AuditionPayment;
