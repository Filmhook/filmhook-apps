import React, { useContext, useEffect, useState } from 'react';
import { FlatList, Image, StyleSheet } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Text, TouchableOpacity, View } from '../../components/themed';

const ShootingLocationRequest = () => {
  const [receivers, setReceivers] = useState([]);
  const { backgroundColor, color } = useContext(ThemeContext);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await privateAPI.get('/marketPlace/getShootingLocationUserId');
        setReceivers(response.data.receivers);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, []);

  const renderReceiver = ({ item }) => (
    <TouchableOpacity
      key={item.id}
      style={[styles.itemContainer, { borderColor: color }]}
    >
      <View style={styles.avatarContainer}>
        <Image style={styles.avatarImage} resizeMode="cover" source={{ uri: item.profilePic }} />
      </View>
      <View style={styles.infoContainer}>
        <Text style={[styles.itemText, { color: color }]}>{item.name}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={[styles.header, { backgroundColor }]}>
        <Text style={[styles.headerText, { color: color }]}>Shooting Location Info</Text>
      </View>
      <FlatList
        data={receivers}
        renderItem={renderReceiver}
        keyExtractor={item => item.id.toString()}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: responsiveWidth(1),
  },
  header: {
    width: '97%',
    height: responsiveHeight(7),
    backgroundColor: 'white',
    borderRadius: responsiveHeight(1),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(1),
    left: responsiveWidth(1),
  },
  headerText: {
    color: 'black',
    fontSize: responsiveFontSize(3.5),
    fontWeight: '900',
  },
  itemContainer: {
    flexDirection: 'row',
    borderWidth: responsiveWidth(0.7),
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
    borderRadius: responsiveWidth(3),
    marginTop: responsiveHeight(0.5),
  },
  avatarContainer: {
    width: responsiveWidth(15),
    height: responsiveWidth(15),
    borderRadius: responsiveWidth(15),
    marginLeft: responsiveWidth(1),
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    backgroundColor: 'red',
    borderRadius: responsiveWidth(15),
  },
  infoContainer: {
    flexDirection: 'column',
    width: responsiveWidth(78),
    paddingVertical: responsiveHeight(2.5),
  },
  itemText: {
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
    color: 'black',
    textAlign: 'left', 
    writingDirection: 'ltr',
  },
});

export default ShootingLocationRequest;
