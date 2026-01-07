import { StyleSheet } from 'react-native';
import React from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@react-native-vector-icons/feather';
import { ScrollView, Text, TouchableOpacity, View } from '../../components/themed';

const AuditionSetting = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Audition</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scrollViewContainer}>
        <TouchableOpacity
          style={styles.option}
          onPress={() => navigation.navigate('AuditionPostUserId')}
        >
          <Text style={styles.optionText}>Post Info</Text>
          <View style={styles.iconContainer}>
            <Feather name="chevron-right" size={30} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.option, {}]}
          onPress={() => navigation.navigate('AuditionRequest')}
        >
          <Text style={styles.optionText}>Request</Text>
          <View style={styles.iconContainer}>
            <Feather name="chevron-right" size={30} />
          </View>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default AuditionSetting;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1c1c1c',
    padding: responsiveWidth(2),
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
