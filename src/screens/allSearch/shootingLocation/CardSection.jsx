import React from "react";
import styles from "./ShootingLocationStyles";
import { Text, View } from "../../../components/themed";

export default function CardSection({ title, children }) {
  return (
    <View style={styles.cardWrapper}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardHeaderText}>{title}</Text>
      </View>

      <View style={styles.cardBody}>
        {children}
      </View>
    </View>
  );
}