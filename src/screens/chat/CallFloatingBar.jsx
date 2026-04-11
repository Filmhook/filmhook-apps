
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useCall } from '../../context/CallContext';
import { navigationRef } from '../../legacy/Screens/navigationService';

const CallFloatingBar = () => {
  const { callState, isMinimized, setIsMinimized, resetCall , isJoined, endCallGlobal} = useCall();

  if (!callState || !isMinimized) return null;

const openCallScreen = () => {
  setIsMinimized(false);

  isJoined
    ? navigationRef.navigate('VoiceCall')
    : navigationRef.navigate('IncomingCall');
};

const endCall = () => {
  endCallGlobal(callState, global.agoraEngineRef);
};

  return (
    <TouchableOpacity style={styles.container} onPress={openCallScreen}>
      
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>
          {callState?.remoteName || 'User'}
        </Text>

        <Text style={styles.status}>
          Ongoing call...
        </Text>
      </View>

      <TouchableOpacity style={styles.endBtn} onPress={endCall}>
        <Text style={{ color: '#fff' }}>End</Text>
      </TouchableOpacity>

    </TouchableOpacity>
  );
};

export default CallFloatingBar;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    left: 10,
    right: 10,
    height: 60,
    backgroundColor: '#222',
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    zIndex: 999,
  },

  name: { color: '#fff', fontSize: 16 },
  status: { color: '#aaa', fontSize: 12 },

  endBtn: {
    backgroundColor: 'red',
    padding: 10,
    borderRadius: 20,
  },
});