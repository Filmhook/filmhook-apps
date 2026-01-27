import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import ZegoUIKitPrebuiltLiveStreaming, {
  AUDIENCE_DEFAULT_CONFIG,
} from '@zegocloud/zego-uikit-prebuilt-live-streaming-rn';
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const ZEGO_APP_ID = 2038844093;
const ZEGO_APP_SIGN = '1abaa92247642c6864a909f6dc07a8d06629b4f93a89694b442cfb55625ca228';

export default function GoLiveAudience(props) {
  const navigation = useNavigation();
  const [userName, setUserName] = useState(null);
  const [userId, setUserId] = useState(null);
  const { item: hostLiveInfo } = props?.route?.params;

  useEffect(() => {
    const getLoginUser = async () => {
      const uid = await AsyncStorage.getItem('userId');
      const uname = await AsyncStorage.getItem('username');
      setUserId(uid);
      setUserName(uname);
    };

    getLoginUser();
  }, []);

  return (
    <SafeAreaProvider style={styles.main}>
      {userId && userName ? (
        <ZegoUIKitPrebuiltLiveStreaming
          appID={ZEGO_APP_ID}
          appSign={ZEGO_APP_SIGN}
          userID={userId}
          userName={userName}
          liveID={hostLiveInfo?.liveId}
          config={{
            ...AUDIENCE_DEFAULT_CONFIG,
            onLeaveLiveStreaming: () => {
              navigation.navigate('Tabbar');
            },
          }}
        />
      ) : (
        <Text>Joining Live...</Text>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  main: { flex: 1, alignItems: 'center', height: '100%' },
});
