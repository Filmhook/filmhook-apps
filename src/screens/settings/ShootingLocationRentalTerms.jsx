import React from 'react';
import { TouchableOpacity } from 'react-native';
import { ScrollView, Text, StyleSheet, Linking } from 'react-native';
import { responsiveHeight } from 'react-native-responsive-dimensions';

const ShootingLocationRentalTerms = () => {
  const openEmail = email => {
    Linking.openURL(`mailto:${email}`).catch(err =>
      console.error('Failed to open email client:', err),
    );
  };
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Shooting Location Terms and Conditions </Text>
      <Text style={{ marginBottom: responsiveHeight(2) }}>Last Update: [18-11-2024]</Text>
      <Text style={styles.body}>
        Thank you for using Film-hook to list your property for rental as a shooting location. By
        listing your location, you agree to the following Terms and Conditions, which are designed
        to ensure a safe and positive experience for all parties. Please read these Terms carefully.
      </Text>
      <Text style={styles.subHeader}>1. Eligibility and Ownership</Text>
      <Text style={styles.body}>
        You must be at least 18 years old and legally authorized to rent out the location you are
        listing. You are responsible for ensuring that the property meets all legal and safety
        requirements for use as a shooting location. If you are not the property owner, you must
        have written permission from the property owner to rent the location.
      </Text>

      <Text style={styles.subHeader}>2. Listing Requirements</Text>
      <Text style={styles.body}>
        Accurate Information: All information provided in your listing, including photos,
        descriptions, and amenities, must be accurate and truthful. Photos and Content: Photos of
        the location should accurately represent the space and its condition. Misleading images or
        descriptions are prohibited and may result in the removal of your listing. Pricing: You are
        responsible for setting the rental price. Prices must be clearly stated and must include any
        applicable taxes or fees. Availability: Ensure that your listing's availability is updated
        regularly to avoid booking conflicts.
      </Text>

      <Text style={styles.subHeader}>3. Insurance and Liability</Text>
      <Text style={styles.body}>
        Insurance Coverage: We recommend that all post owners obtain adequate insurance coverage to
        cover potential liabilities or damages that may arise during a rental. Damages and Repairs:
        You may require a security deposit from the renter to cover potential damages.
        However,Film-hook is not responsible for any damages to your property caused by renters.
        Liability: You are responsible for ensuring a safe environment for renters. Film-hook
        disclaims any liability for personal injury, property damage, or other losses incurred
        during a rental.
      </Text>

      <Text style={styles.subHeader}>4. Rental Policies</Text>
      <Text style={styles.body}>
        House Rules: Clearly outline any rules regarding noise, occupancy limits, use of facilities,
        and prohibited activities. Check-In/Check-Out: Specify the start and end times for rental
        periods, and ensure you or a representative are available to manage check-in and check-out.
        Use of Location: You have the right to restrict specific types of activities or use of the
        location, such as events involving pyrotechnics, stunts, or large gatherings.
      </Text>

      <Text style={styles.subHeader}>5. Prohibited Conduct</Text>
      <Text style={styles.body}>
        Illegal Activities: Use of the location for illegal or unauthorized activities is strictly
        prohibited. Misrepresentation: Any attempt to misrepresent the location or terms of the
        rental is grounds for listing removal and account suspension. Third-Party Rentals:
        Sub-letting or renting out the location to third parties without prior consent is not
        allowed.
      </Text>

      <Text style={styles.subHeader}>6. Taxes and Reporting</Text>
      <Text style={styles.body}>
        Tax Compliance: You are responsible for determining and fulfilling any tax obligations
        related to your rental income, including but not limited to sales tax, occupancy tax, or
        income tax. Reporting Requirements: Film-hook may be required to report rental income to tax
        authorities where applicable. You agree to provide any necessary information to facilitate
        this reporting.
      </Text>

      <Text style={styles.subHeader}>7. Platform Fees and Payments</Text>
      <Text style={styles.body}>
        Fees: Film-hook may deduct a platform fee or service fee from your rental income. Details of
        fees and payment schedules are provided at the time of listing. Payouts: Payouts are
        processed according to the payment method you select and may be subject to delays depending
        on payment processing times and policies.
      </Text>

      <Text style={styles.subHeader}>8. Modification and Termination of Listings</Text>
      <Text style={styles.body}>
        Right to Modify: Film-hook reserves the right to modify or remove listings that violate
        these Terms and Conditions or our Community Guidelines. Termination: We reserve the right to
        suspend or terminate your account if you fail to comply with these terms or if we receive
        complaints about your listing.
      </Text>

      <Text style={styles.subHeader}>9. Disclaimer and Limitation of Liability</Text>
      <Text style={styles.body}>
        Disclaimer of Warranties: Film-hook makes no guarantees regarding the number of bookings or
        the income potential for listed locations. All listings are subject to market demand.
        Limitation of Liability: Under no circumstances shall Film-hook be liable for any direct,
        indirect, incidental, special, or consequential damages resulting from the rental or use of
        a listed location.
      </Text>

      <Text style={styles.subHeader}>11. Changes to Terms</Text>
      <Text
        style={{
          fontSize: 16,
          lineHeight: 24,
          color: '#333',
          marginBottom: 25,
        }}
      >
        Updates: We may modify these Terms and Conditions at any time. Notice of changes will be
        provided, and your continued use of the platform constitutes acceptance of the revised
        terms. Contact Us If you have questions or need clarification on these Terms and Conditions,
        please contact our support team at:{' '}
        <TouchableOpacity onPress={() => openEmail('support@film-hookmediaapps.com')}>
          <Text style={{ color: 'blue' }}>support@film-hookmediaapps.com</Text>
        </TouchableOpacity>
      </Text>
    </ScrollView>
  );
};

export default ShootingLocationRentalTerms;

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
});
