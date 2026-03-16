import { useNavigation } from '@react-navigation/native';
import { useEffect } from 'react';
import { useCall } from '../context/CallContext';
import { CALL_STATUS } from './CallState';

export default function CallRouter() {
  const { callState } = useCall();
  const navigation = useNavigation();

  useEffect(() => {
    const currentRoute = navigation.getCurrentRoute()?.name;

    // ✅ Only navigate when call is OUTGOING or CONNECTED
    if (
      callState.status === CALL_STATUS.OUTGOING ||
      callState.status === CALL_STATUS.CONNECTED
    ) {
      const routeName = 'AudioCall'; // Always use AudioCall - it handles both audio and video

      if (currentRoute !== routeName) {
        navigation.navigate(routeName);
      }
    }

    // ❌ If call ended → ensure we leave call screen
    if (callState.status === CALL_STATUS.IDLE) {
      if (currentRoute === 'AudioCall' || currentRoute === 'VideoCall') {
        navigation.goBack();
      }
    }

  }, [callState.status, callState.type, navigation]);


  return null;
}
