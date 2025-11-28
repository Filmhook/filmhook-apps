import React from 'react';
import { View } from 'react-native';
import { ScrollView, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { responsiveHeight } from 'react-native-responsive-dimensions';

const MarketTermCondition = () => {
  const openWebsite = url => {
    Linking.openURL(url).catch(err => console.error('Failed to open URL:', err));
  };
  const openEmail = email => {
    Linking.openURL(`mailto:${email}`).catch(err =>
      console.error('Failed to open email client:', err),
    );
  };
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Market Terms and Conditions </Text>
      <Text style={{ marginBottom: responsiveHeight(2) }}>Last Update: [18-11-2024]</Text>
      <Text style={styles.subHeader}>1. General Terms</Text>
      <Text style={styles.body}>
        1.1 These terms apply to all rentals and sales conducted on the Film-Hook platform. 1.2 By
        using the Film-Hook platform, you agree to these terms and conditions. 1.3 Film-Hook
        reserves the right to amend these terms at any time without prior notice.
      </Text>

      <Text style={styles.subHeader}>2. Rental Terms</Text>
      <Text style={styles.body}>
        2.1 Eligibility The renter must be a registered user of Film-Hook and meet the age and legal
        requirements of their jurisdiction. 2.2 Rental Period The rental period is specified at the
        time of transaction and cannot be extended without additional charges. 2.3 Condition of
        Items Items must be returned in the same condition as received. Any damage or loss may
        result in additional charges. 2.4 Cancellation and Refunds Cancellations before the rental
        period starts may qualify for a full or partial refund, subject to Film-Hook's cancellation
        policy. Once the rental period begins, refunds are not available. 2.5 Ownership All rental
        items remain the property of the original owner
      </Text>

      <Text style={styles.subHeader}>3. Sale Terms</Text>
      <Text style={styles.body}>
        3.1 Purchase Eligibility Buyers must be registered users and comply with the legal
        requirements for purchasing items in their region. 3.2 Item Description Film-Hook ensures
        accurate descriptions of sale items but does not guarantee their suitability for a specific
        purpose. 3.3 Payment Full payment is required at the time of purchase. 3.4 Return and Refund
        Policy Returns are accepted only if the item is defective or not as described. The buyer
        must initiate the return within [3 days] of receipt. Refunds will be processed within same
        time after the returned item is received and inspected.
      </Text>

      <Text style={styles.subHeader}>4. Fees and Charges</Text>
      <Text style={styles.body}>
        4.1 Film-Hook may charge service fees for Post 4.2 All fees are non-refundable unless
        otherwise stated.
      </Text>

      <Text style={styles.subHeader}>5. User Responsibilities</Text>
      <Text style={styles.body}>
        5.1 Users must provide accurate information and promptly notify Film-Hook of any changes.
        5.2 Users are responsible for the safekeeping of rental items during the rental period. 5.3
        Unauthorized resale or sub-rental of items is strictly prohibited.
      </Text>

      <Text style={styles.subHeader}>6. Liability and Indemnity</Text>
      <Text style={styles.body}>
        6.1 Film-Hook is not liable for any damage, injury, or loss caused by items rented or
        purchased through the platform. 6.2 Users agree to indemnify Film-Hook against any claims
        arising from their use of the platform.
      </Text>

      <Text style={styles.subHeader}>7. Dispute Resolution</Text>
      <Text style={styles.body}>
        7.2 If unresolved, disputes may be escalated to binding arbitration, subject to the laws of
        Jurisdiction in bengaluru .
      </Text>

      <Text style={styles.subHeader}>8. Governing Law</Text>
      <Text style={styles.body}>These terms are governed by the laws of karnataka,india.</Text>

      <Text style={styles.subHeader}>9.Changes to Terms</Text>
      <Text style={styles.body}>
        Updates: We may modify these Terms and Conditions at any time. Notice of changes will be
        provided, and your continued use of the platform constitutes acceptance of the revised
        terms.
      </Text>

      <Text style={styles.subHeader}>10. Contact Information</Text>
      <Text
        style={{
          fontSize: 16,
          lineHeight: 24,
          color: '#333',
        }}
      >
        {' '}
        For questions or concerns about these terms, please contact Film-Hook at website:{' '}
        <TouchableOpacity onPress={() => openWebsite('https://film-hookapps.com')}>
          <Text style={styles.link}>https://film-hookapps.com</Text>
        </TouchableOpacity>
      </Text>
      <View style={styles.row}>
        <Text style={styles.label}>E-mail: </Text>
        <TouchableOpacity onPress={() => openEmail('support@film-hookmediaapps.com')}>
          <Text style={styles.link}>support@film-hookmediaapps.com</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default MarketTermCondition;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center', // Centers the text horizontally
    color: 'black',
  },

  subHeader: {
    fontSize: 18, // Increased font size
    fontWeight: 'bold',
    color: 'black', // Set color to black
    marginTop: 20,
    marginBottom: 5,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
  },
  subHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },
  label: {
    fontSize: 16,
    color: '#000', // Black text
  },
  link: {
    fontSize: 16,
    color: 'blue', // Blue text for email link
    textDecorationLine: 'underline',
  },
});
