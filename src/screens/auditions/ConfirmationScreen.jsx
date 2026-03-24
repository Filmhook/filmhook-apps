import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, BackHandler, StyleSheet } from 'react-native';
import { AuditionServices } from '../../../src/hooks/services';
import { Pressable, Text, View } from '../../components/themed';

export default function ConfirmationScreen() {
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const route = useRoute();
  const { id, verificationStatus, userId, isOwner } = route.params;


  // ✅ Intercept Android hardware back button
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        navigation.navigate('MyCompanies');
        return true; // prevents default back behavior
      };

      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
    }, [navigation])
  );

  // ✅ Intercept gesture swipe-back / header back arrow
  useFocusEffect(
    useCallback(() => {
      const unsubscribe = navigation.addListener('beforeRemove', (e) => {
        e.preventDefault(); // block the default pop
        navigation.navigate('MyCompanies');
      });
      return unsubscribe;
    }, [navigation])
  );

  const handleStatusChange = async () => {
    try {
      setLoading(true);
      const res = await AuditionServices.statusChange(userId, id);
      if (res?.status === 1) {
        navigation.navigate('CreateAudition', { id: id, isOwner: isOwner });
      }
    } catch (err) {
      console.error('Failed to change status:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>VERIFICATION STATUS</Text>

      {verificationStatus === 'SUCCESS' ? (
        <>
          <Text style={styles.subtitle}>Form Submitted Successfully & Verified</Text>
          <Text style={styles.para}>
            Congratulations! Thank you for submitting your details and your form has been verified
            successfully. You're all set to begin the journey! Click the button below to 'CONTINUE'
            to post audition requirement details and job listings to your project. Let the casting
            begin!
          </Text>

          {/* Continue Button */}
          <Pressable
            style={[styles.continueBtn]}
            onPress={handleStatusChange}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.btnText}>Continue</Text>
            )}
          </Pressable>
        </>
      ) : verificationStatus === 'PENDING' ? (
        <>
          <Text style={styles.subtitle}>Verification in Under Progress</Text>
          <Text style={styles.para}>
            Thank you for providing your company information. We are checking it for accuracy. This
            verification process may take up to or within 48 hours. Once verified, you will be
            notified, with the 'CONTINUE' button to access will become active, allowing you to post
            job listing to your upcoming or ongoing projects and able to access it successfully and
            continue to use the platform.
          </Text>
        </>
      ) : (
        <>
          <Text style={styles.subtitle}>Verification has been Failed!</Text>
          <Text style={styles.para}>
            We're sorry and unable to verify your submission at this time. Please retry to review
            your details and resubmit, or contact our support team for assistance.
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 24, marginBottom: 20, textAlign: 'center', fontWeight: '700' },
  subtitle: { fontSize: 20, marginBottom: 20, textAlign: 'center' },
  para: { fontSize: 16, marginBottom: 20, },
  continueBtn: {
    backgroundColor: '#19a1f7',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 40,
  },
  btnText: {
    fontWeight: 'bold',
    fontSize: 17,
  },
});
