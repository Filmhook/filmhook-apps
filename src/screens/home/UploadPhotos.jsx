import FontAwesome from '@react-native-vector-icons/fontawesome';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { Text, TouchableOpacity, View } from '../../components/themed';
export default function UploadPhotos() {
  const navigation = useNavigation();
  const { t } = useTranslation();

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
      themed={false}
    >
      <View style={styles.albumIconWrapper}>
        <FontAwesome name="photo" color="#00A2E8" size={30} />
      </View>
      <Text style={styles.albumText}>{t('Albums')}</Text>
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
    width: responsiveWidth(11),
    height: responsiveHeight(5),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: responsiveHeight(5),
  },
  albumText: {
    marginTop: 2,
  },
});

