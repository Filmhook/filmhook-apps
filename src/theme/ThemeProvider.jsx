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
      backgroundColorSecondary: "#ebebebff",
      color: '#1e1f25',
      borderColor: '#1e1f25',
      buttonColor: '#333333',
      iconColor: '#00a2e8',
      borderBottomColor: "#f5f5f5",
      chat_bg: Images.chat_bglight,
      placeholderColor: '#8e8e93',
      inputBackgroundColor: '#fafafa',
      placeholderTextColor: "rgb(63, 63, 63)",
      homeicon: Images.home3dlight,
      chaticon: Images.chaticonlight,
      searchicon: Images.Allsearch3dlight,
      auditionicon: Images.Audition3dlight,
      profileicon: Images.profile3dlight,
    },
    dark: {
      backgroundColor: '#262729',
      backgroundColorSecondary: "#494949ff",
      color: '#ffffff',
      borderColor: '#ffffff',
      buttonColor: '#433A3F',
      iconColor: 'white',
      statusBar: "#414141ff",
      borderBottomColor: "#000000",
      chat_bg: Images.chat_bgdark,
      placeholderColor: '#ffffff',
      inputBackgroundColor: '#494949', 
      // ICONS
      homeicon: Images.home3ddark,
      chaticon: Images.chaticondark,
      searchicon: Images.Allsearch3ddark,
      auditionicon: Images.Audition3ddark,
      profileicon: Images.profile3ddark,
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