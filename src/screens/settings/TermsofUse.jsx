import React from 'react';
import { StyleSheet } from 'react-native';
import { responsiveHeight } from 'react-native-responsive-dimensions';
import { ScrollView, Text } from '../../components/themed';

const TermsofUse = () => {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Terms of Use</Text>
      <Text style={{ marginBottom: responsiveHeight(2) }}>Last Update: [18-11-2024]</Text>
      <Text style={styles.body}>
        Welcome to Film-hook (“we,” “our,” “us,” or the “Service”), a platform designed for the film
        industry to connect, collaborate, and showcase talent. By accessing or using our app, you
        agree to these Terms of Use. If you do not agree, please do not use the Service.
      </Text>
      <Text style={styles.subHeader}>1. Acceptance of Terms</Text>
      <Text style={styles.body}>
        By using our Service, you confirm that you: Are at least 18 years old or have
        parental/guardian consent to use the app. Agree to comply with these Terms of Use, our
        Privacy Policy, and any additional guidelines we provide.
      </Text>

      <Text style={styles.subHeader}>2. User Accounts</Text>
      <Text style={styles.body}>
        2.1 Registration To access certain features, you must create an account. You agree to:
        Provide accurate and complete information during registration. Keep your account credentials
        confidential and secure. 2.2 Account Responsibilities You are responsible for all activities
        under your account. Notify us immediately of any unauthorized access or security breaches.
      </Text>

      <Text style={styles.subHeader}>3. Content Ownership and Licensing</Text>
      <Text style={styles.body}>
        3.1 User Content You retain ownership of any content you upload, including videos, photos,
        and written materials. By posting content, you grant us: A non-exclusive, worldwide,
        royalty-free license to use, display, and promote your content in connection with our
        Service. 3.2 Prohibited Content You agree not to post content that: Is illegal, offensive,
        or harmful. Infringes on intellectual property rights. Contains viruses, malware, or other
        harmful components.
      </Text>

      <Text style={styles.subHeader}>4. Prohibited Activities</Text>
      <Text style={styles.body}>
        While using the Service, you agree not to: Harass, bully, or defame other users. Use the app
        for unlawful or unauthorized purposes. Impersonate others or misrepresent your affiliation
        with an entity. Interfere with or disrupt the functionality of the Service.
      </Text>

      <Text style={styles.subHeader}>5. Data Use and Privacy</Text>
      <Text style={styles.body}>
        Our use of your personal data is governed by our Privacy Policy. By using the Service, you
        consent to the collection and use of your data as described in the policy.
      </Text>

      <Text style={styles.subHeader}>4. Payment Information </Text>
      <Text style={styles.body}>
        When you purchase a subscription package using one or more of our payment gateway service
        providers, or any other online or mobile payment services provider we may use (including
        through any app stores), the following payment information will be collected: your
        credit/debit card details (number, card expiry date, CVC code) or other bank account details
        along with the date, time and amount of the transaction payment. This payment information is
        stored by our payment processors and associated with a merchant name/ID and location which
        our payment processor gives to us, together with a unique customer ID which we share with
        them but this payment information is never stored or processed by us. Our payment processors
        use this payment information to process and facilitate the payment of your subscription fee
        in order that we may provide you with the service you have requested or to enter into a
        contract with you to access the Platform (in other words to perform the contract). So that
        we know you have paid your subscription fee our payment processors will send us a unique
        transaction ID which we associate with your unique customer ID and which we keep for
        internal accounting purposes because we have a legal obligation to do so. Our payment
        processors may use third party fraud detection software or providers which analyse your
        payment information in order to make automated decisions as to whether or not payment from
        you will be accepted. You have the right to contest any fraud decision made about you and to
        be given more information about why any such decision was made by contacting us. Where you
        pay a third party for your subscription package (e.g. an app store like Apple App Store)
        your payment information is directly collected and controlled by that third party. However,
        we receive invoice receipts from third parties for your subscription purchase and these
        receipts are stored by us as we have a legitimate business interest to keep them for
        internal accounting and tax purposes and to comply with our legal obligation as per any
        applicable laws including any audits, legal accounting purposes because we have a legal
        obligation to do so. Our payment processors may use third party fraud detection software or
        providers which analyse your payment information in order to make automated decisions as to
        whether or not payment from you will be accepted. You have the right to contest any fraud
        decision made about you and to be given more information about why any such decision was
        made by contacting us. Where you pay a third party for your subscription package (e.g. an
        app store like Apple App Store) your payment information is directly collected and
        controlled by that third party. However, we receive invoice receipts from third parties for
        your subscription purchase and these receipts are stored by us as we have a legitimate
        business interest to keep them for internal accounting and tax purposes and to comply with
        our legal obligation as per any applicable laws including any audits, legal proceedings
        and/or investigations. Where our payment processors are providing payment processing
        services to us we put in place appropriate contracts to protect your personal information.
        For the following aspects of the payment processing our payment processor may act as a
        controller of your payment information (identified and listed above): providing (the payment
        processing services to you at your request,):, monitoring, preventing and detecting
        fraudulent payment transactions, complying with legal or regulatory obligations which apply
        to the financial services sector and analysing, developing and improving their products and
        services. Our payment processors have their own privacy policies in place and we recommend
        you read those policies before you provide your payment information. In order to process any
        of your customer support queries related to payment processing, our payment processors give
        us access to the first 6 digits and last 4 digits of your credit/debit card (including any
        updates) so that we can perform the contract with you and provide you with a quick
        resolution of your queries. We also use the first 6 digits of your credit/debit card so
        that, on the basis of our legitimate business interest, we can analyse the most popular card
        types and issuing banks of our customer base to ensure that we are able to improve our user
        experience and provide you better service. Our payment processors will also pass us your
        expiry date after each payment transaction is completed and we will use this to send you an
        email reminder to update your payment information before your card expires as we believe we
        have a legitimate interest to make sure your access to the Platform is not interrupted, you
        can still cancel at any time. However, at no point in time do we have access to or store the
        full credit/debit card number in our systems.
      </Text>

      <Text style={styles.subHeader}>7. Intellectual Property</Text>
      <Text style={styles.body}>
        All trademarks, logos, and proprietary materials on the Service are owned by Film-hook. You
        may not use our intellectual property without prior written consent.
      </Text>

      <Text style={styles.subHeader}>8. Third-Party Services</Text>
      <Text style={styles.body}>
        The Service may include links to third-party websites or services. We are not responsible
        for the content, privacy policies, or practices of third-party providers.
      </Text>

      <Text style={styles.subHeader}>9. Termination of Service</Text>
      <Text style={styles.body}>
        We reserve the right to suspend or terminate your account at any time for violations of
        these Terms. You may also delete your account by following the in-app instructions.
      </Text>

      <Text style={styles.subHeader}>11. Dispute Resolution</Text>
      <Text style={styles.body}>
        Any disputes will be resolved through binding arbitration under the laws of [Your
        Jurisdiction]. You waive your right to a jury trial or to participate in a class-action
        lawsuit.
      </Text>
      <Text style={styles.subHeader}>12. Changes to Terms</Text>
      <Text style={styles.body}>
        We may modify these Terms at any time. Significant changes will be communicated via email or
        in-app notifications. Continued use of the Service after changes constitutes your acceptance
        of the updated Terms.
      </Text>
      <Text style={styles.subHeader}>13. Contact Information</Text>
      <Text style={styles.body}>
        If you have questions about these Terms, please contact us at: Email:
        support@film-hookmediaapps.com Address: Film-hook Media Apps Pvt Ltd, Bengaluru, Karnataka,
        India
      </Text>
      <Text style={styles.subHeader}>14. Miscellaneous</Text>
      <Text style={styles.text}>
        These Terms constitute the entire agreement between you and Film-hook regarding your use of
        the Service. If any provision of these Terms is found to be unenforceable, the remaining
        provisions will remain in full force and effect. By using Film-hook, you agree to these
        Terms of Use. If you do not agree, please stop using the app. This document ensures
        compliance with privacy laws (GDPR, CCPA) and includes necessary legal disclaimers. Consider
        consulting a legal professional to confirm alignment with local regulations and specific
        platform requirements
      </Text>
    </ScrollView>
  );
};

export default TermsofUse;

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
  text: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    marginBottom: 25
  }
});
