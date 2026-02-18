import React, { useContext } from "react";
import styles from "./ShootingLocationStyles";
import { Text, View } from "../../../components/themed";
import { ThemeContext } from "../../../theme/ThemeProvider";

export default function CardSection({ title, children }) {
  const theme = useContext(ThemeContext);
  return (
    <View style={[styles.cardWrapper, { backgroundColor: theme.backgroundColorSecondary }]}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardHeaderText}>{title}</Text>
      </View>

      <View style={[styles.cardBody, { backgroundColor: theme.backgroundColorSecondary }]}>
        {children}
      </View>
    </View>
  );
}