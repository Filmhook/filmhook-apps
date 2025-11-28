// HomeScreen.js
import React, { useContext, useState } from 'react';
import { View, Button, Image, TouchableOpacity } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { useNavigation } from '@react-navigation/native';
import { Text } from 'react-native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { useTranslation } from 'react-i18next';
import FastImage from '@d11/react-native-fast-image';
import { ThemeContext } from '../../../theme/ThemeProvider';
import { Images } from '../../../../src/constants/assetsImports';
export default function UploadPhotos() {
  const navigation = useNavigation();
  const [selectedImages, setSelectedImages] = useState([]);
  const { t } = useTranslation();
  const { backgroundColor, color } = useContext(ThemeContext);

  const openImagePicker = () => {
    launchImageLibrary({ selectionLimit: 0 }, response => {
      if (response.assets && response.assets.length > 0) {
        const selectedMedia = response.assets.map(asset => ({
          uri: asset.uri,
          type: asset.type,
          name: asset.fileName,
        }));
        setSelectedImages(selectedMedia);
        navigation.navigate('Postcontainer', { media: selectedMedia });
      }
    });
  };

  return (
    <TouchableOpacity
      onPress={openImagePicker}
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: responsiveHeight(1),
      }}
    >
      <View
        style={{
          backgroundColor: 'white',
          width: responsiveWidth(11),
          height: responsiveHeight(5),
          justifyContent: 'center',
          alignItems: 'center',
          borderRadius: responsiveHeight(5),
        }}
      >
        <FastImage
          source={Images.photos3dlight}
          style={{ width: '76%', height: '88%', marginLeft: 3 }}
          resize
          Mode="stretch"
        />
      </View>
      <Text style={{ color: color }}>{t('Albums')}</Text>
    </TouchableOpacity>
  );
}
