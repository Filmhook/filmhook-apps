import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import privateAPI from '../../api/privateAPI';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeContext } from '../../theme/ThemeProvider';

const MarketPlacePostByUser = () => {
  const [marketPlaces, setMarketPlaces] = useState([]);
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);
  useEffect(() => {
    const fetchMarketPlaces = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        const response = await privateAPI.get(`/marketPlace/getUserMarketPlaces?userId=${userId}`);
        setMarketPlaces(response.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchMarketPlaces();
  }, []);

  const renderMarketPlace = ({ item }) => (
    <View style={styles.card}>
      <TouchableOpacity
        onPress={() =>
          navigation.navigate('MarketPlaceFullView', {
            filePath: item.fileOutputWebModel,
            productName: item.productName,
            productDescription: item.productDescription,
            rentalOrsale: item.rentalOrsale,
            cost: item.cost,
            userId: item.userId,
            location: item.location,
            url: item.url,
            userName: item.userName,
            userPic: item.userPic,
            conditionData: item.conditionData,
          })
        }
      >
        <View style={{ height: responsiveHeight(16), width: responsiveWidth(36) }}>
          {item.fileOutputWebModel && item.fileOutputWebModel.length > 0 ? (
            <Image
              style={styles.emptyImg}
              source={{ uri: item.fileOutputWebModel[0].filePath }}
              resizeMode="stretch"
            />
          ) : (
            <Text style={styles.emptyText}>Empty</Text>
          )}
        </View>
      </TouchableOpacity>

      <Text style={styles.companyName}>{item.productName}</Text>
      <Text style={styles.price}>₹{item.cost}</Text>
    </View>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor }]}>
      <View style={[styles.header, { backgroundColor }]}>
        <Text style={[styles.headerT, { color: color }]}>Market Place</Text>
      </View>
      <FlatList
        data={marketPlaces}
        renderItem={renderMarketPlace}
        keyExtractor={item => item.marketPlaceId.toString()}
      />
    </ScrollView>
  );
};


const styles = StyleSheet.create({
  container: {
    padding: 10,
  },
  header: {
    width: '100%',
    height: responsiveHeight(9),
    backgroundColor: 'white',
    borderRadius: responsiveHeight(1),
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerT: {
    color: 'black',
    fontSize: responsiveFontSize(3.5),
    fontWeight: '900',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    margin: 8,
    padding: 10,
    width: '45%',
    alignItems: 'center',
    elevation: 3,
  },
  companyName: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 8,
  },
  price: {
    fontSize: 16,
    color: '#333',
  },
  emptyImg: {
    width: '100%',
    height: '100%',
    borderRadius: 8
  },
  emptyText: {
    color: 'black',
    textAlign: 'center'
  }
});

export default MarketPlacePostByUser;
