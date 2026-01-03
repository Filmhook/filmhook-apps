import React, { useState } from 'react';
import {
  View,
  TextInput,
  FlatList,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ImageBackground,
} from 'react-native';
import { Images } from '../constants/assetsImports';
import { useNavigation } from '@react-navigation/native';

import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';

const ZimbabweSub = () => {

  const navigation = useNavigation();
  const [search, setSearch] = useState('');

  const zimbabwe = [
    {
      id: '1',
      industry: 'ZOLLYWOOD',
    }
  ];

  const IndustryList = ({ industry, logo, state }) => (
    <ImageBackground
      style={styles.inputContainer}
      source={Images.Medium_B_User_Profile}
      resizeMode="stretch"
    >
      <View style={styles.logowithText}>
        <View style={styles.imageContainer}>
          <ImageBackground
            source={require('../../Assets/AllSearch_Icon_And_Fonts/Bg-IMG.webp')}
            style={styles.imgbg}
          >
            <Image source={logo} style={styles.photo} />
          </ImageBackground>
          {/* <View style={styles.state}>
        <Text style={styles.stateText}>{state}</Text>
      </View> */}
        </View>
        <Text style={styles.title}>{industry}</Text>
      </View>
    </ImageBackground>
  );

  const [select, setSelect] = useState(zimbabwe);
  const handleOnPress = item => {
    const newItem = select.map(value => {
      if (item.industry === 'ZOLLYWOOD') {
        return navigation.navigate('IndustryScreenOthers');
      }
    });
    setSelect(newItem);
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={{
            borderRadius: responsiveWidth(2),
            width: '86%',
            textAlign: 'center',
            margin: responsiveHeight(0.8),
            backgroundColor: 'lightgray',
            color: 'black',
            fontSize: responsiveFontSize(2),
            fontWeight: '400',
            height: responsiveHeight(5.4),
          }}
          placeholder="Search..."
          value={search}
          onChangeText={text => setSearch(text)}
        />
      </View>

      <View style={styles.flatListContainer}>
        <FlatList
          data={zimbabwe.filter(item =>
            item.industry.toLocaleLowerCase().includes(search.toLocaleLowerCase()),
          )}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => handleOnPress(item)} style={styles.box}>
              <IndustryList {...item} />
            </TouchableOpacity>
          )}
        />
      </View>
    </View>
  );
};
export default ZimbabweSub;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
  },

  searchBar: {
    width: '100%',
    height: '8%',
    marginTop: '1%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageContainer: {
    left: responsiveWidth(3),
    width: responsiveWidth(16),
    height: responsiveHeight(8),
    borderRadius: responsiveWidth(35),
    alignItems: 'center',
    justifyContent: 'center',
  },
  flatListContainer: {
    width: '100%',
    height: '90%',
    alignItems: 'center',
    paddingTop: '1%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: 'gray',
    borderRadius: responsiveWidth(3),
    height: responsiveHeight(9.2),
    width: responsiveWidth(87.5),
    margin: responsiveWidth(1),
    justifyContent: 'center',
  },
  logowithText: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  title: {
    fontSize: responsiveFontSize(2.3),
    fontWeight: 'bold',
    color: 'black',
    left: responsiveWidth(6),
  },
  photo: {
    width: responsiveWidth(13),
    height: responsiveHeight(6),
    borderRadius: responsiveWidth(25),
    top: responsiveHeight(0.9),
    left: responsiveWidth(1.5),
  },
  imgbg: {
    width: responsiveWidth(16),
    height: responsiveHeight(8),
  },
});
