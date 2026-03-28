import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import {
  StyleSheet,
} from 'react-native';
import { Text, TouchableOpacity, View } from '../../components/themed';
import { ThemeContext } from '../../theme/ThemeProvider';

const Login_and_Password = () => {
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const { backgroundColor } = useContext(ThemeContext);

  useEffect(() => {
    const fetchEmail = async () => {
      const storedEmail = await AsyncStorage.getItem('mail');
      if (storedEmail) setEmail(storedEmail);
    };
    fetchEmail();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor }]}>

      {/* TOP BAR */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={22} color="#000" />
        </TouchableOpacity>

        {/* <TouchableOpacity>
          <Feather name="search" size={24} color="#2F80ED" />
        </TouchableOpacity> */}
      </View>

      {/* TITLE */}
      <Text style={styles.title}>Login and Password</Text>
      <Text style={styles.subtitile}>Control your login information and maintain the security of your account.</Text>

      {/* EMAIL CARD */}
      <TouchableOpacity style={styles.card}  onPress={() => navigation.navigate('Addmail')}>
        <View style={styles.row}>

          <View style={styles.iconBox}>
            <Feather name="mail" size={22} color="#2F80ED" />
          </View>

          <View style={styles.textContainer} >
            <Text style={styles.label}>Email</Text>
            <Text style={styles.value}>{email}</Text>
          </View>

          <Feather name="chevron-right" size={22} color="#999" />
        </View>
      </TouchableOpacity>

      {/* PASSWORD CARD */}
      <TouchableOpacity style={styles.card}  onPress={() => navigation.navigate('ChangePasswordScreen')}>
        <View style={styles.row}>

          <View style={styles.iconBox}>
            <Feather name="lock" size={22} color="#2F80ED" />
          </View>

          <View style={styles.textContainer}>
            <Text style={styles.label}>Password</Text>
            <Text style={styles.value}>••••••••••••••</Text>
          </View>

          <Feather name="chevron-right" size={22} color="#999" />
        </View>
      </TouchableOpacity>

    </View>
  );
};

export default Login_and_Password;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  backBtn: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: '#F2F4F7',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },

  title: {
    fontSize: 28,
    fontWeight: '900',
    marginTop: 20,
    marginBottom: 20,
  },
  subtitile: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 20,
  },
  card: {


    marginBottom: 15,
    // elevation: 2,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 3,
    padding: 16,
    borderRadius: 16,
  },

  iconBox: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: '#EAF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },

  textContainer: {
    flex: 1,
  },

  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },

  value: {
    fontSize: 14,
  },
});