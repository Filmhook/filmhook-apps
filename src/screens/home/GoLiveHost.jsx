import { SafeAreaView, StyleSheet, View, TouchableOpacity, Text } from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import privateAPI from '../../../api/privateAPI';
import ZegoUIKitPrebuiltLiveStreaming, {
  HOST_DEFAULT_CONFIG,
} from '@zegocloud/zego-uikit-prebuilt-live-streaming-rn';

const ZEGO_APP_ID = 2038844093;
const ZEGO_APP_SIGN = '1abaa92247642c6864a909f6dc07a8d06629b4f93a89694b442cfb55625ca228';

export default function GoLiveHost() {
  const navigation = useNavigation();
  const prebuiltRef = useRef();
  const [userName, setUserName] = useState(null);
  const [userId, setUserId] = useState(null);
  const [liveId, setLiveId] = useState(null);

  useEffect(() => {
    const getLoginUser = async () => {
      const uid = await AsyncStorage.getItem('id');
      const uname = await AsyncStorage.getItem('username');
      setUserId(uid);
      setUserName(uname);
      setLiveId(String(Math.floor(Math.random() * 10000000)));
    };

    getLoginUser();
  }, []);

  const handleStartLive = async () => {
    try {
      const res = await privateAPI.post('/live/saveLiveChannelDetails', {
        userId: userId,
        channelName: 'channelName-zego',
        startTime: new Date(),
        endTime: new Date(),
        liveDate: new Date(),
        token: 'token',
        liveId,
      });
      console.log('SaveRegisterChannel Success');
    } catch (error) {
      console.log('SaveRegisterChannel - ', error);
    }
  };

  return (
    <View style={styles.container}>
      {userId && liveId && userName ? (
        <ZegoUIKitPrebuiltLiveStreaming
          ref={prebuiltRef}
          appID={ZEGO_APP_ID}
          appSign={ZEGO_APP_SIGN}
          userID={userId}
          userName={userName}
          liveID={liveId}
          config={{
            ...HOST_DEFAULT_CONFIG,
            onStartLiveButtonPressed: () => {
              handleStartLive();
            },
            onLiveStreamingEnded: () => {
              navigation.navigate('Homecontents');
            },
          }}
        />
      ) : (
        <Text>Staring Live...</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 0,
  },
  avView: {
    flex: 1,
    width: '100%',
    height: '100%',
    zIndex: 1,
    position: 'absolute',
    right: 0,
    top: 0,
    backgroundColor: 'red',
  },
  ctrlBar: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    marginBottom: 50,
    width: '100%',
    height: 50,
    zIndex: 2,
  },
  ctrlBtn: {
    flex: 1,
    width: 48,
    height: 48,
    marginLeft: 37 / 2,
    position: 'absolute',
  },
});
