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
import { Text, TouchableOpacity, View } from '../../components/themed';
const HelpAndSupport = () => {
  const { backgroundColor, color } = useContext(ThemeContext);
  const navigation = useNavigation();
  return (
    <View style={[styles.container, { backgroundColor }]}>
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
        <TouchableOpacity
          style={[styles.hellpDepartmentHeading, { backgroundColor }]}
          onPress={() => navigation.navigate('Help_Department')}
        >
          <Text
            style={[styles.helpDepartment, { color: color }]}
          >         n 
            Help Department
          </Text>
          <View
            style={styles.arrowRight}
          >
            <Feather name="chevron-right" color={color} size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.supportBox}
        >
          <Text
            style={[styles.supportText, { color: color }]}
          >
            Support Department
          </Text>
          <View
            style={styles.arrowRightIcon}
          >
            <Feather name="chevron-right" color={color} size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.reportBox}
          onPress={() => navigation.navigate('ReportMail')}
        >
          <Text
            style={[styles.reportText]}
            Report an Issue
          />
          <View
            style={styles.arrowRight}
          >
            <Feather name="chevron-right" color={color} size={30} />
          </View>
        </TouchableOpacity>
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
  hellpDepartmentHeading: {
    width: '97%',
    height: responsiveHeight(6),
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
    justifyContent: 'center',
  },
  helpDepartment: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    left: responsiveWidth(3),
    top: responsiveHeight(1.6),
    color: 'black'
  },
  arrowRight: {
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    bottom: responsiveHeight(1.7),
  },
  supportBox: {
    width: '97%',
    height: responsiveHeight(6),
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
    justifyContent: 'center',
  },
  supportText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    left: responsiveWidth(3),
    top: responsiveHeight(1.6),
    color: 'black'
  },
  arrowRightIcon: {
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    bottom: responsiveHeight(1.7),
  },
  reportBox: {
    width: '97%',
    height: responsiveHeight(6),
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
    justifyContent: 'center',
  },
  reportText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    left: responsiveWidth(3),
    top: responsiveHeight(1.6),
    color: 'red'
  }
});
