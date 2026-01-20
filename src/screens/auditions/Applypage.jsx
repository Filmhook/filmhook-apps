import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { pick, types } from '@react-native-documents/picker';

const ApplyPage = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    position: '',
    coverLetter: '',
    resume: null,
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const validateForm = () => {
    const { fullName, email, phone, resume } = formData;
    if (!fullName || !email || !phone) {
      Alert.alert('Error', 'Please fill out all required fields.');
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      Alert.alert('Error', 'Please enter a valid email address.');
      return false;
    }
    if (!/^\d{10}$/.test(phone)) {
      Alert.alert('Error', 'Please enter a valid 10-digit phone number.');
      return false;
    }
    if (!resume) {
      Alert.alert('Error', 'Please upload your resume.');
      return false;
    }
    return true;
  };

  const handleResumeUpload = async () => {
    try {
      const result = await pick({
        type: [types.pdf, types.doc, types.docx],
        allowMultiSelection: false, // single file
      });

      if (result[0].size > 5 * 1024 * 1024) {
        Alert.alert('Error', 'File size should be less than 5MB.');
        return;
      }

      setFormData({ ...formData, resume: result[0] });
      Alert.alert('Resume uploaded successfully!');
    } catch (err) {
      if (err?.code === 'DOCUMENT_PICKER_CANCELED') {
        Alert.alert('Resume upload cancelled.');
      } else {
        Alert.alert('Unknown error: ' + JSON.stringify(err));
      }
    }
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      Alert.alert('Application Submitted', 'Your job application has been submitted successfully!');
    }, 2000);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Job Application</Text>

      <TextInput
        style={styles.input}
        placeholder="Full Name *"
        value={formData.fullName}
        onChangeText={value => handleInputChange('fullName', value)}
      />

      <TextInput
        style={styles.input}
        placeholder="Email Address *"
        keyboardType="email-address"
        value={formData.email}
        onChangeText={value => handleInputChange('email', value)}
      />

      <TextInput
        style={styles.input}
        placeholder="Phone Number *"
        keyboardType="phone-pad"
        value={formData.phone}
        onChangeText={value => handleInputChange('phone', value)}
      />

      <TextInput
        style={styles.input}
        placeholder="Job Position"
        value={formData.position}
        onChangeText={value => handleInputChange('position', value)}
      />

      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Cover Letter"
        multiline
        numberOfLines={4}
        value={formData.coverLetter}
        onChangeText={value => handleInputChange('coverLetter', value)}
      />

      <TouchableOpacity style={styles.uploadButton} onPress={handleResumeUpload}>
        <Text style={styles.uploadButtonText}>
          {formData.resume ? 'Resume Uploaded' : 'Upload Resume *'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitButtonText}>Submit Application</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

export default ApplyPage;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#f9f9f9',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 8,
    backgroundColor: '#fff',
    marginBottom: 15,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  uploadButton: {
    backgroundColor: '#3498db',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 10,
  },
  uploadButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#2ecc71',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 10,
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});
// removable?