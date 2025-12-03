import React, { useEffect, useRef, useState, useCallback, useContext } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import StepIndicator from 'react-native-step-indicator';
import { useDispatch, useSelector } from 'react-redux';
import { nextStep, setStep } from '../../state/redux/stepSlice'; // adjust path
import { Dimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ThemeContext } from '../../theme/ThemeProvider';
const labels = [
  'Agree',
  'Shooting Property',
  'Indoor/Outdoor',
  'Select City',
  'Upload Images',
  'Write Description',
  'Set Pricing',
  'Choose Schedule',
  'Confirm Dates',
  'Add Equipment',
  'Review',
  'Preview',
  'Post',
  'Done',
];
const screenWidth = Dimensions.get('window').width;
const STEP_WIDTH = 100; // Approximate width per step (adjust as needed)

const StepItem = ({ label, index, isCurrent, isFinished, isLast }) => {
  return (
    <TouchableOpacity style={styles.stepItem}>
      <View style={styles.stepWrapper}>
        <View
          style={[
            styles.circle,
            isFinished && styles.finishedCircle,
            isCurrent && styles.currentCircle,
          ]}
        >
          <Text style={styles.circleText}>{isFinished ? '✓' : index + 1}</Text>
        </View>
      </View>
      <Text numberOfLines={2} style={[styles.label, isCurrent && styles.currentLabel]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const ShootingLocationAgreement = ({ navigation }) => {
  const [agreed, setAgreed] = useState(false);
  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector(state => state.step.currentStep);

  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(0)); // Reset step to 0 when this screen comes into focus
      setAgreed(false); // Optional: reset agreement if needed
    }, [dispatch]),
  );

  useEffect(() => {
    if (flatListRef.current) {
      flatListRef.current.scrollToIndex({
        index: currentStep,
        animated: true,
        viewPosition: 0.5,
      });
    }
  }, [currentStep]);

  const handleAgree = () => {
    setAgreed(true);
    dispatch(nextStep()); // go to next step
    navigation.navigate('Shootinglocatiopostnew');
  };

  const handleStepPress = index => {
    dispatch(setStep(index));
  };

  const { backgroundColor, color } = useContext(ThemeContext);

  return (
    <View style={styles.container}>
      {/* <View style={{ backgroundColor: '#f8f8f8', paddingVertical: 10 }}>
        <FlatList
          ref={flatListRef}
          horizontal
          data={labels}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item, index }) => (
            <StepItem
              label={item}
              index={index}
              isCurrent={index === currentStep}
              isFinished={index === 0 ? agreed : index < currentStep}
              isLast={index === labels.length - 1}
              onPress={handleStepPress}
            />
          )}
          showsHorizontalScrollIndicator={false}
          getItemLayout={(_, index) => ({
            length: STEP_WIDTH,
            offset: STEP_WIDTH * index,
            index,
          })}
          initialScrollIndex={currentStep}
          contentContainerStyle={{ paddingHorizontal: screenWidth / 2 - STEP_WIDTH / 2 }}
        />
      </View> */}

      <ScrollView contentContainerStyle={[styles.scrollContent, { backgroundColor }]}>
        <Text style={[styles.header, { color }]}>AGREEMENT FOR SHOOTING LOCATION</Text>

        <Text style={[styles.paragraph, { color }]}>
          <Text style={[styles.bold, { color }]}>1. Age Requirement</Text>
          {'\n'}
          You must be at least <Text style={[styles.bold, { color }]}>18 years old</Text> to post
          shooting properties on the Film-hook Apps Shooting Location Platform.
        </Text>

        <Text style={[styles.paragraph, { color }]}>
          <Text style={[styles.bold, { color }]}>2. Accuracy of Information & Content Rights</Text>
          {'\n'}
          All information provided about the property must be{' '}
          <Text style={[styles.bold, { color }]}>accurate and truthful</Text>.{'\n'}
          Any photos or videos uploaded must be{' '}
          <Text style={[styles.bold, { color }]}>royalty-free</Text> and suitable for advertisement
          purposes.{'\n'}
          You must provide <Text style={[styles.bold, { color }]}>valid property details</Text>,
          including an Email ID for verification.{'\n'}
          Film-hook Apps reserves the right to conduct{' '}
          <Text style={[styles.bold, { color }]}>criminal and background checks</Text> and remove
          suspicious listings.
        </Text>

        <Text style={[styles.paragraph, { color }]}>
          <Text style={[styles.bold, { color }]}>3. Platform Fees & Earnings</Text>
          {'\n'}
          Film-hook Apps helps property owners earn by listing their shooting locations.{'\n'}A
          standard platform fee is charged to maintain the service.{'\n'}
          You will earn <Text style={[styles.bold, { color }]}>80% to 85%</Text> of the booking fee.
          {'\n'}
          If you exchange contact information with a client before booking through the platform and
          the payment is not processed via Film-hook Apps, -{' '}
          <Text style={styles.red}> you will be liable to pay a 40% fine </Text>
          of the fair property listing value or risk suspension—even if the booking is later
          cancelled.
        </Text>

        <Text style={[styles.paragraph, { color }]}>
          <Text style={[styles.bold, { color }]}>4. Dispute & Refund Policy</Text>
          {'\n'}
          If you fail to provide{' '}
          <Text style={[styles.bold, { color }]}>reasonably satisfactory services</Text>, you agree
          to refund all fees received or compensate the customer in case of a dispute.
        </Text>

        <Text style={[styles.paragraph, { color }]}>
          <Text style={[styles.bold, { color }]}>5. Independent User Agreement</Text>
          {'\n'}
          You are <Text style={[styles.bold, { color }]}>not an employee</Text> of Film-hook Apps
          but an independent user.{'\n'}
          In the event of an{' '}
          <Text style={[styles.bold, { color }]}>
            emergency, legal violations, or breach of local laws
          </Text>
          , you accept full responsibility.{'\n'}
          Film-hook Apps helps minimize fraudulent activities and manages property schedules.{'\n'}
          Any damages incurred during a paid booking must be settled directly between the property
          owner and the client.
        </Text>

        <Text style={[styles.paragraph, { color }]}>
          <Text style={[styles.bold, { color }]}>Why List Your Location with Us?</Text>
        </Text>
        <Text style={[styles.paragraph, { color }]}>
          ✔ <Text style={[styles.bold, { color }]}>Increase Visibility</Text>
          {'\n'} Get discovered by filmmakers, photographers, and production houses.
        </Text>
        <Text style={[styles.paragraph, { color }]}>
          ✔ <Text style={[styles.bold, { color }]}>Earn with Ease</Text>
          {'\n'}Turn your property into a revenue-generating asset.
        </Text>
        <Text style={[styles.paragraph, { color }]}>
          ✔ <Text style={[styles.bold, { color }]}>Secure & Transparent</Text>
          {'\n'} We handle bookings professionally, with a simple 15% commission per successful
          transaction.
        </Text>

        <Text style={[styles.subHeader, { color }]}>How It Works:</Text>
        <Text style={[styles.paragraph, { color }]}>
          1️⃣ <Text style={[styles.bold, { color }]}>List Your Location</Text>
          {'\n'}Share details, upload high-quality images, and set your availability.
        </Text>
        <Text style={[styles.paragraph, { color }]}>
          2️⃣ <Text style={[styles.bold, { color }]}>Connect with Clients</Text>
          {'\n'}Our platform helps professionals find and book your space.
        </Text>
        <Text style={[styles.paragraph, { color }]}>
          3️⃣ <Text style={[styles.bold, { color }]}>Get Paid Securely</Text>
          {'\n'}Once a booking is completed, receive your earnings hassle-free.
        </Text>

        <Text style={[styles.footerText, { color }]}>
          Your space has the potential to bring creative visions to life.{' '}
          <Text style={[styles.bold, { color }]}>Join Film-Hook Apps today</Text> and make your
          location a part of cinematic storytelling!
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
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 80,
  },
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: 'black',
  },
  subHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 15,
    color: 'gray',
  },
  paragraph: {
    fontSize: 16,
    marginBottom: 10,
    lineHeight: 24,
    color: 'gray',
    textAlign: 'justify',
  },
  bold: {
    fontWeight: 'bold',
    color: 'gray',
  },
  red: {
    color: 'red',
    fontWeight: 'bold',
  },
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
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    backgroundColor: '#aaa',
  },
  footerText: {
    fontSize: 16,
    marginTop: 15,
    textAlign: 'center',
  },
  stepItem: {
    width: STEP_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  circle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#aaa',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  finishedCircle: {
    backgroundColor: '#00A2E8',
    borderColor: 'black',
  },
  currentCircle: {
    borderColor: '#00A2E8',
    borderWidth: 3,
  },
  circleText: {
    color: '#000',
    fontWeight: 'bold',
  },
  label: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 4,
  },
  currentLabel: {
    color: '#00A2E8',
    fontWeight: 'bold',
  },
});

export default ShootingLocationAgreement;
