import React, { useContext, forwardRef } from 'react';
import { View as RNView } from 'react-native';
import { ThemeContext } from '../../theme/ThemeProvider';

export const View = forwardRef((props, ref) => {
    const { style, themed = true, ...otherProps } = props;
    const theme = useContext(ThemeContext);

    // Allow disabling theme with themed={false}
    const themedStyle = themed ? { backgroundColor: theme.backgroundColor } : {};

    return (
        <RNView
            ref={ref}
            style={[themedStyle, style]}
            {...otherProps}
        />
    );
});

View.displayName = 'ThemedView';
