import FastImage from '@d11/react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import privateAPI from '../../api/privateAPI';
import { Text, TouchableOpacity, View } from '../../components/themed';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Dimensions } from 'react-native';



const { width } = Dimensions.get('window');

const responsiveFont = (size) => {
  const scale = width / 375; // 375 = base iPhone width
  return Math.round(size * scale);
};
const IndustryScreen = ({ route }) => {
  const { selectedIndIds, selectedIds } = route.params;
  const { backgroundColor, color } = useContext(ThemeContext);
  const [platforms, setPlatforms] = useState([]);

  const navigation = useNavigation();
  const handleNavigation = platfornId => {
    if (platfornId === 8) {
      navigation.navigate('ShootingLocation', { selectedIndIds });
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
        .filter(item => item.status)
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
    <View style={styles.container}>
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
                    width: width * 0.28,
                    height: width * 0.28
                  }}
                  resizeMode={FastImage.resizeMode.cover}
                />
              </View>
              <View
                style={styles.platformContainer}
              >
                <Text
                  style={[styles.platformText, { color: color }]}
                  numberOfLines={2}
                  adjustsFontSizeToFit
                 minimumFontScale={0.7}>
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
    marginTop: 15
  },
  contentBox: {
    height: '30%',
    width: '32%',
    marginTop: 10,
    borderRadius: 10,
  },
  contentDetials: {
    borderRadius: 10,
    width: '100%',
    borderWidth: 1.5,
    borderColor: 'black',
    shadowColor: 'black',
    alignItems: 'center',
    flexDirection: 'column',
  },
  fastimgContainer: {
    marginTop: 20,
    width: "100%",
    height: "50%",
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent'
  },
  platformContainer: {
    width: '100%',
    backgroundColor: 'transparent',
    marginTop: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
   height: '38%',
  },
  platformText: {
    fontSize: responsiveFont(14),
    fontWeight: '900',
    textAlign: 'center',
    width: '95%',
    color: 'black',
  }
});
