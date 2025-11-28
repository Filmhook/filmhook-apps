import { ScrollView, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const ListAudition = () => {
  const navigate = useNavigation();

  return (
    <ScrollView style={{ flexGrow: 1, paddingHorizontal: 16, paddingVertical: 18 }}>
      <Text style={{ fontWeight: 'bold', fontSize: 20, marginBottom: 20, color: 'black' }}>
        AGREEMENT FOR AUDITIONS
      </Text>
      <Text style={{ marginBottom: 16, color: 'black' }}>
        This agreement outlines the terms and conditions for posting Audition and Job recruitment
        advertisements on this platform. By posting any advertisement, the user agrees to the
        following terms:
      </Text>

      <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 10, color: 'black' }}>
        1. Purpose of Posting
      </Text>
      <Text style={styles.p}>
        This platform is designed to connect actors, models, technicians, and artists with
        legitimate casting professionals, production houses, and recruiters. It enables the
        publication of genuine, location-based audition and job opportunities in the media and
        entertainment industry.
      </Text>

      <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 10, color: 'black' }}>
        2. Accuracy of Information & Content Rights
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>a)</Text> The user is solely responsible for ensuring
        that all information provided in the advertisement is accurate, truthful, and not
        misleading.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>b)</Text> Any images, videos, or descriptions uploaded
        must be either:
      </Text>
      <Text style={styles.subBullet}>
        <Text style={{ fontWeight: 'bold' }}>•</Text> Owned by the user/company, or
      </Text>
      <Text style={styles.subBullet}>
        <Text style={{ fontWeight: 'bold' }}>•</Text> Properly licensed with full rights for
        commercial or public use.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>c)</Text> The platform is{' '}
        <Text style={{ fontWeight: 'bold' }}>not liable</Text> for any false information or
        unauthorized content posted by the user.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>d)</Text> By publishing an advertisement, the user
        grants the platform non-exclusive rights to display, promote, or archive the content for
        service-related use.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>e)</Text> Misuse of copyrighted material,
        misrepresentation, or use of fake identities will lead to immediate action, penalties, and
        possible legal consequences.
      </Text>

      <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 10, color: 'black' }}>
        3. Posting Fees
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>a)</Text> Each individual post (audition or job
        listing) requires a fee according to the platform's payscale.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>b)</Text> This allows the post to reach relevant talent
        based on location and skill filters.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>c)</Text> Bulk recruitment needs can be fulfilled using
        an “Add to Cart” system, allowing multiple role-based selections per post.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>d)</Text> Fees are{' '}
        <Text style={{ fontWeight: 'bold' }}>non-refundable</Text> once the post is approved and
        published, unless canceled by platform administrators due to policy violations.
      </Text>

      <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 10, color: 'black' }}>
        4. Eligibility to Post
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>a)</Text> Only authorized media professionals or
        industry users within Filmhook platforms, companies, casting agencies, and studios with{' '}
        <Text style={{ fontWeight: 'bold' }}>verified company accounts</Text> are permitted to
        publish casting or recruitment posts.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>b)</Text> Posting is{' '}
        <Text style={{ fontWeight: 'bold' }}>not allowed</Text> for public users or unverified users
        without formal media credentials.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>c)</Text> This policy ensures that all advertised
        opportunities are authentic, safe, and trustworthy.
      </Text>

      <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 10, color: 'black' }}>
        5. For Recruiters & Employers
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>a)</Text> Post single or multi-role job listings with
        targeted reach.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>b)</Text> Access a pool of motivated and talented
        individuals in the creative field.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>c)</Text> Maintain a reliable and professional brand
        presence on the platform.
      </Text>

      <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 10, color: 'black' }}>
        6. For Talented Individuals
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>a)</Text> Get access to real, verified casting and
        hiring opportunities.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>b)</Text> Apply to roles that match your skill set and
        location preferences.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>c)</Text> Boost visibility in the media industry with
        investment of your talent.
      </Text>

      <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 10, color: 'black' }}>
        7. Prohibited Use & Misconduct
      </Text>
      <Text>Strictly prohibited actions include:</Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>a)</Text> Posting fake auditions, false job roles, or
        impersonating individuals/companies.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>b)</Text> Using content that is inappropriate, illegal,
        misleading, or unrelated to media recruitment.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>c)</Text> Harvesting or misusing applicant data.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>d)</Text> Posting advertisements to scam, promote
        third-party services, or mislead users.
      </Text>

      <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 10, color: 'black' }}>
        8. Penalties for Misuse
      </Text>
      <Text>If a user violates this agreement:</Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>a)</Text> The post will be removed immediately.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>b)</Text> The account may be suspended or permanently
        banned.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>c)</Text> A fine of up to{' '}
        <Text style={{ fontWeight: 'bold' }}>₹5,000</Text> may be levied depending on severity.
      </Text>
      <Text style={styles.bullet}>
        <Text style={{ fontWeight: 'bold' }}>d)</Text> Legal action may be pursued under applicable
        Indian laws including:
      </Text>
      <Text style={styles.subBullet}>
        <Text style={{ fontWeight: 'bold' }}>•</Text> Information Technology Act, 2000
      </Text>
      <Text style={styles.subBullet}>
        <Text style={{ fontWeight: 'bold' }}>•</Text> IPC 417 – Cheating
      </Text>
      <Text style={styles.subBullet}>
        <Text style={{ fontWeight: 'bold' }}>•</Text> IPC 468 – Forgery for the purpose of cheating
      </Text>
      <Text style={styles.subBullet}>
        <Text style={{ fontWeight: 'bold' }}>•</Text> IPC 420 – Fraud and dishonesty
      </Text>

      <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 10, color: 'black' }}>
        9. Pledge & Declaration of Authenticity
      </Text>
      <Text style={styles.p}>
        By submitting a post:{'\n'}
        {'\n'}
        The user affirms that{' '}
        <Text style={{ fontWeight: 'bold' }}>all information provided is true</Text>, the content is
        lawful and original or properly licensed, and the advertisement is intended solely for
        <Text style={{ fontWeight: 'bold' }}> genuine hiring or casting purposes</Text>.
      </Text>
      <Text style={styles.p}>
        The posting account is <Text style={{ fontWeight: 'bold' }}>verified</Text>
        and represents an actual company or authorized media recruiter.
      </Text>
      <Text style={styles.p}>
        The user pledges to{' '}
        <Text style={{ fontWeight: 'bold' }}>maintain professional standards</Text>, safeguard the
        interests of applicants, and use the platform ethically.
      </Text>

      <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 10, color: 'black' }}>
        10. Agreement Confirmation
      </Text>
      <Text style={styles.p}>
        By submitting or publishing any advertisement, the user agrees to all the terms stated in
        this agreement and <Text style={{ fontWeight: 'bold' }}>accepts responsibility</Text> for
        the content they provide.
      </Text>
      <Text style={styles.p}>
        <Text style={{ fontWeight: 'bold' }}>
          As a user, I do agree to all the terms stated in this agreement and accept responsibility
          for the content I provide.
        </Text>
      </Text>

      <TouchableOpacity
        onPress={() => navigate.navigate('MyCompanies')}
        style={{
          width: '100%',
          backgroundColor: '#00a2e8',
          padding: 12,
          borderRadius: 7,
          marginBottom: 25,
          marginTop: 25,
        }}
      >
        <Text
          style={{
            color: 'white',
            fontSize: 20,
            textTransform: 'uppercase',
            textAlign: 'center',
            fontWeight: 'bold',
          }}
        >
          Agree and Continue
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  p: {
    marginBottom: 16,
    lineHeight: 22,
    color: 'black',
  },
  bullet: {
    marginBottom: 8,
    lineHeight: 22,
    marginLeft: 8,
    color: 'black',
  },
  subBullet: {
    marginBottom: 4,
    marginLeft: 28,
    lineHeight: 22,
    fontStyle: 'italic',
    color: 'black',
  },
});

export default ListAudition;
