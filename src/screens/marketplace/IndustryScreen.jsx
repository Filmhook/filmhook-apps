import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import React, { useContext, useEffect, useState } from 'react';
import { Image, Text, TouchableOpacity, View, StyleSheet, ImageBackground } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import FastImage from '@d11/react-native-fast-image';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from '../../../src/constants/assetsImports';

const IndustryScreen = ({ route }) => {
  const { selectedIndIds, selectedIds } = route.params;
  const { backgroundColor, color } = useContext(ThemeContext);
  console.log('selectedIndIds', selectedIndIds);
  console.log('selectedIds', selectedIds);
  const [platforms, setPlatforms] = useState([]);

  const navigation = useNavigation();
  const handleNavigation = platfornId => {
    console.log('platformid', platfornId);

    if (platfornId === 8) {
      navigation.navigate('ShootingLocationList', { selectedIndIds });
    } else if (platfornId === 9) {
      navigation.navigate('MarketPlace');
    } else if (platfornId === 7) {
      navigation.navigate('FilmScreenModeling', { selectedIndIds, selectedIds, platfornId });
    } else {
      navigation.navigate('Home', { selectedIndIds, selectedIds, platfornId });
    }
  };

  const fetchData = async () => {
    try {
      const response = await privateAPI.get('masterData/getAllPlatform');
      const extractedData = response.data.data
        .filter(item => item.status) // Filter items with status true
        .map(item => ({
          id: item.id,
          name: item.platformName,
          imagePath: item.iconFilePath,
        }));

      setPlatforms(extractedData);
    } catch (error) {
      console.log('Error fetching data:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={styles.content}>
        {platforms.map(platform => (
          <View key={platform.id} style={styles.contentBox}>
            <ImageBackground source={Images.Filmhook_bg} style={styles.imgbg} resizeMode="stretch">
              <TouchableOpacity
                onPress={() => handleNavigation(platform.id)}
                style={styles.contentDetials}
              >
                <View
                  style={{
                    marginTop: responsiveHeight(3),
                    width: responsiveWidth(28),
                    justifyContent: 'center',
                    alignItems: 'center',
                    height: responsiveHeight(13),
                  }}
                >
                  <FastImage
                    source={{ uri: platform.imagePath }}
                    style={{
                      width: responsiveWidth(28),
                      height: responsiveHeight(13),
                    }}
                    resizeMode={FastImage.resizeMode.contain}
                  />
                </View>
                <View
                  style={{
                    height: '28%',
                    width: '100%',
                    marginTop: responsiveHeight(1),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{
                      fontSize: responsiveFontSize(1.6),
                      fontWeight: '900',
                      textAlign: 'center',
                      color: 'black',
                      width: '90%',
                    }}
                  >
                    {platform.name}
                  </Text>
                </View>
              </TouchableOpacity>
            </ImageBackground>
          </View>
        ))}
      </View>
    </View>
  );
};
export default IndustryScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
  },
  content: {
    width: '100%',
    flexDirection: 'row',
    height: '100%',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignContent: 'center',
  },
  contentBox: {
    height: '31%',
    width: '33%',
    marginTop: responsiveHeight(1),
    borderRadius: responsiveWidth(5),
  },
  contentDetials: {
    borderRadius: responsiveWidth(5),
    height: '100%',
    width: '100%',
    alignItems: 'center',
  },
  imgbg: {
    height: responsiveHeight(25.3),
    width: responsiveWidth(33),
  },
});
