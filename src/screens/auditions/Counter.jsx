import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const Counter = ({ value = 0, onValueChange }) => {
  const handleDecrement = () => {
    if (value > 0 && onValueChange) {
      onValueChange(value - 1);
    }
  };

  const handleIncrement = () => {
    if (onValueChange) {
      onValueChange(value + 1);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.buttons}>
        <TouchableOpacity
          onPress={handleDecrement}
          style={[styles.button, styles.leftButton]}
          disabled={value === 0}
        >
          <Text style={[styles.buttonText, value === 0 && styles.disabledText]}>-</Text>
        </TouchableOpacity>

        <Text style={styles.value}>{value}</Text>

        <TouchableOpacity onPress={handleIncrement} style={[styles.button, styles.rightButton]}>
          <Text style={styles.buttonText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
  },
  buttons: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 4,
    overflow: 'hidden',
  },
  button: {
    backgroundColor: '#00a2e8',
    paddingHorizontal: 8,
    paddingVertical: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  leftButton: {
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#00a2e8',
    borderRightWidth: 0,
  },
  rightButton: {
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    borderWidth: 1,
    borderColor: '#00a2e8',
    borderLeftWidth: 0,
  },
  value: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#00a2e8',
    paddingVertical: 3,
    paddingHorizontal: 8,
    textAlign: 'center',
    minWidth: 30,
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  disabledText: {
    opacity: 0.5,
  },
});

export default Counter;
