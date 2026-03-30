
import { Text, View } from "../../../components/themed";
import { ThemeContext } from "../../../theme/ThemeProvider";
import CardSection from "./CardSection";
import styles from "./ShootingLocationStyles";
import { useContext, useMemo } from "react";

const hasValue = (value) =>
  value !== null && value !== undefined && value !== "";

export default function PriceRequirementsSection({ property }) {
  const theme = useContext(ThemeContext);
  const prices = useMemo(() => {
    if (!property) return [];

    const list = [
      {
        label: "Additional Charges",
        description: "For Overtime",
        value: property.additionalChargesForOverTime
          ? `₹ ${property.additionalChargesForOverTime} / Hour`
          : null,
      },
    ];

    return list.filter(item => hasValue(item.value));
  }, [property]);

  if (prices.length === 0) return null;

  return (
    <CardSection title="Price Requirements">
      {prices.map((item, index) => (
        <View key={[item.label]} style={{ backgroundColor: theme.backgroundColorSecondary }}>
          <View style={[styles.requirementRow, { backgroundColor: theme.backgroundColorSecondary }]}>
            <View style={[styles.requirementTextWrap, { backgroundColor: theme.backgroundColorSecondary }]}>
              <Text style={styles.requirementTitle}>{item.label}</Text>
              <Text style={styles.requirementDescription}>
                {item.description}
              </Text>
            </View>

            <Text style={styles.requirementPrice}>
              {item.value}
            </Text>
          </View>

          {index !== prices.length - 1 && (
            <View style={styles.requirementDivider} />
          )}
        </View>
      ))}
    </CardSection>
  );
}