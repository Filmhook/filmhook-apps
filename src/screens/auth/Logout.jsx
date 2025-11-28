import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Modal from 'react-native-modal';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import AsyncStorage from '@react-native-async-storage/async-storage';
// import ZegoUIKitPrebuiltCallService from '@zegocloud/zego-uikit-prebuilt-call-rn';

import FastImage from '@d11/react-native-fast-image';
import { useDispatch } from 'react-redux';
import { resetAll } from '../../../redux/store';

export default function Logout() {
  const navigation = useNavigation();
  const [isModalVisible, setModalVisible] = useState(true);
  const dispatch = useDispatch();

  const handleConfirmLogout = async () => {
    try {
      setModalVisible(false);

      // 1️⃣ Clear async storage
      await AsyncStorage.clear();

      // 2️⃣ Clear redux state
      dispatch(resetAll());

      await ZegoUIKitPrebuiltCallService.uninit();

      navigation.replace('SignUpRoot');
      console.log('✅ Logout complete — Redux and AsyncStorage cleared');
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Error', 'Failed to logout properly.');
    }
  };

  const handleCancelLogout = () => {
    setModalVisible(false);
    navigation.goBack();
  };

  return (
    <Modal isVisible={isModalVisible}>
      <View style={styles.modalContainer}>
        <Text style={styles.modalText}>Are you sure you want to logout?</Text>
        <View style={styles.modalButtonsContainer}>
          <TouchableOpacity onPress={handleConfirmLogout} style={styles.modalButton}>
            <Text style={styles.modalButtonText}>Yes</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleCancelLogout} style={styles.modalButton}>
            <Text style={styles.modalButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
  },
  modalText: {
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: 'black',
  },
  modalButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  modalButton: {
    padding: 5,
    width: 70,
    borderRadius: 5,
    backgroundColor: '#00A2E8',
    alignItems: 'center',
  },
  modalButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});
