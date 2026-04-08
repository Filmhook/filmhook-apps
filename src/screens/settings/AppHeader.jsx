import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

import {
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import { Text } from '../../components/themed';

const AppHeader = ({ logoSource, userType }) => {
  return (
    <View style={styles.header}>
      <View style={styles.logoWrapper}>
        <Image
          style={styles.logo}
          source={logoSource}
          resizeMode="contain"
        />

        {!!userType && (
          <Text style={styles.userTypeText}>
            {userType}
          </Text>
        )}
      </View>
    </View>
  );
};

export default AppHeader;

const styles = StyleSheet.create({
  header: {
    width: '100%',
    alignItems: 'center',
    marginTop: 10,
  },

  logoWrapper: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },

  logo: {
    width: '100%',
    height: 120,   
  },

  userTypeText: {
    position: 'absolute',
    right: 39,
    bottom: -10,  
    color: '#00A2E8',
    fontWeight: '600',
    fontSize: responsiveFontSize(1.6),
  },
});