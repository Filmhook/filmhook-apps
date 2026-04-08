import React from 'react';
import { useColorScheme } from 'react-native';
import { useSelector } from 'react-redux';
import { Images } from '../constants/assetsImports';

export const ThemeContext = React.createContext();

const ThemeProvider = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const theme = useSelector(state => state.theme.theme);

  const activeTheme = theme === 'sys_def' ? systemColorScheme : theme;

  const themes = {
    light: {
       isDark: false,
      backgroundColor: '#FFFFFF',
      backgroundColorSecondary: "#ebebebff",
      color: '#212121',
      borderColor: '#1e1f25',
      buttonColor: '#333333',
      iconColor: '#00a2e8',
      borderBottomColor: "#f5f5f5",
      chat_bg: Images.chat_bglight,
      placeholderColor: '#8e8e93',
      inputBackgroundColor: '#fafafa',
      placeholderTextColor: "rgb(63, 63, 63)",
      cardShadow: "#000",
      cardBackground: "#f9f9f9",
      placeholder: '#8e8e93',
      text: '#000000',
    },
    dark: {
       isDark: true,
      backgroundColor: '#262729',
      backgroundColorSecondary: "#494949ff",
      color: '#f5f5f5',
      borderColor: '#ffffff',
      buttonColor: '#433A3F',
      iconColor: 'white',
      statusBar: "#414141ff",
      borderBottomColor: "#000000",
      chat_bg: Images.chat_bgdark,
      placeholderColor: '#ffffff',
      inputBackgroundColor: '#494949',
      cardShadow: "#000",
      cardBackground: "#333333",
      placeholder: '#AAAAAA',
      text: '#FFFFFF',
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