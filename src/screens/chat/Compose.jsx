import React, { useState } from 'react';
import { Image, TouchableOpacity } from 'react-native';
import { Images } from '../../../../../src/constants/assetsImports';
//import MessageCompose   from "react-native-message-compose"

export default function Chatcompose() {
  return (
    <>
      <TouchableOpacity style={{ width: 40, height: 40 }}>
        <Image
          source={Images.write_icon_148501_removebg}
          style={{ width: 36, height: 36, marginLeft: 15, marginTop: 15 }}
        />
      </TouchableOpacity>
    </>
  );
}
