import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  TouchableWithoutFeedback,
  styles,
  Switch,
} from 'react-native';
import Logout from '.../screens/auth/SignUp/Logout';
import Profilephoto from './ProfilePhoto';
import { useNavigation } from '@react-navigation/native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import ChangePasswordScreen from './ChangePasswordScreen';
import NearBy from './NearBy';
import { Images } from '../../../src/constants/assetsImports';

// pinnedprofile ===========
function PinnedProfile() {
  const navigation = useNavigation();

  const handlePinnedProfile = () => {
    navigation.navigate('PinnedProfile');
    console.log('PinnedProfile');
  };

  const styles = StyleSheet.create({
    containerOne: {
      height: responsiveHeight(7),
      width: responsiveWidth(65),
      borderRadius: responsiveWidth(4),
      marginTop: responsiveHeight(2),
      backgroundColor: '#3B3B3C',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: 'white',
    },
    text: {
      color: 'white',
      fontSize: responsiveWidth(4),
      marginLeft: responsiveWidth(2),
    },
  });

  return (
    <TouchableOpacity onPress={handlePinnedProfile} style={styles.containerOne}>
      <Text style={styles.text}>Pinned Profile</Text>
    </TouchableOpacity>
  );
}

function BlockedProfiles() {
  const navigation = useNavigation();

  const handleBlockedProfiles = () => {
    navigation.navigate('BlockedProfiles');
    console.log('BlockedProfiles');
  };

  const styles = StyleSheet.create({
    containerThree: {
      height: responsiveHeight(7),
      width: responsiveWidth(65),
      borderRadius: responsiveWidth(4),
      marginTop: responsiveHeight(2),
      backgroundColor: '#3B3B3C',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: 'white',
    },
    text: {
      color: 'white',
      fontSize: responsiveWidth(4),
      marginLeft: responsiveWidth(2),
    },
  });

  return (
    <TouchableOpacity onPress={handleBlockedProfiles} style={styles.containerThree}>
      <Text style={styles.text}>Blocked Profiles</Text>
    </TouchableOpacity>
  );
}

function PinnedPost() {
  const navigation = useNavigation();

  const handlePinnedPost = () => {
    navigation.navigate('PinnedPost');
    console.log('PinnedPost');
  };

  const styles = StyleSheet.create({
    containerFour: {
      height: responsiveHeight(7),
      width: responsiveWidth(65),
      borderRadius: responsiveWidth(4),
      marginTop: responsiveHeight(2),
      backgroundColor: '#3B3B3C',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: 'white',
    },
    text: {
      color: 'white',
      fontSize: responsiveWidth(4),
      marginLeft: responsiveWidth(2),
    },
  });

  return (
    <TouchableOpacity onPress={handlePinnedPost} style={styles.containerFour}>
      <Text style={styles.text}>Pinned Post</Text>
    </TouchableOpacity>
  );
}

function NearToMe() {
  const navigation = useNavigation();

  const handle_Neartome = () => {
    navigation.navigate('GetBookingList');
    console.log('GetBookingList');
  };

  const styles = StyleSheet.create({
    containerFour: {
      height: responsiveHeight(7),
      width: responsiveWidth(65),
      borderRadius: responsiveWidth(4),
      marginTop: responsiveHeight(2),
      backgroundColor: '#3B3B3C',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: 'white',
    },
    text: {
      color: 'white',
      fontSize: responsiveWidth(4),
      marginLeft: responsiveWidth(2),
    },
  });

  return (
    <View>
      <TouchableOpacity onPress={handle_Neartome} style={style.containerFour}>
        <Text style={style.text}>Get BookingList</Text>
      </TouchableOpacity>
    </View>
  );
}

function HelpAndSupport() {
  const navigation = useNavigation();

  const handleHelpAndSupport = () => {
    navigation.navigate('HelpAndSupport');
    console.log('HelpAndSupport');
  };

  const styles = StyleSheet.create({
    containerTwo: {
      height: responsiveHeight(7),
      width: responsiveWidth(65),
      borderRadius: responsiveWidth(4),
      marginTop: responsiveHeight(2),
      backgroundColor: '#3B3B3C',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: 'white',
    },
    text: {
      color: 'white',
      fontSize: responsiveWidth(4),
      marginLeft: responsiveWidth(2),
    },
  });

  return (
    <TouchableOpacity onPress={handleHelpAndSupport} style={styles.containerTwo}>
      <Text style={styles.text}>Help And Support</Text>
    </TouchableOpacity>
  );
}

function Settings() {
  const navigation = useNavigation();

  const handle_Settings = () => {
    navigation.navigate('Settings');
    console.log('Settings');
  };

  const styles = StyleSheet.create({
    containerSix: {
      height: responsiveHeight(7),
      width: responsiveWidth(65),
      borderRadius: responsiveWidth(4),
      marginTop: responsiveHeight(2),
      backgroundColor: '#3B3B3C',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: 'white',
    },
    text: {
      color: 'white',
      fontSize: responsiveWidth(4),
      marginLeft: responsiveWidth(2),
    },
  });

  return (
    <TouchableOpacity onPress={handleSettings} style={styles.containerSix}>
      <Text style={styles.text}>Settings</Text>
    </TouchableOpacity>
  );
}

function ProfileModalRoot({ isVisible, setIsVisible }) {
  return (
    <>
      <View style={{ width: responsiveWidth(70), height: responsiveHeight(88) }}>
        <Image
          source={Images.next}
          style={{
            width: '18%',
            height: '6%',
            position: 'absolute',
            right: '105%',
            backgroundColor: 'gray',
            top: '2%',
          }}
        ></Image>
        <Profilephoto setIsVisible={setIsVisible} IsVisible={IsVisible} />
        <PinnedProfile />
        <BlockedProfiles />
        <Neartome />
        {/* <Thememode/> */}
        <HelpAndSupport />
        <Settings />
        <NearBy />
        <Logout />
      </View>
    </>
  );
}

export default ProfileModalRoot;
