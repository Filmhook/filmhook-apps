import { useNavigation } from '@react-navigation/native';
import { useEffect } from 'react';
import { useCall } from '../context/CallContext';
import { CALL_STATUS } from './CallState';

export default function CallRouter() {
  const { callState } = useCall();
  const navigation = useNavigation();

  useEffect(() => {
    if (
      callState.status === CALL_STATUS.OUTGOING ||
      callState.status === CALL_STATUS.CONNECTED
    ) {
      navigation.navigate(
        callState.type === 'video' ? 'VideoCall' : 'AudioCall'
      );
    }
  }, [callState.status, callState.type,navigation]);

  return null;
}
