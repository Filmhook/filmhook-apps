import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { Image, StyleSheet } from 'react-native';
import {
  responsiveFontSize
} from 'react-native-responsive-dimensions';
import { UserServices } from '../../../src/hooks/services';
import { Text, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';

const Help_Department = () => {
  const navigation = useNavigation();
  const [userName, setUsername] = useState('');
  const { backgroundColor, color } = useContext(ThemeContext);

  useEffect(() => {
    const getUsername = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        const response = await UserServices.getUsersById(userId);
        setUsername(response.data?.name || 'there');
      } catch {
        setUsername('there');
      }
    };
    getUsername();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor }]}>

      {/* HEADER */}
      <Text style={styles.title}>Help Department</Text>

      {/* PROFILE CARD */}
      <View style={styles.profileCard}>
        <Image
          source={Images.Fh_helpandsupport_icon}
          style={styles.avatar}
        />
        <View style={styles.profileText}>
          <Text style={styles.name}>
            Hi {userName} 👋
          </Text>
          <TouchableOpacity  onPress={() => navigation.navigate('supportdepartment')}>
          <Text style={styles.subtitle}>
           Frequently Asked Questions ?
          </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* OPTIONS CARD */}
      <View style={styles.optionsCard}>

        {/* Account Settings */}
        <TouchableOpacity
          style={styles.optionRow}
          onPress={() => navigation.navigate('HelpDepartment')}
        >
          <View style={styles.iconBox}>
            <Feather name="user" size={22} color="#4A90E2" />
          </View>

          <Text style={styles.optionText}>Account Settings</Text>

          <Feather name="chevron-right" size={22} color="#999" />
        </TouchableOpacity>

        <View style={styles.divider} />

        {/* Login */}
        <TouchableOpacity
          style={styles.optionRow}
          onPress={() => navigation.navigate('Login_and_Password')}
        >
          <View style={styles.iconBox}>
            <Feather name="lock" size={22} color="#4A90E2" />
          </View>

          <Text style={styles.optionText}>Login and Password</Text>

          <Feather name="chevron-right" size={22} color="#999" />
        </TouchableOpacity>

      </View>

    </View>
  );
};

export default Help_Department;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },

  title: {
    fontSize: responsiveFontSize(3.5),
    fontWeight: '700',
    marginBottom: 20,
  },

  /* PROFILE CARD */
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    elevation: 3,
    height:"20%"
  },

  avatar: {
    width: 100,
    height: 90,
    borderRadius: 35,
  },

  profileText: {
    // marginLeft: 35,
    flex: 1,
    marginTop:40
  },

  name: {
    fontSize: responsiveFontSize(2),
    fontWeight: '700',
  },

  subtitle: {
    fontSize: responsiveFontSize(2),
    marginTop: 5,
  },

  /* OPTIONS */
  optionsCard: {
    borderRadius: 16,
    paddingVertical: 10,
    elevation: 3,
  },

  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
  },

  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#EAF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },

  optionText: {
    flex: 1,
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
  },

  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 15,
  },
});