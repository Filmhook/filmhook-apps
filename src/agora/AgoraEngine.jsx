import {
  createAgoraRtcEngine,
} from 'react-native-agora';
import { AGORA_APP_ID } from '../config/agoraConfig';

let engine;

export function initAgoraEngine() {
  if (engine) return engine;

  engine = createAgoraRtcEngine();
  engine.initialize({
    appId: AGORA_APP_ID,
  });
  engine.enableVideo();
  engine.enableAudio();
  return engine;
}

export function destroyAgoraEngine() {
  if (engine) {
    engine.release();
    engine = null;
  }
}
