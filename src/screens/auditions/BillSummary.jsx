import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet
} from 'react-native';
import { AuditionServices } from '../../../src/hooks/services';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';

const BillSummary = ({ teamNeed, finalGroupedArray }) => {
  const route = useRoute();
  const { savedProjectId, userId } = route.params || {};
  const [liveDays, setLiveDays] = useState('1');
  const [billData, setBillData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const navigation = useNavigation();
  const [typingTimeout, setTypingTimeout] = useState(null);
  const { backgroundColor } = useContext(ThemeContext);

  // ✅ Fetch Bill Summary on mount
  useEffect(() => {
    const fetchBillSummary = async () => {
      if (!savedProjectId || !userId) return;

      // If default is empty → do not fetch automatically
      if (liveDays === '') {
        setBillData(null);
        return;
      }

      setLoading(true);

      try {
        const data = await AuditionServices.billPayment(savedProjectId, userId, liveDays);
        setBillData(data?.data || data);
      } catch (err) {
        console.log('fetch error', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBillSummary()
  }, [liveDays, savedProjectId, userId]);



  const handleDaysChange = text => {
    if (!/^\d*$/.test(text)) return;

    setLiveDays(text);

    // Clear existing timeout
    if (typingTimeout) {
      clearTimeout(typingTimeout);
    }

    // 1️⃣ If empty → clear billData and stop
    if (text === '') {
      setBillData(null);
      return;
    }

    // 2️⃣ Debounce API call when user stops typing
    const timeout = setTimeout(async () => {
      if (savedProjectId && userId) {
        try {
          setLoading(true);

          const data = await AuditionServices.billPayment(savedProjectId, userId, text);

          const processedData = data?.data || data;
          setBillData(processedData);
        } catch (error) {
          console.error('Error updating bill:', error);
        } finally {
          setLoading(false);
        }
      }
    }, 600);

    setTypingTimeout(timeout);
  };

  // ✅ Generate Transaction ID
  const generateTransactionId = () => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000000);
    return `TXN${timestamp}${random}`;
  };

  // ✅ Handle Payment
  const handlePayment = async () => {
    try {
      setPaymentLoading(true);

      const txnidNew = generateTransactionId();
      const payload = {
        projectId: savedProjectId,
        userId: userId,
        selectedDays: liveDays,
        totalAmount: billData?.totalAmount,
        totalTeamNeed: 1,
        txnid: txnidNew,
      };

      console.log('Sending payload:', payload);
      const res = await privateAPI.post('/audition/createPayment', payload);
      console.log('createPayment response:', res.data);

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
        Alert.alert('Error', 'Payment creation failed');
      }
    } catch (err) {
      console.error('Payment error:', err);
      Alert.alert('Error', 'Something went wrong in creating payment');
    } finally {
      setPaymentLoading(false);
    }
  };

  // ✅ Improved Role Breakdown Rendering with multiple fallback options
  const renderRoleBreakdown = () => {
    // Debug what we have
    console.log('Rendering role breakdown, billData:', billData);

    if (!billData || !billData.roleBreakdown) return null;

    const finalRate = billData.finalRatePerPost
    const originalRate = billData.amountPerPost;
    let roleData;
    // Option 1: Direct roleBreakdown property
    if (billData?.roleBreakdown) {
      roleData = billData.roleBreakdown;
    }
    // Option 2: teamNeeds array from billData
    else if (billData?.teamNeeds && Array.isArray(billData.teamNeeds)) {
      roleData = {};
      billData.teamNeeds.forEach(team => {
        const roleName = team.professionName || team.subProfessionName || 'Unknown Role';
        const count = team.count || 1;
        roleData[roleName] = (roleData[roleName] || 0) + count;
      });
    }
    // Option 3: Use props if available
    else if (finalGroupedArray && Array.isArray(finalGroupedArray)) {
      roleData = {};
      finalGroupedArray.forEach(item => {
        const roleName = item.professionName || item.subProfessionName || 'Unknown Role';
        const count = item.count || 1;
        roleData[roleName] = (roleData[roleName] || 0) + count;
      });
    }
    // Option 4: Use teamNeed prop if available
    else if (teamNeed) {
      roleData = {};
      if (Array.isArray(teamNeed)) {
        teamNeed.forEach(team => {
          const roleName = team.professionName || team.subProfessionName || 'Unknown Role';
          const count = team.count || 1;
          roleData[roleName] = (roleData[roleName] || 0) + count;
        });
      } else {
        const roleName = teamNeed.professionName || teamNeed.subProfessionName || 'Unknown Role';
        const count = teamNeed.count || 1;
        roleData[roleName] = count;
      }
    }

    // If no role data found, return placeholder
    if (!roleData || Object.keys(roleData).length === 0) {
      return (
        <View style={styles.roleItem}>
          <Text style={styles.roleName}>No team breakdown available</Text>
        </View>
      );
    }

    return Object.entries(billData.roleBreakdown).map(([role, count]) => (
      <View key={role} style={styles.roleRow}>
        {/* LEFT SIDE */}
        <View style={styles.flexBox} >
          <Text style={styles.roleTitle}>
            {role.toUpperCase()} : {count} × {finalRate}
          </Text>
        </View>

        {/* RIGHT SIDE */}
        <View style={styles.rolePriceRight}>
          {billData?.discountPercentage && (
            <Text style={styles.oldPrice}>₹ {originalRate * count}</Text>
          )}

          <Text style={styles.newPrice}>₹ {(originalRate * count).toFixed(1)}</Text>
        </View>
      </View>
    ));
  };

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor }]}>
      <View style={styles.modalContainerMain}>
        <View style={styles.billIcon}>
          <MaterialIcons name="receipt" size={24} color="#666" />
        </View>

        <View>
          <Text style={styles.headerTitle}>Bill summary</Text>
          <Text style={styles.headerSubtitle}>Incl. all taxes & charges</Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#007AFF" />
        ) : (
          <>
            <View style={styles.modalContent}>
              <Text style={styles.finalPayAmount}>
                Post Per Amount =
                {billData?.discountPercentage ? (
                  <>
                    <Text
                      style={styles.billData}
                    >
                      Rs. {billData?.amountPerPost}
                    </Text>{' '}
                    <Text style={styles.blackText}>Rs. {billData?.finalRatePerPost}</Text>
                  </>
                ) : (
                  <Text style={styles.blackText}>Rs. {billData?.amountPerPost}</Text>
                )}
              </Text>

              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Enter number of days</Text>
                <View style={styles.priceContainer}>
                  <TextInput
                    placeholder="Days"
                    keyboardType="numeric"
                    value={liveDays}
                    onChangeText={handleDaysChange}
                    style={styles.inputSmall2}
                    placeholderTextColor="black"
                  />
                </View>
              </View>

              {/* 🔹 Enhanced Team Breakdown Section */}
              <View style={styles.roleBreakdownContainer}>
                <View style={styles.dividerLine} />
                {renderRoleBreakdown()}
              </View>

              {/* To Pay Section */}
              <View style={styles.toPaySection}>
                <View style={styles.billRow}>
                  <Text style={styles.toPayLabel}>To Pay</Text>
                  <View style={styles.priceContainer}>
                    {billData?.discountPercentage && (
                      <Text
                        style={[
                          styles.finalPayAmount2,
                        ]}
                      >
                        ₹ {billData?.baseAmount ? (billData.baseAmount * 1.18).toFixed(2) : '0.00'}
                      </Text>
                    )}
                    < Text style={styles.finalPayAmount}>₹ {billData?.totalAmount ?? '0.00'}</Text>
                    <Text style={styles.taxText} > (Incl. all taxes)</Text>
                  </View>
                </View>
              </View>
            </View>
          </>
        )}

        <TouchableOpacity
          onPress={handlePayment}
          style={styles.paymentButton}
          disabled={paymentLoading}
        >
          {paymentLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.paymentButtonText}>Make Payment</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView >
  );
};

