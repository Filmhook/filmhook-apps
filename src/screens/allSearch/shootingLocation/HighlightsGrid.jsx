import { useContext, useMemo } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import CardSection from "./CardSection";
import styles from "./ShootingLocationStyles";
import { Text, View } from "../../../components/themed";
import { ThemeContext } from "../../../theme/ThemeProvider";


const hasValue = (value) => {
    if (Array.isArray(value)) return value.length > 0;
    return value !== null && value !== undefined && value !== "";
};
export default function HighlightsGrid({ property }) {
    const theme = useContext(ThemeContext);

    const highlights = useMemo(() => {
        if (!property) return [];

        const list = [
            {
                key: "powerSupply",
                label: "Power Supply",
                icon: "flash-outline",
                visible: hasValue(property.powerSupply),
            },
            {
                key: "wifi",
                label: "Wi-Fi & Internet Access",
                icon: "wifi-outline",
                visible: hasValue(property.wifi),
            },
            {
                key: "totalArea",
                label: "Total Area",
                icon: "resize-outline",
                visible: hasValue(property.totalArea),
            },
            {
                key: "airConditionAndHeating",
                label: "Air Conditioning & Heating",
                icon: "snow-outline",
                visible: hasValue(property.airConditionAndHeating),
            },
            {
                key: "parkingCapacity",
                label: "Parking Capacity",
                icon: "car-outline",
                visible: hasValue(property.parkingCapacity),
            },
            {
                key: "backupGenerator",
                label: "Backup Generator & Voltage",
                icon: "battery-charging-outline",
                visible:
                    hasValue(property.bakupGenerators) ||
                    hasValue(property.voltageCapacity),
            },
            {
                key: "droneUsage",
                label: "Drone Usage",
                icon: "airplane-outline",
                visible: hasValue(property.droneUsage),
            },
            {
                key: "waterSupply",
                label: "Water Supply",
                icon: "water-outline",
                visible: hasValue(property.waterSupply),
            },
            {
                key: "changingRooms",
                label: "Changing Rooms",
                icon: "shirt-outline",
                visible: hasValue(property.changingRooms),
            },
            {
                key: "permission",
                label: "Permission Required",
                icon: "document-text-outline",
                visible:
                    hasValue(property.governmentPermission) ||
                    hasValue(property.localAuthorities),
            },
        ];

        return list.filter(item => item.visible);
    }, [property]);

    const serviceData = useMemo(() => {
        if (!property) return [];

        const list = [
            {
                label: "Number of People Allowed",
                value: property.numberOfPeopleAllowed,
            },
            {
                label: "Total Area",
                value: hasValue(property.totalArea)
                    ? `${property.totalArea} ${property.selectedUnit || ""}`
                    : null,
            },
            {
                label: "Number of Floors",
                value: property.numberOfFloor,
            },
            {
                label: "Number of Rooms",
                value: property.numberOfRooms,
            },
            {
                label: "Ceiling Height",
                value: property.ceilingHeight,
            },
            {
                label: "Outdoor Features",
                value: Array.isArray(property.outdoorFeatures)
                    ? property.outdoorFeatures.join(", ")
                    : null,
            },
            {
                label: "Modern",
                value: Array.isArray(property.architecturalStyle)
                    ? property.architecturalStyle.join(", ")
                    : null,
            },
            {
                label: "Vintage Style",
                value: Array.isArray(property.vintage)
                    ? property.vintage.join(", ")
                    : null,
            },
            {
                label: "Industrial Style",
                value: Array.isArray(property.industrial)
                    ? property.industrial.join(", ")
                    : null,
            },
        ];

        return list.filter(item => hasValue(item.value));
    }, [property]);

    if (highlights.length === 0) return null;

    return (
        <>
            <CardSection title="Top Highlights">
                <View style={[styles.highlightGrid, { backgroundColor: theme.backgroundColorSecondary }]}>
                    {highlights.map(item => (
                        <View key={item.key} style={[styles.highlightItem, { backgroundColor: theme.backgroundColorSecondary }]}>
                            <Ionicons name={item.icon} size={18} color={theme.color} />
                            <Text style={styles.highlightText}>{item.label}</Text>
                        </View>
                    ))}
                </View>
            </CardSection>
            {serviceData.length > 0 && (
                <CardSection title="Describe Services">
                    {serviceData.map((row, index) => (
                        <View key={row.label} style={[styles.serviceRow, { backgroundColor: theme.backgroundColorSecondary }]}>
                            <Text style={styles.serviceLabel}>{row.label}</Text>
                            <Text style={styles.serviceValue}>{row.value}</Text>

                            {index !== serviceData.length - 1 && (
                                <View style={styles.serviceDivider} />
                            )}
                        </View>
                    ))}
                </CardSection>
            )}
        </>
    );
}
