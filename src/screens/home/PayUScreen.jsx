import { useContext, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { View } from '../../components/themed';
import { ThemeContext } from '../../theme/ThemeProvider';

const PayUScreen = ({ route }) => {
  const { paymentUrl } = route.params; // Receive the payment URL from navigation
  const [loading, setLoading] = useState(true);
  const theme = useContext(ThemeContext);
  return (
    <View style={styles.view}>
      {loading && (
        <ActivityIndicator
          size="large"
          color={theme.color}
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