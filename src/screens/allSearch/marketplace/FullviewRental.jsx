import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import React, { useContext, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  ImageBackground,
  Linking,
  StyleSheet
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../../api/privateAPI';
import { Images } from '../../../constants/assetsImports';
import { ThemeContext } from '../../../theme/ThemeProvider';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../../components/themed';

const DotIndicator = ({ filePath, currentIndex }) => (
  <View style={style.dotContainer}>
    {filePath.map((_, index) => (
      <View
        key={index}
        style={[
          style.dot,
          currentIndex === index ? style.dotActive : style.dotInactive
        ]}
      />
    ))}
  </View>
);

const FullviewRental = ({ route }) => {
  const { backgroundColor, color } = useContext(ThemeContext);
  const {
    filePath,
    productName,
    productDescription,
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

  const handleLink = async () => {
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
      await privateAPI.post('/marketPlaceChat/saveMarketPlaceChat', formData, {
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
      <View style={[style.container, { backgroundColor }]}>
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
                        <Text style={style.imageCountText}>{`${currentIndex + 1}/${filePath.length
                          }`}</Text>
                      </View>
                    )}
                  </View>
                )}
              />
              {filePath.length > 1 && <DotIndicator filePath={filePath} currentIndex={currentIndex} />}
            </>
          ) : (
            <Text style={style.noImageText}>No Images Available</Text>
          )}
        </View>

        <View style={{ marginTop: responsiveHeight(1), marginHorizontal: responsiveWidth(3) }}>
          <Text style={[style.productName, { color: color }]}>
            {productName}
          </Text>
          <Text style={[style.costText, { color: color }]}>
            ₹{cost}
          </Text>
        </View>

        <View style={{ marginTop: responsiveHeight(1), marginHorizontal: responsiveWidth(4) }}>
          <Text style={[style.dealText, { color: color }]}>
            Dealer Information
          </Text>
          <View style={style.headerImg}>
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
              <Text style={[style.userName, { color: color }]} >
                {userName}
              </Text>
              <Text
                style={style.userType}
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
            <MaterialIcons name="chatbubble-outline" size={responsiveFontSize(3)} color={color} />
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
          <Text style={[style.descriptionText, { color: color }]}>
            Description
          </Text>
          <Text style={[style.productionDes, { color: color }]}>
            {productDescription}
          </Text>
        </View>

        <View style={{ marginTop: responsiveHeight(1), marginHorizontal: responsiveWidth(4) }}>
          <Text style={[style.detailsText, { color: color }]}>
            Details
          </Text>
          <View style={style.conditionBox}>
            <Text style={[style.conditionText, { color: color }]}>
              Condition
            </Text>
            <Text
              style={[style.conditionData, { color: color }]}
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
          <Text style={[style.meetupText, { color: color }]}>
            MeetUp Reference
          </Text>
          <TouchableOpacity
            style={style.meetUpTouch}
            onPress={() => handleLink()}
          >
            <ImageBackground
              source={Images.Screenshot}
              style={style.meetUpTouch1}
              imageStyle={{ borderRadius: responsiveHeight(2) }}
            >
              <FontAwesome
                name="map-marker"
                size={responsiveFontSize(2.5)}
                color="blue"
                style={{ marginRight: responsiveWidth(2) }}
              />
              <Text
                style={style.locationText}
              >
                {location}
              </Text>
            </ImageBackground>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView >
  );
};

export default FullviewRental;

const style = StyleSheet.create({
  container: {
    flex: 1
  },
  mediaContainer: {
    width: responsiveWidth(100),
    height: responsiveHeight(50),
  },
  productionDes: {
    fontSize: responsiveFontSize(2),
    fontWeight: '400'
  },
  conditionBox: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  conditionText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '800'
  },
  detailsText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '800'
  },
  conditionData: {
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
    right: responsiveWidth(17),
  },
  locationText: {
    fontSize: responsiveFontSize(2.5),
    color: 'black',
    fontWeight: 'bold'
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
  meetupText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '800'
  },
  meetUpTouch: {
    width: responsiveHeight(40),
    height: responsiveHeight(7),
    marginRight: responsiveWidth(2),
    borderRadius: responsiveHeight(2),
    justifyContent: 'center',
    alignItems: 'center',
  },
  meetUpTouch1: {
    width: responsiveHeight(40),
    height: responsiveHeight(7),
    marginRight: responsiveWidth(2),
    borderRadius: responsiveHeight(2),
    marginTop: responsiveHeight(1),
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
  },
  userName: {
    fontSize: responsiveFontSize(2),
    fontWeight: '500'
  },
  userType: {
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
    color: '#3e56c4',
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
  descriptionText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '800'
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
  productName: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
  },
  costText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '400'
  },
  dealText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '800'
  },
  headerImg: {
    flexDirection: 'row',
    marginTop: responsiveHeight(1)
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
  dotActive: {
    backgroundColor: 'blue',
  },
  dotInactive: {
    backgroundColor: 'gray',
  },
});
