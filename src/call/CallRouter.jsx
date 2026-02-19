import { useNavigation } from '@react-navigation/native';
import { useEffect } from 'react';
import { useCall } from '../context/CallContext';

export default function CallRouter() {
  const { callState } = useCall();
  const navigation = useNavigation();

  useEffect(() => {
    if (!callState.channel) return;

    const routeName =
      callState.type === 'video' ? 'VideoCall' : 'AudioCall';

    const currentRoute = navigation.getCurrentRoute()?.name;

    if (currentRoute !== routeName) {
      navigation.navigate(routeName);
    }
  }, [callState.channel, callState.type, navigation]);

  return null;
}
