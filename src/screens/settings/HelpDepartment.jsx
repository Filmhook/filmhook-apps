import React, { useContext } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import {
    responsiveFontSize,
    responsiveHeight,
    responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Text, View } from '../../components/themed';
import { ThemeContext } from '../../theme/ThemeProvider';

// ✅ Section Component
const Section = ({ title, children }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

// ✅ Bullet Component (Safe Text Handling)
const Bullet = ({ children }) => (
  <View style={styles.bulletRow}>
    <Text style={styles.bullet}>•</Text>
    <Text style={styles.bulletText}>{children}</Text>
  </View>
);

const HelpDepartment = () => {
  const { backgroundColor } = useContext(ThemeContext);

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* 1 */}
        <Section title="1. Update Your Profile">

          <Bullet>
            <Text>
              <Text style={styles.bold}>Access Settings: </Text>
              Tap your profile picture or the User Menu (usually in the top or bottom corner) and select Settings.
            </Text>
          </Bullet>

          <Bullet>
            <Text>
              <Text style={styles.bold}>Edit Details: </Text>
              Look for "Edit Profile" to update your bio, professional skills (e.g., Actor, Director), or portfolio links.
            </Text>
          </Bullet>

          <Bullet>
            <Text>
              <Text style={styles.bold}>Verification: </Text>
              Ensure your profile is verified to improve your visibility for audition opportunities and networking.
            </Text>
          </Bullet>

        </Section>

        {/* 2 */}
        <Section title="2. Security & Login">

          <Bullet>
            <Text>
              <Text style={styles.bold}>Change Password: </Text>
              Within the Settings menu, look for Security or Account Management. You can typically update your password here by entering your current one followed by a new, strong password.
            </Text>
          </Bullet>

          <Bullet>
            <Text>
              <Text style={styles.bold}>Email & Phone: </Text>
              If you need to change your registered email or phone number, you may need to contact support at support@filmhookapp.com to ensure your account history is recovered correctly.
            </Text>
          </Bullet>

        </Section>

        {/* 3 */}
        <Section title="3. Privacy & Data">

          <Bullet>
            <Text>
              <Text style={styles.bold}>Data Encryption: </Text>
              Film-hook encrypts data in transit and does not share collected data with third parties.
            </Text>
          </Bullet>

          <Bullet>
            <Text>
              <Text style={styles.bold}>Manage Visibility: </Text>
              Check your privacy settings to control who can see your posts, videos, and contact information.
            </Text>
          </Bullet>

        </Section>

        {/* 4 */}
        <Section title="4. Account Deletion">

          <Bullet>
            <Text>
              <Text style={styles.bold}>Process: </Text>
              If you decide to leave, go to Settings  {'>'} Delete Account.
            </Text>
          </Bullet>

          <Bullet>
            <Text>
              <Text style={styles.bold}>Important Note: </Text>
              Deletion is permanent. You will lose access to all your profiles, photos, posts, and any store credits or app achievements.
            </Text>
          </Bullet>

          <Bullet>
            <Text>
              <Text style={styles.bold}>Cancellation: </Text>
              There is often a grace period of a few days. If you log back in during this time, your deletion request will be cancelled.
            </Text>
          </Bullet>

        </Section>

      </ScrollView>
    </View>
  );
};

export default HelpDepartment;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: responsiveWidth(4),
    paddingTop: responsiveHeight(2),
  },

  section: {
    marginBottom: responsiveHeight(2.5),
  },

  sectionTitle: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: '700',
    marginBottom: 10,
  },

  bulletRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },

  bullet: {
    fontSize: 18,
    marginRight: 8,
  },

  bulletText: {
    flex: 1,
    fontSize: responsiveFontSize(1.9),
    lineHeight: 22,
  },

  bold: {
    fontWeight: '700',
  },
});