import { ScrollView, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import FastImage from '@d11/react-native-fast-image';
import { TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Images } from '../../../src/constants/assetsImports';

const WelcomeMarket = () => {
  const navigation = useNavigation();
  const pressNavigate = () => {
    console.log('Navigate to email');
  };
  return (
    <ScrollView>
      <View style={[styles.MainContainer, { backgroundColor: 'white' }]}>
        <View style={styles.headerContainer}>
          <Text style={[styles.titleContainer, { color: 'black' }]}>
            To List your Product here{'\n'}
            <Text style={{ fontSize: responsiveFontSize(1.5), letterSpacing: 1, color: 'black' }}>
              You will have to Set up your Business Account First
            </Text>
          </Text>
        </View>
        <View style={{ width: responsiveWidth(40), height: responsiveHeight(18) }}>
          <FastImage
            source={Images.MarketHeader}
            style={styles.photo}
            resizeMode={FastImage.resizeMode.contain}
          />
        </View>
        <View style={{ width: responsiveWidth(95) }}>
          <Text
            style={{
              fontSize: responsiveFontSize(2.8),
              fontWeight: '900',
              textAlign: 'center',
              color: 'black',
            }}
          >
            Partner with Film-hook's Market
          </Text>
        </View>
        <View style={{ width: responsiveWidth(90) }}>
          <Text style={{ textAlign: 'justify', color: 'black', fontSize: responsiveFontSize(2) }}>
            Film-hook's Market works with various business partners and service providers to bring
            more affordable quality products to consumers.{'\n'}
            {'\n'}Film-hook's Code of Conduct outlines standards for conducting business in an
            ethical, lawful and responsible way. Please also click here to see our list of
            prohibited products. This list is not meant to be exhaustive.
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            width: responsiveWidth(98),
            height: responsiveHeight(30),
            flexWrap: 'wrap',
            justifyContent: 'space-around',
            marginTop: responsiveHeight(2),
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              width: responsiveWidth(44),
              alignItems: 'center',
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            <View style={{ width: responsiveWidth(20), height: responsiveHeight(14) }}>
              <FastImage
                source={Images.MerchandisePartner}
                style={{ width: responsiveWidth(20), height: responsiveHeight(14) }}
                resizeMode={FastImage.resizeMode.contain}
              />
            </View>
            <Text
              style={{
                color: 'black',
                fontWeight: '900',
                fontSize: responsiveFontSize(1.6),
                lineHeight: responsiveHeight(2.3),
              }}
            >
              For merchandise partners:{'\n'}
              <Text style={{ fontWeight: '500' }}>
                Please email{'\n'}
                <Text style={{ color: '#00A2E8' }}>merchandise@film-hookmarket.com</Text>
              </Text>
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              width: responsiveWidth(44),
              alignItems: 'center',
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            <View style={{ width: responsiveWidth(20), height: responsiveHeight(14) }}>
              <FastImage
                source={Images.LogisticsProvider}
                style={{ width: responsiveWidth(20), height: responsiveHeight(14) }}
                resizeMode={FastImage.resizeMode.contain}
              />
            </View>
            <Text
              style={{
                color: 'black',
                fontWeight: '900',
                fontSize: responsiveFontSize(1.6),
                lineHeight: responsiveHeight(2.3),
              }}
            >
              For logistics provider:{'\n'}
              <Text style={{ fontWeight: '500' }}>
                Please email{'\n'}
                <Text style={{ color: '#00A2E8' }} onPress={() => pressNavigate()}>
                  shippingpartner@film-hookmarket.com
                </Text>
              </Text>
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={{ height: responsiveHeight(4), width: responsiveWidth(95) }}
          onPress={() => navigation.navigate('BusinessForm')}
        >
          <Text
            style={{
              color: 'white',
              backgroundColor: 'black',
              width: responsiveWidth(40),
              textAlign: 'center',
              fontSize: responsiveFontSize(2.8),
              borderRadius: responsiveWidth(2),
              alignSelf: 'flex-end',
              height: responsiveHeight(4),
              fontWeight: '700',
            }}
          >
            Continue
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default WelcomeMarket;

const styles = StyleSheet.create({
  MainContainer: {
    flex: 1,
    alignItems: 'center',
    padding: responsiveWidth(2),
  },
  headerContainer: {
    width: responsiveWidth(95),
  },
  titleContainer: {
    color: 'black',
    fontSize: responsiveFontSize(4),
    fontWeight: '800',
    textAlign: 'center',
  },
  photo: {
    width: responsiveWidth(40),
    height: responsiveHeight(18),
  },
});
