import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, ToastAndroid } from 'react-native';
import Modal from 'react-native-modal';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import privateAPI from '../../api/privateAPI';
import { Text, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { AuthenticationServices, logoutService, UserServices } from '../../hooks/services';
import { resetAll } from '../../state/redux/store';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';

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
          <Text style={styles.confirmButtonText}>Logout</Text>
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
  const [deviceList, setDeviceList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filePath, setFilePath] = useState(null);
  const [userName, setUsername] = useState('');
  const [sessionToken, setSessionToken] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showDeviceLogoutModal, setShowDeviceLogoutModal] = useState(false);
  const [expandedDeviceId, setExpandedDeviceId] = useState(null);
  const [selectedDeviceToken, setSelectedDeviceToken] = useState(null);
  const [userType, setUserType] = useState('');
  const [review, setReview] = useState();
  const [filmCode, setFilmCode] = useState('');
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

  useEffect(() => {
    const fetchUserName = async () => {
      const userId = await AsyncStorage.getItem('userId');
      const response = await UserServices.getUsersById(userId);
      const sessionToken = await AsyncStorage.getItem('token');
      const value = await AsyncStorage.getItem('userType');
      const review = await AsyncStorage.getItem('review');
      const name = response.data?.name;
      setUsername(name);
      setUserType(value);
      setReview(review);
      const type = await AsyncStorage.getItem('FhCode');
      setFilmCode(type);
      setSessionToken(sessionToken);
    };
    fetchUserName();
  }, []);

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

  const handleConfirmLogout = async () => {
    try {
      setShowConfirmModal(false);
      await AuthenticationServices.sessionLogout();
      await AsyncStorage.clear();
      dispatch(resetAll());
      navigation.replace('SignUpRoot');
    } catch (error) {
      console.error('Logout error:', error);
      ToastAndroid.show('Failed to logout properly.', ToastAndroid.LONG);
    }
  };

  const handleDeviceLogout = async () => {
    try {
      setShowDeviceLogoutModal(false);
      await logoutService.logoutFromDevice(selectedDeviceToken);
      const userId = await getUserId();
      const devices = await logoutService.getDeviceList(userId);
      setDeviceList(devices);
      setExpandedDeviceId(null);
      ToastAndroid.show('Device logged out successfully', ToastAndroid.LONG);
    } catch (error) {
      console.error('❌ Error logging out device:', error);
      Alert.alert('Error', 'Failed to logout device');
    }
  };

  const handleCancelLogout = () => {
    setShowConfirmModal(false);
    navigation.goBack();
  };


  const renderDeviceItem = ({ item }) => {
  return (
    <TouchableOpacity
      style={styles.deviceCard}
      onPress={() => {
        setSelectedDeviceToken(item.sessionToken);   
        setShowDeviceLogoutModal(true);              
      }}
    >
      <Text style={styles.deviceName}>
        📱 {item.deviceName || 'Unknown Device'}
      </Text>

      <Text style={styles.deviceIP}>
        Last Active:{' '}
        {item.lastSeen === 'Active yesterday'
          ? 'Yesterday'
          : item.lastSeen || 'N/A'}
      </Text>
    </TouchableOpacity>
  );
};

  if (filePath === undefined) {
    return null;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <View style={styles.contentContainer}>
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
          {userType === 'Industry User' && (
            <View style={styles.reviewContainer}>
              <Text style={styles.reviewText}>{parseFloat(review).toFixed(1)}</Text>
              <FastImage
                source={Images.star}
                style={styles.starIcon}
              />
            </View>
          )}
          {userType === 'Industry User' && (
            <>
              <View style={styles.userType}>
                <Text style={styles.userName}>{userName}</Text>
                <Text style={styles.userTypeText}>
                  {userType}
                </Text>
                <Text style={styles.filmCodeText}>{filmCode}</Text>
              </View>
            </>
          )}

          {userType === 'Public User' && (
            <>
              <View style={styles.userType}>
                <Text style={styles.userName}>{userName}</Text>
                <Text style={styles.userTypeText}>
                  {userType}
                </Text>
                <Text style={styles.filmCodeText}>{filmCode}</Text>
              </View>
            </>
          )}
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
            <Text style={styles.subtitle}>Manage your connected devices</Text>
            <FlatList
              data={deviceList}
              keyExtractor={(item, index) => item.sessionToken || index.toString()}
              renderItem={renderDeviceItem}
            />
          </View>
        ) : null}
      </View>
      <ConfirmModal
        isVisible={showConfirmModal}
        title="⚠️ Final Confirmation"
        message="Are you sure you want to logout?"
        subtitle="This will clear all your data and you'll need to login again."
        onConfirm={handleConfirmLogout}
        onCancel={handleCancelLogout}
      />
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
    width: 148,
    height: 148,
    justifyContent: 'center',
    backgroundColor: '#07a4f5',
    borderRadius: 5,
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
    borderRadius: 5
  },
  userProfile: {
    width: '100%',
    height: '100%'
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
    padding: 20,
    height: '100%',
  },
  confirmModalContainer: {
    position: 'absolute',
    top: '40%',
    left: '10%',
    right: '10%',
    borderRadius: 10,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width:"86%",
  },
  confirmModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  confirmModalText: {
    fontSize: 18,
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
    borderRadius: 8,
    padding: 12,
  },
  deviceListTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 1,
  },
  subtitle:{
   marginBottom:5
  },
  deviceCard: {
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
  },
  deviceIP: {
    fontSize: 13,
    marginBottom: 2,
  },
  button: {
    padding: 7,
    borderRadius: 5,
    backgroundColor: '#00A2E8',
    alignItems: 'center',
    marginTop: 15,
    paddingHorizontal: 45
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  reviewContainer: {
    backgroundColor: "#545454",
    flexDirection: "row",
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    paddingHorizontal: 12,
    columnGap: 2,
    borderRadius: 5,
    zIndex: 999
  },
  reviewText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 20,
  },
  userType: {
    flexDirection: 'column',
    alignItems: 'center'
  },
  userTypeText: {
    color: '#00a2e8',
    fontWeight: 600,
    fontSize: 16
  },
  starIcon: {
    width: 20,
    height: 20
  },
  filmCodeText: {
    fontWeight: '500',
    fontSize: 16,
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'row',
  },
  confirmButtonText:{
    color:"white",
    fontWeight:"bold",
    fontSize:17
  },
  confirmModalSubtext:{
    fontSize:15,
    fontWeight:"400"
  }
});