import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Images } from '../../constants/assetsImports';

export default function Neartome() {
  return (
    <View style={style.container}>
      <View
        style={style.nearToMeBox}
      >
        <Text style={style.nearToMeText}>
          Near to me
        </Text>
      </View>
      <View
        style={style.mainContainer}
      />
      <View style={style.imageContainer}>
        <TouchableOpacity style={style.profileImageWrapper}>
          <Image
            // source={Images.salman - Khan - header - 1}
            style={style.profileImage}
          />
        </TouchableOpacity>
        <View
          style={style.ratingDiv}
        >
          <Text
            style={style.ratingText}
          >
            9.4
          </Text>
          <View
            style={style.imgContainer}
          >
            <Image
              source={Images.star}
              style={style.starIcon}
              resizeMode="stretch"
            />
          </View>
        </View>
        <View style={style.userInfo}>
          <Text style={style.userName}>Cristiano Ronaldo</Text>
          <Text style={style.userProfession}>actor</Text>
        </View>
        <View style={style.nearby}>
          <Text style={style.away}>2kms</Text>
          <View style={style.cashSection}>
            <View style={style.cashIconDiv}>
              <Image
                source={Images.Cash_icon}
                style={style.cashIcon}
                resizeMode="stretch"
              />
            </View>
            <Text style={style.networth}>0.75cr/Movie</Text>
          </View>
        </View>
      </View>
      </View>
  );
}

const style = StyleSheet.create({
  container: {
    flex: 1,
  },
  imageContainer: {
    flexDirection: 'row',
    marginLeft: responsiveWidth(3),
    marginTop: responsiveHeight(2),
    backgroundColor: 'white',
    borderRadius: responsiveHeight(5),
    width: responsiveWidth(15),
    height: responsiveHeight(7),
    shadowColor: 'blue',
    shadowOffset: { width: 0, height: 0.1 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 10,
  },
  profileImageWrapper: {
    borderRadius: responsiveHeight(4),
    width: responsiveWidth(12),
    height: responsiveHeight(6),
    top: responsiveHeight(0.5),
    left: responsiveWidth(1.5),
  },
  profileImage: {
    height: '100%',
    width: '100%',
    borderRadius: responsiveHeight(5),
  },
  userInfo: {
    flexDirection: 'column',
    width: responsiveWidth(35),
    right: responsiveWidth(4),
  },
  userName: {
    color: 'black',
    fontSize: responsiveHeight(2),
    fontWeight: '600',
  },
  userProfession: {
    color: 'black',
    fontWeight: '400',
  },
  nearby: {
    left: responsiveWidth(10),
  },
  away: {
    color: 'black',
    fontSize: responsiveFontSize(1.5),
    fontWeight: '500',
    left: responsiveWidth(15),
  },
  networth: {
    color: 'black',
    fontWeight: '500',
    fontSize: responsiveFontSize(1.5),
  },
  nearToMeBox: {
    width: '98%',
    height: responsiveHeight(5),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#3B3B3C',
    borderRadius: responsiveHeight(0.5),
    marginLeft: responsiveWidth(1),
    marginTop: responsiveHeight(0.5),
  },
  nearToMeText: {
    color: 'white',
    fontSize: responsiveFontSize(2),
    fontWeight: '700'
  },
  mainContainer: {
    borderBottomWidth: responsiveWidth(0.6),
    borderBottomColor: 'black',
    bottom: responsiveHeight(0.5),
    top: responsiveHeight(1.3),
  },
  ratingDiv: {
    width: responsiveWidth(9),
    height: responsiveHeight(2.4),
    borderRadius: responsiveWidth(2),
    borderWidth: 1,
    backgroundColor: '#000000',
    top: responsiveHeight(5.5),
    right: responsiveWidth(8),
  },
  ratingText: {
    color: '#ffffff',
    fontSize: responsiveFontSize(1.4),
    fontWeight: '800',
    left: responsiveWidth(0.2),
  },
  imgContainer: {
    width: responsiveWidth(3),
    height: responsiveHeight(1.8),
    left: responsiveWidth(4.8),
    bottom: responsiveHeight(1.9),
  },
  starIcon: {
    width: '100%',
    height: '100%'
  },
  cashSection: {
    flexDirection: 'row',
    width: responsiveWidth(50)
  },
  cashIconDiv: {
    width: responsiveWidth(6),
    height: responsiveHeight(3)
  },
  cashIcon: {
    width: '100%',
    height: '100%'
  }

});
