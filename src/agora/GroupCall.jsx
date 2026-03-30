import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ChannelProfileType,
  ClientRoleType,
} from 'react-native-agora';
import InCallManager from 'react-native-incall-manager';
import privateAPI from '../api/privateAPI';
import { Images } from '../constants/assetsImports';
import { useCall } from '../context/CallContext';
import { destroyAgoraEngine, initAgoraEngine } from './AgoraEngine';
import { requestAgoraPermissions } from './requestPermissions';
import { getUserName } from '../utils/utils';

export default function GroupAudioCall() {
  const { callState, resetCall } = useCall();
  const { channel, token, localUid, isCaller } = callState;

  const navigation = useNavigation();
  const engineRef = useRef(null);

  // ✅ Track all remote participants as a map
  // { uid: { muted: bool, volume: number, name: string, avatar: string } }
  const [participants, setParticipants] = useState({});
  const [isMuted, setIsMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [callDuration, setCallDuration] = useState(0);
  const timerRef = useRef(null);
  const hasRemote = Object.keys(participants).length > 0;

  /* ==============================
     ⏱ TIMER — starts when first participant joins
  ============================== */
  useEffect(() => {
    if (hasRemote && !timerRef.current) {
      timerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [hasRemote]);

  const formatTime = seconds => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  /* ==============================
     🔔 RINGBACK for caller
  ============================== */
  useEffect(() => {
    if (isCaller && !hasRemote) {
      InCallManager.start({ media: 'audio' });
      console.log('🔔 [CallContext] Starting ringback 1');
      InCallManager.startRingback('zego_outgoing_old'); // no extension, just filename
    }
    if (hasRemote) {
      console.log('🔔 [CallContext] Starting ringback 2');
      InCallManager.startRingback('zego_outgoing_old'); // no extension, just filename
    }
    return () => {
      console.log('🔔 [CallContext] Starting ringback 3');
      InCallManager.startRingback('zego_outgoing_old'); // no extension, just filename
      InCallManager.stop();
    };
  }, [isCaller, hasRemote]);

  /* ==============================
     🎧 AGORA SETUP
  ============================== */
  useEffect(() => {
    const startCall = async () => {
      await requestAgoraPermissions();

      const engine = initAgoraEngine();
      engineRef.current = engine;

      engine.registerEventHandler({
        onJoinChannelSuccess: () => {
          console.log('✅ Joined group channel');
        },

        // ✅ Add participant when they join
        onUserJoined: (_connection, uid) => {
          console.log('👤 User joined:', uid);
          setParticipants(prev => ({
            ...prev,
            [uid]: { muted: false, volume: 0 },
          }));
          InCallManager.stopRingback();
        },

        // ✅ Remove participant when they leave
        onUserOffline: (_connection, uid) => {
          console.log('👤 User left:', uid);
          setParticipants(prev => {
            const updated = { ...prev };
            delete updated[uid];
            return updated;
          });
        },

        // ✅ Track individual mute states
        onUserMuteAudio: (_connection, uid, muted) => {
          setParticipants(prev => ({
            ...prev,
            [uid]: { ...prev[uid], muted },
          }));
        },

        // ✅ Track speaking volumes per participant
        onAudioVolumeIndication: (_connection, speakers) => {
          if (!speakers || speakers.length === 0) return;
          speakers.forEach(speaker => {
            if (speaker.uid !== 0) {
              setParticipants(prev => ({
                ...prev,
                [speaker.uid]: {
                  ...prev[speaker.uid],
                  volume: speaker.volume,
                },
              }));
            }
          });
        },
      });

      engine.enableAudio();
      engine.enableAudioVolumeIndication(200, 3, false);
      engine.setEnableSpeakerphone(true);

      engine.joinChannel(token, channel, Number(localUid), {
        channelProfile: ChannelProfileType.ChannelProfileCommunication,
        clientRoleType: ClientRoleType.ClientRoleBroadcaster,
        publishMicrophoneTrack: true,
        autoSubscribeAudio: true,
      });
    };

    startCall();

    return () => {
      engineRef.current?.leaveChannel();
      destroyAgoraEngine();
    };
  }, [channel, token, localUid]);

  /* ==============================
     🎛 CONTROLS
  ============================== */
  const toggleMute = () => {
    engineRef.current?.muteLocalAudioStream(!isMuted);
    setIsMuted(!isMuted);
  };

  const toggleSpeaker = () => {
    engineRef.current?.setEnableSpeakerphone(!speakerOn);
    setSpeakerOn(!speakerOn);
  };

  const leaveCall = async () => {
    InCallManager.stop();
    engineRef.current?.leaveChannel();
    resetCall();
    navigation.goBack();
    const userName = await getUserName();
    privateAPI.post('/api/call/end', {
      userId: localUid,
      channelName: channel,
      status: 'ended',
      userName
    }).catch(err => console.log('Leave call API failed:', err));
  };

  /* ==============================
     🎨 PARTICIPANT TILE
  ============================== */
  const renderParticipant = ({ item: uid }) => {
    const p = participants[uid];
    const isSpeaking = p?.volume > 30;

    return (
      <View style={[
        styles.participantTile,
        isSpeaking && styles.speakingTile, // ✅ Highlight when speaking
      ]}>
        <Image source={Images.profile3d} style={styles.participantAvatar} />
        <Text style={styles.participantName}>User {uid}</Text>
        {p?.muted && (
          <View style={styles.mutedBadge}>
            <Ionicons name="mic-off" size={12} color="#fff" />
          </View>
        )}
        {isSpeaking && (
          <View style={styles.speakingBadge}>
            <Ionicons name="volume-high" size={12} color="#fff" />
          </View>
        )}
      </View>
    );
  };

  /* ==============================
     🎨 UI
  ============================== */
  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Group Call</Text>
        <Text style={styles.subtitle}>
          {hasRemote
            ? `${Object.keys(participants).length + 1} participants • ${formatTime(callDuration)}`
            : 'Waiting for others…'}
        </Text>
      </View>

      {/* ✅ Grid of participants */}
      <FlatList
        data={Object.keys(participants)}
        keyExtractor={uid => uid}
        numColumns={2}
        renderItem={renderParticipant}
        contentContainerStyle={styles.grid}
        ListEmptyComponent={
          <View style={styles.waitingContainer}>
            <Text style={styles.waitingText}>Calling participants…</Text>
          </View>
        }
      />

      {/* ✅ Local user tile at bottom */}
      <View style={[styles.localTile, isMuted && styles.mutedLocalTile]}>
        <Ionicons
          name={isMuted ? 'mic-off' : 'mic'}
          size={20}
          color="#fff"
        />
        <Text style={styles.localName}>You</Text>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlBtn} onPress={toggleSpeaker}>
          <Ionicons
            name={speakerOn ? 'volume-high' : 'volume-mute'}
            size={26}
            color="#fff"
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.endBtn} onPress={leaveCall}>
          <Ionicons
            name="call"
            size={28}
            color="#fff"
            style={{ transform: [{ rotate: '135deg' }] }}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlBtn} onPress={toggleMute}>
          <Ionicons
            name={isMuted ? 'mic-off' : 'mic'}
            size={26}
            color="#fff"
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    alignItems: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 14,
    marginTop: 4,
  },
  grid: {
    padding: 16,
    flexGrow: 1,
  },
  participantTile: {
    flex: 1,
    margin: 8,
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    minHeight: 140,
    justifyContent: 'center',
  },
  speakingTile: {
    borderWidth: 2,
    borderColor: '#22c55e', // ✅ Green border when speaking
  },
  participantAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginBottom: 8,
  },
  participantName: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  mutedBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    padding: 4,
  },
  speakingBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#22c55e',
    borderRadius: 10,
    padding: 4,
  },
  localTile: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#1e293b',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginBottom: 16,
    gap: 8,
  },
  mutedLocalTile: {
    backgroundColor: '#7f1d1d',
  },
  localName: {
    color: '#fff',
    fontSize: 14,
  },
  waitingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  waitingText: {
    color: '#94a3b8',
    fontSize: 16,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingBottom: 50,
    paddingTop: 10,
  },
  controlBtn: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  endBtn: {
    width: 75,
    height: 75,
    borderRadius: 37.5,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
});
