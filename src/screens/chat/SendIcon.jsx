import React from 'react';
import { View, Image, TouchableOpacity } from 'react-native';
import { Images } from '../../../../../../src/constants/assetsImports';

export default function Sendicon() {
  return (
    <>
      <View style={{ width: 55, height: 55, position: 'absolute', left: 230, top: 6 }}>
        <TouchableOpacity>
          <Image source={Images.Send_icon} style={{ width: '100%', height: '100%' }} />
        </TouchableOpacity>
      </View>
    </>
  );
}
