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
import axios from 'axios';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import privateAPI from '../../api/privateAPI';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeContext } from '../../theme/ThemeProvider';

const MarketPlacePostByUser = () => {
  const [marketPlaces, setMarketPlaces] = useState([]);
  const navigation = useNavigation();
  const token =
    'eyJhbGciOiJIUzUxMiJ9.eyJ1c2VyTmFtZSI6Im1kZGluZXNoMTA4QGdtYWlsLmNvbSIsInVzZXJUeXBlIjoiSW5kdXN0cnkgVXNlciIsImlhdCI6MTczMDg4MzM0NiwiZXhwIjoxNzMwODg0NTQ2fQ.9Oeg1OHluoCwZbKvTeAaiLiNcEMMiIHqIN8se82YZIgD0duGZGQ_b_zSaIOpH-xZHa6qLqxXexUdkV5KcxAWeg'; // Replace with your actual Bearer token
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
    // <View style={styles.marketPlaceContainer}>
    //   <Text style={styles.header}>Market Place ID: {item.marketPlaceId}</Text>
    //   <Image source={{ uri: item.userPic }} style={styles.userPic} />
    //   <Text>Company Name: {item.companyName}</Text>
    //   <Text>Product Name: {item.productName}</Text>
    //   <Text>Description: {item.productDescription}</Text>
    //   <Text>New Product: {item.newProduct ? 'Yes' : 'No'}</Text>
    //   <Text>Rental or Sale: {item.rentalOrsale ? 'For Sale' : 'For Rent'}</Text>
    //   <Text>Count: {item.count}</Text>
    //   <Text>Cost: ${item.cost}</Text>
    //   <Text>Location: {item.location}</Text>
    //   <Text>Username: {item.userName}</Text>
    //   <Text>User Type: {item.userType}</Text>
    //   <Text>Admin Review: {item.adminReview}</Text>
    //   <Text>Likes: {item.likeCount}</Text>
    //   <Text>Liked: {item.likeStatus ? 'Yes' : 'No'}</Text>
    //   <Text>Created On: {new Date(item.marketPlaceCreatedOn).toLocaleString()}</Text>

    //   {item.fileOutputWebModel && item.fileOutputWebModel.length > 0 && (
    //     <View style={styles.fileSection}>
    //       <Text style={styles.subHeader}>Files:</Text>
    //       {item.fileOutputWebModel.map((file) => (
    //         <View key={file.id} style={styles.fileContainer}>
    //           <Image source={{ uri: file.filePath }} style={styles.fileImage} />
    //           <Text>File Name: {file.fileName}</Text>
    //           <Text>File Size: {file.fileSize} bytes</Text>
    //           <Text>File Type: {file.fileType}</Text>
    //           <Text>Elapsed Time: {file.elapsedTime}</Text>
    //           <Text>FilmHook Code: {file.filmHookCode}</Text>
    //         </View>
    //       ))}
    //     </View>
    //   )}
    // </View>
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
              source={{ uri: item.fileOutputWebModel[0].filePath }}
              style={{ width: '100%', height: '100%', borderRadius: 8 }}
              resizeMode="stretch"
            />
          ) : (
            <Text style={{ color: 'black', textAlign: 'center' }}>Empty</Text>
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

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     padding: 16,
//     backgroundColor: '#fff',
//   },
//   mainHeader: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     marginBottom: 10,
//   },
//   marketPlaceContainer: {
//     padding: 10,
//     borderWidth: 1,
//     borderRadius: 8,
//     borderColor: '#ddd',
//     marginBottom: 10,
//   },
//   header: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     marginBottom: 5,
//   },
//   userPic: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     marginBottom: 10,
//   },
//   fileSection: {
//     marginTop: 10,
//   },
//   subHeader: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginBottom: 5,
//   },
//   fileContainer: {
//     borderWidth: 1,
//     borderColor: '#ccc',
//     borderRadius: 5,
//     padding: 5,
//     marginBottom: 10,
//   },
//   fileImage: {
//     width: 100,
//     height: 100,
//     resizeMode: 'cover',
//     marginBottom: 5,
//   },
// });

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
  mainHeader: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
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

export default MarketPlacePostByUser;
