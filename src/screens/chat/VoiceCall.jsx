import React from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Images } from '../../../../../../../src/constants/assetsImports';

export default function Voicecall() {
  return (
    <>
      <TouchableOpacity onPress={() => console.log('clicked')}>
        <View style={style.imgdiv}>
          <Image source={Images.Video_call_icon} style={style.img} />
        </View>
      </TouchableOpacity>
    </>
  );
}

const style = StyleSheet.create({
  imgdiv: {
    height: 60,
    width: 60,
    marginLeft: 94,
    marginTop: -60,
    borderRadius: 50,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  img: {
    width: '65%',
    height: '65%',
  },
});
