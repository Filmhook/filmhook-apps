import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Images } from '../../../src/constants/assetsImports';

export default function Neartome() {
  return (
    <View style={style.container}>
      <View
        style={{
          width: '98%',
          height: responsiveHeight(5),
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#3B3B3C',
          borderRadius: responsiveHeight(0.5),
          marginLeft: responsiveWidth(1),
          marginTop: responsiveHeight(0.5),
        }}
      >
        <Text style={{ color: 'white', fontSize: responsiveFontSize(2), fontWeight: '700' }}>
          Near to me
        </Text>
      </View>
      <View
        style={{
          borderBottomWidth: responsiveWidth(0.6),
          borderBottomColor: 'black',
          bottom: responsiveHeight(0.5),
          top: responsiveHeight(1.3),
        }}
      />
      <View style={style.imageContainer}>
        <TouchableOpacity style={style.profileImageWrapper}>
          <Image
            source={require('../../Assets/app_logo/salman-Khan-header-1.jpg')}
            style={style.profileImage}
          />
        </TouchableOpacity>
        <View
          style={{
            width: responsiveWidth(9),
            height: responsiveHeight(2.4),
            borderRadius: responsiveWidth(2),
            borderWidth: 1,
            backgroundColor: '#000000',
            top: responsiveHeight(5.5),
            right: responsiveWidth(8),
          }}
        >
          <Text
            style={{
              color: '#ffffff',
              fontSize: responsiveFontSize(1.4),
              fontWeight: '800',
              left: responsiveWidth(0.2),
            }}
          >
            9.4
          </Text>
          <View
            style={{
              width: responsiveWidth(3),
              height: responsiveHeight(1.8),
              left: responsiveWidth(4.8),
              bottom: responsiveHeight(1.9),
            }}
          >
            <Image
              source={Images.star}
              style={{ width: '100%', height: '100%' }}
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
          <View style={{ flexDirection: 'row', width: responsiveWidth(50) }}>
            <View style={{ width: responsiveWidth(6), height: responsiveHeight(3) }}>
              <Image
                source={require('../../Assets/Userprofile_And_Fonts/Cash_icon.png')}
                style={{ width: '100%', height: '100%' }}
                resizeMode="stretch"
              />
            </View>
            <Text style={style.networth}>0.75cr/Movie</Text>
          </View>
        </View>
      </View>
      <View
        style={{
          borderBottomWidth: responsiveWidth(0.6),
          borderBottomColor: 'black',
          bottom: responsiveHeight(0.5),
          top: responsiveHeight(1.3),
        }}
      />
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
});
