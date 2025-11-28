import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Image,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  FlatList,
  Linking,
  Alert,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Ionicons } from '@react-native-vector-icons/ionicons'; // Importing Ionicons for message icon
import privateAPI from '../../api/privateAPI';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome } from '@react-native-vector-icons/fontawesome'; // Or any icon set you prefer
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from '../../../src/constants/assetsImports';

const FullviewRental = ({ route }) => {
  const { backgroundColor, color } = useContext(ThemeContext);
  const {
    filePath,
    productName,
    productDescription,
    rentalOrsale,
    cost,
    userId,
    location,
    url,
    userName,
    userPic,
    conditionData,
    userType,
  } = route.params;
  const [text, setText] = useState("It's available");
  const [currentIndex, setCurrentIndex] = useState(0);

  const DotIndicator = () => (
    <View style={style.dotContainer}>
      {filePath.map((_, index) => (
        <View
          key={index}
          style={[style.dot, { backgroundColor: currentIndex === index ? 'blue' : 'gray' }]}
        />
      ))}
    </View>
  );

  handleLink = async () => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open the URL. Please try again later.');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
      console.error(error);
    }
  };

  const [userIdlogin, setUserIdlogin] = useState();

  useEffect(() => {
    const fetchProfilePic = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        setUserIdlogin(userId);
      } catch (error) {
        console.error('Error fetching profile picture:', error);
      }
    };

    fetchProfilePic();
  }, []);
  console.log('chesss', userIdlogin);

  const send = async () => {
    console.log('savemessage');
    try {
      const formData = new FormData();
      formData.append('marketPlaceReceiverId', userId);

      // Append the message content if it exists and is not just whitespace
      if (text.trim()) {
        formData.append('message', text.trim());
      }
      formData.append('marketType', 'seller');
      // Append the selected media if it exists

      // Make the API call to send the message
      const res = await privateAPI.post('/marketPlaceChat/saveMarketPlaceChat', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setText('Its available');

      Alert.alert('Success', 'Message Send Successfully');
    } catch (error) {
      console.log('SaveMessages Error:', error.response?.data || error.message);
    }
  };

  return (
    <ScrollView>
      <View style={{ flex: 1, backgroundColor }}>
        <View style={style.mediaContainer}>
          {filePath && filePath.length > 0 ? (
            <>
              <FlatList
                data={filePath}
                keyExtractor={(item, index) => index.toString()}
                horizontal
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={event => {
                  const index = Math.round(
                    event.nativeEvent.contentOffset.x / responsiveWidth(100),
                  );
                  setCurrentIndex(index);
                }}
                renderItem={({ item }) => (
                  <View style={style.slide}>
                    <Image source={{ uri: item.filePath }} style={style.image} resizeMode="cover" />
                    {/* Image count */}
                    {filePath.length > 1 && (
                      <View style={style.imageCountContainer}>
                        <Text style={style.imageCountText}>{`${currentIndex + 1}/${
                          filePath.length
                        }`}</Text>
                      </View>
                    )}
                  </View>
                )}
              />
              {/* Conditionally render DotIndicator only if there is more than one image */}
              {filePath.length > 1 && <DotIndicator />}
            </>
          ) : (
            <Text style={style.noImageText}>No Images Available</Text>
          )}
        </View>

        <View style={{ marginTop: responsiveHeight(1), marginHorizontal: responsiveWidth(3) }}>
          <Text style={{ fontSize: responsiveFontSize(2), fontWeight: '600', color: color }}>
            {productName}
          </Text>
          <Text style={{ fontSize: responsiveFontSize(2), fontWeight: '400', color: color }}>
            ₹{cost}
          </Text>
        </View>

        <View style={{ marginTop: responsiveHeight(1), marginHorizontal: responsiveWidth(4) }}>
          <Text style={{ fontSize: responsiveFontSize(2), color: color, fontWeight: '800' }}>
            Dealer Information
          </Text>
          <View style={{ flexDirection: 'row', marginTop: responsiveHeight(1) }}>
            <Image
              source={{ uri: userPic }}
              style={{
                width: responsiveHeight(5),
                height: responsiveHeight(5),
                borderRadius: responsiveHeight(4),
                marginRight: responsiveWidth(2),
              }}
            />
            <View>
              <Text style={{ fontSize: responsiveFontSize(2), color: color, fontWeight: '500' }}>
                {userName}
              </Text>
              <Text
                style={{
                  fontSize: responsiveFontSize(2),
                  color: 'black',
                  fontWeight: '500',
                  color: '#3e56c4',
                }}
              >
                {userType}
              </Text>
            </View>
          </View>
        </View>

        {/* Send Message Section */}
        <View style={[style.inputContainer, { borderColor: color }]}>
          {/* Message title and icon */}
          <View style={style.messageHeader}>
            <Icon name="chatbubble-outline" size={responsiveFontSize(3)} color={color} />
            <Text style={[style.messageHeaderText, { color: color }]}>
              Send a message to Dealer
            </Text>
          </View>

          {/* Text Input and Send Button in a row */}
          <View style={style.textInputWrapper}>
            <TextInput
              value={text}
              onChangeText={setText}
              style={style.textInput}
              placeholder="Type your message here"
              multiline
            />
            <TouchableOpacity
              style={style.sendButton}
              onPress={() => send()}
              disabled={userIdlogin === userId}
            >
              <Text style={style.sendText}>Send</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ marginTop: responsiveHeight(1), marginHorizontal: responsiveWidth(4) }}>
          <Text style={{ fontSize: responsiveFontSize(2), color: color, fontWeight: '800' }}>
            Description
          </Text>
          <Text style={{ fontSize: responsiveFontSize(2), fontWeight: '400', color: color }}>
            {productDescription}
          </Text>
        </View>

        <View style={{ marginTop: responsiveHeight(1), marginHorizontal: responsiveWidth(4) }}>
          <Text style={{ fontSize: responsiveFontSize(2), color: color, fontWeight: '800' }}>
            Details
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: responsiveFontSize(2), color: color, fontWeight: '800' }}>
              Condition
            </Text>
            <Text
              style={{
                fontSize: responsiveFontSize(2),
                color: color,
                fontWeight: '500',
                right: responsiveWidth(17),
              }}
            >
              {conditionData}
            </Text>
          </View>
        </View>

        <View
          style={{
            marginTop: responsiveHeight(1),
            marginHorizontal: responsiveWidth(4),
            marginBottom: responsiveHeight(2),
          }}
        >
          <Text style={{ fontSize: responsiveFontSize(2), color: color, fontWeight: '800' }}>
            MeetUp Reference
          </Text>
          <TouchableOpacity
            style={{
              width: responsiveHeight(40),
              height: responsiveHeight(7),
              marginRight: responsiveWidth(2),
              borderRadius: responsiveHeight(2),
              justifyContent: 'center',
              alignItems: 'center',
            }}
            onPress={() => handleLink()}
          >
            <ImageBackground
              source={Images.Screenshot}
              style={{
                width: responsiveHeight(40),
                height: responsiveHeight(7),
                marginRight: responsiveWidth(2),
                borderRadius: responsiveHeight(2),
                marginTop: responsiveHeight(1),
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'row', // Make sure to use row direction to align icon and text horizontally
              }}
              imageStyle={{ borderRadius: responsiveHeight(2) }}
            >
              <FontAwesome
                name="map-marker"
                size={responsiveFontSize(2.5)}
                color="blue"
                style={{ marginRight: responsiveWidth(2) }}
              />
              <Text
                style={{ fontSize: responsiveFontSize(2.5), color: 'black', fontWeight: 'bold' }}
              >
                {location}
              </Text>
            </ImageBackground>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

