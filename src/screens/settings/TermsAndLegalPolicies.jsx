import { Alert, Linking, StyleSheet } from 'react-native';
import React from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@react-native-vector-icons/feather';
import { Text, TouchableOpacity, View } from '../../components/themed';
const TermsAndLegalPolicies = () => {
  const navigation = useNavigation();

  const PrivacyPolicyLink = async () => {
    const url = 'https://film-hookapps.com/privacy-policy';

    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open the URL. Please try again later.');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
      console.error(error);
    }
  };

  const TermConditionLink = async () => {
    const url = 'https://film-hookapps.com/terms-and-conditions';

    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open the URL. Please try again later.');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
      console.error(error);
    }
  };
  return (
    <View style={styles.container}>
      <View>
        <TouchableOpacity
          style={styles.privacyDiv}
          onPress={() => PrivacyPolicyLink()}
        >
          <Text
            style={styles.privacyText}
          >
            Privacy Policy
          </Text>
          <View
            style={styles.privacyArrow}
          >
            <Feather name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.termsDiv}
          onPress={() => TermConditionLink()}
        >
          <Text
            style={styles.termsText}
          >
            Terms & Condition
          </Text>
          <View
            style={styles.privacyArrow}
          >
            <Feather name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.privacyDiv}
          onPress={() => navigation.navigate('CookiesPolicy')}
        >
          <Text
            style={styles.termsText}
          >
            Cookies Policy
          </Text>
          <View
            style={styles.privacyArrow}
          >
            <Feather name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.privacyDiv}
          onPress={() => navigation.navigate('TermsofUse')}
        >
          <Text
            style={styles.termsText}
          >
            Terms of Use
          </Text>
          <View
            style={styles.privacyArrow}
          >
            <Feather name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.privacyDiv}
        >
          <Text
            style={styles.termsText}
            onPress={() => navigation.navigate('Termsofservice')}
          >
            Terms of Service
          </Text>
          <View
            style={styles.privacyArrow}
          >
            <Feather name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.privacyDiv}
          onPress={() => navigation.navigate('MarketTermCondition')}
        >
          <Text
            style={styles.termsText}
          >
            Market Terms & Condition
          </Text>
          <View
            style={styles.privacyArrow}
          >
            <Feather name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.privacyDiv}
          onPress={() => navigation.navigate('ShootingLocationRentalTerms')}
        >
          <Text
            style={styles.privacyText}
          >
            Shooting Location Terms & Condition
          </Text>
          <View
            style={styles.privacyArrow}
          >
            <Feather name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.privacyDiv}
          onPress={() => navigation.navigate('PromotionTerms')}
        >
          <Text
            style={styles.privacyText}
          >
            Promotion Terms & Condition
          </Text>
          <View
            style={styles.privacyArrow}
          >
            <Feather name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.privacyDiv}
        >
          <Text
            style={styles.termsText}
          >
            Audition Terms & Condition
          </Text>
          <View
            style={styles.privacyArrow}
          >
            <Feather name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default TermsAndLegalPolicies;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  privacyDiv: {
    width: '97%',
    height: responsiveHeight(6),
    backgroundColor: '#3B3B3C',
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
    justifyContent: 'center',
  },
  privacyText: {
    color: 'white',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    left: responsiveWidth(3),
    top: responsiveHeight(1.6),
  },
  privacyArrow: {
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    bottom: responsiveHeight(1.7),
  },
  termsDiv: {
    width: '97%',
    height: responsiveHeight(6),
    backgroundColor: '#3B3B3C',
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    alignSelf: 'center',
    justifyContent: 'center',
  },
  termsText: {
    color: 'white',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    left: responsiveWidth(3),
    top: responsiveHeight(1.6),
  },
});
