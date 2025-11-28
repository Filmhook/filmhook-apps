import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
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
      {/* <View style={{ width: "98%", height: responsiveHeight(9), backgroundColor: '#3B3B3C', borderRadius: responsiveHeight(1), marginTop: responsiveHeight(0.2), justifyContent: "center", left: responsiveWidth(1) }}>
        <Text style={{ color: "white", fontSize: responsiveFontSize(3.5), fontWeight: "900", height: responsiveHeight(8), left: responsiveWidth(3), top: responsiveHeight(1) }}>Help And Support</Text>
      </View> */}
      <View>
        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor: '#3B3B3C',
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
          onPress={() => PrivacyPolicyLink()}
        >
          <Text
            style={{
              color: 'white',
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Privacy Policy
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor: '#3B3B3C',
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
          onPress={() => TermConditionLink()}
        >
          <Text
            style={{
              color: 'white',
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Terms & Condition
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor: '#3B3B3C',
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
          onPress={() => navigation.navigate('CookiesPolicy')}
        >
          <Text
            style={{
              color: 'white',
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Cookies Policy
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor: '#3B3B3C',
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
          onPress={() => navigation.navigate('TermsofUse')}
        >
          <Text
            style={{
              color: 'white',
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Terms of Use
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor: '#3B3B3C',
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              color: 'white',
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
            onPress={() => navigation.navigate('Termsofservice')}
          >
            Terms of Service
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor: '#3B3B3C',
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
          onPress={() => navigation.navigate('MarketTermCondition')}
        >
          <Text
            style={{
              color: 'white',
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Market Terms & Condition
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor: '#3B3B3C',
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
          onPress={() => navigation.navigate('ShootingLocationRentalTerms')}
        >
          <Text
            style={{
              color: 'white',
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Shooting Location Terms & Condition
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor: '#3B3B3C',
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
          onPress={() => navigation.navigate('PromotionTerms')}
        >
          <Text
            style={{
              color: 'white',
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Promotion Terms & Condition
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color="white" size={30} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            width: '97%',
            height: responsiveHeight(6),
            backgroundColor: '#3B3B3C',
            borderRadius: responsiveHeight(1),
            marginTop: responsiveHeight(1),
            alignSelf: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              color: 'white',
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
              left: responsiveWidth(3),
              top: responsiveHeight(1.6),
            }}
          >
            Audition Terms & Condition
          </Text>
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'flex-end',
              bottom: responsiveHeight(1.7),
            }}
          >
            <FeatherIcon name="chevron-right" color="white" size={30} />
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
});
