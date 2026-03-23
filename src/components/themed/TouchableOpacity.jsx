import React, { forwardRef, useContext } from 'react';
import { TouchableOpacity as RNTouchableOpacity } from 'react-native';
import { ThemeContext } from '../../theme/ThemeProvider';

export const TouchableOpacity = forwardRef((props, ref) => {
  const { style, themed = false, ...otherProps } = props;
  const theme = useContext(ThemeContext);
  
  const themedStyle = themed ? { backgroundColor: theme.backgroundColor } : {};
  
  return (
    <RNTouchableOpacity 
      ref={ref}
      style={[themedStyle, style]} 
      {...otherProps} 
    />
  );
});

TouchableOpacity.displayName = 'ThemedTouchableOpacity';
