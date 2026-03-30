import Feather from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
import React, { useContext } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Text, TouchableOpacity, View } from '../../components/themed';
import { ThemeContext } from '../../theme/ThemeProvider';


// ✅ Move Card OUTSIDE
const Card = ({ title, subtitle, icon, onPress }) => {
  return (
    <TouchableOpacity onPress={onPress} style={styles.card}>
      
      <View style={styles.cardLeft}>

        <View style={styles.iconCircle}>
          <Feather name={icon} size={24} color="#3b82f6" />
        </View>

        <View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>

      </View>

      <Feather name="chevron-right" size={26} color="#9ca3af" />
    </TouchableOpacity>
  );
};


const HelpAndSupport = () => {
  const navigation = useNavigation();
  const { color, backgroundColor } = useContext(ThemeContext);

  return (
    <View style={[styles.container, { backgroundColor }]}>

      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={26} color={color} />
        </Pressable>

        <Text style={styles.headerText}>Help And Support</Text>
      </View>

      {/* Cards */}
      <View style={styles.cardContainer}>

        <Card
          title="Help Department"
          subtitle="FAQs and general help"
          icon="headphones"
          onPress={() => navigation.navigate('Help_Department')}
        />

        <Card
          title="Support Department"
          subtitle="Technical support and assistance"
          icon="message-circle"
         onPress={() => navigation.navigate('Chatbot')}/>

        <Card
          title="Report an Issue"
          subtitle="Let us know about any problem"
          icon="alert-triangle"
          onPress={() => navigation.navigate('ReportMail')}
        />

      </View>

    </View>
  );
};

export default HelpAndSupport;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: responsiveWidth(4),
    paddingTop: responsiveHeight(2),
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: responsiveHeight(2),
  },

  headerText: {
    fontSize: responsiveFontSize(3),
    fontWeight: '700',
  },

  cardContainer: {
    gap: responsiveHeight(2),
  },

  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',

    // backgroundColor: '#fff',
    padding: responsiveWidth(4),
    borderRadius: 16,
    shadowColor: 'red',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
    // elevation:2
  },

  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  
  },

  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#e0ecff',
    justifyContent: 'center',
    alignItems: 'center',
  },

  title: {
    fontSize: responsiveFontSize(2.3),
    fontWeight: '700',
  },

  subtitle: {
    fontSize: responsiveFontSize(1.8),
    marginTop: 2,
  },
});