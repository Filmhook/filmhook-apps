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
import { Images } from '../../constants/assetsImports';
import { UserServices } from '../../../src/hooks/services';

const Help_Department = () => {
  const navigation = useNavigation();
  const [userName, setUsername] = useState('');
  const { backgroundColor, color } = useContext(ThemeContext);

  useEffect(() => {
    const getUsername = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');

        const response = await UserServices.getUsersById(userId);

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
        style={styles.mainContainer}
      >
        <Text
          style={styles.helpDepartMentText}
        >
          Help Department
        </Text>
      </View>
      <View>
        <TextInput
          placeholder={`Hi ${userName || 'there'}, how can I help you?`}
          placeholderTextColor={color}
          style={styles.helpText}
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
            style={styles.searchIcon}
            resizeMode="stretch"
          />
        </View>
      </View>
      <View style={{ marginTop: responsiveHeight(-5) }}>
        <TouchableOpacity
          style={styles.accountSettingtouch}
          onPress={() => navigation.navigate('Account_Settings')}
        >
          <Text
            style={styles.accountSettingText}
          >
            Account Settings
          </Text>
          <View
            style={styles.featherIcon}
          >
            <Feather name="chevron-right" color={color} size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.loginBox}
          onPress={() => navigation.navigate('Login_and_Password')}
        >
          <Text
            style={styles.loginText}
          >
            Login and Password
          </Text>
          <View
            style={styles.loginArrowIcon}
          >
            <Feather name="chevron-right" color={color} size={30} />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Help_Department;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mainContainer: {
    width: '98%',
    height: responsiveHeight(9),
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(0.2),
    justifyContent: 'center',
    left: responsiveWidth(1),
  },
  helpDepartMentText: {
    fontSize: responsiveFontSize(3.5),
    fontWeight: '900',
    height: responsiveHeight(8),
    left: responsiveWidth(3),
    top: responsiveHeight(1),
  },
  helpText: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
    left: responsiveWidth(3),
    color: 'black',
  },
  searchIcon: {
    width: '100%',
    height: '100%'
  },
  accountSettingtouch: {
    width: '97%',
    height: responsiveHeight(6),
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
    justifyContent: 'center',
  },
  accountSettingText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    left: responsiveWidth(3),
    top: responsiveHeight(1.6),
  },
  featherIcon: {
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    bottom: responsiveHeight(1.7),
  },
  loginBox: {
    width: '97%',
    height: responsiveHeight(6),
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
    justifyContent: 'center',
  },
  loginText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    left: responsiveWidth(3),
    top: responsiveHeight(1.6),
  },
  loginArrowIcon: {
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    bottom: responsiveHeight(1.7),
  }
});
