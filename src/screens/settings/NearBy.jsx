import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';
import React from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Map from './Map';
import { useNavigation } from '@react-navigation/native';

const NearBy = () => {
  const navigation = useNavigation();
  return (
    <>
      <TouchableOpacity style={styles.containerSeven} onPress={() => navigation.navigate('Map')}>
        <Text style={styles.text}>NearBy</Text>
      </TouchableOpacity>
    </>
  );
};

export default NearBy;

const styles = StyleSheet.create({
  containerSeven: {
    height: responsiveHeight(7),
    width: responsiveWidth(65),
    borderRadius: responsiveWidth(4),
    marginTop: responsiveHeight(2),
    backgroundColor: '#3B3B3C',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'white',
  },
  text: {
    color: 'white',
    fontSize: responsiveFontSize(2.5),
    left: responsiveWidth(2),
  },
});
