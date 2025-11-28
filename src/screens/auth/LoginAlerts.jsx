import React, { useState, useEffect } from 'react';
import { View, Text, Button, FlatList, Alert } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import axios from 'axios';

const LoginAlerts = () => {
  const [activeLogins, setActiveLogins] = useState([]);

  const fetchActiveLogins = async userId => {
    try {
      const response = await axios.get('http://localhost:8080/api/active-logins', {
        params: { userId },
      });
      setActiveLogins(response.data);
    } catch (error) {
      console.error('Error fetching active logins:', error);
    }
  };

  const login = async userId => {
    const deviceInfo = {
      userId,
      deviceName: await DeviceInfo.getDeviceName(),
      systemName: DeviceInfo.getSystemName(),
      systemVersion: DeviceInfo.getSystemVersion(),
      uniqueId: DeviceInfo.getUniqueId(),
      timestamp: new Date().toISOString(),
    };

    try {
      await axios.post('http://localhost:8080/api/login', deviceInfo);
      Alert.alert('Login Successful', 'Device information sent to the server.');
      fetchActiveLogins(userId);
    } catch (error) {
      console.error('Error sending login info:', error);
    }
  };

  const logoutDevice = async uniqueId => {
    try {
      await axios.post('http://localhost:8080/api/logout-device', { uniqueId });
      fetchActiveLogins(1); // Replace with dynamic userId
    } catch (error) {
      console.error('Error logging out device:', error);
    }
  };

  useEffect(() => {
    fetchActiveLogins(1); // Replace with dynamic userId
  }, []);

  return (
    <View>
      <Button title="Login" onPress={() => login(1)} />
      <Text>Active Devices:</Text>
      <FlatList
        data={activeLogins}
        keyExtractor={item => item.uniqueId}
        renderItem={({ item }) => (
          <View>
            <Text>{item.deviceName}</Text>
            <Text>
              {item.systemName} {item.systemVersion}
            </Text>
            <Text>{new Date(item.timestamp).toLocaleString()}</Text>
            <Button title="Logout" onPress={() => logoutDevice(item.uniqueId)} />
          </View>
        )}
      />
    </View>
  );
};

export default LoginAlerts;
