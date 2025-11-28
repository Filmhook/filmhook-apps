import React, { useContext, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { ThemeContext } from '../../theme/ThemeProvider';

const AgreeToMarket = ({ navigation }) => {
  const { backgroundColor, color } = useContext(ThemeContext);
  const [agreed, setAgreed] = useState(false);

  const handleAgree = () => {
    setAgreed(true);
    navigation.navigate('WelcomeMarket');
  };

  const openWeb = () => {
    const url = 'https://github.com/';

    Linking.openURL(url).catch(err => console.error('An error occurred', err));
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.header, { color: color }]}>AGREEMENT FOR MARKETPLACE</Text>

        <Text style={[styles.paragraph, { color: color }]}>
          <Text style={[styles.bold, { color: color }]}>1. Introduction</Text>
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ Welcome to Film-hook Apps Marketplace. This agreement
          outlines the terms and conditions for users who buy, sell, lease, or rent products through
          our platform. By accessing or using our marketplace, you agree to comply with these terms.
        </Text>

        <Text style={[styles.paragraph, { color: color }]}>
          <Text style={[styles.bold, { color: color }]}>2. User Eligibility</Text>
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ Users must be at least 18 years old and legally capable of
          entering into agreements to use the marketplace. By creating a Product post on Marketplace
          platform, you confirm that you meet these eligibility requirements.
        </Text>

        <Text style={[styles.paragraph, { color: color }]}>
          <Text style={[styles.bold, { color: color }]}>3. Platform Fees & Earnings</Text>
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ Film-hook Apps helps product Seller, Renters to earn by
          listing their Products on Market place.{'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ A standard platform fee is charged to maintain the service.
          {'\n'}
          You will earn <Text style={styles.bold}>80% to 85%</Text> of the order fee.{'\n'}
          If you exchange contact information with a client before ordering through the platform and
          the payment is not processed via Film-hook Apps, -{' '}
          <Text style={styles.red}> you will be liable to pay a 40% fine </Text>
          of the fair product listing value or risk suspension—even if the order is later cancelled.
        </Text>

        <Text style={[styles.paragraph, { color: color }]}>
          <Text style={[styles.bold, { color: color }]}>4. Seller & Lessor Responsibilities</Text>
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ Sellers and lessors must provide accurate descriptions of
          their Product Basic Information, Pricing & Availability, Seller / Owner Details,
          Transaction & Delivery Details, Product Media & Attachments, Additional Features and any
          applicable terms. {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ They must ensure that their products comply with all
          applicable laws and regulations.{'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ You agree to refund all fees received or compensate the
          customer in case of a dispute.
        </Text>

        <Text style={[styles.paragraph, { color: color }]}>
          <Text style={[styles.bold, { color: color }]}>5. Buyer & Renter Responsibilities</Text>
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ Buyers and renters are responsible for reviewing product
          details before making a purchase or lease.{'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ They must adhere to the agreed payment terms and conditions.
          {'\n'} {'\u00A0\u00A0\u00A0\u00A0'}✔ Any concerns regarding product authenticity or
          quality should be addressed before finalizing transactions.{' '}
          <Text style={styles.link} onPress={openWeb}>
            Terms and Conditions
          </Text>
          .
        </Text>

        <Text style={[styles.paragraph, { color: color }]}>
          <Text style={[styles.bold, { color: color }]}>6. Payment & Transactions</Text>
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ All transactions should be conducted through the approved
          payment methods available on the platform.{'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ The Film-hook Marketplace does not guarantee transactions
          and is not responsible for payment disputes between users.{'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ Users are responsible for applicable taxes and fees related
          to transactions.
        </Text>

        <Text style={[styles.paragraph, { color: color }]}>
          <Text style={[styles.bold, { color: color }]}>7. Prohibited Items & Activities</Text>
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}Users are prohibited from listing, selling, or renting.{'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ Illegal, counterfeit, or stolen goods.
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ Hazardous materials or restricted substances.{'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ Any items violating intellectual property rights.{'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ Any product or activity that violates local laws.
        </Text>

        <Text style={[styles.paragraph, { color: color }]}>
          <Text style={[styles.bold, { color: color }]}>8. Dispute Resolution</Text>
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ Users must attempt to resolve disputes among themselves
          before contacting marketplace support.
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ The platform may assist in dispute resolution but does not
          bear liability for disputes between users.
        </Text>
        <Text style={[styles.paragraph, { color: color }]}>
          <Text style={[styles.bold, { color: color }]}>9. Liability & Disclaimer</Text>
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ The Marketplace acts only as a platform connecting buyers,
          sellers, renters, and lessors.
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ We do not guarantee the quality, safety, or legality of
          products listed on the platform.{'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ Users assume full responsibility for their transactions and
          interactions.
        </Text>
        <Text style={[styles.paragraph, { color: color }]}>
          <Text style={[styles.bold, { color: color }]}>10. Account Termination & Suspension</Text>
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ The platform reserves the right to suspend or terminate any
          user account for violations of these terms.
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ Accounts engaged in fraudulent or illegal activities may be
          permanently banned.
        </Text>
        <Text style={[styles.paragraph, { color: color }]}>
          <Text style={[styles.bold, { color: color }]}>11. Amendments & Updates</Text>
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ The platform reserves the right to modify these terms at any
          time.
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ Continued use of the Marketplace constitutes acceptance of
          any updates.
        </Text>

        <Text style={[styles.paragraph, { color: color }]}>
          <Text style={[styles.bold, { color: color }]}>12. Governing Law</Text>
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ This agreement shall be governed by the laws. Any disputes
          shall be subject to the jurisdiction of the courts.
          {'\n'}
          {'\u00A0\u00A0\u00A0\u00A0'}✔ By using our marketplace, you acknowledge that you have
          read, understood, and agreed to these terms.
        </Text>

        <Text style={[styles.paragraph, { color: color }]}>
          <Text style={[styles.bold, { color: color }]}>Increase Visibility</Text> {'\n'}This
          agreement shall be governed by the laws. Any disputes shall be subject to the jurisdiction
          of the courts.
        </Text>
        <Text style={[styles.paragraph, { color: color }]}>
          ✔ <Text style={[styles.bold, { color: color }]}>Earn with Ease</Text> {'\n'}Turn your
          product into a revenue-generating asset.
        </Text>
        <Text style={[styles.paragraph, { color: color }]}>
          ✔ <Text style={[styles.bold, { color: color }]}>Secure & Transparent</Text> {'\n'} We
          handle orders professionally, with a 10% - 15% commission per successful transaction.
        </Text>

        <Text style={[styles.footerText, { color: color }]}>
          Your Product has the potential to bring creative visions to life.{' '}
          <Text style={[styles.bold, { color: color }]}>Join Film-Hook Apps today</Text> and start
          earning, make your branded product a part of cinematic storytelling!
        </Text>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor }]}>
        <TouchableOpacity
          style={[styles.button, agreed && styles.buttonDisabled]}
          onPress={handleAgree}
          disabled={agreed}
        >
          <Text style={styles.buttonText}>{agreed ? 'Agreed' : 'Agree & Continue'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 80,
  },
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: 'black',
  },
  subHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 15,
    color: 'gray',
  },
  paragraph: {
    fontSize: 16,
    marginBottom: 10,
    lineHeight: 24,
    color: 'gray',
    textAlign: 'justify',
  },
  bold: {
    fontWeight: 'bold',
    color: 'gray',
  },
  red: {
    color: 'red',
    fontWeight: 'bold',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 15,
    // borderTopWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#007BFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    width: '100%',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    backgroundColor: '#aaa',
  },
  footerText: {
    fontSize: 16,
    marginTop: 15,
    textAlign: 'center',
  },
  link: {
    color: 'blue',
  },
});

export default AgreeToMarket;
