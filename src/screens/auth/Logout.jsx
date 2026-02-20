import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet } from 'react-native';
import Modal from 'react-native-modal';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import privateAPI from '../../api/privateAPI';
import { Text, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { logoutService, UserServices } from '../../hooks/services';
import { resetAll } from '../../state/redux/store';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';

// Reusable Modal Component
const ConfirmModal = ({ isVisible, title, message, subtitle, onConfirm, onCancel }) => (
  <Modal isVisible={isVisible}>
    <View style={styles.confirmModalContainer}>
      <Text style={styles.confirmModalTitle}>{title}</Text>
      <Text style={styles.confirmModalText}>{message}</Text>
      {subtitle && <Text style={styles.confirmModalSubtext}>{subtitle}</Text>}

      <View style={styles.confirmModalButtons}>
        <TouchableOpacity
          onPress={onConfirm}
          style={[styles.confirmButton, styles.confirmYesButton]}
        >
          <Text style={styles.confirmButtonText}>Yes, Logout</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onCancel}
          style={[styles.confirmButton, styles.confirmCancelButton]}
        >
          <Text style={styles.confirmCancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

export default function Logout() {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { backgroundColor } = useContext(ThemeContext);

  // State
  const [deviceList, setDeviceList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filePath, setFilePath] = useState(null);
  const [userName, setUsername] = useState('');
  const [sessionToken, setSessionToken] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showDeviceLogoutModal, setShowDeviceLogoutModal] = useState(false);
  const [expandedDeviceId, setExpandedDeviceId] = useState(null);
  const [selectedDeviceToken, setSelectedDeviceToken] = useState(null);

  // Fetch Devices
  useEffect(() => {
    const fetchDevices = async () => {
      setIsLoading(true);
      try {
        const userId = await getUserId();

        if (!userId) {
          console.log('❌ User Id is not found');
          return;
        }

        const devices = await logoutService.getDeviceList(userId);
        setDeviceList(devices);
      } catch (error) {
        console.log('❌ Error fetching device info:', error);
        setDeviceList([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDevices();
  }, []);

  // Fetch User Info
  useEffect(() => {
    const fetchUserName = async () => {
      const userId = await AsyncStorage.getItem('userId');
      const response = await UserServices.getUsersById(userId);
      const sessionToken = await AsyncStorage.getItem('token');
      const name = response.data?.name;
      setUsername(name);
      setSessionToken(sessionToken);
    };
    fetchUserName();
  }, []);

  // Fetch Profile Picture
  useEffect(() => {
    const fetchProfilePicture = async () => {
      try {
        const userId = await getUserId();
        const requestData = { userId };

        const response = await privateAPI.post('user/getProfilePic', requestData);
        const data = response.data;

        if (data.status === 1) {
          setFilePath(data.data.filePath);
        } else {
          setFilePath(null);
        }
      } catch (error) {
        console.log('Error fetching profile picture:', error);
        setFilePath(null);
      }
    };
    fetchProfilePicture();
  }, []);

  // Handle Main Logout
  const handleConfirmLogout = async () => {
    try {
      setShowConfirmModal(false);
      await AsyncStorage.clear();
      dispatch(resetAll());
      navigation.replace('SignUpRoot');
      console.log('✅ Logout complete — Redux and AsyncStorage cleared');
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Error', 'Failed to logout properly.');
    }
  };

  // Handle Device Logout
  const handleDeviceLogout = async () => {
    try {
      console.log('🔐 Logging out device with token:', selectedDeviceToken);

      setShowDeviceLogoutModal(false);

      await logoutService.logoutFromDevice(selectedDeviceToken);

      console.log('✅ Device logged out successfully');

      // Refresh device list
      const userId = await getUserId();
      const devices = await logoutService.getDeviceList(userId);
      setDeviceList(devices);
      setExpandedDeviceId(null);

      Alert.alert('Success', 'Device logged out successfully');
    } catch (error) {
      console.error('❌ Error logging out device:', error);
      Alert.alert('Error', 'Failed to logout device');
    }
  };

  const handleCancelLogout = () => {
    setShowConfirmModal(false);
    navigation.goBack();
  };

  // Render Device Item
  const renderDeviceItem = ({ item }) => {
    const isExpanded = expandedDeviceId === item.sessionToken;

    return (
      <View>
        <TouchableOpacity
          style={styles.deviceCard}
          onPress={() => {
            setExpandedDeviceId(isExpanded ? null : item.sessionToken);
          }}
        >
          <Text style={styles.deviceName}>📱 {item.deviceName || 'Unknown Device'}</Text>
          <Text style={styles.deviceIP}>
            Last Active: {item.lastSeen === 'Active yesterday' ? 'Yesterday' : item.lastSeen || 'N/A'}
          </Text>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.logoutCard}>
            <Text style={styles.deviceName}>{item.deviceName || 'Unknown Device'}</Text>
            <Text>{item.lastSeen || 'N/A'}</Text>
            <View style={styles.cardLogout}>
              <TouchableOpacity
                style={styles.logoutCardButton}
                onPress={() => {
                  setSelectedDeviceToken(item.sessionToken);
                  setShowDeviceLogoutModal(true);
                  setExpandedDeviceId(null);
                }}
              >
                <Text style={styles.logoutCardButtonText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
  };

  if (filePath === undefined) {
    return null;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <View style={styles.contentContainer}>
        {/* Profile Section */}
        <View style={styles.profilePhoto}>
          <View style={styles.mainContainer}>
            {filePath ? (
              <FastImage
                source={{ uri: filePath }}
                style={styles.userImg}
                resizeMode={FastImage.resizeMode.cover}
              />
            ) : (
              <FastImage
                source={Images.Filmhook_UserProfileNew}
                resizeMode={FastImage.resizeMode.stretch}
                style={styles.userProfile}
              />
            )}
          </View>
          <Text style={styles.userName}>{userName}</Text>
          <TouchableOpacity onPress={() => setShowConfirmModal(true)} style={styles.button}>
            <Text style={styles.buttonText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Device List Section */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#00A2E8" />
            <Text style={styles.loadingText}>Loading devices...</Text>
          </View>
        ) : deviceList.length > 0 ? (
          <View style={styles.deviceListContainer}>
            <Text style={styles.deviceListTitle}>Connected Devices ({deviceList.length}):</Text>
            <FlatList
              data={deviceList}
              keyExtractor={(item, index) => item.sessionToken || index.toString()}
              renderItem={renderDeviceItem}
            />
          </View>
        ) : null}
      </View>

      {/* Main Logout Modal */}
      <ConfirmModal
        isVisible={showConfirmModal}
        title="⚠️ Final Confirmation"
        message="Are you sure you want to logout?"
        subtitle="This will clear all your data and you'll need to login again."
        onConfirm={handleConfirmLogout}
        onCancel={handleCancelLogout}
      />

      {/* Device Logout Modal */}
      <ConfirmModal
        isVisible={showDeviceLogoutModal}
        title="⚠️ Device Logout"
        message="Are you sure you want to logout from this device?"
        subtitle="This device will be removed from your active sessions."
        onConfirm={handleDeviceLogout}
        onCancel={() => setShowDeviceLogoutModal(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    height: 700,
  },
  mainContainer: {
    width: 150,
    height: 150,
    justifyContent: 'center',
    backgroundColor: 'black',
    borderRadius: 100,
    alignItems: 'center'
  },
  profilePhoto: {
    width: '100%',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10
  },
  confirmCancelText: {
    color: '#333',
    fontWeight: 'bold',
  },
  userImg: {
    width: 140,
    height: 140,
    borderRadius: 100
  },
  userProfile: {
    width: '100%',
    height: '100%'
  },
  cardLogout: {
    width: '100%',
    alignItems: 'flex-end'
  },
  userName: {
    fontSize: 20,
    fontWeight: 800,
    marginTop: 3
  },
  confirmYesButton: {
    width: 100
  },
  confirmCancelButton: {
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  contentContainer: {
    // backgroundColor: 'white',
    padding: 20,
    height: '100%',
    // borderRadius: 10,
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.1,
    // shadowRadius: 4,
    // elevation: 3,
  },
  confirmModalContainer: {
    position: 'absolute',
    top: '40%',
    left: '10%',
    right: '10%',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  confirmModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  confirmModalText: {
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  confirmModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15
  },
  confirmButton: {
    padding: 5,
    width: 70,
    borderRadius: 5,
    backgroundColor: '#00A2E8',
    alignItems: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 16,
    marginBottom: 10,
  },
  loadingText: {
    marginTop: 8,
    color: '#666',
    fontSize: 14,
  },
  deviceListContainer: {
    maxHeight: '75%',
    marginBottom: 20,
    // backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
  },
  deviceListTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    // color: '#333',
  },
  deviceCard: {
    // backgroundColor: 'white',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  deviceName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
    // color: '#333',
  },
  deviceIP: {
    fontSize: 13,
    // color: '#666',
    marginBottom: 2,
  },
  lastLogin: {
    fontSize: 12,
    color: '#999',
  },
  button: {
    padding: 5,
    width: 70,
    borderRadius: 5,
    backgroundColor: '#00A2E8',
    alignItems: 'center',
    marginTop: 10
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  logoutCard: {
    borderLeftWidth: 3,
    borderLeftColor: '#00A2E8',
    padding: 12,
    marginTop: 5,
    marginBottom: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    flexDirection: 'column',
  },
  logoutCardButton: {
    backgroundColor: '#00a2e8',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    width: '40%'
  },
  logoutCardButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 15,
  },
  cancelCardButton: {
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    width: '40%'
  },
  cancelCardButtonText: {
    color: '#333',
    fontWeight: '600',
    fontSize: 14,

  },

});