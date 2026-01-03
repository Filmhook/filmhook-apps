import { useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';



const PayUScreen = ({ route }) => {
  const { paymentUrl } = route.params; // Receive the payment URL from navigation
  const [loading, setLoading] = useState(true);

  return (
    <View style={styles.view}>
      {loading && (
        <ActivityIndicator
          size="large"
          color="#00ff00"
          style={styles.activityIndicator}
        />
      )}
      <WebView source={{ uri: paymentUrl }} onLoad={() => setLoading(false)} style={styles.view} />
    </View>
  );
};

export default PayUScreen;
const styles = StyleSheet.create({
  view: { flex: 1 },
  activityIndicator: {
    translateY: -25
  }
});