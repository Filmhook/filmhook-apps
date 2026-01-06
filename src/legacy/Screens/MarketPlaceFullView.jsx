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
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from './../../constants/assetsImports';

const MarketPlaceFullView = ({ route }) => {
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
  } = route.params;
  const [text, setText] = useState("It's available");
  const [currentIndex, setCurrentIndex] = useState(0);
  const { backgroundColor, color } = useContext(ThemeContext); // Access theme colors

  const dynamicStyles = StyleSheet.create({
    scrollView: {
      flex: 1,
      backgroundColor,
    },
    container: {
      flex: 1,
      backgroundColor,
    },
    text: {
      fontSize: responsiveFontSize(2),
      fontWeight: '600',
      color,
    },
    ownerInfoText: {
      fontSize: responsiveFontSize(2),
      color,
      fontWeight: '500',
    },
    descriptionText: {
      fontSize: responsiveFontSize(2),
      fontWeight: '400',
      color,
    },
    detailsText: {
      fontSize: responsiveFontSize(2),
      color,
      fontWeight: '800',
    },
    locationText: {
      fontSize: responsiveFontSize(2.5),
      color,
      fontWeight: 'bold',
    },
  });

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

  const handleLink = () => {
    Linking.openURL(url);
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

  const send = async () => {
    console.log('savemessage');
    try {
      const formData = new FormData();
      formData.append('marketPlaceReceiverId', 10);

      if (text.trim()) {
        formData.append('message', text.trim());
      }
      formData.append('marketType', 'seller');

      const res = await privateAPI.post('/marketPlaceChat/saveMarketPlaceChat', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setText('Its available');
      console.log('Fullview Rental response chat ', res.data);
    } catch (error) {
      console.log('SaveMessages Error:', error.response?.data || error.message);
    }
  };

  return (
    <ScrollView style={dynamicStyles.scrollView}>
      <View style={dynamicStyles.container}>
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
              {filePath.length > 1 && <DotIndicator />}
            </>
          ) : (
            <Text style={style.noImageText}>No Images Available</Text>
          )}
        </View>

        <View style={{ marginTop: responsiveHeight(1), marginHorizontal: responsiveWidth(3) }}>
          <Text style={dynamicStyles.text}>{productName}</Text>
          <Text style={dynamicStyles.text}>₹{cost}</Text>
        </View>

        <View style={{ marginTop: responsiveHeight(1), marginHorizontal: responsiveWidth(4) }}>
          <Text style={dynamicStyles.detailsText}>Owner Information</Text>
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
              <Text style={dynamicStyles.ownerInfoText}>{userName}</Text>
              <Text style={dynamicStyles.ownerInfoText}>Public User</Text>
            </View>
          </View>
        </View>

        <View style={{ marginTop: responsiveHeight(1), marginHorizontal: responsiveWidth(4) }}>
          <Text style={dynamicStyles.detailsText}>Description</Text>
          <Text style={dynamicStyles.descriptionText}>{productDescription}</Text>
        </View>

        <View style={{ marginTop: responsiveHeight(1), marginHorizontal: responsiveWidth(4) }}>
          <Text style={dynamicStyles.detailsText}>Details</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={dynamicStyles.detailsText}>Condition</Text>
            <Text style={dynamicStyles.ownerInfoText}>{conditionData}</Text>
          </View>
        </View>

        <View
          style={{
            marginTop: responsiveHeight(1),
            marginHorizontal: responsiveWidth(4),
            marginBottom: responsiveHeight(2),
          }}
        >
          <Text style={dynamicStyles.detailsText}>MeetUp Reference</Text>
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
              source={Images.threemap}
              style={{
                width: responsiveHeight(40),
                height: responsiveHeight(7),
                marginRight: responsiveWidth(2),
                borderRadius: responsiveHeight(2),
                marginTop: responsiveHeight(1),
                justifyContent: 'center',
                alignItems: 'center',
              }}
              imageStyle={{ borderRadius: responsiveHeight(2) }}
            >
              <Text style={dynamicStyles.locationText}>{location}</Text>
            </ImageBackground>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

export default MarketPlaceFullView;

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
    backgroundColor: 'blue',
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
