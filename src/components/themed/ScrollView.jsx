import React, { forwardRef, useContext } from 'react';
import { ScrollView as RNScrollView } from 'react-native';
import { ThemeContext } from '../../theme/ThemeProvider';

export const ScrollView = forwardRef((props, ref) => {
  const { style, contentContainerStyle, themed = true, ...otherProps } = props;
  const theme = useContext(ThemeContext);
  
  const themedStyle = themed ? { backgroundColor: theme.backgroundColor } : {};
  
  return (
    <RNScrollView 
      ref={ref}
      style={[themedStyle, style]}
      contentContainerStyle={contentContainerStyle}
      {...otherProps} 
    />
  );
});

ScrollView.displayName = 'ThemedScrollView';
