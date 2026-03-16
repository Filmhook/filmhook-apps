import notifee, {
  AndroidCategory,
  AndroidImportance,
  AndroidVisibility,
} from '@notifee/react-native';
import { NativeEventEmitter, NativeModules } from 'react-native';
import InCallManager from 'react-native-incall-manager';

let volumeListener = null;

export async function showIncomingCallNotification({
  callerName,
  callerAvatar,
  channelName,
  localUid,
  token,
  callType,
}) {
  // ✅ Skip if already showing
  const displayed = await notifee.getDisplayedNotifications();
  const alreadyShowing = displayed.some(n => n.id === 'incoming_call');
  if (alreadyShowing) {
    console.log('🔕 Notifee: incoming_call already displayed — skipping');
    return;
  }

  const channelId = await notifee.createChannel({
    id: 'incoming_call',
    name: 'Incoming Calls',
    importance: AndroidImportance.HIGH,
    vibration: true,
    // ✅ SECRET = hide notification completely on lock screen
    // Phone rings but nothing shows until unlocked — exactly like WhatsApp
    visibility: AndroidVisibility.SECRET,
  });

  // ✅ Start ringtone + audio session
  InCallManager.start({ media: 'audio' });
  InCallManager.startRingtone('_DEFAULT_');

  // ✅ Clean up previous volume listener if any
  if (volumeListener) {
    volumeListener.remove();
    volumeListener = null;
  }

  // ✅ Silence on volume button press
  const emitter = new NativeEventEmitter(NativeModules.InCallManager);
  volumeListener = emitter.addListener('onEndCallAction', () => {
    console.log('🔇 Volume button pressed — silencing ringtone');
    InCallManager.stopRingtone();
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
      // ✅ SECRET here too for devices without channel support (Android < 8)
      visibility: AndroidVisibility.SECRET,
      importance: AndroidImportance.HIGH,
      autoCancel: false,
      ongoing: true,
      pressAction: {
        id: 'default',
        launchActivity: 'default',
      },
      // ✅ Both Accept + Decline — safe now since notification is hidden on lock screen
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
  InCallManager.stopRingtone();
  InCallManager.stop();

  if (volumeListener) {
    volumeListener.remove();
    volumeListener = null;
  }

  await notifee.cancelNotification('incoming_call');
}
