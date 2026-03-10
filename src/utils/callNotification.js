import notifee, {
  AndroidCategory,
  AndroidImportance,
  AndroidVisibility,
} from '@notifee/react-native';
import { NativeEventEmitter, NativeModules } from 'react-native';
import InCallManager from 'react-native-incall-manager';

let volumeListener = null; // ✅ Keep reference to clean up

export async function showIncomingCallNotification({
  callerName,
  callerAvatar,
  channelName,
  localUid,
  token,
  callType,
}) {
  const channelId = await notifee.createChannel({
    id: 'incoming_call',
    name: 'Incoming Calls',
    importance: AndroidImportance.HIGH,
    vibration: true,
  });

  // in callNotification.js — at the top of showIncomingCallNotification
  const displayed = await notifee.getDisplayedNotifications();
  const alreadyShowing = displayed.some(n => n.id === 'incoming_call');
  if (alreadyShowing) {
    console.log('🔕 Notifee: incoming_call already displayed — skipping');
    return;
  }

  // ✅ Start ringtone + vibration via InCallManager
  InCallManager.start({ media: 'audio' });
  InCallManager.startRingtone('_DEFAULT_');

  // ✅ Listen for volume button press to silence
  const emitter = new NativeEventEmitter(NativeModules.InCallManager);

  // Clean up previous listener if any
  if (volumeListener) {
    volumeListener.remove();
    volumeListener = null;
  }

  volumeListener = emitter.addListener('onEndCallAction', () => {
    console.log('🔇 Volume button pressed — silencing notification ring');
    InCallManager.stopRingtone();
    InCallManager.stop();
    if (volumeListener) {
      volumeListener.remove();
      volumeListener = null;
    }
  });

  await notifee.displayNotification({
    id: 'incoming_call',
    title: `📞 Incoming Call`,
    body: callerName || 'Unknown User',
    android: {
      channelId,
      category: AndroidCategory.CALL,
      visibility: AndroidVisibility.PUBLIC,
      importance: AndroidImportance.HIGH,
      autoCancel: false,
      ongoing: true,
      fullScreenAction: { id: 'default' },
      actions: [
        {
          title: '✅ Accept',
          pressAction: { id: 'accept', launchActivity: 'default' },
        },
        {
          title: '❌ Decline',
          pressAction: { id: 'decline' },
        },
      ],
    },
    data: {
      callerName: callerName || '',
      callerAvatar: callerAvatar || '',
      channelName: channelName || '',
      localUid: String(localUid || ''),
      token: String(token || ''),
      callType: callType || 'audio',
    },
  });
}

export async function cancelCallNotification() {
  // ✅ Also stop InCallManager and clean up listener
  InCallManager.stopRingtone();
  InCallManager.stop();

  if (volumeListener) {
    volumeListener.remove();
    volumeListener = null;
  }

  await notifee.cancelNotification('incoming_call');
}
