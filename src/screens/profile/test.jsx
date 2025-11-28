import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import axios from 'axios';

const DeleteUser = () => {
  const [userId, setUserId] = useState();
  const [password, setPassword] = useState('');
  const [bearerToken, setBearerToken] = useState(
    'eyJhbGciOiJIUzUxMiJ9.eyJ1c2VyTmFtZSI6Implc3VyYWozMDQwQGdtYWlsLmNvbSIsInVzZXJUeXBlIjoiSW5kdXN0cnkgVXNlciIsImlhdCI6MTczNTAyMTc1NywiZXhwIjoxNzM1MDIyOTU3fQ.Fe2rApKohHR4LkANMKUW56IJ3tw_VdK8iMrkWWT0QPkskzDwUJv3QTWT9dWTKu4XyaGlcUW3U0MChCFUGklfcg',
  ); // Replace with your actual token

  const deactivateUser = async () => {
    try {
      const url = `https://filmhook.annularprojects.com/filmhook-0.1/user/deactivateUserId?userId=${userId}&password=${password}`;
      const response = await axios.delete(url, {
        headers: {
          Authorization: `Bearer ${bearerToken}`,
        },
      });

      // Check response and display appropriate alert message
      if (response.data.status === 1) {
        Alert.alert('Success', response.data.data); // Show success message
      } else {
        Alert.alert('Error', response.data.data); // Show error message
      }
    } catch (error) {
      if (error.response && error.response.status === 400) {
        // Handle 400 Bad Request and show user the response data
        Alert.alert('Error', error.response.data.data || 'Bad Request');
      } else {
        console.error('Error:', error.message);
        Alert.alert('Error', 'Something went wrong. Please try again later.');
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Deactivate User</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter User ID"
        value={userId}
        onChangeText={text => setUserId(text)}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Enter Password"
        value={password}
        onChangeText={text => setPassword(text)}
        secureTextEntry
      />
      <TouchableOpacity style={styles.button} onPress={deactivateUser}>
        <Text style={styles.buttonText}>Deactivate</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    color: '#333',
  },
  input: {
    width: '100%',
    height: 50,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#fff',
  },
  button: {
    width: '100%',
    height: 50,
    backgroundColor: '#007BFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default DeleteUser;