export default FullviewRental;

const style = StyleSheet.create({
  mediaContainer: {
    width: responsiveWidth(100),
    height: responsiveHeight(50),
  },
  inputContainer: {
    borderWidth: 1,
    width: responsiveWidth(90),
    marginHorizontal: responsiveWidth(4),
    marginVertical: responsiveHeight(1),
    borderRadius: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(2),
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
  },
  messageHeaderText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: 'black',
    marginLeft: responsiveWidth(2),
  },
  textInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(2),
  },
  textInput: {
    flex: 1,
    fontSize: responsiveFontSize(2),
    paddingVertical: responsiveHeight(1),
    backgroundColor: 'lightgray',
    borderRadius: responsiveHeight(2.3),
    marginRight: responsiveWidth(2),
    paddingLeft: responsiveWidth(3),
  },
  sendButton: {
    backgroundColor: '#3e56c4',
    borderRadius: responsiveHeight(1),
    paddingVertical: responsiveHeight(1.2),
    paddingHorizontal: responsiveWidth(4),
  },
  sendText: {
    color: 'white',
    fontSize: responsiveFontSize(2),
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'black',
  },
  image: {
    width: responsiveWidth(100),
    height: responsiveHeight(50),
  },
  noImageText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
  },
  imageCountContainer: {
    position: 'absolute',
    top: responsiveHeight(2),
    right: responsiveWidth(3),
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(0.5),
  },
  imageCountText: {
    color: 'white',
    fontSize: responsiveFontSize(1.8),
    fontWeight: 'bold',
  },
  dotContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: responsiveHeight(1),
  },
  dot: {
    width: responsiveWidth(2),
    height: responsiveWidth(2),
    borderRadius: responsiveWidth(1),
    marginHorizontal: responsiveWidth(0.5),
  },
});
