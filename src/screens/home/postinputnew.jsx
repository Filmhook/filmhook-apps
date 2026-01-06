import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import UploadPhotos from './UploadPhotos';

const Postinputnew = () => {

  const navigation = useNavigation()

  return (
    <View style={styles.container}>
      <View style={styles.postNavigate}>
        <Pressable style={styles.pressable} onPress={() => navigation.navigate("Postcontainer")}>
          <Text style={styles.textInput}>What's on your mind?</Text>
        </Pressable>
      </View>
      <UploadPhotos />
    </View>
  );
};

export default Postinputnew;


const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: responsiveHeight(7),
    width: responsiveWidth(83),
    borderRadius: responsiveWidth(2),
    backgroundColor: "white"
  },

  postNavigate: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: responsiveHeight(6),
    width: responsiveWidth(68),
    borderRadius: responsiveWidth(3),
    borderWidth: 2,
    borderColor: '#d3d3d3',
    backgroundColor: 'white',

    // Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
  },

  pressable: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  textInput: {
    fontSize: responsiveFontSize(2.3),
    color: 'black',
    textAlign: 'center',
    right: responsiveWidth(1),
  },
});
