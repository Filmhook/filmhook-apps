import { StyleSheet } from 'react-native';
import React, { useContext } from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
import { ThemeContext } from '../../theme/ThemeProvider';
import { ScrollView, Text, TouchableOpacity, View } from '../../components/themed';
import { securityQuestionsServices } from '../../hooks/services';

const OptionItem = ({ title, onPress, color, backgroundColor }) => (
  <TouchableOpacity style={[styles.option, { backgroundColor }]} onPress={onPress}>
    <Text style={[styles.optionText, { color }]}>{title}</Text>
    <View style={styles.iconContainer}>
      <Feather name="chevron-right" color={color} size={30} />
    </View>
  </TouchableOpacity>
);

const Settings = () => {
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);

  const handleSecurityQuestions = async () => {
    try {
      const data = await securityQuestionsServices.getMyQuestionsWithAnswer();
      if (data?.length > 0) {
        navigation.navigate('SecurityQuestionEdit');
      } else {
        navigation.navigate('SecurityQuestion');
      }
    } catch (error) {
      console.log(error);
      navigation.navigate('SecurityQuestion'); 
    }
  };

  const options = [
    { title: 'App Language', onPress: () => navigation.navigate('App_language') },
    { title: 'Profile Details', onPress: () => navigation.navigate('ProfileDetails') },
    { title: 'Pinned Post', onPress: () => navigation.navigate('PinnedPost') },
    { title: 'Audition', onPress: () => navigation.navigate('AuditionCompanyDetail') },
    {
      title: 'Shooting Location Info',
      onPress: () => navigation.navigate('ShootingLocationSetting'),
    },
    { title: 'Add Mail', onPress: () => navigation.navigate('Addmail') },
    { title: 'Security Questions', onPress: handleSecurityQuestions },
    { title: 'Change Password', onPress: () => navigation.navigate('ChangePasswordScreen') },
    { title: 'Change Mobile Number', onPress: () => navigation.navigate('AddSecondMobileNumber') },
    { title: 'Delete Account', onPress: () => navigation.navigate('DeleteAccount') },
    { title: 'About', onPress: () => navigation.navigate('About') },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Settings</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scrollViewContainer}>
        {options.map((option, index) => (
          <OptionItem
            key={index}
            title={option.title}
            onPress={option.onPress}
            color={color}
            backgroundColor={backgroundColor}
          />
        ))}
      </ScrollView>
    </View>
  );
};

export default Settings;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    width: '100%',
    height: responsiveHeight(9),
    borderRadius: responsiveHeight(1),
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: {
    fontSize: responsiveFontSize(3.5),
    fontWeight: '900',
  },
  scrollViewContainer: {
    paddingVertical: responsiveHeight(1),
  },
  option: {
    width: '97%',
    height: responsiveHeight(6),
    backgroundColor: 'white',
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionText: {
    color: 'black',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    flex: 1,
    marginLeft: responsiveWidth(3),
  },
  iconContainer: {
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingRight: responsiveWidth(3),
  },
});
