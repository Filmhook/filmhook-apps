import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useContext, useEffect } from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
import { TextInput } from 'react-native';
import { Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState } from 'react';
import { ThemeContext } from '../../theme/ThemeProvider';
import { Images } from '../../../src/constants/assetsImports';
import privateAPI from '../../api/privateAPI';
import { UserServices } from '../../../src/hooks/services';

const Help_Department = () => {
  const navigation = useNavigation();
  const [userName, setUsername] = useState('');
  const { backgroundColor, color } = useContext(ThemeContext);

  useEffect(() => {
    const getUsername = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');

        // console.log("UserId:", userId);

        // if (!userId) {
        //   console.log("No userId found in AsyncStorage");
        //   setUsername("there");
        //   return;
        // }

        const response = await UserServices.getUsersById(userId);

        // console.log("API Response:", response.data);

        const name = response.data?.name || 'there';

        setUsername(name);
      } catch (error) {
        console.log('Error fetching username from API:', error);
        setUsername('there');
      }
    };

    getUsername();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View
        style={{
          width: '98%',
          height: responsiveHeight(9),
          backgroundColor,
          borderRadius: responsiveHeight(1),
          marginTop: responsiveHeight(0.2),
          justifyContent: 'center',
          left: responsiveWidth(1),
        }}
      >
        <Text
          style={{
            color: color,
            fontSize: responsiveFontSize(3.5),
            fontWeight: '900',
            height: responsiveHeight(8),
            left: responsiveWidth(3),
            top: responsiveHeight(1),
          }}
        >
          Help Department
        </Text>
      </View>
      <View>
        <TextInput
          placeholder={`Hi ${userName || 'there'}, how can I help you?`}
          placeholderTextColor={color}
          style={{
            fontSize: responsiveFontSize(2.2),
            fontWeight: '700',
            left: responsiveWidth(3),
            color: 'black',
          }}
        />
        <View
          style={{
            width: responsiveWidth(7),
            height: responsiveHeight(4),
            left: responsiveWidth(90),
            bottom: responsiveHeight(5),
          }}
        >
          <Image
            source={Images.search_icon}
            style={{ width: '100%', height: '100%' }}
            resizeMode="stretch"
          />
        </View>
      </View>
      <View style={{ marginTop: responsiveHeight(-5) }}>
        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor,
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
          onPress={() => navigation.navigate('Account_Settings')}
        >
          <Text
            style={{
              color: color,
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Account Settings
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color={color} size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor,
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
          onPress={() => navigation.navigate('Login_and_Password')}
        >
          <Text
            style={{
              color: color,
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Login and Password
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color={color} size={30} />
          </View>
        </TouchableOpacity>
        {/* <TouchableOpacity style={{ width: "97%", height: responsiveHeight(6), backgroundColor, borderRadius: responsiveHeight(1), marginTop: responsiveHeight(1), alignSelf: "center", justifyContent: "center", }} onPress={()=>navigation.navigate("Verification_Issus")}>
            <Text style={{ color:color, fontSize: responsiveFontSize(2.5), fontWeight: "700", left: responsiveWidth(3), top: responsiveHeight(1.6) }}>Verification Issue</Text>
            <View style={{ justifyContent: "flex-start", alignItems: "flex-end", bottom: responsiveHeight(1.7) }}>
              <FeatherIcon
                name='chevron-right'
                color={color}
                size={30}
              />
            </View>
          </TouchableOpacity> */}
        {/* <TouchableOpacity style={{ width: "97%", height: responsiveHeight(6), backgroundColor: "#3B3B3C", borderRadius: responsiveHeight(1), marginTop: responsiveHeight(1), alignSelf: "center", justifyContent: "center", }} onPress={()=>navigation.navigate("Shooting_location")}>
            <Text style={{ color: "white", fontSize: responsiveFontSize(2.5), fontWeight: "700", left: responsiveWidth(3), top: responsiveHeight(1.6) }}>Shooting Location</Text>
            <View style={{ justifyContent: "flex-start", alignItems: "flex-end", bottom: responsiveHeight(1.7) }}>
              <FeatherIcon
                name='chevron-right'
                color='white'
                size={30}
              />
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={{ width: "97%", height: responsiveHeight(6), backgroundColor: "#3B3B3C", borderRadius: responsiveHeight(1), marginTop: responsiveHeight(1), alignSelf: "center", justifyContent: "center", }} onPress={()=>navigation.navigate("Market_Place")}>
            <Text style={{ color: "white", fontSize: responsiveFontSize(2.5), fontWeight: "700", left: responsiveWidth(3), top: responsiveHeight(1.6) }}>Market Place</Text>
            <View style={{ justifyContent: "flex-start", alignItems: "flex-end", bottom: responsiveHeight(1.7) }}>
              <FeatherIcon
                name='chevron-right'
                color='white'
                size={30}
              />
            </View>
          </TouchableOpacity> */}
      </View>
    </View>
  );
};

export default Help_Department;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
