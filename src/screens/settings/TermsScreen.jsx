import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Linking,
  StyleSheet,
} from 'react-native';

const TermsScreen = () => {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      
      {/* Header */}
      <Text style={styles.title}>Terms & Policies</Text>

      {/* Intro */}
      <Text style={styles.paragraph}>
        Welcome to FilmHook. By accessing or using our platform, you agree to
        comply with and be bound by the following terms and policies. Please
        read them carefully before using our services.
      </Text>

      {/* Section */}
      <View style={styles.section}>
        <Text style={styles.heading}>User Eligibility</Text>
        <Text style={styles.paragraph}>
          You must be at least 18 years old to use this platform. By registering,
          you confirm that all information provided is accurate and up to date.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.heading}>Account Responsibility</Text>
        <Text style={styles.paragraph}>
          You are responsible for maintaining the confidentiality of your
          account and all activities that occur under it.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.heading}>Platform Usage</Text>
        <Text style={styles.paragraph}>
          Users agree not to post harmful, abusive, or illegal content, violate
          intellectual property rights, or misuse the platform for fraudulent
          activities.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.heading}>Content Ownership</Text>
        <Text style={styles.paragraph}>
          Users retain ownership of their uploaded content. However, by uploading,
          you grant FilmHook permission to display and distribute content within
          the app.
        </Text>
      </View>

      {/* Child Safety */}
      <View style={styles.section}>
        <Text style={styles.heading}>Child Safety Policy</Text>
        <Text style={styles.paragraph}>
          FilmHook is committed to ensuring a safe environment for all users.
          We strictly prohibit any form of child exploitation, abuse, or
          inappropriate content involving minors.
        </Text>
        <Text style={styles.paragraph}>
          Any violation will result in immediate action including account
          suspension and reporting to relevant authorities.
        </Text>
      </View>

      {/* Privacy */}
      <View style={styles.section}>
        <Text style={styles.heading}>Privacy Policy</Text>
        <Text style={styles.paragraph}>
          We collect basic user information and usage data to improve our
          services. Your data is securely stored and never shared without
          consent unless required by law.
        </Text>
      </View>

      {/* Button */}
      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          Linking.openURL('https://film-hookapps.com/terms-and-conditions')
        }
      >
        <Text style={styles.buttonText}>View Full Policy</Text>
      </TouchableOpacity>

      {/* Footer */}
      <Text style={styles.footer}>
        By continuing to use FilmHook, you agree to these terms and policies.
      </Text>

    </ScrollView>
  );
};

export default TermsScreen;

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