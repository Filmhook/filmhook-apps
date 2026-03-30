// src/screens/promote/PromoteBudgetPage.jsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import Slider from '@react-native-community/slider';
import Entypo from '@react-native-vector-icons/entypo';
import { useContext, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ActivityIndicator, Alert, StyleSheet, ToastAndroid } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import MultiCountryPicker from '../../../src/components/MultiCountryPicker';
import { Pressable, ScrollView, Text, View } from '../../components/themed';
import { ThemeContext } from '../../theme/ThemeProvider';

// ✅ NEW IMPORTS ONLY
import privateAPI from '../../api/privateAPI';
import { buildPromoteFormData, determinePromoteType } from './utils/promoteApiBuilder';
import { PROMOTE_TYPES } from './utils/promoteConstants';
import { usePromoteStorage } from './utils/usePromoteStorage';

const FORM_DATA_KEY = '@promote_form_data';

const PromoteBudgetPage = ({ navigation }) => {
    const { handleSubmit } = useForm({
        defaultValues: {
            country: []
        }
    });

    const [budgetRange, setBudgetRange] = useState([49, 4999]);
    const [isLoading, setIsLoading] = useState(false);
    const [days, setDays] = useState(3);
    const [promoteId, setPromoteId] = useState(null);
    const [selectedCountries, setSelectedCountries] = useState([]);
    const [isDataLoaded, setIsDataLoaded] = useState(false);

    const budgetAnimated = useSharedValue(4999);
    const { backgroundColor } = useContext(ThemeContext);

    const [formData, setFormData] = useState({});

    // ✅ NEW: Add promotion type tracking
    const [promoteType, setPromoteType] = useState(PROMOTE_TYPES.NEW);

    // ✅ NEW: Use the storage hook
    const { loadFormData: loadFormDataHook, saveFormData: saveFormDataHook, clearFormData } = usePromoteStorage();

    useEffect(() => {
        loadAllData();
        getPromoteId();
    }, []);

    const loadAllData = async () => {
        try {
            // ✅ UPDATED: Use hook instead of manual AsyncStorage
            const data = await loadFormDataHook();

            console.log('📦 Parsed data keys:', Object.keys(data));
            console.log('📦 Media files:', data.selectedMediaFiles?.length || 0);

            setFormData(data);
            setIsDataLoaded(true);

            // ✅ NEW: Determine promotion type
            const type = determinePromoteType(data);
            setPromoteType(type);
            console.log('🎯 Promotion Type:', type);

            // Restore budget page fields if they exist
            if (data.budgetRange) setBudgetRange(data.budgetRange);
            if (data.days) setDays(data.days);
            if (data.selectedCountries) setSelectedCountries(data.selectedCountries);

            console.log('✅ Budget page data restored:', {
                adType: data.adType,
                advHeadline: data.advHeadline,
                selectedPromoteId: data.selectedPromoteId,
                categoryId: data.categoryId,
                visitTypeId: data.visitTypeId,
                mediaCount: data.selectedMediaFiles?.length || 0,
            });
        } catch (error) {
            console.error('❌ Error loading data:', error);
            setIsDataLoaded(true);
        }
    };

    const getPromoteId = async () => {
        try {
            const storedPromoteId = await AsyncStorage.getItem('selectedpromoteId');
            if (storedPromoteId !== null) {
                setPromoteId(storedPromoteId);
            }
        } catch (error) {
            console.error('Error retrieving promoteId:', error);
        }
    };

    // ✅ UPDATED: Use hook
    const saveFormData = async () => {
        try {
            await saveFormDataHook({
                budgetRange,
                days,
                selectedCountries,
            });
            console.log('💾 Budget data saved');
        } catch (error) {
            console.error('❌ Error saving form data:', error);
        }
    };

    // Auto-save with debounce
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (budgetRange || days || selectedCountries.length > 0) {
                saveFormData();
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [budgetRange, days, selectedCountries]);

    // ✅ BUDGET-REACH MAPPING FROM EXCEL
    const budgetReachMap = [
        { amount: 49, minReach: 500, maxReach: 1200 },
        { amount: 99, minReach: 1200, maxReach: 2100 },
        { amount: 149, minReach: 1900, maxReach: 3000 },
        { amount: 199, minReach: 2600, maxReach: 3900 },
        { amount: 249, minReach: 3300, maxReach: 4800 },
        { amount: 299, minReach: 4000, maxReach: 5700 },
        { amount: 349, minReach: 4700, maxReach: 6600 },
        { amount: 399, minReach: 5400, maxReach: 7500 },
        { amount: 449, minReach: 6100, maxReach: 8400 },
        { amount: 499, minReach: 6800, maxReach: 9300 },
        { amount: 549, minReach: 7500, maxReach: 10200 },
        { amount: 599, minReach: 8200, maxReach: 11100 },
    ];

    const formatReach = (num) => {
        if (num >= 1000) {
            return `${(num / 1000).toFixed(1)}k`;
        }
        return num.toString();
    };

    const getReachData = (budgetValue) => {
        const exactMatch = budgetReachMap.find(item => item.amount === budgetValue);
        if (exactMatch) {
            return {
                label: `(${formatReach(exactMatch.minReach)} - ${formatReach(exactMatch.maxReach)})`,
                min: exactMatch.minReach,
                max: exactMatch.maxReach,
            };
        }

        let lowerBound = budgetReachMap[0];
        let upperBound = budgetReachMap[budgetReachMap.length - 1];

        for (let i = 0; i < budgetReachMap.length - 1; i++) {
            if (budgetValue >= budgetReachMap[i].amount && budgetValue <= budgetReachMap[i + 1].amount) {
                lowerBound = budgetReachMap[i];
                upperBound = budgetReachMap[i + 1];
                break;
            }
        }

        const ratio = (budgetValue - lowerBound.amount) / (upperBound.amount - lowerBound.amount);
        const minReach = Math.round(lowerBound.minReach + ratio * (upperBound.minReach - lowerBound.minReach));
        const maxReach = Math.round(lowerBound.maxReach + ratio * (upperBound.maxReach - lowerBound.maxReach));

        return {
            label: `(${formatReach(minReach)} - ${formatReach(maxReach)})`,
            min: minReach,
            max: maxReach,
        };
    };

    const reachData = getReachData(budgetRange[1]);

    const calculateBudget = (dailyBudget, days) => {
        const baseAmount = Math.round(dailyBudget * days);
        const gstAmount = Number((baseAmount * 0.18).toFixed(2));
        const finalAmount = Math.round((baseAmount + gstAmount) * 100) / 100;

        return {
            base: baseAmount,
            gst: gstAmount,
            final: finalAmount,
            gstPercent: 18,
        }
    }

    const dailyBudget = budgetRange[1];

    const savePromoteData = async (submitFormData) => {
        setIsLoading(true);

        try {
            const pricing = calculateBudget(budgetRange[1], days);
            const amount = Math.round(pricing.base);
            const totalCost = Math.round(pricing.final);
            const taxFee = Math.round(pricing.gst);
            const cgst = Math.round(pricing.gst / 2);
            const sgst = Math.round(pricing.gst / 2);
            const price = Math.round(pricing.final);

            // ✅ Prepare complete form data
            const completeFormData = {
                ...formData,
                budgetRange,
                days,
                selectedCountries,
            };

            // ✅ Use the API builder to create FormData
            const fd = buildPromoteFormData(completeFormData, promoteType);

            // Add pricing fields (not handled by builder)
            fd.append('amount', String(amount));
            fd.append('totalCost', String(totalCost));
            fd.append('taxFee', String(taxFee));
            fd.append('cgst', String(cgst));
            fd.append('sgst', String(sgst));
            fd.append('price', String(price));
            fd.append('reachMin', String(reachData.min));
            fd.append('reachMax', String(reachData.max));

            console.log('🚀 Submitting promotion:', {
                type: promoteType,
                budget: budgetRange[1],
                days: days,
                countries: selectedCountries.length,
                totalCost: pricing.final,
                promoteId: formData.selectedPromoteId || 'NEW',
            });

            console.log('📤 Sending FormData to API...');
            console.log('📊 Total FormData parts:', fd._parts?.length || 'N/A');

            const response = await privateAPI.post("/api/promote/save", fd, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            console.log('📥 Response status:', response.status);
            console.log('✅ API Response:', response.data);

            if (response.status < 200 || response.status >= 300) {
                throw new Error(response.data?.message || 'Failed to save promotion');
            }

            await clearFormData();
            ToastAndroid.show('Promotion saved successfully!', ToastAndroid.LONG);
            return response.data;

        } catch (error) {
            console.log('❌ API ERROR:', error.message);
            console.log('❌ Full error:', error.response?.data || error);

            const errorMessage = error.response?.data?.message
                || error.response?.data?.error
                || error.message
                || 'Failed to save promotion';

            Alert.alert('Error', errorMessage);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const handleNext = async (submitFormData) => {
        try {
            await saveFormData();

            const savedData = await savePromoteData(submitFormData);

            if (!savedData) {
                return;
            }

            const promoteId = savedData.data;
            const pricing = calculateBudget(budgetRange[1], days);
            const finalAmount = Math.round(pricing.final);

            console.log('✅ NAVIGATING TO PromotePayment:', {
                promoteId,
                amount: finalAmount
            });

            navigation.navigate("PromotePayment", {
                promoteId: promoteId,
                amount: finalAmount,
            });

        } catch (error) {
            console.log('❌ Next API ERROR:', error?.response?.data || error?.message);
            Alert.alert('Error', error?.response?.data?.message || 'Failed to process next action');
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <ScrollView style={[styles.mainContainer, backgroundColor]}>
            <View style={styles.budgetBox}>
                <View style={styles.headingInfoBox}>
                    <Text style={styles.label}>Set Your Budget</Text>
                    <Entypo
                        name="info-with-circle"
                        size={16}
                        color="#2196F3"
                    />
                </View>

                <View style={styles.container}>
                    <View style={styles.priceBox}>
                        <Text style={styles.rupee}>₹49</Text>
                        <Text style={styles.price}>{getReachData(49).label}</Text>
                    </View>

                    <View style={styles.sharedBox}>

                        <Slider
                            style={styles.slider}
                            minimumValue={49}
                            maximumValue={4999}
                            step={1}
                            value={budgetRange[1]}
                            onValueChange={(value) => {
                                const roundedValue = value === 49 ? 49 : Math.round(value / 50) * 50;
                                if (roundedValue >= 49) {
                                    setBudgetRange([49, roundedValue]);
                                    budgetAnimated.value = roundedValue;
                                }
                            }}
                            minimumTrackTintColor="#585858"
                            maximumTrackTintColor="#a3a3a3"
                            thumbTintColor="#00a2e8"
                            thumbStyle={styles.sliderThumb}
                        />

                        <Animated.View
                            style={[
                                styles.animatedBox,
                                useAnimatedStyle(() => {
                                    const percentage = ((budgetRange[1] - 49) / (4999 - 49)) * 100;
                                    const boxWidth = 70;
                                    const translateX = -(percentage / 100) * boxWidth;

                                    return {
                                        left: `${percentage}%`,
                                        transform: [{ translateX }],
                                    };
                                })
                            ]}
                        >
                            <Text style={styles.rupee}>₹{Math.round(budgetRange[1])}</Text>
                            <Text style={{ fontSize: 10 }}>{reachData.label}</Text>
                        </Animated.View>

                    </View>

                    <View style={styles.pricesBox}>
                        <Text style={styles.rupee}>₹4999</Text>
                        <Text style={styles.price}>{getReachData(4999).label}</Text>
                    </View>
                </View>

            </View>

            <View style={styles.divider} />

            <View style={styles.budgetBox}>
                <View style={styles.headingInfoBox}>
                    <Text style={styles.label}>Set Your Days</Text>
                    <Entypo
                        name="info-with-circle"
                        size={16}
                        color="#2196F3"
                    />
                </View>

                <View style={styles.container}>
                    <Text style={styles.rupee}>1D</Text>

                    <View style={styles.sharedBox}>
                        <Slider
                            style={styles.slider}
                            minimumValue={1}
                            maximumValue={30}
                            step={1}
                            value={days}
                            onValueChange={setDays}
                            minimumTrackTintColor="#585858"
                            maximumTrackTintColor="#a3a3a3"
                            thumbTintColor="#00a2e8"
                            thumbStyle={styles.sliderThumb}
                        />

                        <Animated.View
                            style={[
                                styles.animatedBox,
                                useAnimatedStyle(() => {
                                    // ✅ FIX: Use days instead of budgetRange[1]
                                    const percentage = ((days - 1) / (30 - 1)) * 100;
                                    const boxWidth = 30; // Smaller box for days display
                                    const translateX = -(percentage / 100) * boxWidth;

                                    return {
                                        left: `${percentage}%`,
                                        transform: [{ translateX }],
                                    };
                                })
                            ]}
                        >
                            <Text style={styles.rupee}>
                                {Math.round(days)}D
                            </Text>
                        </Animated.View>
                    </View>

                    <Text style={styles.rupee}>30D</Text>
                </View>
            </View>


            <View style={styles.divider} />

            <View style={styles.budgetBox}>
                <View style={styles.headingInfoBox2}>
                    <Text style={[styles.label,]}>Promotion runs everywhere except the selected countries</Text>
                </View>

                <Text style={styles.blueText}>(This Adv post will not be shown in the selected countries)</Text>

                <View>
                    <MultiCountryPicker
                        selectedCountries={selectedCountries}
                        onSelect={setSelectedCountries}
                    />
                </View>

                <View style={styles.paymentSummaryBox}>
                    <View style={styles.paymentHeadingBox}><Text style={styles.paymentHeading}>Payment Summary</Text></View>
                    <Text style={styles.addText}>Your ad will runs continuously on an average daily budget</Text>
                    <View style={styles.estimateBox}>
                        <View>
                            <Text style={styles.estimateText}>Estimated daily results</Text>
                            <View style={styles.perdayBox} >
                                <Text style={styles.boldText}>Per day:</Text>
                                <Text> ₹{dailyBudget.toLocaleString('en-IN')}</Text>
                            </View>

                            <View style={styles.rowBox}>
                                <Text style={styles.boldText}>Estimated Impression:</Text>
                                <Text> {reachData.label}</Text>
                            </View>
                        </View>
                        <View style={styles.circleBox}>
                            <Text style={styles.circleText}>{days} {days === 1 ? 'day' : 'days'}</Text>
                        </View>
                    </View>
                    <Text style={styles.priceText}>Price Breakdown</Text>
                    <View style={styles.budgetDiv}>
                        <Text>Budget</Text>
                        <View style={styles.rupeeText}>
                            <Text style={styles.boldText}>₹</Text>
                            <Text>{calculateBudget(budgetRange[1], days).base.toLocaleString('en-IN')}</Text>
                        </View>
                    </View>

                    <View style={styles.budgetDiv}>
                        <Text>Estimated GST(+18%)</Text>
                        <View style={styles.rupeeText} >
                            <Text style={styles.boldText}>₹</Text>
                            <Text>{calculateBudget(budgetRange[1], days).gst.toFixed(2)}</Text>
                        </View>
                    </View>

                    <View style={styles.horizontalLine} />

                    <View style={styles.budgetDiv}>
                        <Text style={styles.boldText}>Final Amount</Text>
                        <View style={styles.rupeeText}>
                            <Text style={styles.boldText}>₹</Text>
                            <Text>{calculateBudget(budgetRange[1], days).final.toLocaleString('en-IN')}</Text>
                        </View>
                    </View>

                    <Pressable
                        style={[styles.payBtn, isLoading && styles.payBtnDisabled]}
                        onPress={handleSubmit(handleNext)}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator color="#fff" size="small" />
                        ) : (
                            <Text style={styles.payText}>PAY Now</Text>
                        )}
                    </Pressable>
                </View>
            </View>
        </ScrollView>
    )
}

export default PromoteBudgetPage

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        paddingTop: 10
    },
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginTop: 30
    },
    headingInfoBox: {
        flexDirection: 'row',
        alignItems: "center",
        columnGap: 5,
    },
    headingInfoBox2: {
        flexDirection: 'row',
        alignItems: "center",
        columnGap: 5,
        marginTop: 20
    },
    headingInfoBox1: {
        flexDirection: 'row',
        alignItems: "center",
        columnGap: 5,
        marginVertical: 10
    },
    priceBox: {
        flexDirection: 'column', alignItems: 'center', minWidth: 60
    },
    perdayBox: {
        flexDirection: 'row', marginTop: 10, backgroundColor: 'transparent'
    },
    rupee: {
        fontWeight: 'bold', fontSize: 15
    },
    animatedSlider: {
        flex: 1, height: 60, position: 'relative', marginHorizontal: 20
    },
    dayBox: {
        position: 'relative', justifyContent: 'space-between', flexDirection: 'row', alignItems: 'center'
    },
    animatedBox1: {
        position: 'absolute',
        bottom: -1,
        left: 0,
        width: 30,
        alignItems: 'center',
        justifyContent: 'center'
    },
    price: {
        fontSize: 12
    },
    slider: {
        position: 'absolute',
        width: '100%',
        left: 0,
        zIndex: 3,
    },
    animatedBox: {
        position: 'absolute',
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sharedBox: {
        flex: 1,
        flexDirection: "column",
        backgroundColor: "red",
        width: '100%',
        marginBottom: 20
    },

    divider: {
        backgroundColor: '#ddd',
        height: 2,
        width: '100%',
        marginTop: 20
    },
    blueText: {
        color: '#00a2e8',
        marginBottom: 5
    },
    label: {
        fontSize: 18,
        fontWeight: 'bold',
        alignItems: 'center',
        textDecorationLine: 'underline'
    },
    payBtnDisabled: {
        opacity: 0.6,
    },
    budgetBox: {
        marginHorizontal: 10
    },
    paymentSummaryBox: {
        width: '100%',
        marginHorizontal: 'auto',
        borderRadius: 10,
        borderColor: '#ccc',
        borderWidth: 2,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 8,
        marginTop: 10,
        marginBottom: 30,
    },
    pricesBox: {
        flexDirection: 'column', alignItems: 'center', minWidth: 60
    },
    paymentHeadingBox: {
        backgroundColor: '#00a2e8',
        height: responsiveHeight(5),
        width: '100%',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10
    },
    paymentHeading: {
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
        alignItems: 'center',
        color: 'white'
    },
    circleBox: {
        backgroundColor: '#00a2e8',
        width: responsiveWidth(16),
        height: responsiveHeight(7),
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '50%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 5
    },
    circleText: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#fff'
    },
    estimateBox: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 15,
        marginTop: 5
    },
    addText: {
        paddingHorizontal: 15,
        fontWeight: 'bold',
        marginBottom: 5,
        backgroundColor: 'transparent'
    },
    estimateText: {
        fontSize: 19,
        fontWeight: 'bold'
    },
    budgetDiv: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15
    },
    priceText: {
        textAlign: 'center', marginVertical: 20, fontSize: 16, fontWeight: 'bold'
    },
    rupeeText: {
        flexDirection: 'row', columnGap: 2, alignItems: 'center', width: '20%'
    },
    boldText: {
        fontWeight: 'bold'
    },
    rowBox: {
        flexDirection: 'row', marginTop: 5
    },
    horizontalLine: {
        width: '92%',
        backgroundColor: '#585858',
        height: 1,
        marginHorizontal: 'auto',
        marginVertical: 6
    },
    payBtn: {
        backgroundColor: '#00a2e8',
        width: '60%',
        marginHorizontal: 'auto',
        marginVertical: 15,
        alignItems: 'center',
        height: 35,
        justifyContent: 'center',
        borderRadius: 10,
    },
    payText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16
    },
})
