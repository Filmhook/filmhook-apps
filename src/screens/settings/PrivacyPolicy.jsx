import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Linking,
} from 'react-native';

const PrivacyPolicy = () => {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      
      {/* Title */}
      <Text style={styles.title}>Privacy Policy</Text>

      {/* Intro */}
      <Text style={styles.paragraph}>
        At FilmHook, we value your privacy and are committed to protecting your
        personal information. This Privacy Policy explains how we collect, use,
        and safeguard your data when you use our application.
      </Text>

      {/* Section 1 */}
      <View style={styles.section}>
        <Text style={styles.heading}>Information We Collect</Text>
        <Text style={styles.paragraph}>
          We may collect personal information such as your name, email address,
          phone number, profile details, and usage data to improve our services.
        </Text>
      </View>

      {/* Section 2 */}
      <View style={styles.section}>
        <Text style={styles.heading}>How We Use Your Information</Text>
        <Text style={styles.paragraph}>
          Your information is used to provide and improve our services, enhance
          user experience, ensure platform security, and communicate important
          updates.
        </Text>
      </View>

      {/* Section 3 */}
      <View style={styles.section}>
        <Text style={styles.heading}>Data Sharing</Text>
        <Text style={styles.paragraph}>
          We do not sell or share your personal data with third parties except
          when required by law or to provide essential services.
        </Text>
      </View>

      {/* Section 4 */}
      <View style={styles.section}>
        <Text style={styles.heading}>Data Security</Text>
        <Text style={styles.paragraph}>
          We implement industry-standard security measures to protect your data
          from unauthorized access, alteration, or disclosure.
        </Text>
      </View>

      {/* Section 5 */}
      <View style={styles.section}>
        <Text style={styles.heading}>User Rights</Text>
        <Text style={styles.paragraph}>
          You have the right to access, update, or delete your personal data at
          any time by contacting us through the app.
        </Text>
      </View>

      {/* Section 6 */}
      <View style={styles.section}>
        <Text style={styles.heading}>Children's Privacy</Text>
        <Text style={styles.paragraph}>
          Our platform is not intended for users under 18. We do not knowingly
          collect personal data from children.
        </Text>
      </View>

      {/* Section 7 */}
      <View style={styles.section}>
        <Text style={styles.heading}>Policy Updates</Text>
        <Text style={styles.paragraph}>
          We may update this Privacy Policy from time to time. Continued use of
          the app indicates your acceptance of the updated policy.
        </Text>
      </View>

      {/* External Link */}
      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          Linking.openURL('https://film-hookapps.com/privacy-policy')
        }
      >
        <Text style={styles.buttonText}>View Full Privacy Policy</Text>
      </TouchableOpacity>

      {/* Footer */}
      <Text style={styles.footer}>
        If you have any questions, please contact our support team.
      </Text>

    </ScrollView>
  );
};

export default PrivacyPolicy;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
  },

  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111',
    marginBottom: 10,
  },

  section: {
    marginTop: 18,
  },

  heading: {
    fontSize: 18,
    fontWeight: '600',
    color: '#222',
    marginBottom: 6,
  },

  paragraph: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },

  button: {
    marginTop: 25,
    backgroundColor: '#000',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  buttonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },

  footer: {
    marginTop: 20,
    fontSize: 12,
    color: '#888',
    textAlign: 'center',
  },
});