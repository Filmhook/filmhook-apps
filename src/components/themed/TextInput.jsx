import React, { forwardRef, useContext } from 'react';
import { TextInput as RNTextInput } from 'react-native';
import { ThemeContext } from '../../theme/ThemeProvider';

export const TextInput = forwardRef((props, ref) => {
  const { style, themed = true, placeholderTextColor, ...otherProps } = props;
  const theme = useContext(ThemeContext);

  const themedStyle = themed ? {
    color: theme.color,
    borderColor: theme.borderColor,
    backgroundColor: theme.backgroundColorSecondary
  } : {};

  const themedPlaceholder =
    placeholderTextColor || (themed ? theme.placeholderColor : undefined);

  return (
    <RNTextInput
      ref={ref}
      style={[themedStyle, style]}
      placeholderTextColor={themedPlaceholder}
      {...otherProps}
    />
  );
});

TextInput.displayName = 'ThemedTextInput';
