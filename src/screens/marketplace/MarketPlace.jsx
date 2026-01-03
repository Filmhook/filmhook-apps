import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  Easing,
  ImageBackground,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateApi from '../../api/privateAPI';

import BuyProducts from './BuyProducts';
import RentalProducts from './RentalProducts';

import { AntDesign } from '@react-native-vector-icons/ant-design';
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';
import { Animated } from 'react-native';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';

const MarketPlace = () => {
  const navigation = useNavigation();
  const [showRentalProducts, setShowRentalProducts] = useState(false);
  const [showBuyProducts, setShowBuyProducts] = useState(true);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [responseData, setResponseData] = useState([]);
  const [buyData, setBuyData] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [isUpdate, setIsUpdate] = useState(false);

  const handleFloatingButtonPress = () => {
    navigation.navigate('AgreeToMarket');
    console.log('Navigating to MarketPost');
  };

  const handleRentalPress = () => {
    setShowRentalProducts(true);
    setShowBuyProducts(false);
  };

  const handleBuyPress = () => {
    setShowRentalProducts(false);
    setShowBuyProducts(true);
  };

  const handleUpdateLikeStatus = () => {
    setIsUpdate(prev => !prev); // toggle the `isUpdate` state to re-trigger `useEffect`
  };

  const colorAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const startAnimation = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(colorAnimation, {
            toValue: 1,
            duration: 1000,
            easing: Easing.linear,
            useNativeDriver: false,
          }),
          Animated.timing(colorAnimation, {
            toValue: 0,
            duration: 1000,
            easing: Easing.linear,
            useNativeDriver: false,
          }),
        ]),
      ).start();
    };

    startAnimation();
  });

  const color = colorAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['#FF0000', '#0000FF'], 
  });

  useEffect(() => {
    const fetchMarketplaceData = async () => {
      try {
        let url = '';
        if (showBuyProducts) {
          url = 'marketPlace/getSearchMarketPlace?flag=0&rentalOrSale=true';
          const response = await privateApi.get(url);
          console.log('Fetched buy data:', response.data.data);
          setBuyData(response.data.data.reverse());
        } else {
          url = 'marketPlace/getSearchMarketPlace?flag=0&rentalOrSale=false';
          const response = await privateApi.get(url);
          console.log('Fetched rental data:', response.data.data);
          setResponseData(response.data.data.reverse());
        }
      } catch (error) {
        console.log('Fetching marketplace data failed:', error);
      }
    };

    fetchMarketplaceData();
  }, [showBuyProducts, isUpdate]);

  const handleProductSelect = product => {
    const existingProduct = selectedProducts.find(item => item.productId === product.productId);

    if (existingProduct) {
      setSelectedProducts(prevProducts =>
        prevProducts.map(item =>
          item.productId === product.productId ? { ...item, quantity: item.quantity + 1 } : item,
        ),
      );
    } else if (product.productId && product.productName && product.price) {
      setSelectedProducts([...selectedProducts, { ...product, quantity: 1 }]);
    }
  };

  const handleSearch = text => {
    setSearchText(text);
  };
  const handleSearchApi = async searchText => {
    try {
      const searchApiresponse = await privateApi.get(
        `marketPlace/getSearchMarketPlace?flag=1&searchKey=${searchText}`,
      );
      const data = searchApiresponse.data.data;
      setBuyData(data);
      setResponseData(data);
      console.log('85', data);
    } catch (error) {
      console.log('error from search api', error);
    }
  };
  const { backgroundColor, color: textColor } = useContext(ThemeContext);

  return (
    <View style={[style.container, { backgroundColor }]}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          columnGap: responsiveWidth(1),
          marginTop: responsiveHeight(1),
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'flex-start',
            height: responsiveHeight(5.5),
            width: '53%',
            backgroundColor: 'lightgray',
            borderRadius: responsiveWidth(2),
            paddingHorizontal: 10,
          }}
        >
          <TouchableOpacity onPress={() => handleSearchApi(searchText)}>
            <MaterialDesignIcons
              name="search"
              size={20}
              color="gray"
              style={{ marginRight: responsiveWidth(2) }}
            />
          </TouchableOpacity>
          <TextInput
            style={[{ color: 'black' }, { fontSize: 18 }]}
            placeholder="Search"
            placeholderTextColor="gray"
            onChangeText={handleSearch}
            value={searchText}
          />
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('ChatScreenListBuySell')}
          style={[style.chatIconContainer, { backgroundColor }]}
        >
          <AntDesign name="message1" size={30} color="#00A2E8" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleFloatingButtonPress}
          style={{
            borderRadius: responsiveWidth(2),
            backgroundColor,
            justifyContent: 'center',
            alignItems: 'center',
            height: '99%',
            flexDirection: 'row',
            width: '30%',
          }}
        >
          <Animated.Text
            style={{
              color: color,
              fontSize: responsiveFontSize(1.7),
              fontWeight: 'bold',
              width: responsiveWidth(20),
              textAlign: 'center',
            }}
          >
            List New Property here!
          </Animated.Text>
          <View
            style={{
              height: responsiveHeight(5),
              width: responsiveWidth(10),
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {/* <FastImage
              source={Image.write_icon_148501-removebg}
              style={{
                height: responsiveHeight(4), width: responsiveWidth(9),
              }} resizeMode={FastImage.resizeMode.contain}
            /> */}
          </View>
        </TouchableOpacity>
      </View>

      <View style={style.buttonContainer}>
        <ImageBackground
          style={{
            width: responsiveWidth(35),
            height: responsiveHeight(6),
            justifyContent: 'center',
            alignItems: 'center',
          }}
          source={Images.Medium_B_User_Profile}
          resizeMode="stretch"
        >
          <TouchableOpacity style={[style.button, showBuyProducts]} onPress={handleBuyPress}>
            <Text style={[style.buttonText, showBuyProducts ? style.activeButtonText : null]}>
              Buy
            </Text>
          </TouchableOpacity>
        </ImageBackground>
        <ImageBackground
          style={{
            width: responsiveWidth(35),
            height: responsiveHeight(6),
            justifyContent: 'center',
            alignItems: 'center',
          }}
          source={Images.Medium_B_User_Profile}
          resizeMode="stretch"
        >
          <TouchableOpacity style={[style.button, showRentalProducts]} onPress={handleRentalPress}>
            <Text style={[style.buttonText, showRentalProducts ? style.activeButtonText : null]}>
              Rental
            </Text>
          </TouchableOpacity>
        </ImageBackground>

        {/* <TouchableOpacity style={style.floatingButton} onPress={handleFloatingButtonPress}>
          <Image
            source={Images.write_icon_148501-removebg}
            style={style.floatingButtonIcon}
          />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.navigate('ChatScreenListBuySell')}
          style={style.chatIconContainer}
        >
          <AntDesign name="message1" size={30} color="blue" />
        </TouchableOpacity> */}
      </View>
      {/* Chat icon */}

      <View style={{ margin: 5, width: responsiveWidth(95) }}>
        {showRentalProducts ? (
          <RentalProducts
            onProductSelect={handleProductSelect}
            responseData={responseData}
            onLikeUpdate={handleUpdateLikeStatus}
          />
        ) : (
          <BuyProducts
            onProductSelect={handleProductSelect}
            responseData={buyData}
            onLikeUpdate={handleUpdateLikeStatus}
          />
        )}
      </View>
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  buttonContainer: {
    flexDirection: 'row',
    columnGap: responsiveWidth(15),
    alignSelf: 'center',
    padding: responsiveWidth(2),
  },
  button: {
    borderRadius: responsiveWidth(3),
    width: responsiveWidth(35),
    height: responsiveHeight(6),
    justifyContent: 'center',
    margin: 5,
  },

  buttonText: {
    color: 'black',
    alignSelf: 'center',
    fontWeight: '800',
    fontSize: responsiveFontSize(2.8),
  },
  activeButtonText: {
    color: '#00A2E8', 
  },
  chatIconContainer: {
    backgroundColor: 'white',
    borderRadius: responsiveWidth(2),
    padding: 8,
    elevation: 5,
    shadowColor: '#000',
  },
});

export default MarketPlace;

