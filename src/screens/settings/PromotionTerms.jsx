import React, { useContext } from 'react';
import { TouchableOpacity } from 'react-native';
import { ScrollView, Text, StyleSheet, Linking } from 'react-native';
import { responsiveHeight } from 'react-native-responsive-dimensions';
import { ThemeContext } from '../../theme/ThemeProvider';

const PromotionTerms = () => {
  const { backgroundColor, color } = useContext(ThemeContext);
  const openEmail = email => {
    Linking.openURL(`mailto:${email}`).catch(err =>
      console.error('Failed to open email client:', err),
    );
  };
  return (
    <ScrollView style={[styles.container, { backgroundColor }]}>
      <Text style={[styles.header, { color: color }]}>Promotion Terms and Conditions</Text>
      <Text style={{ marginBottom: responsiveHeight(2), color: color }}>
        Last Update: [18-11-2024]
      </Text>
      <Text style={[styles.body, { color: color }]}>
        Welcome to Film-hook! We’re glad to offer promotional services that allow users to increase
        the visibility of their content. Please read these Terms and Conditions carefully before
        using our promotion services. By using promotions, you agree to these Terms and Conditions,
        along with our main Terms of Service and Privacy Policy.
      </Text>
      <Text style={[styles.subHeader, { color: color }]}>1. Eligibility</Text>
      <Text style={[styles.body, { color: color }]}>
        Promotions are available only to users who have verified accounts and are at least 18 years
        old or have parental consent, where required by law. Your account must comply with our
        community guidelines, and you must not have any restrictions or suspensions on your account.
      </Text>

      <Text style={[styles.subHeader, { color: color }]}>2. Promotional Content</Text>
      <Text style={[styles.body, { color: color }]}>
        Content promoted must follow our platform’s content guidelines. This means it cannot contain
        hate speech, harassment, explicit content, violence, or any illegal activities. Misleading,
        false, or deceptive content is strictly prohibited. We reserve the right to review and
        approve or reject any content submitted for promotion.
      </Text>

      <Text style={[styles.subHeader, { color: color }]}>3. Fees and Payment</Text>
      <Text style={[styles.body, { color: color }]}>
        All fees for promotions are displayed at the time of purchase and must be paid upfront. By
        purchasing a promotion, you authorize us to charge your payment method for the agreed
        amount. All sales are final. We do not offer refunds for promotions except in cases of error
        or technical issues on our end.
      </Text>

      <Text style={[styles.subHeader, { color: color }]}>4. Prohibited Actions</Text>
      <Text style={[styles.body, { color: color }]}>
        Users may not use promotions to engage in spamming, phishing, impersonation, or any
        fraudulent activities. Promotion of unauthorized third-party services (such as sales of
        followers or likes) is strictly prohibited. You are not allowed to resell or sublicense our
        promotion services to other users or third parties.
      </Text>

      <Text style={[styles.subHeader, { color: color }]}>5. User Responsibilities</Text>
      <Text style={[styles.body, { color: color }]}>
        You are responsible for ensuring your promotional content is accurate and complies with all
        applicable laws and regulations. Any disputes arising from your promotional content are your
        responsibility, and you agree to indemnify and hold harmless Film-hook from any claims
        resulting from your promoted content.
      </Text>

      <Text style={[styles.subHeader, { color: color }]}>6. Rights and Permissions</Text>
      <Text style={[styles.body, { color: color }]}>
        By using our promotion services, you grant us a non-exclusive, royalty-free, worldwide
        license to use, modify, reproduce, and display your promotional content within our platform
        and for marketing purposes related to the promotion.
      </Text>

      <Text style={[styles.subHeader, { color: color }]}>7. Termination and Suspension</Text>
      <Text style={[styles.body, { color: color }]}>
        We reserve the right to suspend or terminate your use of the promotion services if you
        violate these Terms and Conditions or our community guidelines. If your account is suspended
        or banned, you will lose access to any active promotions without a refund.
      </Text>

      <Text style={[styles.subHeader, { color: color }]}>8. Disclaimer of Warranties</Text>
      <Text style={[styles.body, { color: color }]}>
        We make no guarantees regarding the performance of promotions, including increased views,
        likes, followers, or other engagement metrics. All promotions are provided “as-is” without
        warranties of any kind, express or implied.
      </Text>

      <Text style={[styles.subHeader, { color: color }]}>9. Limitation of Liability</Text>
      <Text style={[styles.body, { color: color }]}>
        Under no circumstances shall Film-hook be liable for any direct, indirect, incidental,
        special, or consequential damages arising out of or in connection with your use of promotion
        services.
      </Text>

      <Text style={[styles.subHeader, { color: color }]}>10. Changes to Terms</Text>
      <Text style={[styles.paragraph, { color: color, }]}>
        We reserve the right to modify or update these Promotion Terms and Conditions at any time.
        Notice of any changes will be provided to users, and continued use of promotion services
        constitutes acceptance of the new terms. Contact Us If you have any questions or need
        further clarification regarding these Terms and Conditions, please contact our support team
        at:{' '}
        <TouchableOpacity onPress={() => openEmail('support@film-hookmediaapps.com')}>
          <Text style={styles.emailText}>support@film-hookmediaapps.com</Text>
        </TouchableOpacity>
      </Text>
    </ScrollView>
  );
};

export default PromotionTerms;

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
    textAlign: 'center',
    color: 'black',
  },

  subHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'black',
    marginTop: 20,
    marginBottom: 5,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
  },
  paragraph: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 25
  },
  emailText: {
    color: 'lightblue'
  }
});
