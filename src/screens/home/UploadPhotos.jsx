// HomeScreen.js
import FastImage from '@d11/react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
export default function UploadPhotos() {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { color } = useContext(ThemeContext);

  const openImagePicker = () => {
    launchImageLibrary({ selectionLimit: 0 }, response => {
      if (response.assets && response.assets.length > 0) {
        const selectedMedia = response.assets.map(asset => ({
          uri: asset.uri,
          type: asset.type,
          name: asset.fileName,
        }));
        navigation.navigate('Postcontainer', { media: selectedMedia });
      }
    });
  };

  return (
    <TouchableOpacity
      onPress={openImagePicker}
      style={styles.albumButton}
    >
      <View style={styles.albumIconWrapper}>
        <FastImage
          source={Images.photos3dlight}
          style={styles.albumIcon}
          resizeMode="stretch"
        />
      </View>
      <Text style={[styles.albumText, { color }]}>{t('Albums')}</Text>
    </TouchableOpacity>

  );
}

const styles = StyleSheet.create({
  albumButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(1),
  },

  albumIconWrapper: {
    backgroundColor: 'white',
    width: responsiveWidth(11),
    height: responsiveHeight(5),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: responsiveHeight(5),
  },

  albumIcon: {
    width: '76%',
    height: '88%',
    marginLeft: 3,
  },

  albumText: {
    marginTop: 2,
  },
});

