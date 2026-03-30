import React, { useEffect, useState } from 'react';
import { View, Button } from 'react-native';
import {
  ChannelProfileType,
  ClientRoleType,
  RtcSurfaceView,
} from 'react-native-agora';
import { initAgoraEngine, destroyAgoraEngine } from './AgoraEngine';
import { CHANNEL_NAME, AGORA_TOKEN } from '../config/agoraConfig';

export default function LiveStream() {
  const [role, setRole] = useState(null);

  async function joinAs(selectedRole) {
    const engine = initAgoraEngine();
    engine.setChannelProfile(ChannelProfileType.LiveBroadcasting);
    engine.setClientRole(selectedRole);

    if (selectedRole === ClientRoleType.Broadcaster) {
      engine.enableVideo();
      engine.startPreview();
    }

    engine.joinChannel(
      AGORA_TOKEN,
      CHANNEL_NAME,
      0,
      { clientRoleType: selectedRole }
    );

    setRole(selectedRole);
  }

  useEffect(() => () => destroyAgoraEngine(), []);

  if (!role) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Button title="Join as Host" onPress={() =>
          joinAs(ClientRoleType.Broadcaster)
        } />
        <Button title="Join as Audience" onPress={() =>
          joinAs(ClientRoleType.Audience)
        } />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {role === ClientRoleType.Broadcaster && (
        <RtcSurfaceView style={{ flex: 1 }} canvas={{ uid: 0 }} />
      )}
    </View>
  );
}
