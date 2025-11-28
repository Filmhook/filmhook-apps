import React, { useRef, useState, useEffect } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import privateAPI from '../../api/privateAPI';

const AppStateExample = () => {
  const appState = useRef(AppState.currentState);

  const updateOnlineStatus = async onlineStatus => {
    const userId = await AsyncStorage.getItem('userId');
    try {
      const response = await privateAPI.post('/chat/updateOnlineStatus', {
        userId,
        onlineStatus,
      });
      console.log('API Response:', response.data);
    } catch (error) {
      console.error('API Error:', error);
    }
  };

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        console.log('App has come to the foreground!');
        updateOnlineStatus(true); // Update to online
      } else if (nextAppState.match(/inactive|background/)) {
        updateOnlineStatus(false); // Update to offline
      }

      appState.current = nextAppState;

      console.log('AppState', appState.current);
    });

    return () => {
      subscription.remove();
    };
  }, []);
};

export default AppStateExample;
