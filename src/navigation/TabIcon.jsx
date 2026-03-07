// ==================== components/TabIcon.jsx ====================
import React from 'react';
import { StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';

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
    width: responsiveWidth(11),
    height: responsiveHeight(5.3),
  },
  // activeIcon: {
  //   tintColor: 'black',
  //   transform: [{ scale: 1.2 }],
  // },
});

export default React.memo(TabIcon);
