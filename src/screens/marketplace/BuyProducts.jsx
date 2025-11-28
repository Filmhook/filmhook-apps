// import React, { useState } from 'react';
// import { View, Text, TouchableOpacity, FlatList, Image, ActivityIndicator } from 'react-native';
// import { useNavigation } from '@react-navigation/native';
// import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
// import FastImage from "@d11/react-native-fast-image";
// // import StarRating from './StarRating'; // Adjust the import path as needed

// const BuyProducts = ({ responseData }) => {
//   const navigation = useNavigation();

//   const renderItem = ({ item }) => (

//     <View style={{ borderBottomWidth: responsiveWidth(2), borderBottomColor: '#9d9d9e', }}>
//       <View style={{ padding: responsiveWidth(3), borderRadius: responsiveWidth(5), flexDirection: 'row' }}>
//         <TouchableOpacity
//           style={{ width: responsiveWidth(35) }}
//           onPress={() => navigation.navigate('FullviewBuy', { filePath: item.fileOutputWebModel })}
//         >
//           <View style={{ height: responsiveHeight(15), width: responsiveWidth(35), borderRadius: responsiveWidth(3), justifyContent: 'center', alignItems: 'center' }}>
//             {item.fileOutputWebModel && item.fileOutputWebModel.length > 0 ? (
//               <Image source={{ uri: item.fileOutputWebModel[0].filePath }} style={{ width: '100%', height: '100%', borderRadius: responsiveWidth(5) }} resizeMode='stretch' />
//             ) : (
//               <Text style={{ color: 'black' }}>Empty</Text>
//             )}
//           </View>
//         </TouchableOpacity>

//         <View style={{ width: responsiveWidth(55), paddingLeft: responsiveWidth(5) }}>

//           <Text style={{ fontSize: responsiveFontSize(2.5), fontWeight: 'bold', color: 'black', alignSelf: 'center', marginBottom: responsiveHeight(1.5) }}>{item.productName}</Text>
//           <Text style={{ fontSize: responsiveFontSize(2), color: 'black', flexWrap: 'wrap', width: '100%', fontWeight: '600' }}>{item.productDescription}</Text>

//           <View style={{ justifyContent: 'flex-end', alignItems: 'flex-end' }}>
//             <Text style={{ fontSize: responsiveFontSize(2), fontWeight: 'bold', color: 'blue' }}>{item.companyName}</Text>
//           </View>
//         </View>

//       </View>
//       <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: responsiveWidth(1) }}>
//         <View style={{ width: responsiveWidth(50) }}>
//           <Text style={{ fontSize: responsiveFontSize(2), color: 'black', fontWeight: '700', }}>₹ {item.cost}</Text>
//         </View>
//         <TouchableOpacity style={{ justifyContent: "center", alignItems: "center", borderWidth: responsiveWidth(0.5), width: responsiveWidth(15), height: responsiveHeight(4), borderRadius: responsiveWidth(1.5), backgroundColor: "black", left: responsiveWidth(5) }}>
//           <Text style={{ color: "white", fontSize: responsiveFontSize(2) }}>Buy</Text>
//         </TouchableOpacity>
//       </View>
//       <View style={{ left: responsiveWidth(40), bottom: responsiveHeight(5) }}></View>
//       <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', flexDirection: "row" }}>

//       </View>
//       <View>

//       </View>

//     </View>
//   );

//   return (
//     <View style={{ height: '87%', }}>
//       <FlatList
//         data={responseData}
//         renderItem={renderItem}
//         keyExtractor={(item) => item.marketPlaceId.toString()}
//         ListHeaderComponent={() => (
//           <View style={{ borderTopWidth: 1, borderColor: '#ddd', padding: 10 }}>
//             <Text style={{ fontSize: responsiveFontSize(2.5), fontWeight: 'bold', alignSelf: 'center', marginTop: 10, color: 'black' }}>
//               Products For Sale
//             </Text>

//             <View style={{
//               borderBottomWidth: responsiveWidth(1),
//               borderBottomColor: '#9d9d9e',
//               bottom: responsiveHeight(0.5)

//             }} />
//           </View>
//         )}
// onEndReachedThreshold={0.1}
// onEndReached={() => {
//   // Load more data here
// }}

//       />
//     </View>
//   );
// };

// export default BuyProducts;

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useState } from 'react';
import { View, Text, Image, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';

const BuyProducts = ({ responseData, onLikeUpdate }) => {
  const navigation = useNavigation();
  const [favorites, setFavorites] = useState({});
  const { backgroundColor, color } = useContext(ThemeContext);

  // Toggle favorite and update impress count for a specific item
  const toggleFavorite = async id => {
    // setFavorites(prevFavorites => ({
    //   ...prevFavorites,
    //   [id]: prevFavorites[id] ? { liked: !prevFavorites[id].liked, count: prevFavorites[id].liked ? prevFavorites[id].count - 1 : prevFavorites[id].count + 1 }
    //                            : { liked: true, count: 1 }
    // }));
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

  const renderItem = ({ item }) => {
    const isFavorite = item.likeStatus;

    return (
      <View style={[styles.card, { backgroundColor }]}>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('FullviewBuy', {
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
                style={{ width: '100%', height: '100%', borderRadius: 8 }}
                resizeMode="stretch"
              />
            ) : (
              <Text style={{ color: 'black', textAlign: 'center' }}>Empty</Text>
            )}
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => toggleFavorite(item.marketPlaceId)}
          style={styles.heartIcon}
        >
          <Icon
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
    <View style={{ height: '87%' }}>
      <FlatList
        data={responseData}
        renderItem={renderItem}
        keyExtractor={(item, index) => (item.id ? item.id.toString() : index.toString())}
        numColumns={2}
        contentContainerStyle={styles.container}
        ListHeaderComponent={() => (
          <View style={{ borderColor: '#ddd', padding: 10 }}>
            <Text style={[styles.headerText, { color: color }]}>Products For Sale</Text>
            <View style={styles.headerLine} />
          </View>
        )}
        showsVerticalScrollIndicator={false}
        scrollEnabled={true}
      />
    </View>
  );
};

export default BuyProducts;

const styles = StyleSheet.create({
  container: {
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
    height: 150,
    borderRadius: 8,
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
