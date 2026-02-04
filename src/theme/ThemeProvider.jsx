import React from 'react';
import { useColorScheme } from 'react-native';
import { useSelector } from 'react-redux';

export const ThemeContext = React.createContext();

const ThemeProvider = ({ children }) => {
  const systemColorScheme = useColorScheme(); // 'light' | 'dark'
  const theme = useSelector(state => state.theme.theme);

  const activeTheme = theme === 'sys_def' ? systemColorScheme : theme;

  const themes = {
    light: {
      backgroundColor: '#FFFFFF',
      backgroundColorSecondary: "#ebebebff",
      color: '#1e1f25',
      borderColor: '#1e1f25',
      buttonColor: '#333333',
      iconColor: '#00a2e8',
      placeholderTextColor: "rgb(63, 63, 63)"
    },
    dark: {
      backgroundColor: '#262729',
      backgroundColorSecondary: "#494949ff",
      color: '#ffffff',
      borderColor: '#ffffff',
      buttonColor: '#433A3F',
      iconColor: 'white',
      statusBar: "#414141ff"
    },
  };

  const currentTheme = themes[activeTheme] || themes.light;

  return (
    <ThemeContext.Provider value={currentTheme}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;