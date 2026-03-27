import AntDesign from '@react-native-vector-icons/ant-design';
import Feather from '@react-native-vector-icons/feather';
import { CommonActions } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
    Animated,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { PAYMENT_STATUS } from '../../constants/constants';

const PaymentStatus = ({ route, navigation }) => {
    const {
        status,
        txnid,
        promoteId,
        amount,
        bankName,
        date,
        realStatus,
        savedProjectId,
        userId,
        liveDays,
        teamNeed,
        newPaymentData, // ✅ Add this — pass from PayUScreen
    } = route.params || {};

    console.log(route.params, "=====================================")

    const [scaleAnim] = useState(new Animated.Value(0));
    const [fadeAnim] = useState(new Animated.Value(0));
    const [slideAnim] = useState(new Animated.Value(30));

    const isSuccess = status === PAYMENT_STATUS.SUCCESS; // 'SUCCESS'

    useEffect(() => {
        // Animate icon
        Animated.spring(scaleAnim, {
            toValue: 1,
            tension: 50,
            friction: 7,
            useNativeDriver: true,
        }).start();

        // Fade in content
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 600,
            delay: 200,
            useNativeDriver: true,
        }).start();

        // Slide up content
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 500,
            delay: 300,
            useNativeDriver: true,
        }).start();
    }, []);

    const handleDone = () => {
        navigation.dispatch(
            CommonActions.reset({
                index: 0,
                routes: [{ name: 'Tabbar' }],
            })
        );
    };

    const handleRetry = () => {
        if (promoteId) {
            // ✅ Promote flow
            navigation.replace('PromotePayment', {
                promoteId,
                amount,
                existingTxnid: txnid,
                realStatus,
            });
        } else if (savedProjectId) {
            // ✅ Audition flow — retry with exact same payment data
            navigation.replace('PayUScreen', {
                newPaymentData,
                savedProjectId,
                userId,
                liveDays,
                teamNeed,
            });
        } else {
            navigation.goBack();
        }
    };


    const formatDate = (dateString) => {
        if (!dateString) return new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });

        const dateObj = new Date(dateString);
        return dateObj.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const formatAmount = (amt) => {
        if (!amt) return '0.00';
        return parseFloat(amt).toFixed(2);
    };

    return (
        <View style={[styles.container, { backgroundColor: isSuccess ? '#0a9428bd' : '#EF4444', }]}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}>

                {/* Header Section */}
                <View style={styles.header}>
                    <Animated.View
                        style={[
                            styles.iconContainer,
                            {
                                backgroundColor: "#fff",
                                transform: [{ scale: scaleAnim }],
                            },
                        ]}>
                        {isSuccess ? <Feather name="check-circle" size={50} color="#0a9428bd" /> : <AntDesign name="exclamation-circle" size={50} color="#EF4444" />}
                    </Animated.View>

                    <Animated.View style={{ opacity: fadeAnim }}>
                        <Text style={styles.statusTitle}>
                            {isSuccess ? 'Payment Successful' : 'Payment Failed'}
                        </Text>
                        <Text style={styles.statusSubtitle}>
                            {realStatus}
                        </Text>
                    </Animated.View>
                </View>

                {/* Amount Card */}
                {amount && (
                    <Animated.View
                        style={[
                            styles.amountCard,
                            {
                                opacity: fadeAnim,
                                transform: [{ translateY: slideAnim }],
                            }
                        ]}>
                        <Text style={styles.amountLabel}>Amount Paid</Text>
                        <Text style={styles.amountValue}>₹{formatAmount(amount)}</Text>
                    </Animated.View>
                )}

                {/* Transaction Details Card */}
                <Animated.View
                    style={[
                        styles.detailsCard,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                        }
                    ]}>
                    <Text style={styles.cardTitle}>Transaction Details</Text>

                    <View style={styles.divider} />

                    {/* Transaction ID */}
                    {txnid && (
                        <View style={styles.detailRow}>
                            <View style={styles.detailLeft}>
                                <Text style={styles.detailIcon}>🔖</Text>
                                <Text style={styles.detailLabel}>Transaction ID</Text>
                            </View>
                            <Text style={styles.detailValue} numberOfLines={1}>
                                {txnid}
                            </Text>
                        </View>
                    )}

                    {/* Date & Time */}
                    <View style={styles.detailRow}>
                        <View style={styles.detailLeft}>
                            <Text style={styles.detailIcon}>📅</Text>
                            <Text style={styles.detailLabel}>Date & Time</Text>
                        </View>
                        <Text style={styles.detailValue}>
                            {formatDate(date)}
                        </Text>
                    </View>

                    {/* Bank Name */}
                    {bankName && (
                        <View style={styles.detailRow}>
                            <View style={styles.detailLeft}>
                                <Text style={styles.detailIcon}>🏦</Text>
                                <Text style={styles.detailLabel}>Bank</Text>
                            </View>
                            <Text style={styles.detailValue}>
                                {bankName}
                            </Text>
                        </View>
                    )}

                    {/* Status Badge */}
                    <View style={styles.detailRow}>
                        <View style={styles.detailLeft}>
                            <Text style={styles.detailIcon}>📊</Text>
                            <Text style={styles.detailLabel}>Status</Text>
                        </View>
                        <View style={[
                            styles.statusBadge,
                            { backgroundColor: isSuccess ? '#D1FAE5' : '#FEE2E2' }
                        ]}>
                            <View style={[
                                styles.statusDot,
                                { backgroundColor: isSuccess ? '#10B981' : '#EF4444' }
                            ]} />
                            <Text style={[
                                { color: isSuccess ? '#065F46' : '#991B1B' }
                            ]}>
                                {status}
                            </Text>
                        </View>
                    </View>
                </Animated.View>

                {/* Action Buttons */}
                <Animated.View
                    style={[
                        styles.buttonContainer,
                        { opacity: fadeAnim }
                    ]}>
                    {isSuccess ? (
                        <>
                            <TouchableOpacity
                                style={[styles.button, styles.primaryButton]}
                                onPress={handleDone}
                                activeOpacity={0.8}>
                                <Text style={styles.primaryButtonText}>Done</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <TouchableOpacity
                                style={[styles.button, styles.primaryButton]}
                                onPress={handleRetry}
                                activeOpacity={0.8}>
                                <Text style={styles.primaryButtonText}>🔄 Try Again</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.button, styles.secondaryButton]}
                                onPress={handleDone}
                                activeOpacity={0.8}>
                                <Text style={styles.secondaryButtonText}>Go Back</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </Animated.View>

                {/* Help Text */}
                <Animated.View style={[styles.helpContainer, { opacity: fadeAnim }]}>
                    <Text style={styles.helpText}>
                        {isSuccess
                            ? 'You can see your promotion status in the settings screen.'
                            : 'Need help? Contact our support team for assistance.'}
                    </Text>
                </Animated.View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingTop: 40,
        paddingBottom: 30,
    },
    header: {
        alignItems: 'center',
        marginBottom: 24,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 6,
    },

    statusTitle: {
        fontSize: 26,
        fontWeight: '700',
        color: '#FFFFFF',
        textAlign: 'center',
        marginBottom: 8,
    },
    statusSubtitle: {
        fontSize: 15,
        color: '#FFFFFF',
        textAlign: 'center',
    },
    amountCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 24,
        marginBottom: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#F3F4F6',
    },
    amountLabel: {
        fontSize: 14,
        color: '#6B7280',
        fontWeight: '500',
        marginBottom: 8,
        letterSpacing: 0.5,
    },
    amountValue: {
        fontSize: 36,
        fontWeight: '700',
        color: '#111827',
    },
    detailsCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#F3F4F6',
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 16,
        textAlign: "center"
    },
    divider: {
        height: 1,
        backgroundColor: '#F3F4F6',
        marginBottom: 16,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F9FAFB',
    },
    detailLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    detailIcon: {
        fontSize: 20,
        marginRight: 12,
    },
    detailLabel: {
        fontSize: 14,
        color: '#6B7280',
        fontWeight: '500',
    },
    detailValue: {
        fontSize: 14,
        color: '#111827',
        fontWeight: '600',
        textAlign: 'right',
        flex: 1,
        marginLeft: 16,
    },
    buttonContainer: {
        marginTop: 8,
        gap: 12,
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderRadius: 12,
    },
    primaryButton: {
        backgroundColor: '#00a2e8',
        shadowColor: '#00a2e8',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    secondaryButton: {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: '#E5E7EB',
    },
    secondaryButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    helpContainer: {
        marginTop: 20,
        paddingHorizontal: 12,
    },
    helpText: {
        fontSize: 13,
        color: '#FFFFFF',
        textAlign: 'center',
        lineHeight: 20,
    },
    statusBadge: {
        padding: 8,
        borderRadius: 12
    }
});

export default PaymentStatus;