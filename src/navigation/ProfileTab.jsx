// ==================== components/ProfileTab.jsx ====================
import React from 'react';
import { StyleSheet, View } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { responsiveHeight } from 'react-native-responsive-dimensions';
import { Images } from '../constants/assetsImports';

const getAvatarColor = (name = '') => {
  const colors = [
    '#eae4e4','#e91e63','#9c27b0','#572f9c',
    '#6674c5','#2196f3','#03a9f4','#00bcd4',
    '#009688','#4caf50','#8bc34a','#cddc39',
    '#ffc107','#ff9800','#ff5722'
  ];

  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }

  return colors[sum % colors.length];
};

const getTextColor = (bgColor) => {
  const color = bgColor.replace('#', '');
  const r = parseInt(color.substring(0, 2), 16);
  const g = parseInt(color.substring(2, 4), 16);
  const b = parseInt(color.substring(4, 6), 16);

  const darken = (val) => Math.max(0, val - 80);

  return `rgb(${darken(r)}, ${darken(g)}, ${darken(b)})`;
};

const getInitial = (name) => {
  if (!name || name.trim() === '') return '?';
  return name.trim().charAt(0).toUpperCase();
};

const ProfileTab = ({ focused, filePath, animationRef, userName }) => {
  const bgColor = getAvatarColor(userName);
const textColor = getTextColor(bgColor);
  return (
    <View
      style={[
        styles.profileContainer,
        filePath === undefined && styles.loadingContainer,
      ]}
    >
      {filePath ? (
  <Animatable.Image
    ref={animationRef}
    source={{ uri: filePath }}
    style={[styles.profileImage, focused && styles.activeProfile]}
    resizeMode="cover"
  />
) : (
  <Animatable.View
    ref={animationRef}
    style={[
      styles.profileImage,
      {
        backgroundColor: bgColor,
        justifyContent: 'center',
        alignItems: 'center',
      },
      focused && styles.activeProfile,
    ]}
  >
    <Animatable.Text
      style={{
        color: textColor,
        fontSize: 18,
        fontWeight: 'bold',
      }}
    >
      {getInitial(userName)}
    </Animatable.Text>
  </Animatable.View>
)}
    </View>
  );
};

const styles = StyleSheet.create({
  profileContainer: {
    width: responsiveHeight(5.6),
    height: responsiveHeight(5),
    borderRadius: responsiveHeight(1.2),
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    backgroundColor: '#ccc',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: responsiveHeight(0.9),
    borderColor:"#ccc",
    borderWidth: 1,
  },
  activeProfile: {
    borderColor: '#ccc',
    borderWidth: 2,
  },
});

export default React.memo(ProfileTab);
