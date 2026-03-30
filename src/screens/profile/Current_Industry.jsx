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
import { Images } from '../../constants/assetsImports';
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
            <Image
              source={Images.CurrentlyWorkingIndustry}
              style={{ width: 20, height: 20, resizeMode: 'contain' }}
            />
            <Text style={style.bio_title_text}>CURRENTLY WORKING INDUSTRY</Text>
          </View>
          <Feather
            name={expanded ? "chevron-up" : "chevron-down"}
            size={22}
            color={theme.color}
            style={style.downArrow}
          />
        </TouchableOpacity>
      </View>

      {expanded && (
        <View style={style.expanedContainer}>
          <View style={style.bio_content}>
            {industryData.length > 0 ? (
              industryData.map((value, index) => (
                <View key={index} style={[style.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                  <View themed={false} style={style.imageContainer}>
                    <Image source={{ uri: value.image }} style={style.image} />
                  </View>
                  <Text
                    style={style.industryName}
                    numberOfLines={2}
                  >
                    {value.industryName}
                  </Text>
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
  expanedContainer: { justifyContent: 'flex-end', flexDirection: 'row', paddingRight: 10 },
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
    fontSize: 14,
    fontFamily: 'Cochin',
    textAlign: 'left',
    right: 2,
  },
  downArrow: {
    width: 20,
    height: 20,
    right: 2
  },
  bio_content: {
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(1),
    padding: responsiveWidth(2.5),
    borderRadius: 8,
    rowGap: responsiveHeight(1),
  },

  innerShadowBox: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(1),
    borderRadius: 10,
    width: responsiveWidth(53),
    alignSelf: "center",

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },

  imageContainer: {
    width: responsiveWidth(9),
    height: responsiveHeight(3),
    justifyContent: "center",
    alignItems: "center",
    marginRight: responsiveWidth(3),
  },

  image: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  industryName: {
    flex: 1,
    fontSize: responsiveFontSize(1.8),
    fontWeight: "500",
    flexWrap: "wrap",
  },
  noDataText: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2),
  },
});