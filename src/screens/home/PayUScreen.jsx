import React, { useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';

const PayUScreen = ({ route }) => {
  const { paymentUrl } = route.params; // Receive the payment URL from navigation
  const [loading, setLoading] = useState(true);

  return (
    <View style={{ flex: 1 }}>
      {loading && (
        <ActivityIndicator
          size="large"
          color="#00ff00"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: [{ translateX: -25 }, { translateY: -25 }],
          }}
        />
      )}
      <WebView source={{ uri: paymentUrl }} onLoad={() => setLoading(false)} style={{ flex: 1 }} />
    </View>
  );
};

export default PayUScreen;
