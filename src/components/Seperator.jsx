import React from 'react';
import { StyleSheet, View } from 'react-native';

const Seperator = () => {
  return <View style={styles.seperator} />;
};

export default Seperator;

const styles = StyleSheet.create({
  seperator: {
    borderWidth: 2,
    borderColor: '#9d9d9e',
  },
});
