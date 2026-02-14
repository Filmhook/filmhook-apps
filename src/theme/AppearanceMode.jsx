import { useContext } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RadioButton } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { setTheme } from '../state/redux/themeSlice';
import { ThemeContext } from '../theme/ThemeProvider';
import { Appearance } from 'react-native';
import { SafeAreaProvider } from '../components/themed';


const AppearanceMode = () => {
  const dispatch = useDispatch();
  const currentTheme = useSelector(state => state.theme.theme); // Get current theme from Redux
  const { backgroundColor, color } = useContext(ThemeContext); // Access theme colors
  const scheme = Appearance.getColorScheme(); // 'light' | 'dark'

  const handleThemeChange = value => {
    dispatch(setTheme(value)); // Update theme in Redux
  };

  return (
    <SafeAreaProvider style={[styles.container, { backgroundColor }]}>
      <RadioButton.Group onValueChange={handleThemeChange} value={currentTheme}>
        <View>
          <RadioButton.Item
            label="On (Dark Mode)"
            value="dark"
            labelStyle={[styles.radioLabel, { color: color }]}
          />
          <RadioButton.Item
            label="Off (Light Mode)"
            value="light"
            labelStyle={[styles.radioLabel, { color: color }]}
          />
          <RadioButton.Item
            label="System Default"
            value="sys_def"
            labelStyle={[styles.radioLabel, { color: color }]}
          />
          <Text style={[styles.text, { color: color }]}>
            We'll adjust your appearance based on your device's system settings.
          </Text>
        </View>
      </RadioButton.Group>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  text: {
    paddingHorizontal: 16,
  },
  radioLabel: {
    fontSize: 16,
  },
});

export default AppearanceMode;
