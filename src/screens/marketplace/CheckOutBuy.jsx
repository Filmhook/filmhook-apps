import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import RazorpayCheckout from 'react-native-razorpay';

// import {key_id,key_secret} from '@env'
import AsyncStorage from '@react-native-async-storage/async-storage';

const CheckOutBuy = ({ route, navigation }) => {
  const { BuycartItems, totalBuyCost } = route.params;
  const [BuyerAddressFields, setBuyerAddressFields] = useState({
    customerName: '',
    phoneNumber: '',
    alternatePhoneNumber: '',
    doorBuildingNo: '',
    streetName: '',
    cityTown: '',
    district: '',
    state: '',
    pincode: '',
  });

  const isAddressFilled =
    BuyerAddressFields.customerName &&
    BuyerAddressFields.phoneNumber &&
    BuyerAddressFields.doorBuildingNo &&
    BuyerAddressFields.streetName &&
    BuyerAddressFields.cityTown &&
    BuyerAddressFields.district &&
    BuyerAddressFields.state &&
    BuyerAddressFields.pincode;

  const handlePayment = () => {
    if (isAddressFilled) {
      const options = {
        description: 'Payment for products',
        image: 'https://your-company-logo.png', // Your company logo
        currency: 'INR', // Change to your currency
        // key: rzp_test_0xl3XbYu8o1Q06, // Replace with your Razorpay API key
        amount: totalBuyCost * 100, // Total amount in smallest currency unit (e.g., paise)
        name: 'Film-hooks Mediaapps',
        prefill: {
          email: 'user@example.com', // User's email
          contact: '9999999999', // User's phone number
          name: 'John Doe', // User's name
        },
        theme: { color: '#53a20e' }, // Customize theme color
      };
      const generateOrderId = () => {
        // This is a basic example, you might use a more robust approach
        return `ORDER-${Math.floor(Math.random() * 1000000)}`;
      };

      const generateInvoice = (orderId, BuycartItems, totalCost, BuyerAddressFields, paymentId) => {
        const invoice = {
          orderId,
          orderDate: new Date().toLocaleDateString(),
          items: BuycartItems.map(item => ({
            productId: item.id,
            productName: item.data.ProductName,
            price: item.data.Price,
            quantity: item.quantity,
            totalPrice: item.totalPrice,
          })),
          totalBuyCost,
          address: { ...BuyerAddressFields },
          paymentId, // Add paymentId to the invoice
          // Add more details if needed, like user details, invoice number, etc.
        };

        console.log('Generated Invoice:', invoice);
        // Here you can further process the invoice, such as sending it via email or generating a PDF
      };
      const orderId = generateOrderId();

      RazorpayCheckout.open(options)
        .then(data => {
          // Handle successful payment
          console.log('Payment successful:', data);
          // Reset the cart after successful payment
          const paymentId = data.razorpay_payment_id;
          AsyncStorage.removeItem('BuycartItems');
          setBuyerAddressFields({
            customerName: '',
            phoneNumber: '',
            alternatePhoneNumber: '',
            doorBuildingNo: '',
            streetName: '',
            cityTown: '',
            district: '',
            state: '',
            pincode: '',
          });
          generateInvoice(orderId, BuycartItems, totalBuyCost, BuyerAddressFields, paymentId);

          navigation.goBack(); // Navigate back to the previous screen or the cart screen
        })
        .catch(error => {
          // Handle payment failure/error
          console.log('Payment error:', error);
          // Display error message or take appropriate action
        });
    } else {
      Alert.alert('Please fill all address fields to proceed with payment.');
    }
  };

  return (
    <ScrollView style={styles.mainContainer}>
      <Text style={styles.checkoutText}>Checkout</Text>
      <View style={styles.container2}>
        {BuycartItems.map(item => (
          <View key={item.id}>
            <View style={styles.itemsContainer}>
              <Text>{`${item.data.CompanyName}`}</Text>
              <Text>{`${item.data.ProductName}`}</Text>
              <Text> {`Price: ${item.data.Price}`}</Text>
              <Text>{`Quantity: ${item.quantity}`}</Text>
              {/* <Text>{`Total Price: ${item.totalPrice}`}</Text> */}
            </View>
          </View>
        ))}
        <Text style={styles.boldText}>{`Total Cost: ${totalBuyCost}`}</Text>
      </View>
      {/* Individual address input fields */}
      <TextInput
        style={styles.customerName}
        placeholder="Customer Name*"
        value={BuyerAddressFields.customerName}
        onChangeText={text => setBuyerAddressFields({ ...BuyerAddressFields, customerName: text })}
      />
      <TextInput
        placeholder="Phone Number*"
        style={styles.customerName}
        value={BuyerAddressFields.phoneNumber}
        onChangeText={text => setBuyerAddressFields({ ...BuyerAddressFields, phoneNumber: text })}
        keyboardType="numeric"
      />
      {/* Add more address fields here as needed */}
      <TextInput
        placeholder="Alternate Phone Number"
        style={styles.customerName}
        value={BuyerAddressFields.alternatePhoneNumber}
        onChangeText={text =>
          setBuyerAddressFields({ ...BuyerAddressFields, alternatePhoneNumber: text })
        }
        keyboardType="numeric"
      />
      <TextInput
        placeholder="Door/Building No*"
        style={styles.customerName}
        value={BuyerAddressFields.doorBuildingNo}
        onChangeText={text =>
          setBuyerAddressFields({ ...BuyerAddressFields, doorBuildingNo: text })
        }
      />
      <TextInput
        placeholder="Street Name*"
        style={styles.customerName}
        value={BuyerAddressFields.streetName}
        onChangeText={text => setBuyerAddressFields({ ...BuyerAddressFields, streetName: text })}
      />
      <TextInput
        placeholder="City/Town Name*"
        style={styles.customerName}
        value={BuyerAddressFields.cityTown}
        onChangeText={text => setBuyerAddressFields({ ...BuyerAddressFields, cityTown: text })}
      />
      <TextInput
        placeholder="District*"
        style={styles.customerName}
        value={BuyerAddressFields.district}
        onChangeText={text => setBuyerAddressFields({ ...BuyerAddressFields, district: text })}
      />
      <TextInput
        placeholder="State*"
        style={styles.customerName}
        value={BuyerAddressFields.state}
        onChangeText={text => setBuyerAddressFields({ ...BuyerAddressFields, state: text })}
      />
      <TextInput
        placeholder="Pincode*"
        style={styles.customerName}
        value={BuyerAddressFields.pincode}
        onChangeText={text => setBuyerAddressFields({ ...BuyerAddressFields, pincode: text })}
        keyboardType="numeric"
      />

      <TouchableOpacity
        onPress={handlePayment}
        style={[
          styles.paymentTouch,
          isAddressFilled ? styles.paymentEnabled : styles.paymentDisabled,
        ]}

        disabled={!isAddressFilled}
      >
        <Text style={styles.paymentText}>Proceed to Payment</Text>
      </TouchableOpacity>

    </ScrollView>
  );
};

export default CheckOutBuy;

const styles = StyleSheet.create({
  paymentText: {
    color: 'white'
  },
  customerName: {
    borderWidth: 1,
    padding: 10,
    marginBottom: 10
  },
  paymentTouch: {
    padding: 15,
    alignItems: 'center',
    borderRadius: 5,
    marginBottom: 10,
  },
  paymentEnabled: {
    backgroundColor: '#53a20e'
  },
  paymentDisabled: {
    backgroundColor: '#ccc'
  },
  mainContainer: {
    flex: 1,
    padding: 10
  },
  checkoutText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10
  },
  container2: {
    marginBottom: 20
  },
  itemsContainer: {
    borderTopWidth: 1,
    borderColor: '#ddd',
    padding: 10
  },
  boldText: {
    fontWeight: 'bold'
  }
})
