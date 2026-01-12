import { useNavigation } from '@react-navigation/native';
import React, { useContext } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Text, View } from '../../components/themed';
import Feather from '@react-native-vector-icons/feather';
import { ThemeContext } from '../../theme/ThemeProvider';
const HelpAndSupport = () => {
  const navigation = useNavigation();
  const { color } = useContext(ThemeContext);
  return (
    <View style={styles.container}>
      <View
        style={styles.helpContainer}
      >
        <Text
          style={styles.helpText}
        >
          Help And Support
        </Text>
      </View>
      <View>
        <Pressable
          onPress={() => navigation.navigate('Help_Department')}
          style={styles.supportBox}
        >
          <Text
            style={styles.helpDepartment}
          >
            Help Department
          </Text>
          <Feather name="chevron-right" size={30} color={color} />
        </Pressable>
        <Pressable
          style={styles.supportBox}
        >
          <Text
            style={styles.supportText}
          >
            Support Department
          </Text>

          <Feather name="chevron-right" color={color} size={30} />
        </Pressable>
        <Pressable
          style={styles.supportBox}
          onPress={() => navigation.navigate('ReportMail')}
        >
          <Text
            style={styles.reportText}>
            Report an Issue
          </Text>
         
            <Feather name="chevron-right" color={color} size={30} />
        </Pressable>
      </View>
    </View>
  );
};

export default HelpAndSupport;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  helpContainer: {
    width: '98%',
    height: responsiveHeight(9),
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(0.2),
    justifyContent: 'center',
    left: responsiveWidth(1),
  },
  helpText: {
    fontSize: responsiveFontSize(3.5),
    fontWeight: '900',
    height: responsiveHeight(8),
    left: responsiveWidth(3),
    top: responsiveHeight(1),
  },

  helpDepartment: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    left: responsiveWidth(3),
  },
  supportBox: {
    width: '98%',
    flexDirection: 'row',
    height: responsiveHeight(6),
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  supportText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    left: responsiveWidth(3),
  },
  reportText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    left: responsiveWidth(3),
  }
});
