import { createAgoraRtcEngine } from 'react-native-agora';
import { AGORA_APP_ID } from '../config/agoraConfig';

let engine = null;

export function initAgoraEngine() {
  // ✅ Always destroy previous instance before creating new
  if (engine) {
    try {
      engine.release();
    } catch (e) {
      console.log('⚠️ Engine release error:', e);
    }
    engine = null;
  }

  // ✅ Always create fresh
  engine = createAgoraRtcEngine();
  engine.initialize({
    appId: AGORA_APP_ID,
  });

  // ✅ DO NOT call enableVideo/enableAudio here
  // AudioCall controls these itself with specific timing
  return engine;
}

export function destroyAgoraEngine() {
  if (engine) {
    try {
      engine.release();
    } catch (e) {
      console.log('⚠️ Engine destroy error:', e);
    }
    engine = null;
  }
}
