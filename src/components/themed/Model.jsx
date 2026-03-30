import { forwardRef, useContext } from 'react';
import {
    Modal as RNModal,
    StyleSheet,
    View,
} from 'react-native';
import { ThemeContext } from '../../theme/ThemeProvider';

export const Modal = forwardRef((props, ref) => {
  const {
    children,
    style,
    contentStyle,
    themed = true,
    transparent = true,
    ...otherProps
  } = props;

  const theme = useContext(ThemeContext);

  const themedContainer = themed
    ? { backgroundColor: 'rgba(0,0,0,0.5)' }
    : {};

  const themedContent = themed
    ? { backgroundColor: theme.background, borderRadius: 12 }
    : {};

  return (
    <RNModal
      ref={ref}
      transparent={transparent}
      animationType="fade"
      {...otherProps}
    >
      <View style={[styles.overlay, themedContainer, style]}>
        <View style={[styles.content, themedContent, contentStyle]}>
          {children}
        </View>
      </View>
    </RNModal>
  );
});

Modal.displayName = 'ThemedModal';

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    width: '85%',
    padding: 20,
  },
});