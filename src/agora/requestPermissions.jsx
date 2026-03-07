import { PermissionsAndroid, Platform } from 'react-native';

export async function requestAgoraPermissions() {
  if (Platform.OS !== 'android') return true;

  const result = await PermissionsAndroid.requestMultiple([
    PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
    PermissionsAndroid.PERMISSIONS.CAMERA,
  ]);

  return (
    result['android.permission.RECORD_AUDIO'] === 'granted' &&
    result['android.permission.CAMERA'] === 'granted'
  );
}
