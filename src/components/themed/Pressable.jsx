import React, { forwardRef, useContext } from 'react';
import { Pressable as RNPressable } from 'react-native';
import { ThemeContext } from '../../theme/ThemeProvider';

export const Pressable = forwardRef((props, ref) => {
  const { style, themed = false, ...otherProps } = props;
  const theme = useContext(ThemeContext);
  
  const themedStyle = themed ? { 
    backgroundColor: theme.buttonColor,
    borderColor: theme.borderColor,
  } : {};
  
  return (
    <RNPressable 
      ref={ref}
      style={[themedStyle, style]} 
      {...otherProps} 
    />
  );
});

Pressable.displayName = 'ThemedPressable';
