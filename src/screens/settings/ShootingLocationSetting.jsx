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
import { ThemeContext } from '../../theme/ThemeProvider';

const ShootingLocationSetting = () => {
  const navigation = useNavigation();
  const { backgroundColor, color,backgroundColorSecondary } = useContext(ThemeContext);

  return (
    <View style={styles.container}>
      <View style={[styles.header, { backgroundColor }]}>
        <Text style={[styles.headerText, { color: color }]}>Shooting Location</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scrollViewContainer}>
        <TouchableOpacity
          style={[styles.option, { backgroundColor:backgroundColorSecondary }]}
          onPress={() => navigation.navigate('ShootingLocationUserId')}
        >
          <Text style={[styles.optionText, { color: color }]}>Post Info</Text>
          <View style={styles.iconContainer} themed={false}>
            <Feather name="chevron-right" color={color} size={30} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.option, { backgroundColor:backgroundColorSecondary }]}
          onPress={() => navigation.navigate('ShootingLocationRequest')}
        >
          <Text style={[styles.optionText, { color: color }]}>Owner</Text>
          <View style={styles.iconContainer} themed={false}>
            <Feather name="chevron-right" color={color} size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.option, { backgroundColor:backgroundColorSecondary }]}
          onPress={() => navigation.navigate('ClientOrdersScreen')}
        >
          <Text style={[styles.optionText, { color: color }]}>Client</Text>
          <View style={styles.iconContainer} themed={false}>
            <Feather name="chevron-right" color={color} size={30} />
          </View>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default ShootingLocationSetting;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: '100%',
  },
  header: {
    width: '100%',
    height: responsiveHeight(9),
    backgroundColor: 'white',
    borderRadius: responsiveHeight(1),
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: {
    color: 'black',
    fontSize: responsiveFontSize(3.5),
    fontWeight: '900',
  },
  scrollViewContainer: {
    paddingVertical: responsiveHeight(1),
  },
  option: {
    width: '97%',
    height: responsiveHeight(6),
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
