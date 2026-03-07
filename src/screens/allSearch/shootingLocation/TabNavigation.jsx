
import { Text, TouchableOpacity, View } from "../../../components/themed";
import styles from "./ShootingLocationStyles";

export default function TabNavigation({ activeTab, onChangeTab }) {
  const tabs = ["About","Gallery", "Pricing" ];

  return (
    <View style={styles.tabWrapper}>
      {tabs.map((tab) => (
        <TouchableOpacity key={tab} onPress={() => onChangeTab(tab)}>
          <Text style={[styles.tabText, activeTab === tab && styles.activeTab]}>
            {tab}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}