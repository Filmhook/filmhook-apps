import { StyleSheet, Text, TextInput, TouchableOpacity, View, Pressable } from 'react-native';
import React, { useContext } from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import UploadPhotos from './UploadPhotos';
import { useTranslation } from 'react-i18next';
import { ThemeContext } from './../../../theme/ThemeProvider';

const Postinputnew = () => {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { backgroundColor, color } = useContext(ThemeContext); // Access theme colors

  return (
    <View style={[styles.container, { backgroundColor: backgroundColor }]}>
      <View style={[styles.postnaviage, { backgroundColor: backgroundColor }]}>
        <Pressable onPress={() => navigation.navigate('Postcontainer')}>
          <View style={{ pointerEvents: 'none' }}>
            <TextInput
              placeholder={t('type')}
              showSoftInputOnFocus={false}
              placeholderTextColor={color}
              style={{
                fontSize: responsiveFontSize(2.3),
                textAlign: 'center',
                right: responsiveWidth(1),
                color: color,
              }}
            />
          </View>
        </Pressable>
        <TouchableOpacity
          style={{
            width: responsiveWidth(6),
            height: responsiveHeight(3),
            position: 'absolute',
            left: responsiveWidth(56),
          }}
        >
          {/* <Image source={require('../../../Assets/Chats_Icon_And_Fonts/Filmhook_mic.png')} style={{ width: "100%", height: "100%" }} resizeMode='stretch' /> */}
        </TouchableOpacity>
      </View>

      <UploadPhotos />
    </View>
  );
};

export default Postinputnew;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: responsiveHeight(7),
    width: responsiveWidth(83),
    borderRadius: responsiveWidth(2),
  },
  postnaviage: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#d3d3d3', // Light gray border color
    height: responsiveHeight(6),
    width: responsiveWidth(68),
    borderRadius: responsiveWidth(3),
    backgroundColor: 'white',
    justifyContent: 'center',
    // Shadow properties
    shadowColor: '#000', // Shadow color (black)
    shadowOffset: { width: 0, height: 2 }, // Shadow offset (horizontal and vertical)
    shadowOpacity: 0.2, // Shadow opacity
    shadowRadius: 3, // Shadow blur radius
    elevation: 5, // Elevation for Android shadow
  },
});
