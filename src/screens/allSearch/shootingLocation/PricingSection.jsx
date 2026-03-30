import Ionicons from "@react-native-vector-icons/ionicons";
import { useContext, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator
} from "react-native";

import { Text, TouchableOpacity, View } from "../../../components/themed";
import { shootingLocationServices } from "../../../hooks/services";
import { ThemeContext } from "../../../theme/ThemeProvider";
import CalendarSection from "./CalendarSection";
import styles from "./ShootingLocationStyles";

export default function PricingSection({
    pricing,
    propertyId,
    onShiftSelect,
    onDateSelect,
}) {
    const [type, setType] = useState("entire");
    const [selectedShift, setSelectedShift] = useState(null);
    const [availableDates, setAvailableDates] = useState([]);
    const [loadingDates, setLoadingDates] = useState(false);
    const theme = useContext(ThemeContext);
    useEffect(() => {
        if (!propertyId || !selectedShift) return;

        const fetchDates = async () => {
            try {
                setLoadingDates(true);

                const dates = await shootingLocationServices.getAvailableDates({
                    propertyId,
                    slotType: selectedShift.slotType,
                });

                setAvailableDates(Array.isArray(dates) ? dates : []);
            } catch (error) {
                console.log("Available dates error:", error);
            } finally {
                setLoadingDates(false);
            }
        };

        fetchDates();
    }, [propertyId, selectedShift]);
    useEffect(() => {
        setAvailableDates([]);
    }, [selectedShift?.slotType]);

    const entirePropertyShifts = useMemo(() => {
        if (!pricing?.entireProperty) return [];

        return [
            {
                key: "entire_day",
                label: "Day (6AM - 6PM)",
                hrs: 12,
                rate: pricing.entireDayPropertyPrice,
                discount: pricing.entirePropertyDayDiscountPercent,
                slotType: "DAY",
            },
            {
                key: "entire_night",
                label: "Night (6PM - 6AM)",
                hrs: 12,
                rate: pricing.entireNightPropertyPrice,
                discount: pricing.entirePropertyNightDiscountPercent,
                slotType: "NIGHT",
            },
            {
                key: "entire_fullday",
                label: "Full Day (12AM - 11.59PM)",
                hrs: 24,
                rate: pricing.entireFullDayPropertyPrice,
                discount: pricing.entirePropertyFullDayDiscountPercent,
                slotType: "FULL_DAY",
            },
        ].filter(shift => Number(shift.rate) > 0);
    }, [pricing]);



    const singlePropertyShifts = useMemo(() => {
        if (!pricing?.singleProperty) return [];

        return [
            {
                key: "single_day",
                label: "Day (6AM - 6PM)",
                hrs: 12,
                rate: pricing.singleDayPropertyPrice,
                discount: pricing.singlePropertyDayDiscountPercent,
                slotType: "DAY",
            },
            {
                key: "single_night",
                label: "Night (6PM - 6AM)",
                hrs: 12,
                rate: pricing.singleNightPropertyPrice,
                discount: pricing.singlePropertyNightDiscountPercent,
                slotType: "NIGHT",
            },
            {
                key: "single_fullday",
                label: "Full Day (12AM - 11.59PM)",
                hrs: 24,
                rate: pricing.singleFullDayPropertyPrice,
                discount: pricing.singlePropertyFullDayDiscountPercent,
                slotType: "FULL_DAY",
            },
        ].filter(shift => Number(shift.rate) > 0);
    }, [pricing]);
    useEffect(() => {
        if (pricing?.singleProperty && !pricing?.entireProperty) {
            setType("single");
        }

        if (pricing?.entireProperty && !pricing?.singleProperty) {
            setType("entire");
        }
    }, [pricing]);


    const shifts =
        type === "entire" ? entirePropertyShifts : singlePropertyShifts;
    return (
        <>
            {/* PRICING CARD */}
            <View style={styles.cardWrapper}>
                <View style={styles.cardHeader}>
                    <Text style={styles.cardHeaderText}>Pricing Details</Text>
                </View>

                <View style={[styles.cardBody, { backgroundColor: theme.backgroundColorSecondary }]}>
                    {/* TOGGLE */}
                    <View style={[styles.pricingToggleWrapper, { backgroundColor: theme.backgroundColorSecondary }]}>
                        {pricing?.entireProperty && (
                            <TouchableOpacity
                                onPress={() => {
                                    setType("entire");
                                    setSelectedShift(null);
                                }}
                                style={[
                                    styles.pricingToggleBtn,
                                    type === "entire" && styles.pricingToggleActive,
                                ]}
                            >
                                <Text style={styles.pricingToggleText}>
                                    Entire Property
                                </Text>
                            </TouchableOpacity>
                        )}

                        {pricing?.singleProperty && (
                            <TouchableOpacity
                                onPress={() => {
                                    setType("single");
                                    setSelectedShift(null);
                                }}
                                style={[
                                    styles.pricingToggleBtn,
                                    type === "single" && styles.pricingToggleActive,
                                ]}
                            >
                                <Text style={styles.pricingToggleText}>
                                    Single Property
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* HEADER */}
                    <View style={styles.pricingHeaderRow}>
                        <Text style={styles.shiftCol}>Shift</Text>
                        <Text style={styles.hrsCol}>Hrs</Text>
                        <Text style={styles.discountCol}>Discount</Text>
                        <Text style={styles.rateCol}>Rate</Text>
                    </View>


                    {shifts.map((item, index) => (
                        <TouchableOpacity
                            key={item.key}
                            onPress={() => {
                                setSelectedShift(item);
                                onShiftSelect({
                                    ...item,
                                    type,
                                });
                            }}
                            style={styles.pricingRow}
                        >
                            <Ionicons
                                name={
                                    selectedShift?.key === item.key
                                        ? "checkmark-circle"
                                        : "ellipse-outline"
                                }
                                size={20}
                                color={
                                    selectedShift?.key === item.key ? "#0077c8" : "#aaa"
                                }
                            />

                            <Text style={styles.shiftLabel}>{item.label}</Text>
                            <Text style={styles.hrsLabel}>{item.hrs}</Text>
                            <Text style={styles.discountLabel}>
                                {item.discount}%
                            </Text>
                            <Text style={[styles.rateLabel, { color: theme.color }]}>
                                ₹ {item.rate}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* CALENDAR */}
            {selectedShift && (
                loadingDates ? (
                    <ActivityIndicator size="small" color="#0077c8" />
                ) : (
                    <CalendarSection
                        availableDates={availableDates}
                        onDateChange={onDateSelect}
                    />
                )
            )}
        </>
    );
}