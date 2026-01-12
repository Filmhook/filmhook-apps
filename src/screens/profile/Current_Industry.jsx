import Feather from '@react-native-vector-icons/feather';
import React, { useContext, useEffect, useState } from 'react';
import { Image, StyleSheet } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Text, TouchableOpacity, View } from '../../components/themed';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
export default function CurrentIndustry({ userId }) {
  const [expanded, setExpanded] = useState(false);
  const [industryData, setIndustryData] = useState([]);
  const theme = useContext(ThemeContext);

  useEffect(() => {
    const fetchIndustryData = async () => {
      try {
        const response = await privateAPI.get(`industryUser/getIndustryByuserId?userId=${userId}`);
        setIndustryData(response.data.industryData || []);
      } catch (error) {
        console.log('Error fetching the industry data:', error);
      }
    };

    fetchIndustryData();
  }, [userId]);

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  return (
    <View style={style.container}>
      <View style={[style.bio_title, { backgroundColor: theme.backgroundColorSecondary }]}>
        <TouchableOpacity style={style.bio_title_touchable} onPress={toggleExpanded}>
          <View style={[globals.fdRow, globals.align_center, { gap: 10 }]} themed={false}>
            <Feather name="film" size={20} color={theme.color} />
            <Text style={style.bio_title_text}>CURRENTLY WORKING INDUSTRY</Text>
          </View>
          <Feather
            name="chevron-down"
            size={22}
            color={theme.color}
            style={[
              style.downArrow,
              !expanded && { transform: [{ rotate: '-90deg' }] },
            ]}
          />
        </TouchableOpacity>
      </View>

      {expanded && (
        <View style={style.expanedContainer}>
          <View style={style.bio_content}>
            {industryData.length > 0 ? (
              industryData.map((value, index) => (
                <View key={index} style={[style.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                  <View style={style.imageContainer}>
                    <Image source={{ uri: value.image }} style={style.image} />
                  </View>
                  <Text style={style.industryName}>{value.industryName}</Text>
                </View>
              ))
            ) : (
              <Text style={style.noDataText}>N/A</Text>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const style = StyleSheet.create({
  expanedContainer: { justifyContent: 'flex-end', flexDirection: 'row' },
  container: {
    flex: 1,
  },
  bio_title: {
    width: '100%',
    flexDirection: 'row',
    padding: responsiveWidth(2),
    borderRadius: 8,
    marginTop: responsiveHeight(1),
  },
  bio_title_touchable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  bio_title_text: {
    fontWeight: 'bold',
    fontSize: 18,
    fontFamily: 'Cochin',
    textAlign: 'left',
    right: 2,
  },
  downArrow: {
    width: 20,
    height: 20,
  },
  bio_content: {
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(1),
    padding: responsiveWidth(2.5),
    borderRadius: 8,
    rowGap: responsiveHeight(1),
  },

  innerShadowBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(1),
    borderRadius: 10,
    columnGap: responsiveWidth(5),
    width: "100%",

    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,

    // Shadow for Android
    elevation: 4,
  },
  imageContainer: {
    width: responsiveWidth(7),
    height: responsiveHeight(3),
    justifyContent: 'center',
  },
  image: {
    width: responsiveWidth(9),
    height: responsiveHeight(4),
    resizeMode: 'stretch',
  },
  industryName: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
  },
  noDataText: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2),
  },
});
