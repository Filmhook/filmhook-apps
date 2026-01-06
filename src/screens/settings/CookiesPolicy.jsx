import React from 'react';
import { StyleSheet } from 'react-native';
import { responsiveHeight } from 'react-native-responsive-dimensions';
import { ScrollView, Text } from '../../components/themed';

const CookiesPolicy = () => {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Cookies Policy</Text>
      <Text style={{ marginBottom: responsiveHeight(2) }}>Last Update['18-11-2024']</Text>
      <Text style={styles.body}>
        Film-hook Media Apps Pvt Ltd ("we," "our," or "us") uses cookies and similar technologies to
        enhance your experience on our app, improve our services, and ensure your data is handled
        responsibly. This Cookies Policy explains how we use cookies and your choices regarding
        them.Film-hook Media Apps Pvt Ltd ("we," "our," or "us") uses cookies and similar
        technologies to enhance your experience on our app, improve our services, and ensure your
        data is handled responsibly. This Cookies Policy explains how we use cookies and your
        choices regarding them.
      </Text>

      <Text style={styles.subHeader}>1. What Are Cookies?</Text>
      <Text style={styles.body}>
        Cookies are small text files stored on your device (computer, smartphone, or tablet) when
        you visit our app or use our services. They help us remember your preferences, enhance
        functionality, and collect analytics.
      </Text>

      <Text style={styles.subHeader}>2. Types of Cookies We Use</Text>
      <Text style={styles.body}>
        We use the following types of cookies: Essential Cookies: These cookies are necessary for
        the basic functioning of our app. Without them, certain features may not work. Performance
        Cookies: These cookies help us understand how users interact with our app by collecting
        anonymous usage data. This information is used to improve app functionality and performance.
        Functional Cookies: These cookies remember your preferences, such as language settings, to
        enhance your experience. Advertising Cookies: These cookies are used to show relevant ads
        based on your interests and app usage patterns.
      </Text>

      <Text style={styles.subHeader}>3. Why We Use Cookies</Text>
      <Text style={styles.body}>
        We use cookies to: Provide a smooth and personalized user experience. Understand and improve
        how our app is used. Remember your preferences and settings. Deliver targeted advertisements
        and promotions.
      </Text>

      <Text style={styles.subHeader}>4. Managing Cookies</Text>
      <Text style={styles.body}>
        You have control over how cookies are used. You can: Accept or decline cookies when prompted
        by the cookie banner. Adjust your device or browser settings to manage cookies. Delete
        cookies stored on your device. Please note that disabling certain cookies may limit the
        functionality of our app.
      </Text>

      <Text style={styles.subHeader}>5. Third-Party Cookies</Text>
      <Text style={styles.body}>
        We may allow third-party service providers to place cookies on your device for analytics,
        advertising, and other purposes. These providers include analytics platforms, ad networks,
        and social media platforms.
      </Text>

      <Text style={styles.subHeader}>6. Data Collection and Privacy</Text>
      <Text style={styles.body}>
        The use of cookies may involve the collection of personal data. For detailed information on
        how we collect, store, and use your data, please refer to our Privacy Policy.
      </Text>

      <Text style={styles.subHeader}>7. Updates to This Policy</Text>
      <Text style={styles.body}>
        We may update this Cookies Policy from time to time. Any changes will be posted here with an
        updated revision date. We encourage you to review this policy regularly.
      </Text>

      <Text style={styles.subHeader}>8. Contact Us</Text>
      <Text style={styles.paraText}>
        If you have any questions or concerns about our Cookies Policy, you can contact us at:
        Email: support@film-hookmediaapps.com Address: Film-hook Media Apps Pvt Ltd, Bengaluru,
        Karnataka, India Acceptance of Cookies Policy By using our app, you agree to the use of
        cookies in accordance with this policy. If you do not agree, please adjust your cookie
        preferences or stop using the app. This policy is compliant with major privacy laws,
        including the GDPR (General Data Protection Regulation) and CCPA (California Consumer
        Privacy Act). Ensure you provide a way for users to accept or reject cookies through a
        banner or settings menu when the app starts.
      </Text>
    </ScrollView>
  );
};

export default CookiesPolicy;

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
  paraText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    marginBottom: 25
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    marginBottom: 10,
  },
});
