import React, { useEffect, useState, useRef } from 'react';
import { Animated, Text, StyleSheet } from 'react-native';
import NetInfo from '@react-native-community/netinfo';

const NetworkBanner = () => {
  const slideAnim = useRef(new Animated.Value(50)).current; // start offscreen
  const [isConnected, setIsConnected] = useState(true);
  const [message, setMessage] = useState('');
  const [bgColor, setBgColor] = useState('#5691f0'); // default blue

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      if (!state.isConnected) {
        setIsConnected(false);
        setMessage('No Internet Connection');
        setBgColor('#5691f0'); // blue
        slideIn();
      } else {
        if (!isConnected) {
          // only show "back online" if we were previously offline
          setIsConnected(true);
          setMessage('Back Online');
          setBgColor('#4CAF50'); // green
          slideIn();
          setTimeout(() => {
            slideOut();
          }, 3000); // hide after 3 sec
        }
      }
    });

    return () => unsubscribe();
  }, [isConnected]);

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
