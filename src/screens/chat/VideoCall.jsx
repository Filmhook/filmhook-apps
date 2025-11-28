import React from 'react';
import { TouchableOpacity, View, Image, StyleSheet } from 'react-native';
import { Images } from '../../../../../../../src/constants/assetsImports';

export default function Videocall() {
  return (
    <>
      <TouchableOpacity>
        <View style={style.imagediv}>
          <Image source={Images.Video_call_icon} style={style.image} />
        </View>
      </TouchableOpacity>
    </>
  );
}

const style = StyleSheet.create({
  imagediv: {
    height: 60,
    width: 60,
    marginLeft: 170,
    marginTop: -60,
    borderRadius: 50,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '70%',
    height: '60%',
  },
});
