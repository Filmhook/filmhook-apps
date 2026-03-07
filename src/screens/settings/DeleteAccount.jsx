import React, { useContext, useState } from 'react';
import {
  Modal,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { getUserId } from '../../../src/utils/utils';
import { useNavigation } from '@react-navigation/native';
import privateAPI from '../../api/privateAPI';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { ThemeContext } from '../../theme/ThemeProvider';

const DeleteAccountScreen = () => {
  const [password, setPassword] = useState('');
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const { color } = useContext(ThemeContext)

  const handleDeletePress = () => {
    if (!password.trim()) {
      Alert.alert('Error', 'Please enter your password');
      return;
    }
    setConfirmModalVisible(true);
  };

  const confirmDelete = async () => {
    setLoading(true);
    const userId = await getUserId();
    try {
      console.log(userId, password, '+++user id and password+++');
      const response = await privateAPI.delete(
        `/user/confirmdeleteUserId?userId=${userId}&password=${password}`,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );

      if ((response.data.data.status = 1)) {
        Alert.alert('Success', 'Account deleted successfully', [
          {
            text: 'OK',
            onPress: () => {
              navigation.navigate('Login');
            },
          },
        ]);
      } else {
        const error = await response.json();
        Alert.alert('Error', error.message || 'Failed to delete account');
      }
    } catch (error) {
      Alert.alert('Error', 'Error deleting account! Please try again in some time.');
    } finally {
      setLoading(false);
      setConfirmModalVisible(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.title}>Delete Account</Text>
        <Text style={styles.warningText}>
          This action cannot be undone. All your data will be permanently deleted.
        </Text>

        <TextInput
          style={[styles.input, { color }]}
          placeholder="Enter your password"
          placeholderTextColor="#999"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          editable={!loading}
        />

        <TouchableOpacity
          style={[styles.deleteButton, loading && styles.buttonDisabled]}
          onPress={handleDeletePress}
          disabled={loading}
        >
          <Text style={styles.deleteButtonText}>Delete Account</Text>
        </TouchableOpacity>
      </View>

      {/* Confirmation Modal */}
      <Modal
        transparent
        visible={confirmModalVisible}
        animationType="fade"
        onRequestClose={() => setConfirmModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Confirm Deletion</Text>
            <Text style={styles.modalMessage}>
              Are you absolutely sure you want to delete your account? This action is irreversible.
            </Text>

            {loading ? (
              <ActivityIndicator size="large" color="#ff3b30" style={styles.loader} />
            ) : (
              <View style={styles.modalButtonContainer}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setConfirmModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.confirmDeleteButton} onPress={confirmDelete}>
                  <Text style={styles.confirmDeleteButtonText}>Yes, Delete</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  warningText: {
    fontSize: 14,
    marginBottom: 30,
    lineHeight: 20,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
    marginBottom: 20,
  },
  deleteButton: {
    height: 50,
    backgroundColor: '#ff3b30',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    // backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    // color: '#000',
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 14,
    // color: '#666',
    lineHeight: 20,
    marginBottom: 20,
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    height: 45,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  cancelButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '500',
  },
  confirmDeleteButton: {
    flex: 1,
    height: 45,
    backgroundColor: '#ff3b30',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmDeleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loader: {
    marginVertical: 20,
  },
});

export default DeleteAccountScreen;
