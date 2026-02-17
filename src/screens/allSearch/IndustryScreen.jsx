import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import FastImage from '@d11/react-native-fast-image';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Text, TouchableOpacity, View } from '../../components/themed';

const IndustryScreen = ({ route }) => {
  const { selectedIndIds, selectedIds } = route.params;
  const { backgroundColor, color } = useContext(ThemeContext);
  const [platforms, setPlatforms] = useState([]);

  const navigation = useNavigation();
  const handleNavigation = platfornId => {
    if (platfornId === 8) {
      navigation.navigate('ShootingLocationPage', { selectedIndIds });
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
            <TouchableOpacity
              onPress={() => handleNavigation(platform.id)}
              style={[styles.contentDetials, { borderColor: color }]}
            >
              <View
                style={styles.fastimgContainer}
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
                style={styles.platformContainer}
              >
                <Text
                  style={styles.platformText}
                >
                  {platform.name}
                </Text>
              </View>
            </TouchableOpacity>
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
    paddingHorizontal: 10,
    rowGap: 5,
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5
    // backgroundColor: 'red'
  },
  contentBox: {
    height: '31%',
    width: '32%',
    marginTop: responsiveHeight(1),
    borderRadius: responsiveWidth(5),
  },
  contentDetials: {
    borderRadius: responsiveWidth(5),
    height: responsiveHeight(25),
    width: '100%',
    borderWidth: 2,
    borderColor: 'black',
    shadowColor: 'black',
    alignItems: 'center',
    flexDirection: 'column',
  },
  fastimgContainer: {
    marginTop: responsiveHeight(3),
    width: responsiveWidth(28),
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(13),
    backgroundColor: 'transparent'
  },
  platformContainer: {
    height: '28%',
    width: '100%',
    backgroundColor: 'transparent',
    marginTop: responsiveHeight(1),
    justifyContent: 'center',
    alignItems: 'center',
  },
  platformText: {
    fontSize: responsiveFontSize(1.6),
    fontWeight: '900',
    textAlign: 'center',
    width: '90%'
  }
});
