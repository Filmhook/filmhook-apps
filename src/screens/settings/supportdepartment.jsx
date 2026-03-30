import React, { useState } from 'react';
import {
    LayoutAnimation,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    UIManager,
    View,
} from 'react-native';

// Enable animation (Android fix)
if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental &&
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const faqData = [
  {
    question: 'What is Film-hook and how does it work?',
    answer:
      'Film-hook is a niche social media platform designed to connect film industry professionals including actors, directors, technicians, and vendors allowing them to network and showcase their skills.',
  },
  {
    question: 'How can I find audition opportunities on the app?',
    answer:
      'The platform provides verified profiles and listings for audition opportunities specifically for aspiring artists to help them get into the industry faster.',
  },
  {
    question: 'Is Film-hook available for both Android and iOS?',
    answer:
      'Yes, the app is designed to work on both Play Store and App Store platforms to ensure connectivity from anywhere.',
  },
  {
    question: 'Can I buy film equipment or cosmetics through the app?',
    answer:
      'Yes, Film-hook serves as a trusted marketplace where users can purchase shooting equipment and cosmetics required for film production.',
  },
  {
    question: 'How does Film-hook help with project management?',
    answer:
      'The app serves as a comprehensive tool not just for networking, but also for managing film projects and discovering new creative talents.',
  },
  {
    question: 'What kind of content can I find in the catalog?',
    answer:
      'Users can consult a detailed catalog of films, series, and web series, including information on release years and directors.',
  },
  {
    question: 'Is my data safe on the Film-hook app?',
    answer:
      'According to current developer declarations, the app encrypts data in transit and does not share collected data with third parties.',
  },
  {
    question: 'How can I contact support for technical issues?',
    answer:
      'You can reach out to their support team via email at support@filmhookapp.com or through their official social media channels.',
  },
];

const FAQScreen = () => {
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleItem = (index) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Film-hook Mediaapps Pvt Ltd FAQ</Text>

      {faqData.map((item, index) => (
        <View key={index} style={styles.card}>
          <TouchableOpacity
            onPress={() => toggleItem(index)}
            style={styles.questionRow}
          >
            <Text style={styles.question}>{item.question}</Text>
            <Text style={styles.icon}>
              {activeIndex === index ? '-' : '+'}
            </Text>
          </TouchableOpacity>

          {activeIndex === index && (
            <Text style={styles.answer}>{item.answer}</Text>
          )}
        </View>
      ))}
    </ScrollView>
  );
};

export default FAQScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8FA',
    padding: 15,
  },

  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 15,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 10,
    padding: 15,
    elevation: 3,
  },

  questionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  question: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },

  icon: {
    fontSize: 22,
    fontWeight: '700',
    marginLeft: 10,
  },

  answer: {
    marginTop: 10,
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
});