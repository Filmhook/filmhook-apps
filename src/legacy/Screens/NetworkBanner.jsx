import NetInfo from '@react-native-community/netinfo';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';

const NetworkBanner = () => {
  const slideAnim = useRef(new Animated.Value(50)).current;
  const [isConnected, setIsConnected] = useState(true);
  const [message, setMessage] = useState('');
  const [bgColor, setBgColor] = useState('#5691f0');

  useEffect(() => {
    const slideIn = () => {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    };

    const slideOut = () => {
      Animated.timing(slideAnim, {
        toValue: 50,
        duration: 300,
        useNativeDriver: true,
      }).start();
    };

    const unsubscribe = NetInfo.addEventListener(state => {
      if (!state.isConnected) {
        setIsConnected(false);
        setMessage('No Internet Connection');
        setBgColor('#5691f0');
        slideIn();
      } else {
        if (!isConnected) {
          setIsConnected(true);
          setMessage('Back Online');
          setBgColor('#4CAF50');
          slideIn();
          setTimeout(slideOut, 3000);
        }
      }
    });

    return () => unsubscribe();
  }, [isConnected, slideAnim]);

  return (
    <Animated.View
      style={[styles.banner, { transform: [{ translateY: slideAnim }], backgroundColor: bgColor }]}
    >
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    paddingVertical: 6,
    zIndex: 1000,
    alignItems: 'center',
  },
  text: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default NetworkBanner;