export default BillSummary;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  modalContainerMain: {
    padding: 24,
    borderRadius: 12,
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  billData: {
    textDecorationLine: 'line-through',
    color: 'gray',
  },
  billIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 14,
    marginBottom: 10,
  },
  modalContent: { marginTop: 10 },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  billLabel: { fontSize: 16, flex: 1 },
  priceContainer: { alignItems: 'flex-end' },
  finalPayAmount: { fontSize: 20, fontWeight: 'bold', marginRight: 10 },
  finalPayAmount2: {
    fontSize: 16,
    textDecorationLine: 'line-through',
    color: 'gray',
    marginRight: 10,
  },
  taxText: {
    color: 'gray'
  },
  toPaySection: {
    borderTopWidth: 2,
    borderTopColor: '#f0f0f0',
    paddingTop: 15,
    marginBottom: 20,
  },
  toPayLabel: { fontSize: 18, fontWeight: 'bold' },
  paymentButton: {
    marginTop: 24,
    paddingVertical: 10,
    backgroundColor: '#007AFF',
    borderRadius: 6,
    alignItems: 'center',
  },
  paymentButtonText: { color: 'white', fontWeight: 'bold' },
  inputSmall2: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    width: 60,
    textAlign: 'center'
  },
  roleBreakdownContainer: {
    marginVertical: 15,
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  dividerLine: {
    height: 1,
    marginBottom: 10,
    width: '100%',
  },
  roleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  roleName: {
    fontSize: 14,
    color: '#444',
    fontWeight: '500',
    flex: 1,
    textAlign: 'left',
  },
  roleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  flexBox: {
    flex: 1
  },
  roleTitle: {
    fontSize: 14,
    fontWeight: '600',
  },

  rolePriceRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  oldPrice: {
    fontSize: 14,
    color: 'gray',
    textDecorationLine: 'line-through',
  },
  newPrice: {
    fontSize: 14,
    fontWeight: '700',
  },
});
// removable?