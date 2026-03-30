import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
import React, { useContext } from 'react';
import { StyleSheet } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { ScrollView, Text, TouchableOpacity, View } from '../../components/themed';
import { securityQuestionsServices } from '../../hooks/services';
import { ThemeContext } from '../../theme/ThemeProvider';

const OptionItem = ({ title, onPress, color, backgroundColorSecondary }) => (
  <TouchableOpacity
    style={[styles.option, { backgroundColor: backgroundColorSecondary }]}
    onPress={onPress}
  >
    <Text style={[styles.optionText, { color }]} numberOfLines={1}>
      {title}
    </Text>

    <Feather name="chevron-right" color={color} size={26} />
  </TouchableOpacity>
);

const Settings = () => {
  const navigation = useNavigation();
  const { backgroundColorSecondary, color } = useContext(ThemeContext);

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
    { title: 'My Profile Details', onPress: () => navigation.navigate('ProfileDetails') },
    { title: 'Pinned Post', onPress: () => navigation.navigate('PinnedPost') },
    { title: 'Audition', onPress: () => navigation.navigate('AuditionCompanyDetail') },
    // {
    //   title: 'Shooting Location Info',
    //   onPress: () => navigation.navigate('ShootingLocationSetting'),
    // },
    { title: 'Add Backup Mail', onPress: () => navigation.navigate('Addmail') },
    { title: 'Add Security Questions', onPress: handleSecurityQuestions },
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
            backgroundColorSecondary={backgroundColorSecondary}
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
    width: "97%",
    minHeight: responsiveHeight(6),
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    alignSelf: "center",

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(4),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },

  optionText: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: "700",
    flexShrink: 1,
  },
});
