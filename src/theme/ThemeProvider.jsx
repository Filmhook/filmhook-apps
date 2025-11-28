import React from 'react';
import { useSelector } from 'react-redux';
import { useColorScheme } from 'react-native';

export const ThemeContext = React.createContext();

const ThemeProvider = ({ children }) => {
  const systemColorScheme = useColorScheme(); // Detect system appearance
  const theme = useSelector(state => state.theme.theme); // Get theme from Redux
  const activeTheme = theme === 'sys_def' ? theme : systemColorScheme;
  const themes = {
    light: {
      backgroundColor: '#FFFFFF',
      color: '#1e1f25',
      borderColor: '#1e1f25',
      buttonColor: '#ffffff',
    },
    dark: {
      backgroundColor: '#1e1f25',
      color: '#ffffff',
      borderColor: '#ffffff',
      buttonColor: '#433A3F',
    },
  };

  const currentTheme = themes[activeTheme] || themes.light;

  return <ThemeContext.Provider value={currentTheme}>{children}</ThemeContext.Provider>;
};

export default ThemeProvider;
