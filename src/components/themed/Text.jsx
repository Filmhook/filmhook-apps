import React, { useContext, forwardRef } from 'react';
import { Text as RNText } from 'react-native';
import { ThemeContext } from '../../theme/ThemeProvider';

export const Text = forwardRef((props, ref) => {
  const { style, themed = true, ...otherProps } = props;
  const theme = useContext(ThemeContext);
  
  const themedStyle = themed ? { color: theme.color } : {};
  
  return (
    <RNText 
      ref={ref}
      style={[themedStyle, style]} 
      {...otherProps} 
    />
  );
});

Text.displayName = 'ThemedText';
