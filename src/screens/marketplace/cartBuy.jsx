import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import React, { useState } from 'react';
import { FlatList, Image, StyleSheet } from 'react-native';
import { Text, TouchableOpacity, View } from '../../components/themed';

const CartBuy = ({ route, navigation }) => {
  const { BuycartItems } = route.params;

  const [items, setItems] = useState(BuycartItems || []);

  const increaseQuantity = productId => {
    const updatedItems = items.map(item => {
      if (item && item.id === productId) {
        const newQuantity = parseInt(item.quantity, 10) + 1 || 1;
        const newPrice = parseFloat(item.data.Price) * newQuantity || 0;

        const updatedItem = {
          ...item,
          quantity: newQuantity.toString(),
          totalPrice: newPrice.toFixed(2),
        };

        const updatedBuycartItems = items.map(cartItem =>
          cartItem.id === productId ? updatedItem : cartItem,
        );
        AsyncStorage.setItem('BuycartItems', JSON.stringify(updatedBuycartItems))
          .then(() => setItems(updatedBuycartItems))
          .catch(error => console.log('Error updating cart items: ', error));

        return updatedItem;
      }
      return item;
    });

    setItems(updatedItems);
  };

  const decreaseQuantity = productId => {
    let updatedItems = items.map(item => {
      if (item && item.id === productId) {
        const newQuantity = parseInt(item.quantity, 10) - 1 || 0;
        const newPrice = parseFloat(item.data.Price) * newQuantity || 0;
        if (newQuantity === 0) {
          // Remove item from the cart if quantity becomes zero
          return null;
        }
        const updatedItem = {
          ...item,
          quantity: newQuantity.toString(),
          totalPrice: newPrice.toFixed(2),
        };
        // Update the cart items in AsyncStorage
        const updatedBuycartItems = items.map(cartItem =>
          cartItem.id === productId ? updatedItem : cartItem,
        );
        AsyncStorage.setItem(
          'BuycartItems',
          JSON.stringify(updatedBuycartItems)
            .then(() => setItems(updatedBuycartItems))
            .catch(error => console.log('Error updating cart items: ', error)),
        );

        return updatedItem;
      }
      return item;
    });
    updatedItems = updatedItems.filter(item => item !== null);
    setItems(updatedItems);
  };
  const checkout = () => {
    const totalBuyCost = items.reduce(
      (total, item) => total + parseFloat(item.data.Price) * parseInt(item.quantity, 10),
      0,
    );

    // Clear the cart in AsyncStorage and reset the state
    AsyncStorage.removeItem('BuycartItems')
      .then(() => {
        setItems([]); // Clear the cart items in the state
        navigation.navigate('CheckOutBuy', { BuycartItems: items, totalBuyCost }); // Navigate to Checkout screen
      })
      .catch(error => console.log('Error clearing cart:', error));
  };
  useFocusEffect(
    React.useCallback(() => {
      const updateBuycartItems = async () => {
        try {
          const storedBuycartItems = await AsyncStorage.getItem('BuycartItems');
          if (storedBuycartItems !== null) {
            setItems(JSON.parse(storedBuycartItems));
          }
        } catch (error) {
          console.log('Error retrieving cart items: ', error);
        }
      };
      updateBuycartItems();
    }, []),
  );

  const renderBuycartItems = ({ item }) => {
    if (!item || !item.data) {
      return null; // Handle cases where item or item.data might be null
    }

    return (
      <View
        style={styles.container}
      >
        {/* Product Details */}
        <View style={styles.container2}>
          <View style={styles.headerContainer}>
            <Image
              source={{ uri: item.data.CompanyLogo }}
              style={styles.headerImg}
            />
            <Text style={styles.companyName}>{item.data.Company_Name}</Text>
          </View>
          <Text style={styles.companyName} >{item.data.Product_Name}</Text>
          <Text>Condition: {item.data.ProductCondition}</Text>
          <Text>{item.data.Product_Description}</Text>
          <Text>Price per Day: INR {item.data.Price}</Text>
          {/* Quantity and Total Price */}
          <View style={styles.totalPrice}>
            <TouchableOpacity onPress={() => decreaseQuantity(item.id)}>
              <Text style={styles.minusText}>-</Text>
            </TouchableOpacity>
            <Text>{item.quantity}</Text>
            <TouchableOpacity onPress={() => increaseQuantity(item.id)}>
              <Text style={styles.minusText}>+</Text>
            </TouchableOpacity>
            <View style={styles.priceDiv}>
              <Text>{`Total Price: ${item.totalPrice}`}</Text>
              <Text>{`Total Quantity: ${item.quantity}`}</Text>
            </View>
          </View>
        </View>

        {/* Product Image */}
        <View style={styles.productContainer}>
          {item.data.ProductImage && (
            <Image
              source={{ uri: item.data.ProductImage }}
              style={styles.productImg}
              resizeMode="contain"
            />
          )}
        </View>
      </View>
    );
  };

  return (
    <>
      <View>
        <Text style={styles.cartText}>
          Cart Items
        </Text>
        <FlatList
          data={items}
          renderItem={renderBuycartItems}
          keyExtractor={(item, index) => index.toString()} // Use index as a key if items don't have unique IDs
        />
      </View>
      <View>
        <TouchableOpacity onPress={checkout} style={styles.checkoutText}>
          <Text>Checkout</Text>
        </TouchableOpacity>
      </View>
    </>
  );
};

export default CartBuy;


const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 10,
    borderBottomWidth: 1,
    borderColor: '#ddd'
  },
  container2: {
    flex: 1
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5
  },
  headerImg: {
    width: 30,
    height: 30,
    marginRight: 10
  },
  companyName: {
    fontSize: 16,
    fontWeight: 'bold'
  },
  totalPrice: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20
  },
  minusText: {
    paddingHorizontal: 10,
    color: 'blue'
  },
  productContainer: {
    bottom: 0,
    right: 50,
    top: 20
  },
  productImg: {
    width: 100,
    height: 100
  },
  cartText: {
    fontSize: 18,
    fontWeight: 'bold',
    alignSelf: 'center',
    marginTop: 10
  },
  checkoutText: {
    marginTop: 10,
    alignSelf: 'center'
  },
  priceDiv: {
    flexDirection: 'column'
  }
})
