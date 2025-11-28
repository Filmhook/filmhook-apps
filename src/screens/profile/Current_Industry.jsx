import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import React, { useEffect, useState } from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import privateAPI from '../../../api/privateAPI';
import { FontAwesome5 } from '@react-native-vector-icons/fontawesome5';
export default function CurrentIndustry({ userId }) {
  const [expanded, setExpanded] = useState(false);
  const [industryData, setIndustryData] = useState([]);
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
  }, []);

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  return (
    <View style={style.container}>
      <View style={style.bio_title}>
        <TouchableOpacity style={style.bio_title_touchable} onPress={toggleExpanded}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Icon name="film" size={20} color="black" style={{ marginRight: 10 }} />
            <Text style={style.bio_title_text}>CURRENTLY WORKING INDUSTRY</Text>
          </View>
          <View style={style.downArrowContainer}>
            <Image
              source={require('../../../Assets/Userprofile_And_Fonts/update/down-arrow.png')}
              style={[style.downArrow, expanded ? null : { transform: [{ rotate: '-90deg' }] }]}
            />
          </View>
        </TouchableOpacity>
      </View>

      {expanded && (
        <View style={{ justifyContent: 'flex-end', flexDirection: 'row' }}>
          <View style={style.bio_content}>
            {industryData.length > 0 ? (
              industryData.map((value, index) => (
                <View key={index} style={style.industryItem}>
                  <View style={style.innerShadowBox}>
                    <View style={style.imageContainer}>
                      <Image source={{ uri: value.image }} style={style.image} />
                    </View>
                    <Text style={style.industryName}>{value.industryName}</Text>
                  </View>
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
  container: {
    flex: 1,
  },
  bio_title: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#d3d3d3',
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
  leftIconAndText: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIcon: {
    marginRight: responsiveWidth(2),
  },
  bio_title_text: {
    fontWeight: 'bold',
    fontSize: 18,
    color: 'black',
    fontFamily: 'Cochin',
    width: responsiveWidth(70),
    textAlign: 'left',
    right: 2,
  },
  downArrowContainer: {
    width: responsiveWidth(6),
    height: responsiveHeight(4),
    alignItems: 'center',
    justifyContent: 'center',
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
    backgroundColor: '#fff',
    rowGap: responsiveHeight(1),
  },
  industryItem: {
    padding: responsiveWidth(0.3),
    width: responsiveWidth(64),
  },
  innerShadowBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(1),
    borderRadius: 10,
    backgroundColor: '#fff',
    columnGap: responsiveWidth(5),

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
    color: 'black',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
  },
  noDataText: {
    fontWeight: 'bold',
    color: 'black',
    fontSize: responsiveFontSize(2),
  },
});
