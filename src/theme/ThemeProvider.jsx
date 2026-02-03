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
      backgroundColor: '#FFFFFF',
      color: '#1e1f25',
      borderColor: '#1e1f25',
      buttonColor: '#ffffff',
      iconColor: '#00a2e8',
      borderBottomColor: "#f5f5f5",
      chat_bg: Images.chat_bglight,
      placeholderColor: '#8e8e93',
      inputBackgroundColor: '#fafafa',
    },
    dark: {
      backgroundColor: '#262729',
      color: '#ffffff',
      borderColor: '#ffffff',
      buttonColor: '#433A3F',
      iconColor: 'white',
      borderBottomColor: "#000000",
      chat_bg: Images.chat_bgdark,
      placeholderColor: '#ffffff',
      inputBackgroundColor: '#494949',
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
