import {
    ChannelProfileType,
    ClientRoleType,
    createAgoraRtcEngine,
} from 'react-native-agora';

class AgoraService {
  engine = null;

  async init(appId) {
    this.engine = createAgoraRtcEngine();

    await this.engine.initialize({
      appId: appId,
    });

    await this.engine.enableAudio();
    await this.engine.enableVideo(); // for video
  }

  async joinChannel(token, channelName, uid = 0) {
    await this.engine.joinChannel(token, channelName, uid, {
      channelProfile: ChannelProfileType.ChannelProfileCommunication,
      clientRoleType: ClientRoleType.ClientRoleBroadcaster,
      publishMicrophoneTrack: true,
      publishCameraTrack: true,
      autoSubscribeAudio: true,
      autoSubscribeVideo: true,
    });
  }

  leaveChannel() {
    this.engine?.leaveChannel();
  }

  destroy() {
    this.engine?.release();
  }
}

export default new AgoraService();