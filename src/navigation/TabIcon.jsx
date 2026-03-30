// ==================== components/TabIcon.jsx ====================
import React from 'react';
import { StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';

const TabIcon = ({ iconDefault, iconFocused, icon, focused, animationRef }) => {
  return (
    <Animatable.Image
      ref={animationRef}
      animation={focused ? 'pulse' : undefined}
      style={[styles.tabIcon, focused && styles.activeIcon]}
      source={focused ? iconFocused : icon}
      resizeMode="stretch"
    />
  );
};

const styles = StyleSheet.create({
  tabIcon: {
    width: 50,
    height: 50,
  },
  // activeIcon: {
  //   tintColor: 'black',
  //   transform: [{ scale: 1.2 }],
  // },
});

export default React.memo(TabIcon);
