// import { addDoc, collection } from 'firebase/firestore';
import { useNavigation } from '@react-navigation/native';
import { doc, getFirestore, updateDoc } from 'firebase/firestore';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  StyleSheet
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import RadioGroup from 'react-native-radio-buttons-group';
// import RazorpayCheckout from 'react-native-razorpay';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../../components/themed';
// import styles from 'react-native-gifted-chat/src/styles';

export default function PostProdcuts() {
  const [CompanyName, setCompanyName] = useState('');
  const [ProductName, setProductName] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [productType, setProductType] = useState('');
  const [quantity, setQuantity] = useState(1);
  const navigation = useNavigation();
  const firestore = getFirestore();
  const [selectedId, setSelectedId] = useState();
  const [selectedPriceType, setSelectedPriceType] = useState('');
  const [priceValue, setPriceValue] = useState('');
  const [selectedImage, setSelectedLogo] = useState(null);
  const [selectedProductImage, setSelectedProductImage] = useState(null);

  const isFormValid = () => {
    return (
      CompanyName.trim() !== '' &&
      ProductName.trim() !== '' &&
      productDescription.trim() !== '' &&
      productType.trim() !== '' &&
      selectedId !== '' &&
      priceValue.trim() !== '' &&
      quantity > 0 &&
      selectedImage !== null &&
      selectedProductImage !== null
    );
  };

  const openImagePicker = type => {
    const options = {
      mediaType: 'photo',
      includeBase64: false,
      maxHeight: 300,
      maxWidth: 300,
    };

    launchImageLibrary(options, response => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.error) {
        console.log('Image picker error: ', response.error);
      } else {
        let imageUri = response.uri || response.assets?.[0]?.uri;
        if (type === 'logo') {
          setSelectedLogo(imageUri);
        } else if (type === 'productImage') {
          setSelectedProductImage(imageUri);
        }
      }
    });
  };

  const deleteImage = type => {
    if (type === 'logo') {
      setSelectedLogo(null);
    } else if (type === 'productImage') {
      setSelectedProductImage(null);
    }
  };

  const collectionName = 'Product-Post';

  // const postContent = async () => {
  //   if (!isFormValid()) {
  //     Alert.alert('Please fill in all the required fields.');
  //     return;
  //   }
  //   try {
  //     const docRef = await addDoc(collection(firestore, collectionName), {
  //       Company_Name: CompanyName,
  //       Product_Name: ProductName,
  //       Product_Description: productDescription,
  //       CompanyLogo: selectedImage,
  //       Type: selectedId,
  //       Price: priceValue,
  //       Quantity: quantity,
  //       ProductCondition: productType,
  //       ProductImage: selectedProductImage,
  //     });
  //     const productId = docRef.id;
  //     await updateDoc(doc(firestore, collectionName, productId), {
  //       ProductId: productId,
  //     });
  //     Alert.alert('Product Added to Market Successfully');
  //     console.log('Document written with ID: ', docRef.id);
  //     navigation.navigate('RentalProducts', {
  //       CompanyName,
  //       ProductName,
  //       productDescription,
  //       selectedImage,
  //       selectedId,
  //       priceValue,
  //       quantity,
  //       productType,
  //       collectionName,
  //       productId,
  //       selectedProductImage,
  //     });
  //     console.log('Product Id:', productId);
  //   } catch (error) {
  //     console.log('Error adding document: ', error);
  //   }
  // };
  const radioButtons = useMemo(() => [
    {
      id: '1',
      label: 'For Rental',
      value: 'For Rental',
    },
    {
      id: '2',
      label: 'For Sale',
      value: 'For Sale',
    },
  ], []);

  const makePayment = () => {
    var options = {
      description: 'Credits towards consultation',
      image: 'https://i.imgur.com/3g7nmJC.jpg',
      currency: 'INR',
      key: 'rzp_test_DN4L6WbNtUJb5f',
      amount: '100',
      method: {
        netbanking: true,
        card: true,
        upi: true,
      },
      name: 'Filmhookapps',
      // order_id: 'order_DslnoIgkIDL8Zt',//Replace this with an order_id created using Orders API.
      prefill: {
        email: '',
        contact: '',
        name: '',
      },
      theme: { color: 'blue' },
    };
    // RazorpayCheckout.open(options)
    //   .then(data => {
    //     // handle success
    //     Alert.alert(`Success: ${data.razorpay_payment_id}`);
    //   })
    //   .catch(error => {
    //     // handle failure
    //     console.log(error);
    //     Alert.alert(`Error: ${error.code} | ${error.description}`);
    //   });
  };

  return (
    <ScrollView>
      <View
        style={styles.container}
      >
        <Text
          style={styles.productPostText}
        >
          Product Post
        </Text>
        <TextInput
          placeholder="Your Company Name"
          value={CompanyName}
          onChangeText={setCompanyName}
          style={styles.productName}
        />
        <TextInput
          placeholder="Your Product Name"
          value={ProductName}
          onChangeText={setProductName}
          style={styles.productName}
        />
        <TextInput
          placeholder="Your Product Description"
          multiline
          value={productDescription}
          onChangeText={setProductDescription}
          style={styles.productName}
        />
        <TextInput
          placeholder="Used Product or New Product"
          multiline
          value={productType}
          onChangeText={setProductType}
          style={styles.productName}
        />
        <RadioGroup
          radioButtons={radioButtons}
          onPress={setSelectedId}
          selectedId={selectedId}
          layout="row"
          containerStyle={styles.radioGroup}
        />

        <View
          style={styles.countryCodeBox}
        >
          <TextInput
            placeholder="INR"
            value={selectedPriceType}
            onChangeText={setSelectedPriceType}
            editable={false}
            style={styles.countryCode}
          />
          <TouchableOpacity onPress={() => setQuantity(Math.max(quantity - 1, 1))}>
            <Text
              style={{
                fontSize: responsiveFontSize(3),
                margin: responsiveWidth(2),
                bottom: responsiveHeight(0.8),
              }}
            >
              -
            </Text>
          </TouchableOpacity>

          <TextInput
            value={quantity.toString()}
            onChangeText={text => setQuantity(parseInt(text, 10) || 1)}
            keyboardType="numeric"
            style={styles.numericTextInput}
          />

          <TouchableOpacity onPress={() => setQuantity(quantity + 1)}>
            <Text
              style={{
                fontSize: responsiveFontSize(2.5),
                marginLeft: responsiveWidth(2),
                marginRight: responsiveWidth(2),
                top: responsiveHeight(0.4),
              }}
            >
              +
            </Text>
          </TouchableOpacity>

          {selectedId === '1' ? (
            <TextInput
              placeholder="Price per day per quantity"
              value={priceValue}
              onChangeText={setPriceValue}
              keyboardType="numeric"
              style={styles.priceTextInput}
            />
          ) : (
            <TextInput
              placeholder="Price per quantity"
              value={priceValue}
              onChangeText={setPriceValue}
              keyboardType="numeric"
              style={styles.priceTextInput}
            />
          )}
        </View>

        <TouchableOpacity
          onPress={() => openImagePicker('logo')}
          style={styles.logoContainer}
        >
          <Text
            style={styles.logoText}
          >
            Select Your Logo
          </Text>
        </TouchableOpacity>

        {selectedImage && (
          <View>
            <Image
              source={{ uri: selectedImage }}
              style={{
                width: responsiveWidth(30),
                height: responsiveHeight(15),
                left: responsiveWidth(30),
              }}
            />
            <TouchableOpacity
              onPress={() => deleteImage('logo')}
              style={styles.deleteBox}
            >
              <Text
                style={styles.deleteText}
              >
                Delete
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          onPress={() => openImagePicker('productImage')}
          style={styles.logoContainer}
        >
          <Text
            style={styles.logoText}
          >
            Your Product Image
          </Text>
        </TouchableOpacity>

        {selectedProductImage && (
          <View>
            <Image
              source={{ uri: selectedProductImage }}
              style={{
                width: responsiveWidth(30),
                height: responsiveHeight(15),
                left: responsiveWidth(30),
              }}
            />
            <TouchableOpacity
              onPress={() => deleteImage('productImage')}
              style={styles.deleteBox}
            >
              <Text
                style={styles.deleteText}
              >
                Delete
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          // onPress={postContent}
          style={styles.logoContainer}
        >
          <Text
            style={styles.logoText}
            disabled={!isFormValid()}
            onPress={makePayment}
          >
            Post
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: responsiveWidth(3),
    margin: responsiveWidth(2),
    backgroundColor: '#e0e3e6',
    overflow: 'scroll',
    paddingBottom: responsiveHeight(5),
    elevation: 20,
    width: responsiveWidth(90),
    alignSelf: 'center',
  },
  productName: {
    marginTop: responsiveHeight(1),
    borderWidth: responsiveWidth(0.4),
    //  borderColor: '#004242',
    borderRadius: responsiveWidth(2),
    padding: responsiveWidth(2),
    overflow: 'scroll',
    width: responsiveWidth(78),
    alignSelf: 'center',
  },
  priceTextInput: {
    borderWidth: responsiveWidth(0.4),
    borderRadius: 10,
    padding: responsiveWidth(1),
    overflow: 'scroll',
    height: responsiveHeight(5.2),
    width: responsiveWidth(45),
  },
  deleteBox: {
    width: responsiveWidth(13),
    height: responsiveHeight(3),
    backgroundColor: 'red',
    left: responsiveWidth(65),
    borderRadius: responsiveHeight(1),
  },
  deleteText: {
    color: 'white',
    left: responsiveWidth(1.4),
    top: responsiveHeight(0.2)
  },
  logoContainer: {
    backgroundColor: '#3741f2',
    borderRadius: responsiveWidth(2),
    width: responsiveWidth(75),
    alignSelf: 'center',
    margin: responsiveWidth(2),
  },
  logoText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    padding: responsiveWidth(2),
    fontSize: responsiveFontSize(2),
  },
  productPostText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: 'bold',
    alignSelf: 'center',
    color: 'black',
    padding: responsiveWidth(5),
  },
  radioGroup: {
    alignSelf: 'center',
    marginTop: responsiveHeight(2),
    width: responsiveWidth(82),
  },
  countryCode: {
    borderWidth: responsiveWidth(0.4),
    alignItems: 'center',
    borderRadius: responsiveWidth(2),
    height: responsiveHeight(5),
    width: responsiveWidth(10),
  },
  numericTextInput: {
    borderWidth: responsiveWidth(0.4),
    alignItems: 'center',
    borderRadius: responsiveWidth(2),
    height: responsiveHeight(5),
    width: responsiveWidth(10),
  },
  countryCodeBox: {
    flexDirection: 'row',
    marginTop: 10,
    width: 320,
    alignSelf: 'center',
  },
})
