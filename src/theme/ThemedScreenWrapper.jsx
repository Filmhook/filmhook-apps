import React, { useContext } from 'react';
import { View, StyleSheet } from 'react-native';
import { ThemeContext } from '../../theme/ThemeProvider';

const ThemedScreenWrapper = ({ children }) => {
  const { backgroundColor, color } = useContext(ThemeContext); // Access theme colors

  return <View style={[styles.container, { backgroundColor }]}>{children}</View>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default ThemedScreenWrapper;
