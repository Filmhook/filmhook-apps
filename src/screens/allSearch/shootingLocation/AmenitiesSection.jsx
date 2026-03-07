import React, { useContext, useMemo } from "react";
import CardSection from "./CardSection";
import styles from "./ShootingLocationStyles";
import { Text, View } from "../../../components/themed";
import { ThemeContext } from "../../../theme/ThemeProvider";

const hasValue = (value) => {
  if (Array.isArray(value)) return value.length > 0;
  return value !== null && value !== undefined && value !== "";
};

const formatValue = (value) => {
  if (Array.isArray(value)) return value.join(", ");
  return String(value);
};

export default function AmenitiesSection({ property }) {
  const theme = useContext(ThemeContext);
  const amenities = useMemo(() => {
    if (!property) return [];

    const list = [
      {
        label: "Power Supply",
        value: property.powerSupply,
      },
      {
        label: "Wi-Fi & Internet Access",
        value: property.wifi,
      },
      {
        label: "Air Conditioning & Heating",
        value: property.airConditionAndHeating,
      },
      {
        label: "Restrooms",
        value: property.numberOfWashrooms,
      },
      {
        label: "Hygiene Status",
        value: property.hygienStatus,
      },
      {
        label: "Gender Specific",
        value: property.genderSpecific,
      },
      {
        label: "Water Supply",
        value: property.waterSupply,
      },
      {
        label: "Voltage Capacity",
        value: property.voltageCapacity,
      },
      {
        label: "Changing / Makeup Rooms",
        value: property.changingRooms,
      },
      {
        label: "Kitchen Availability",
        value: property.kitchen,
      },
      {
        label: "Neutral Lighting Conditions",
        value: property.neutralLightingConditions,
      },
      {
        label: "Artificial Lighting Availability",
        value: property.artificialLightingAvailability,
      },
      {
        label: "Parking Capacity",
        value: property.parkingCapacity,
      },
    ];

    return list.filter(item => hasValue(item.value));
  }, [property]);

  if (amenities.length === 0) return null;

  return (
    <CardSection title="Amenities">
      {amenities.map((item, index) => (
        <View key={item.label} style={[styles.serviceRow,{ backgroundColor: theme.backgroundColorSecondary } ]}>
          <Text style={styles.serviceLabel}>{item.label}</Text>
          <Text style={styles.serviceValue}>
            {formatValue(item.value)}
          </Text>

          {index !== amenities.length - 1 && (
            <View style={styles.serviceDivider} />
          )}
        </View>
      ))}
    </CardSection>
  );
}