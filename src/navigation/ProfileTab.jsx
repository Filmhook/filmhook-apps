// ==================== components/ProfileTab.jsx ====================
import React from 'react';
import { StyleSheet, View } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { responsiveHeight } from 'react-native-responsive-dimensions';
import { Images } from '../constants/assetsImports';

const ProfileTab = ({ focused, filePath, animationRef }) => {
  return (
    <View
      style={[
        styles.profileContainer,
        filePath === undefined && styles.loadingContainer,
      ]}
    >
      {filePath !== undefined && (
        <Animatable.Image
          ref={animationRef}
          source={filePath ? { uri: filePath } : Images.profile3d}
          style={[styles.profileImage, focused && styles.activeProfile]}
          resizeMode="cover"
        />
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
    borderRadius: responsiveHeight(1.2),
  },
  activeProfile: {
    borderColor: 'black',
    borderWidth: 2,
  },
});

export default React.memo(ProfileTab);
