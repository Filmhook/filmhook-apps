// ==================== components/NotificationBadge.jsx ====================
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const NotificationBadge = ({ count }) => {
  if (count <= 0) return null;

  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{count}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    right: -6,
    top: -2,
    fontWeight: '600',
    fontSize: 15,
    paddingHorizontal: 5,
    zIndex: 1,
    backgroundColor: 'red',
    color: '#fff',
    borderRadius: 50,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
});

export default React.memo(NotificationBadge);
