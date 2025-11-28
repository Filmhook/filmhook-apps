import { StyleSheet, Text, TouchableOpacity, View, Switch, ScrollView, Image } from 'react-native';
import React, { useContext, useEffect, useState } from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
import privateAPI from '../../api/privateAPI';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeContext } from '../../theme/ThemeProvider';

const ShootingLocationSetting = () => {
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={[styles.header, { backgroundColor }]}>
        <Text style={[styles.headerText, { color: color }]}>Shooting Location</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scrollViewContainer}>
        <TouchableOpacity
          style={[styles.option, { backgroundColor }]}
          onPress={() => navigation.navigate('ShootingLocationUserId')}
        >
          <Text style={[styles.optionText, { color: color }]}>Post Info</Text>
          <View style={styles.iconContainer}>
            <FeatherIcon name="chevron-right" color={color} size={30} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.option, { backgroundColor }]}
          onPress={() => navigation.navigate('ShootingLocationRequest')}
        >
          <Text style={[styles.optionText, { color: color }]}>Request</Text>
          <View style={styles.iconContainer}>
            <FeatherIcon name="chevron-right" color={color} size={30} />
          </View>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default ShootingLocationSetting;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: '#1c1c1c',
    height: '100%',
  },
  header: {
    width: '100%',
    height: responsiveHeight(9),
    backgroundColor: 'white',
    borderRadius: responsiveHeight(1),
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: {
    color: 'black',
    fontSize: responsiveFontSize(3.5),
    fontWeight: '900',
  },
  scrollViewContainer: {
    paddingVertical: responsiveHeight(1),
  },
  option: {
    width: '97%',
    height: responsiveHeight(6),
    backgroundColor: 'white',
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionText: {
    color: 'black',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    flex: 1,
    marginLeft: responsiveWidth(3),
  },
  iconContainer: {
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingRight: responsiveWidth(3),
  },

  card: {
    backgroundColor: '#3B3B3C',
    borderRadius: responsiveHeight(1),
    padding: responsiveWidth(2),
    marginVertical: responsiveHeight(1),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: responsiveHeight(0.5),
  },
  image: {
    width: responsiveWidth(10),
    height: responsiveHeight(5),
    marginRight: responsiveWidth(2),
  },
  title: {
    color: 'white',
    fontWeight: '700',
    fontSize: responsiveFontSize(2.5),
  },
  text: {
    color: 'white',
    fontWeight: '700',
    fontSize: responsiveFontSize(2),
  },
  subText: {
    color: 'white',
    fontWeight: '400',
    fontSize: responsiveFontSize(1.8),
    marginLeft: responsiveWidth(2),
  },
  label: {
    color: 'white',
    fontWeight: '700',
    fontSize: responsiveFontSize(2),
  },
  value: {
    color: 'white',
    fontWeight: '400',
    fontSize: responsiveFontSize(2),
  },
});
