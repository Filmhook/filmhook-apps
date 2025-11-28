import React, { useEffect, useRef, useState, useCallback, useContext } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { ThemeContext } from '../../../theme/ThemeProvider';

const PromoteAgreement = ({ navigation }) => {
  const [agreed, setAgreed] = useState(false);

  const handleAgree = () => {
    setAgreed(true);
    navigation.navigate('PromoteObjective');
  };

  const { backgroundColor, color } = useContext(ThemeContext);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={[styles.scrollContent, { backgroundColor }]}>
        <Text style={[styles.header, { color }]}>PROMOTION & ADVERTISEMENT AGREEMENT</Text>

        <Text style={[styles.paragraph, { color }]}>
          <Text style={[styles.bold, { color }]}>1. Eligibility</Text>
          {'\n'}
          You must be at least <Text style={styles.bold}>18 years old</Text> to create and run
          promotions on Film-hook Apps.
        </Text>

        <Text style={[styles.paragraph, { color }]}>
          <Text style={[styles.bold, { color }]}>2. Content Policy</Text>
          {'\n'}
          Promotional content must be <Text style={styles.bold}>truthful, non-deceptive</Text>, and
          comply with local laws.{'\n'}
          Prohibited items include illegal products, misleading claims, offensive material, or
          copyright-violating media.
        </Text>

        <Text style={[styles.paragraph, { color }]}>
          <Text style={[styles.bold, { color }]}>3. Budget & Payments</Text>
          {'\n'}
          You are responsible for setting a <Text style={styles.bold}>valid budget</Text> for your
          campaign.{'\n'}
          Film-hook Apps will deduct <Text style={styles.bold}>service charges</Text> before
          releasing performance insights.{'\n'}
          Refunds will only apply if campaigns fail to launch due to system error.
        </Text>

        <Text style={[styles.paragraph, { color }]}>
          <Text style={[styles.bold, { color }]}>4. Targeting & Reach</Text>
          {'\n'}
          Our platform optimizes your promotions to reach the right audience.{'\n'}
          However, <Text style={styles.bold}>reach and engagement are not guaranteed</Text> and may
          vary depending on competition, demand, and ad quality.
        </Text>

        <Text style={[styles.paragraph, { color }]}>
          <Text style={[styles.bold, { color }]}>5. Liability</Text>
          {'\n'}
          You accept full responsibility for the{' '}
          <Text style={styles.bold}>legality and accuracy</Text> of your promotion.{'\n'}
          Film-hook Apps is not liable for disputes, damages, or losses arising from your campaign.
        </Text>

        <Text style={[styles.subHeader, { color }]}>Why Promote with Us?</Text>
        <Text style={[styles.paragraph, { color }]}>
          ✔ <Text style={styles.bold}>Boost Visibility</Text>
          {'\n'} Reach filmmakers, creators, and industry professionals actively searching for
          opportunities.
        </Text>
        <Text style={[styles.paragraph, { color }]}>
          ✔ <Text style={styles.bold}>Targeted Campaigns</Text>
          {'\n'} Choose audience by city, profession, and category for maximum impact.
        </Text>
        <Text style={[styles.paragraph, { color }]}>
          ✔ <Text style={styles.bold}>Transparent Pricing</Text>
          {'\n'} You control your budget with clear insights into performance.
        </Text>

        <Text style={[styles.footerText, { color }]}>
          Drive awareness and growth by promoting with{' '}
          <Text style={styles.bold}>Film-Hook Apps</Text>.{'\n'}
          Start today and connect your brand with the creative community!
        </Text>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor }]}>
        <TouchableOpacity style={styles.button} onPress={handleAgree} disabled={agreed}>
          <Text style={styles.buttonText}>{agreed ? 'Agreed' : 'Agree & Continue'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { padding: 20, paddingBottom: 80 },
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: 'black',
  },
  subHeader: { fontSize: 18, fontWeight: 'bold', marginTop: 15, color: 'gray' },
  paragraph: {
    fontSize: 16,
    marginBottom: 10,
    lineHeight: 24,
    color: 'gray',
    textAlign: 'justify',
  },
  bold: { fontWeight: 'bold', color: 'gray' },
  red: { color: 'red', fontWeight: 'bold' },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 15,
    borderTopWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#00A2E8',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    width: '100%',
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  footerText: { fontSize: 16, marginTop: 15, textAlign: 'center' },
});

export default PromoteAgreement;
