import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Userprofile from './ProfileModal/Profile';
import Chatinput from './SearchBar';
import Chatcompose from './Compose';
import Chatcamera from './Camera';

export default function Chatheadder({ search, setSearch, items }) {
  console.log('items', items);
  return (
    <>
      <View style={style.chat_headder}>
        <Chatinput search={search} setSearch={setSearch} items={items} />
      </View>
    </>
  );
}

const style = StyleSheet.create({
  chat_headder: {
    flexDirection: 'row',
    height: 60,
    width: '100%',
  },
});
