import React, { useState } from 'react';
import { View, TextInput, Button, StyleSheet } from 'react-native';
import StepHeader from './StepHeader';

export default function CompanyRegisterFormTwo({ route, navigation }) {
  const { name, email } = route.params;
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = () => {
    navigation.navigate('ConfirmationScreen', { name, email, address, phone });
  };

  return (
    <View style={styles.container}>
      <StepHeader currentStep={2} />
      {/* The rest of your form */}
      <TextInput
        style={styles.input}
        placeholder="Address"
        value={address}
        onChangeText={setAddress}
      />
      <TextInput
        style={styles.input}
        placeholder="Phone"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      <Button title="Submit" onPress={handleSubmit} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 10,
    marginLeft: 20,
    marginRight: 20,
    padding: 10,
    marginTop: 10,
  },
});
