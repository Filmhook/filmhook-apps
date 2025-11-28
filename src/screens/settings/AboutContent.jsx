import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import React, { useContext } from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import FastImage from '@d11/react-native-fast-image';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from '../../../src/constants/assetsImports';

export default function AboutContent() {
  const TermConditionLink = async () => {
    const url = 'https://film-hookapps.com/terms-and-conditions';

    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open the URL. Please try again later.');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
      console.error(error);
    }
  };
  const { backgroundColor, color } = useContext(ThemeContext);
  const navigation = useNavigation();
  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={styles.logoContainer}>
        <FastImage
          source={Images.FH_logos}
          style={styles.logo}
          resizeMode={FastImage.resizeMode.contain}
        />
      </View>
      <View style={styles.body}>
        <Text style={[styles.heading, { color: color }]}>Film-hook for Android {'\n'}</Text>

        <Text style={[styles.bodyTop, { color: color }]}>
          Version {'\n'}5(1.4) {'\n'}
          {'\n'}Film-hook and the Film-hook logos are trademarks of Film-hook. All rights reserved.
          {'\n'}
        </Text>

        <TouchableOpacity onPress={() => navigation.navigate('Termsofservice')}>
          <Text style={styles.termsCondition}>Terms And service</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // justifyContent: 'center',
    alignItems: 'center',
    padding: responsiveWidth(5),
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
  },
  logo: {
    width: responsiveWidth(70),
    height: responsiveHeight(18),
  },
  body: {
    justifyContent: 'center',
    alignItems: 'flex-start',
    width: responsiveWidth(80),
  },
  heading: {
    fontSize: responsiveFontSize(3.5),
    color: 'gray',
    fontWeight: '500',
  },
  bodyTop: {
    alignSelf: 'flex-start',
    fontSize: responsiveFontSize(2),
    color: '#333',
  },
  termsCondition: {
    color: 'blue',
    alignSelf: 'flex-start',
    fontSize: responsiveFontSize(2),
  },
});
