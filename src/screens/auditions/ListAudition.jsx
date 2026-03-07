import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { StyleSheet } from 'react-native';
import { ScrollView, Text, TouchableOpacity } from '../../components/themed';

const ListAudition = () => {
  const navigate = useNavigation();

  return (
    <ScrollView style={styles.scrollContainer}>
      <Text style={styles.title}>AGREEMENT FOR AUDITIONS</Text>
      <Text style={styles.paragraph}>
        This agreement outlines the terms and conditions for posting Audition and Job recruitment
        advertisements on this platform. By posting any advertisement, the user agrees to the
        following terms:
      </Text>

      <Text style={styles.sectionTitle}>1. Purpose of Posting</Text>
      <Text style={styles.paragraph}>
        This platform is designed to connect actors, models, technicians, and artists with
        legitimate casting professionals, production houses, and recruiters. It enables the
        publication of genuine, location-based audition and job opportunities in the media and
        entertainment industry.
      </Text>

      <Text style={styles.sectionTitle}>2. Accuracy of Information & Content Rights</Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>a)</Text> The user is solely responsible for ensuring
        that all information provided in the advertisement is accurate, truthful, and not
        misleading.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>b)</Text> Any images, videos, or descriptions uploaded
        must be either:
      </Text>
      <Text style={styles.subBullet}>
        <Text style={styles.bulletMarker}>•</Text> Owned by the user/company, or
      </Text>
      <Text style={styles.subBullet}>
        <Text style={styles.bulletMarker}>•</Text> Properly licensed with full rights for
        commercial or public use.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>c)</Text> The platform is{' '}
        <Text style={styles.boldText}>not liable</Text> for any false information or
        unauthorized content posted by the user.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>d)</Text> By publishing an advertisement, the user
        grants the platform non-exclusive rights to display, promote, or archive the content for
        service-related use.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>e)</Text> Misuse of copyrighted material,
        misrepresentation, or use of fake identities will lead to immediate action, penalties, and
        possible legal consequences.
      </Text>

      <Text style={styles.sectionTitle}>3. Posting Fees</Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>a)</Text> Each individual post (audition or job
        listing) requires a fee according to the platform's payscale.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>b)</Text> This allows the post to reach relevant talent
        based on location and skill filters.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>c)</Text> Bulk recruitment needs can be fulfilled using
        an "Add to Cart" system, allowing multiple role-based selections per post.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>d)</Text> Fees are{' '}
        <Text style={styles.boldText}>non-refundable</Text> once the post is approved and
        published, unless canceled by platform administrators due to policy violations.
      </Text>

      <Text style={styles.sectionTitle}>4. Eligibility to Post</Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>a)</Text> Only authorized media professionals or
        industry users within Filmhook platforms, companies, casting agencies, and studios with{' '}
        <Text style={styles.boldText}>verified company accounts</Text> are permitted to
        publish casting or recruitment posts.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>b)</Text> Posting is{' '}
        <Text style={styles.boldText}>not allowed</Text> for public users or unverified users
        without formal media credentials.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>c)</Text> This policy ensures that all advertised
        opportunities are authentic, safe, and trustworthy.
      </Text>

      <Text style={styles.sectionTitle}>5. For Recruiters & Employers</Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>a)</Text> Post single or multi-role job listings with
        targeted reach.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>b)</Text> Access a pool of motivated and talented
        individuals in the creative field.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>c)</Text> Maintain a reliable and professional brand
        presence on the platform.
      </Text>

      <Text style={styles.sectionTitle}>6. For Talented Individuals</Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>a)</Text> Get access to real, verified casting and
        hiring opportunities.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>b)</Text> Apply to roles that match your skill set and
        location preferences.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>c)</Text> Boost visibility in the media industry with
        investment of your talent.
      </Text>

      <Text style={styles.sectionTitle}>7. Prohibited Use & Misconduct</Text>
      <Text>Strictly prohibited actions include:</Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>a)</Text> Posting fake auditions, false job roles, or
        impersonating individuals/companies.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>b)</Text> Using content that is inappropriate, illegal,
        misleading, or unrelated to media recruitment.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>c)</Text> Harvesting or misusing applicant data.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>d)</Text> Posting advertisements to scam, promote
        third-party services, or mislead users.
      </Text>

      <Text style={styles.sectionTitle}>8. Penalties for Misuse</Text>
      <Text>If a user violates this agreement:</Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>a)</Text> The post will be removed immediately.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>b)</Text> The account may be suspended or permanently
        banned.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>c)</Text> A fine of up to{' '}
        <Text style={styles.boldText}>₹5,000</Text> may be levied depending on severity.
      </Text>
      <Text style={styles.bullet}>
        <Text style={styles.bulletMarker}>d)</Text> Legal action may be pursued under applicable
        Indian laws including:
      </Text>
      <Text style={styles.subBullet}>
        <Text style={styles.bulletMarker}>•</Text> Information Technology Act, 2000
      </Text>
      <Text style={styles.subBullet}>
        <Text style={styles.bulletMarker}>•</Text> IPC 417 – Cheating
      </Text>
      <Text style={styles.subBullet}>
        <Text style={styles.bulletMarker}>•</Text> IPC 468 – Forgery for the purpose of cheating
      </Text>
      <Text style={styles.subBullet}>
        <Text style={styles.bulletMarker}>•</Text> IPC 420 – Fraud and dishonesty
      </Text>

      <Text style={styles.sectionTitle}>9. Pledge & Declaration of Authenticity</Text>
      <Text style={styles.paragraph}>
        By submitting a post:{'\n'}
        {'\n'}
        The user affirms that{' '}
        <Text style={styles.boldText}>all information provided is true</Text>, the content is
        lawful and original or properly licensed, and the advertisement is intended solely for
        <Text style={styles.boldText}> genuine hiring or casting purposes</Text>.
      </Text>
      <Text style={styles.paragraph}>
        The posting account is <Text style={styles.boldText}>verified</Text>
        and represents an actual company or authorized media recruiter.
      </Text>
      <Text style={styles.paragraph}>
        The user pledges to{' '}
        <Text style={styles.boldText}>maintain professional standards</Text>, safeguard the
        interests of applicants, and use the platform ethically.
      </Text>

      <Text style={styles.sectionTitle}>10. Agreement Confirmation</Text>
      <Text style={styles.paragraph}>
        By submitting or publishing any advertisement, the user agrees to all the terms stated in
        this agreement and <Text style={styles.boldText}>accepts responsibility</Text> for
        the content they provide.
      </Text>
      <Text style={styles.paragraph}>
        <Text style={styles.boldText}>
          As a user, I do agree to all the terms stated in this agreement and accept responsibility
          for the content I provide.
        </Text>
      </Text>

      <TouchableOpacity
        onPress={() => navigate.navigate('MyCompanies')}
        style={styles.continueButton}
      >
        <Text style={styles.continueButtonText}>Agree and Continue</Text>
      </TouchableOpacity>
    </ScrollView>

  );
};

const styles = StyleSheet.create({

  subBullet: {
    marginBottom: 4,
    marginLeft: 28,
    lineHeight: 22,
    fontStyle: 'italic',

  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  title: {
    fontWeight: 'bold',
    fontSize: 20,
    marginBottom: 20,

  },
  sectionTitle: {
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 10,

  },
  paragraph: {
    marginBottom: 16,

  },
  bullet: {
    marginBottom: 8,
  },
  bulletMarker: {
    fontWeight: 'bold',
  },

  boldText: {
    fontWeight: 'bold',
  },
  continueButton: {
    width: '100%',
    backgroundColor: '#00a2e8',
    padding: 12,
    borderRadius: 7,
    marginBottom: 25,
    marginTop: 25,
  },
  continueButtonText: {
    color: "white",
    fontSize: 20,
    textTransform: 'uppercase',
    textAlign: 'center',
    fontWeight: 'bold',
  },
});

export default ListAudition;
