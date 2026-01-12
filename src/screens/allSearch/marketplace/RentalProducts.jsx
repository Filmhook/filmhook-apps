import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useContext } from 'react';
import { FlatList, Image, StyleSheet } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../../api/privateAPI';
import { ThemeContext } from '../../../theme/ThemeProvider';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { Text, TouchableOpacity, View } from '../../../components/themed';

const RentalListHeader = ({ color }) => (
  <View style={styles.headerContainer}>
    <Text style={[styles.headerText, { color: color }]}>Products For Rental</Text>
    <View style={styles.headerLine} />
  </View>
);

const RentalProducts = ({ responseData, onLikeUpdate }) => {
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);

  const toggleFavorite = async id => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await privateAPI.post('/marketPlace/addMarketPlaceLike', {
        marketPlaceId: id,
        marketPlacelikedBy: userId,
        status: true,
      });
      if (response.data.status === 1) {
        console.log('Market like success', response.data.message);
        onLikeUpdate && onLikeUpdate();
      }
    } catch (error) {
      console.error('marketplace like ', error);
    }
  };

  console.log('responsedata', responseData);

  const renderItem = ({ item }) => {
    const isFavorite = item.likeStatus;

    return (
      <View style={[styles.card, { backgroundColor }]}>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('FullviewRental', {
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
              userType: item.userType,
            })
          }
        >
          <View style={{ height: responsiveHeight(16), width: responsiveWidth(36) }}>
            {item.fileOutputWebModel && item.fileOutputWebModel.length > 0 ? (
              <Image
                source={{ uri: item.fileOutputWebModel[0].filePath }}
                style={styles.image}
                resizeMode="stretch"
              />
            ) : (
              <Text style={[styles.emptyText, { color: color, }]}>Empty</Text>
            )}
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => toggleFavorite(item.marketPlaceId)}
          style={styles.heartIcon}
        >
          <MaterialIcons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={24}
            color={isFavorite ? 'red' : 'gray'}
          />
        </TouchableOpacity>
        <Text style={[styles.companyName, { color: color }]}>{item.productName}</Text>
        <Text style={[styles.price, { color: color }]}>₹{item.cost}</Text>
        <Text style={[styles.discount, { color: color }]}>Impress Count ({item.likeCount})</Text>
      </View>
    );
  };

  return (
    <View style={styles.group}>
      <FlatList
        data={responseData}
        renderItem={renderItem}
        keyExtractor={(item, index) => (item.id ? item.id.toString() : index.toString())}
        numColumns={2}
        contentContainerStyle={styles.container}
        ListHeaderComponent={<RentalListHeader color={color} />}
        showsVerticalScrollIndicator={false}
        scrollEnabled={true}
      />
    </View>
  );
};

export default RentalProducts;

const styles = StyleSheet.create({
  container: {
    padding: 10,
  },
  headerContainer: {
    borderColor: '#ddd',
    padding: 10,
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
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 8
  },
  group: {
    height: '87%'
  },
  emptyText: {
    textAlign: 'center'
  },
  heartIcon: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 6,
    borderRadius: 20,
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
  discount: {
    fontSize: 14,
    color: 'green',
    marginVertical: 4,
  },
  headerText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: 'bold',
    alignSelf: 'center',
    color: 'black',
  },
  headerLine: {
    borderBottomWidth: responsiveWidth(0.5),
    borderBottomColor: '#9d9d9e',
    marginTop: responsiveHeight(0.5),
  },
});
