import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { getUserId } from '../../../src/utils/utils';
import privateAPI from '../../api/privateAPI';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
const DeleteAccountScreen = () => {

  const navigation = useNavigation();
  const { color } = useContext(ThemeContext);
  const theme = useContext(ThemeContext)
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const confirmDelete = async () => {

    if (!password.trim()) {
      Alert.alert('Error', 'Please enter your password');
      return;
    }

    setLoading(true);
    const userId = await getUserId();

    try {

      const response = await privateAPI.delete(
        `/user/confirmdeleteUserId?userId=${userId}&password=${password}`
      );

      if (response.data.status === 1) {

        Alert.alert(
          'Success',
          'Your account has been permanently deleted.',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('Login'),
            },
          ],
        );

      } else {
        Alert.alert('Error', response.data.message || 'Failed to delete account');
      }

    } catch (error) {

      console.log("Delete Error:", error.response?.data || error.message);

      Alert.alert(
        'Error',
        error.response?.data?.message || 'Something went wrong. Please try again later.'
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex1, { backgroundColor: theme.backgroundColor }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 80}
    >
      <ScrollView
        style={[styles.flex1, { backgroundColor: theme.backgroundColor }]}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <Text style={styles.header}>Close Your Account</Text>

          {/* Warning Icon */}
          <View style={styles.iconContainer}>
            <View style={styles.warningCircle}>
              <MaterialIcons name="warning" size={55} color="#FF3B30" />
            </View>
          </View>

          <View style={styles.card}>

            <Text style={styles.title}>
              Permanently Delete Your Account
            </Text>

            <Text style={styles.description}>
              You are about to permanently delete your user account from the
              <Text style={{ fontWeight: '600' }}> Film-hook Mediaapps </Text>
              organization. This action cannot be undone. All of your data,
              including access to Film-hook Mediapps services and related
              content, will be permanently deleted.
            </Text>

            <Text style={styles.subtitle}>
              Are you sure you want to proceed?
            </Text>

            <Text style={styles.description}>
              This action is irreversible and will permanently erase all of
              your data in Film-hook Mediaapps.
            </Text>

            {/* Password Input */}
            <View style={styles.inputContainer}>

              <TextInput
                style={[styles.input, { color }]}
                placeholder="Enter your password"
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />

              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
              >
                <Image
                  source={showPassword ? Images.password_eye : Images.eye}
                  style={styles.eyeIcon}
                />
              </TouchableOpacity>

            </View>

            {/* Delete Button */}
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={confirmDelete}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.deleteText}>
                  Permanently Delete Account
                </Text>
              )}
            </TouchableOpacity>

            {/* Back Button */}
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>

            {/* Support Text */}
            <Text style={styles.supportText}>
              If you have any questions or need assistance, please contact
            </Text>

            <Text style={styles.supportEmail}>
              Support@film-hook.com
            </Text>

          </View>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>

  ); 
};

export default DeleteAccountScreen;

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 20,
  },

  header: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 20,
  },

  iconContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  warningCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFE5E5', // light red background
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    borderRadius: 10,
    padding: 20,
  },

  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 10,
    marginBottom: 5,
  },

  description: {
    fontSize: 14,
    lineHeight: 20,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 10,
    marginTop: 15,
    marginBottom: 15,
    elevation: 2,
  },

  input: {
    flex: 1,
    height: 45,
    fontSize: 16,
  },

  eyeIcon: {
    width: 22,
    height: 22,
    tintColor: '#1DA1F2',
  },

  deleteButton: {
    backgroundColor: '#E53935',
    height: 45,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  deleteText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  backButton: {
    height: 45,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },

  backText: {
    fontSize: 16,
    fontWeight: '500',
  },

  supportText: {
    textAlign: 'center',
    marginTop: 15,
    fontSize: 12,
  },

  supportEmail: {
    textAlign: 'center',
    fontSize: 12,
    color: '#1DA1F2',
  },
  flex1: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});