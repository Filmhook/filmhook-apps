import { AntDesign } from "@react-native-vector-icons/ant-design";
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
import React, { useContext } from 'react';
import { Image, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {
  responsiveFontSize,
  responsiveHeight
} from 'react-native-responsive-dimensions';
import { ScrollView, Text, TouchableOpacity, View } from '../../components/themed';
import { Images } from "../../constants/assetsImports";
import { ThemeContext } from '../../theme/ThemeProvider';

const OptionItem = ({
  title,
  subtitle,
  icon,
  iconType,
  iconBg,
  onPress,
  color,
  backgroundColorSecondary,
}) => (
  <TouchableOpacity
    style={[styles.option, { backgroundColor: backgroundColorSecondary }]}
    onPress={onPress}
  >
    <View style={[styles.iconContainer, { backgroundColor: iconBg }]}>
      {typeof icon === 'string' ? (
        iconType === 'ant' ? (
          <AntDesign name={icon} size={20} color="#fff" />
        ) : (
          <Feather name={icon} size={22} color="#fff" />
        )
      ) : (
        <Image
          source={icon}
          style={{ width: 22, height: 22, tintColor: '#fff' }}
          resizeMode="contain"
        />
      )}
    </View>

    <View style={[styles.textContainer, { backgroundColor: backgroundColorSecondary }]}>
      <Text style={[styles.optionText, { color }]}>{title}</Text>
      <Text style={styles.subText}>{subtitle}</Text>
    </View>

    <Feather name="chevron-right" color={color} size={22} />
  </TouchableOpacity>
);

const Settings = () => {
  const navigation = useNavigation();

  const theme = useContext(ThemeContext);
  const { backgroundColorSecondary, color } = theme;

  const isDark = backgroundColorSecondary !== '#fff';

  const HeaderWrapper = isDark ? View : LinearGradient;

  const options = [
    {
      title: 'App Language',
      subtitle: 'Choose your preferred language',
      icon: 'globe',
      iconBg: '#00a2e8',
      onPress: () => navigation.navigate('App_language'),
    },
    {
      title: 'My Profile Details',
      subtitle: 'View and edit your profile',
      icon: 'user',
      iconBg: '#00a2e8',
      // onPress: () => navigation.navigate('ProfileDetails'),
      onPress: () => navigation.navigate('Myprofiledetails'),
    },
    {
      title: 'Pinned Post',
      subtitle: 'Manage your pinned posts',
      icon: 'pushpin',
      iconType: 'ant',
      iconBg: '#00a2e8',
      onPress: () => navigation.navigate('PinnedPost'),

    },
    {
      title: 'Audition',
      subtitle: 'Submit or manage your auditions',
      icon: Images.Audition3dlight,
      iconBg: '#00a2e8',
      onPress: () => navigation.navigate('AuditionCompanyDetail'),
    },
    {
      title: 'Add Backup Mail',
      subtitle: 'Add an alternative email',
      icon: 'mail',
      iconBg: '#00a2e8',
      onPress: () => navigation.navigate('Addmail'),
    },
    {
      title: 'Add Security Questions',
      subtitle: 'Keep your account secure',
      icon: 'shield',
      iconBg: '#00a2e8',
      onPress: () => navigation.navigate('SecurityQuestion'),
    },
    {
      title: 'Change Password',
      subtitle: 'Update your password',
      icon: 'lock',
      iconBg: '#00a2e8',
      onPress: () => navigation.navigate('ChangePasswordScreen'),
    },
    {
      title: 'Change Mobile Number',
      subtitle: 'Update your phone number',
      icon: 'phone',
      iconBg: '#00a2e8',
      onPress: () => navigation.navigate('AddSecondMobileNumber'),
    },
    {
      title: 'Delete Account',
      subtitle: 'Permanently delete your account',
      icon: 'trash-2',
      iconBg: '#00a2e8',
      onPress: () => navigation.navigate('DeleteAccount'),
    },
    {
      title: 'About',
      subtitle: 'Learn more about the app',
      icon: 'info',
      iconBg: '#00a2e8',
      onPress: () => navigation.navigate('About'),
    },
  ];

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <HeaderWrapper
        {...(!isDark && {
          colors: ['#dbeafe', '#bfdbfe', '#93c5fd'],
          start: { x: 0, y: 0 },
          end: { x: 1, y: 1 },
        })}
        style={[
          styles.header,
          isDark && { backgroundColor: backgroundColorSecondary },
        ]}
      >
        {/* Back Button */}
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: '#fff' }]}
          onPress={() => navigation.goBack()}
        >
          <Feather name="arrow-left" size={22} color="#000" />
        </TouchableOpacity>

        {/* Title */}
        <Text style={styles.headerText}>Settings</Text>

        {/* Gear Icon */}
        <View style={styles.gearContainer}>
          <Image
            source={Images.SettingIcon2026}
            style={{ width: 40, height: 40, tintColor: '#5b7db1' }}
            resizeMode="contain"
          />
        </View>
      </HeaderWrapper>

      {/* LIST */}
      <ScrollView contentContainerStyle={styles.scrollViewContainer}>
        {options.map((item, index) => (
          <OptionItem
            key={index}
            {...item}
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
    height: responsiveHeight(10),
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomRightRadius: 40,

    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 8,
  },

  gearContainer: {
    position: 'absolute',
    right: 20,
    bottom: 2,
    opacity: 0.5,
    backgroundColor: "transparent"
  },

  backBtn: {
    position: 'absolute',
    left: 15,
    top: responsiveHeight(2),
    padding: 10,
    borderRadius: 12,
    elevation: 4,
  },

  headerText: {
    fontSize: responsiveFontSize(3),
    fontWeight: '800',
  },

  scrollViewContainer: {
    paddingVertical: responsiveHeight(1),
  },

  option: {
    width: '92%',
    borderRadius: 14,
    marginTop: responsiveHeight(1.5),
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,

    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 4,
  },

  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  textContainer: {
    flex: 1,
  },

  optionText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '700',
  },

  subText: {
    fontSize: responsiveFontSize(1.5),
    marginTop: 2,
  },
});