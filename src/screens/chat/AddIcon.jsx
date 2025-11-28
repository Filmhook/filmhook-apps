import React from 'react';
import { Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Images } from '../../../../../../src/constants/assetsImports';

export default function Addicon() {
  return (
    <>
      <TouchableOpacity>
        <Image source={Images.add_icon} style={style.addimage} />
      </TouchableOpacity>
    </>
  );
}

const style = StyleSheet.create({
  addimage: {
    width: 35,
    height: 35,
    marginLeft: 5,
    marginTop: 20,
  },
});
