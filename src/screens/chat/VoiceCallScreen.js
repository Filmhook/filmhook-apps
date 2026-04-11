// import { useEffect, useRef, useState } from 'react';
// import {
//   PermissionsAndroid,
//   Platform,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';

// import {
//   ChannelProfileType,
//   ClientRoleType,
// } from 'react-native-agora';

// import InCallManager from 'react-native-incall-manager';
// import { destroyAgoraEngine, initAgoraEngine } from '../../agora/AgoraEngine.jsx';
// import privateAPI from '../../api/privateAPI.js';
// import { useCall } from '../../context/CallContext';

// const VoiceCallScreen = ({ navigation }) => {
//   const { callState, resetCall } = useCall();

//   const engineRef = useRef(null);
//   const hasJoinedRef = useRef(false);
//   const isEndingRef = useRef(false); // 🔥 prevent duplicate end

//   const [remoteJoined, setRemoteJoined] = useState(false);
//   const [seconds, setSeconds] = useState(0);
//   const [status, setStatus] = useState('');

//   const [isMuted, setIsMuted] = useState(false);
//   const [speakerOn, setSpeakerOn] = useState(true);


//   // 🔐 PERMISSIONS

//   const requestPermission = async () => {
//     if (Platform.OS === 'android') {
//       await PermissionsAndroid.requestMultiple([
//         PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
//       ]);
//     }
//   };


//   // 🔥 HANDLE CALL STATE CHANGE

//   useEffect(() => {
//     if (!callState) return;

//     console.log('📞 Call status:', callState.status);

//     if (callState.status === 'BUSY') {
//       setStatus('User is busy');
//       return;
//     }

//     if (callState.status === 'OUTGOING') {
//       setStatus('Calling...');
//       InCallManager.start({ media: 'audio' });
//       InCallManager.startRingback();
//       startAgoraCall();
//     }

//     if (callState.status === 'ACCEPTED') {
//       setStatus('Connecting...');
//       startAgoraCall();
//     }



//   }, [callState]); // ✅ FIXED


//   // 🔥 HANDLE WS CANCEL / END

//   useEffect(() => {
//     if (!callState) {
//       console.log('📴 Call ended from WS');

//       cleanupCall();
//       navigation.goBack();
//     }
//   }, [callState]);


//   // 🚀 START AGORA

//   const startAgoraCall = async () => {
//     if (hasJoinedRef.current) return;
//     hasJoinedRef.current = true;

//     await requestPermission();

//     const engine = initAgoraEngine();
//     engineRef.current = engine;

//     InCallManager.stopRingback();

//     engine.registerEventHandler({
//       onJoinChannelSuccess: () => {
//         setStatus('Ringing...');
//       },
//       onUserJoined: () => {
//         setRemoteJoined(true);
//         setStatus('Connected');
//       },
//       onUserOffline: () => {
//         console.log('👤 User left');
//         endCall(false); // 🔥 remote ended
//       },
//     });

//     engine.enableAudio();
//     engine.setEnableSpeakerphone(true);

//     engine.joinChannel(
//       callState.token,
//       callState.channel,
//       Number(callState.uid),
//       {
//         channelProfile: ChannelProfileType.ChannelProfileCommunication,
//         clientRoleType: ClientRoleType.ClientRoleBroadcaster,
//       }
//     );
//   };


//   // ⏱ TIMER

//   useEffect(() => {
//     let timer;

//     if (remoteJoined) {
//       timer = setInterval(() => {
//         setSeconds(prev => prev + 1);
//       }, 1000);
//     }

//     return () => clearInterval(timer);
//   }, [remoteJoined]);

//   const formatTime = () => {
//     const m = Math.floor(seconds / 60);
//     const s = seconds % 60;
//     return `${m}:${s < 10 ? '0' : ''}${s}`;
//   };


//   // 🔧 CLEANUP

//   const cleanupCall = async () => {
//     InCallManager.stop();

//     if (engineRef.current) {
//       await engineRef.current.leaveChannel();
//     }

//     destroyAgoraEngine();
//     hasJoinedRef.current = false;
//   };


//   // 📞 END CALL

//  const endCall = async (shouldNotifyServer = true) => {
//   if (isEndingRef.current) return;
//   isEndingRef.current = true;

//   try {
//     await cleanupCall();

//     if (shouldNotifyServer && callState) {

//       // 🔥 CHECK IF CALL CONNECTED
//       const isConnected = remoteJoined;

//       const status = isConnected ? 'ended' : 'cancelled';

//       await privateAPI.post('/api/call/end', {
//         userId: Number(callState.uid),
//         channelName: callState.channel,
//         status: status,
//         userName: callState.remoteName || 'User',
//       });

//       console.log(`📴 Call ${status}`);
//     }

//     resetCall();
//     navigation.goBack();

//   } catch (e) {
//     console.log('❌ End call error:', e?.response?.data || e.message);
//   }
// };

//   // 🎛 CONTROLS

//   const toggleMute = () => {
//     engineRef.current?.muteLocalAudioStream(!isMuted);
//     setIsMuted(!isMuted);
//   };

//   const toggleSpeaker = () => {
//     engineRef.current?.setEnableSpeakerphone(!speakerOn);
//     setSpeakerOn(!speakerOn);
//   };


//   // ❌ DON'T RENDER

//   if (!callState) return null;


//   // 🎨 UI

//   return (
//     <View style={styles.container}>
//       <Text style={styles.name}>
//         {callState?.remoteName || 'User'}
//       </Text>

//       <Text style={styles.status}>
//         {remoteJoined ? formatTime() : status}
//       </Text>

//       <View style={styles.actions}>

//         {/* 🔊 Speaker */}
//         <TouchableOpacity
//           style={[
//             styles.controlBtn,
//             { backgroundColor: speakerOn ? '#22c55e' : 'rgba(255,255,255,0.2)' }
//           ]}
//           onPress={toggleSpeaker}
//         >
//           <Text style={styles.icon}>🔊</Text>
//         </TouchableOpacity>

//         {/* 📞 End */}
//         <TouchableOpacity style={styles.endBtn} onPress={() => endCall(true)}>
//           <Text style={styles.endText}>End</Text>
//         </TouchableOpacity>

//         {/* 🎤 Mute */}
//         <TouchableOpacity
//           style={[
//             styles.controlBtn,
//             { backgroundColor: isMuted ? '#ef4444' : 'rgba(255,255,255,0.2)' }
//           ]}
//           onPress={toggleMute}
//         >
//           <Text style={styles.icon}>🎤</Text>
//         </TouchableOpacity>

//       </View>
//     </View>
//   );
// };

// export default VoiceCallScreen;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: 'rgba(0, 150, 255, 0.6)', // 🔥 transparent blue
//     justifyContent: 'center',
//     alignItems: 'center',
//   },

//   name: {
//     fontSize: 26,
//     color: '#fff',
//     fontWeight: 'bold',
//   },

//   status: {
//     marginTop: 10,
//     fontSize: 16,
//     color: '#fff',
//   },

//   actions: {
//     flexDirection: 'row',
//     marginTop: 60,
//     alignItems: 'center',
//   },

//   controlBtn: {
//     backgroundColor: 'rgba(255,255,255,0.2)',
//     padding: 18,
//     borderRadius: 50,
//     marginHorizontal: 15,
//   },

//   endBtn: {
//     backgroundColor: '#ef4444',
//     padding: 20,
//     borderRadius: 60,
//   },

//   endText: {
//     color: '#fff',
//     fontWeight: 'bold',
//   },

//   icon: {
//     fontSize: 20,
//     color: '#fff',
//   },
// });

//=======Video Working , UI only change=================
// import { useEffect, useRef, useState } from 'react';
// import {
//   PermissionsAndroid,
//   Platform,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';

// import {
//   ChannelProfileType,
//   ClientRoleType,
//   RtcSurfaceView,
//   VideoSourceType,
// } from 'react-native-agora';

// import InCallManager from 'react-native-incall-manager';
// import { initAgoraEngine } from '../../agora/AgoraEngine.jsx';
// import privateAPI from '../../api/privateAPI.js';
// import { useCall } from '../../context/CallContext';
// import { Animated, Image } from 'react-native';

// const VoiceCallScreen = ({ navigation }) => {
//   const scaleAnim = useRef(new Animated.Value(1)).current;
//   const { callState, resetCall } = useCall();

//   const engineRef = useRef(null);
//   const hasJoinedRef = useRef(false);

//   const [remoteUid, setRemoteUid] = useState(null);
//   const [status, setStatus] = useState('');
//   const [seconds, setSeconds] = useState(0);

//   const [isMuted, setIsMuted] = useState(false);
//   const [speakerOn, setSpeakerOn] = useState(true);
//   const [isVideo, setIsVideo] = useState(false);


//   // 🔐 PERMISSIONS

//   const requestPermission = async () => {
//     if (Platform.OS === 'android') {
//       await PermissionsAndroid.requestMultiple([
//         PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
//         PermissionsAndroid.PERMISSIONS.CAMERA,
//       ]);
//     }
//   };

//   useEffect(() => {
//   Animated.loop(
//     Animated.sequence([
//       Animated.timing(scaleAnim, {
//         toValue: 1.4,
//         duration: 1000,
//         useNativeDriver: true,
//       }),
//       Animated.timing(scaleAnim, {
//         toValue: 1,
//         duration: 1000,
//         useNativeDriver: true,
//       }),
//     ])
//   ).start();
// }, []);

//   // ⏱ TIMER

//   useEffect(() => {
//     let timer;

//     if (remoteUid !== null) {
//       timer = setInterval(() => {
//         setSeconds(prev => prev + 1);
//       }, 1000);
//     }

//     return () => clearInterval(timer);
//   }, [remoteUid]);

//   const formatTime = () => {
//     const m = Math.floor(seconds / 60);
//     const s = seconds % 60;
//     return `${m}:${s < 10 ? '0' : ''}${s}`;
//   };


//   // 🔥 CALL STATE

//   useEffect(() => {
//     if (!callState) return;

//     // 📞 OUTGOING

//     if (callState.status === 'OUTGOING') {
//       console.log("Check outgoing is audio")
//       setStatus('Calling...');
//       InCallManager.start({ media: 'audio' });
//       InCallManager.startRingback();
//       startAgoraCall();
//     }


//     // ✅ ACCEPTED

//     if (callState.status === 'ACCEPTED') {
//       setStatus('Connecting...');
//       startAgoraCall();
//     }

//   }, [callState]);


//   // 🚀 START AGORA

//   const startAgoraCall = async () => {
//     if (hasJoinedRef.current) return;
//     hasJoinedRef.current = true;

//     await requestPermission();

//     const engine = initAgoraEngine();
//     engineRef.current = engine;

//     global.agoraEngine = engine;

//     InCallManager.stopRingback();

//     engine.registerEventHandler({
//       onJoinChannelSuccess: () => {
//         console.log('✅ Joined channel');
//         setStatus('Ringing...');
//       },

//       onUserJoined: (uid) => {
//         console.log('👤 Remote joined UID:', uid);


//  setRemoteUid(uid);
//         setStatus('Connected');
//         if (callState?.type === 'video') {
//     console.log('🎥 Both joined → enable video');

//     setTimeout(() => {
//       global.enableVideoCall?.();
//     }, 300);
//   }
//       },

//       onUserOffline: () => {
//         console.log('👤 Remote left');
//         setRemoteUid(null);
//       },
//     });

//     engine.enableAudio();
//     engine.enableVideo(); 

//     engine.setEnableSpeakerphone(true);
//     engine.joinChannel(
//       callState.token,
//       callState.channel,
//       Number(callState.uid),
//       {
//         channelProfile: ChannelProfileType.ChannelProfileCommunication,
//         clientRoleType: ClientRoleType.ClientRoleBroadcaster,
//       }
//     );
//   };


//   // 🎥 VIDEO REQUEST

//   const requestVideoUpgrade = async () => {
//     if (!callState?.isCaller) {
//       console.log('❌ Only caller can send request');
//       return;
//     }

//     try {
//       await privateAPI.post('/api/call/video-action', {
//         callerId: Number(callState.uid),
//         receiverId: Number(callState.remoteUserId),
//         channelName: callState.channel,
//         actionType: 'request',
//       });
//     } catch (e) {
//       console.log('❌ Video request failed', e);
//     }
//   };


//   // 🎥 ENABLE VIDEO (CRITICAL FIX)

//   useEffect(() => {
//     global.enableVideoCall = () => {
//       console.log('🎥 Enabling video BOTH USERS');

//       const engine = engineRef.current;
//       if (!engine) return;

//       setIsVideo(true);

//       engine.enableVideo();
//       engine.enableLocalVideo(true);
//       engine.muteLocalVideoStream(false);
//       engine.startPreview();

//       // 🔥 FORCE REMOTE UID (FINAL FIX)
//       if (!remoteUid && callState?.remoteUserId) {
//         console.log('⚡ Force remote UID');

//         setRemoteUid(callState.remoteUserId);
//       }
//     };
//   }, []);


//   const cleanupCall = async () => {
//     console.log('🧹 Cleaning up call');

//     try {
//       // 🔥 STOP AUDIO SYSTEM
//       InCallManager.stop();

//       if (engineRef.current) {
//         // 🔥 STOP VIDEO + AUDIO
//         engineRef.current.stopPreview();
//         engineRef.current.muteLocalAudioStream(true);
//         engineRef.current.muteLocalVideoStream(true);

//         await engineRef.current.leaveChannel();
//       }

//       // 🔥 RESET FLAGS
//       hasJoinedRef.current = false;

//     } catch (e) {
//       console.log('❌ Cleanup error', e);
//     }
//   };


//   // 📞 END CALL

//   const endCall = async () => {
//     try {
//       console.log('📴 Ending call');

//       await privateAPI.post('/api/call/end', {
//         userId: Number(callState.uid),
//         channelName: callState.channel,
//         status: remoteUid ? 'ended' : 'cancelled',
//         userName: callState.remoteName || 'User',
//       });

//       await cleanupCall(); // ✅ FIX

//       resetCall();

//       if (navigation.canGoBack()) {
//         navigation.goBack();
//       }

//     } catch (e) {
//       console.log('❌ End call error', e?.response?.data || e.message);
//     }
//   };

//   useEffect(() => {
//     if (!callState) {
//       console.log('📴 Call ended from WS (receiver)');

//       cleanupCall();

//       if (navigation.canGoBack()) {
//         navigation.goBack();
//       }
//     }
//   }, [callState]);


//   // 🎛 CONTROLS

//   const toggleVideo = () => {
//     if (!isVideo) {
//       requestVideoUpgrade();
//     }
//   };

//   const toggleMute = () => {
//     engineRef.current?.muteLocalAudioStream(!isMuted);
//     setIsMuted(!isMuted);
//   };

//   const toggleSpeaker = () => {
//     engineRef.current?.setEnableSpeakerphone(!speakerOn);
//     setSpeakerOn(!speakerOn);
//   };


//   if (!callState) return null;


//   // 🎨 UI

//   return (
//     <View style={styles.container}>

//       {isVideo ? (
//         <View style={{ flex: 1, width: '100%' }}>

//           {/* REMOTE VIDEO */}
//           {remoteUid !== null ? (
//             <RtcSurfaceView
//               style={styles.remoteVideo}
//               canvas={{
//                 uid: remoteUid,
//                 sourceType: VideoSourceType.VideoSourceRemote,
//               }}
//             />
//           ) : (
//             <Text style={{ color: '#fff' }}>Waiting for video...</Text>
//           )}

//           {/* LOCAL VIDEO */}
//           <RtcSurfaceView
//             style={styles.localVideo}
//             canvas={{
//               uid: 0,
//               sourceType: VideoSourceType.VideoSourceCamera,
//             }}
//           />

//           {/* CONTROLS */}
//           <View style={styles.controls}>
//             <TouchableOpacity onPress={toggleSpeaker} style={styles.btn}>
//               <Text style={styles.icon}>🔊</Text>
//             </TouchableOpacity>

//             <TouchableOpacity style={styles.endBtn} onPress={endCall}>
//               <Text style={styles.icon}>End</Text>
//             </TouchableOpacity>

//             <TouchableOpacity onPress={toggleMute} style={styles.btn}>
//               <Text style={styles.icon}>🎤</Text>
//             </TouchableOpacity>
//           </View>

//         </View>
//       ) : (
//         <>
//           <Text style={styles.name}>
//             {callState?.remoteName || 'User'}
//           </Text>

//           <Text style={styles.status}>
//             {remoteUid !== null ? formatTime() : status}
//           </Text>

//           <View style={styles.controls}>
//             <TouchableOpacity onPress={toggleVideo} style={styles.btn}>
//               <Text style={styles.icon}>🎥</Text>
//             </TouchableOpacity>

//             <TouchableOpacity style={styles.endBtn} onPress={endCall}>
//               <Text style={styles.icon}>End</Text>
//             </TouchableOpacity>

//             <TouchableOpacity onPress={toggleMute} style={styles.btn}>
//               <Text style={styles.icon}>🎤</Text>
//             </TouchableOpacity>

//             <TouchableOpacity onPress={toggleSpeaker} style={styles.btn}>
//               <Text style={styles.icon}>🔊</Text>
//             </TouchableOpacity>
//           </View>
//         </>
//       )}
//     </View>
//   );
// };

// export default VoiceCallScreen;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#000',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },

//   name: { color: '#fff', fontSize: 24 },
//   status: { color: '#fff', marginTop: 10 },

//   controls: { flexDirection: 'row', marginTop: 40 },

//   btn: {
//     margin: 10,
//     padding: 15,
//     backgroundColor: '#333',
//     borderRadius: 50,
//   },

//   endBtn: {
//     margin: 10,
//     padding: 15,
//     backgroundColor: 'red',
//     borderRadius: 50,
//   },

//   icon: { color: '#fff' },

//   remoteVideo: { flex: 1, borderWidth: 3, borderColor: 'red' },

//   localVideo: {
//     position: 'absolute',
//     width: 120,
//     height: 160,
//     top: 50,
//     right: 10,
//   },
// });

//==================Working code =================

// import { useEffect, useRef, useState } from 'react';
// import {
//   Animated,
//   Image,
//   PermissionsAndroid,
//   Platform,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';

// import {
//   ChannelProfileType,
//   ClientRoleType,
//   RtcSurfaceView,
//   VideoSourceType,
// } from 'react-native-agora';

// import { BackHandler } from 'react-native';
// import InCallManager from 'react-native-incall-manager';
// import { initAgoraEngine } from '../../agora/AgoraEngine.jsx';
// import privateAPI from '../../api/privateAPI.js';
// import { useCall } from '../../context/CallContext';

// const VoiceCallScreen = ({ navigation }) => {
//   const { callState, resetCall, setIsMinimized, isJoined, setIsJoined, remoteUid, setRemoteUid, setCallStartTime, callStartTime, setCallState } = useCall();
// console.log("----,callStat,,,----", callState, resetCall, setIsMinimized, isJoined, setIsJoined, remoteUid, setRemoteUid, setCallStartTime, callStartTime)
//   const engineRef = useRef(null);

//   const [status, setStatus] = useState('');
//   const [, forceUpdate] = useState(0);
//   const [isMuted, setIsMuted] = useState(false);
//   const [speakerOn, setSpeakerOn] = useState(true);
//   const [isVideo, setIsVideo] = useState(false);
//   // 🔥 animation
//   const scaleAnim = useRef(new Animated.Value(1)).current;

//   useEffect(() => {
//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(scaleAnim, {
//           toValue: 1.4,
//           duration: 1000,
//           useNativeDriver: true,
//         }),
//         Animated.timing(scaleAnim, {
//           toValue: 1,
//           duration: 1000,
//           useNativeDriver: true,
//         }),
//       ])
//     ).start();
//   }, []);

//   const requestPermission = async () => {
//     if (Platform.OS === 'android') {
//       await PermissionsAndroid.requestMultiple([
//         PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
//         PermissionsAndroid.PERMISSIONS.CAMERA,
//       ]);
//     }
//   };

//   // ⏱ TIMER
//   useEffect(() => {
//     let interval;

//     if (callStartTime) {
//       interval = setInterval(() => {
//         forceUpdate(prev => prev + 1);
//       }, 1000);
//     }

//     return () => clearInterval(interval);
//   }, [callStartTime]);

//   const formatTime = () => {
//     if (!callStartTime) return status;

//     const diff = Math.floor((Date.now() - callStartTime) / 1000);

//     const m = Math.floor(diff / 60);
//     const s = diff % 60;

//     return `${m}:${s < 10 ? '0' : ''}${s}`;
//   };

//   // 🔥 CALL STATE
//   useEffect(() => {
//     if (!callState) return;
//     console.log("Isjoined    ", isJoined)
//     if (isJoined) return;

//     if (callState.status === 'OUTGOING') {
//       setStatus('Calling...');
//       InCallManager.start({ media: 'audio' });
//       InCallManager.startRingback();
//       startAgoraCall();
//     }

//     if (callState.status === 'ACCEPTED') {
//       setStatus('Connecting...');
//       startAgoraCall();
//     }
//   }, [callState]);

//   // 🚀 START AGORA
//   const startAgoraCall = async () => {

//     console.log("Start agora call navigae from banner   ", isJoined)
//     if (isJoined) return; // ✅ PREVENT REJOIN

//     setIsJoined(true);
//     console.log("first")


//     await requestPermission();

//     const engine = initAgoraEngine();
//     engineRef.current = engine;
// console.log("Global agora engine")
//     global.agoraEngine = engine;

//     engine.registerEventHandler({
//       onJoinChannelSuccess: () => {
//         console.log("Enter register    ")
//         setStatus('Ringing...');
//       },

//       onUserJoined: (uid) => {
//         setRemoteUid(uid);
//         InCallManager.stopRingback();
//         setStatus('Connected');
//         if (!callStartTime) {
//           const now = Date.now();

//           // 🔥 round to nearest second
//           const syncedTime = Math.floor(now / 1000) * 1000;

//           setCallStartTime(syncedTime);
//         }
//         if (callState?.type === 'video') {
//           setTimeout(() => {
//             global.enableVideoCall?.();
//           }, 300);
//         }
//       },

//       onUserOffline: () => {
//         setRemoteUid(null);
//       },
//     });

//     engine.enableAudio();
//     engine.enableVideo();

//     engine.setEnableSpeakerphone(true);
//     engine.joinChannel(
//       callState.token,
//       callState.channel,
//       Number(callState.uid),
//       {
//         channelProfile: ChannelProfileType.ChannelProfileCommunication,
//         clientRoleType: ClientRoleType.ClientRoleBroadcaster,
//       }
//     );
//   };
//   const requestVideoUpgrade = async () => {
//     try {
//       await privateAPI.post('/api/call/video-action', {
//         callerId: Number(callState.uid),
//         receiverId: Number(callState.remoteUserId),
//         channelName: callState.channel,
//         actionType: 'request',
//       });
//     } catch (e) {
//       console.log('❌ Video request failed', e);
//     }
//   };

//   useEffect(() => {
//     global.enableVideoCall = () => {
//       const engine = engineRef.current;
//       if (!engine) return;

//       setIsVideo(true);

//       engine.enableVideo();
//       engine.enableLocalVideo(true);
//       engine.muteLocalVideoStream(false);
//       engine.startPreview();

//       if (!remoteUid && callState?.remoteUserId) {
//         setRemoteUid(callState.remoteUserId);
//       }
//     };
//   }, []);

//   useEffect(() => {
//     const backAction = () => {
//       if (callState) {
//         setIsMinimized(true);
//         navigation.goBack();
//         return true; // prevent default
//       }
//       return false;
//     };

//     const backHandler = BackHandler.addEventListener(
//       'hardwareBackPress',
//       backAction
//     );

//     return () => backHandler.remove();
//   }, [callState]);

//   const cleanupCall = async () => {
//   try {

//     console.log('🧹 CLEANUP CALL START');

//     // 🔥 STOP RING / AUDIO SESSION
//     InCallManager.stopRingback();
//     InCallManager.stopRingtone();
//     InCallManager.stop(); // 🔥 IMPORTANT

//     // 🔥 FORCE SPEAKER OFF
//     InCallManager.setSpeakerphoneOn(false);

//     // 🔥 AGORA CLEANUP
//     if (engineRef.current) {
//       engineRef.current.stopPreview();
//       engineRef.current.muteLocalAudioStream(true);
//       engineRef.current.muteLocalVideoStream(true);
//       await engineRef.current.leaveChannel();
//     }

//     // 🔥 RESET ENGINE
//     engineRef.current = null;
//     global.agoraEngine = null;

//     // 🔥 RESET STATES
//     setIsJoined(false);
//     setRemoteUid(null);
//     setCallStartTime(null);
//     setIsMuted(false);
//     setSpeakerOn(false);

//     console.log('✅ CLEANUP DONE');

//   } catch (e) {
//     console.log('❌ CLEANUP ERROR', e);
//   }
// };

//   const endCall = async () => {
//     try {

//       console.log('end callll chck field  ', callState.uid,'    ', callState.channel, '  ',remoteUid)
//       await privateAPI.post('/api/call/end', {
//         userId: Number(callState.uid),
//         channelName: callState.channel,
//         status: remoteUid ? 'ended' : 'cancelled',
//         userName: callState.remoteName || 'User',
//       });

//       await cleanupCall();
//       resetCall();

//       if (navigation.canGoBack()) navigation.goBack();
//     } catch (e) { }
//   };

//   useEffect(() => {
//     console.log("Console for back    ", callState)
//     if (!callState) {
//       cleanupCall();
//       if (navigation.canGoBack()) navigation.goBack();
//     }
//   }, [callState]);

//   // 🎛 CONTROLS
//   const toggleVideo = () => {
//     console.log("check video ")
//     if (!isVideo) requestVideoUpgrade();
//   };

//   const toggleMute = () => {
//     engineRef.current?.muteLocalAudioStream(!isMuted);
//     setIsMuted(!isMuted);
//   };

//   const toggleSpeaker = () => {
//     engineRef.current?.setEnableSpeakerphone(!speakerOn);
//     setSpeakerOn(!speakerOn);
//   };

//   if (!callState) return null;


//   return (
//     <View style={styles.container}>

//       {/* ================= VIDEO UI ================= */}
//       {callState.type === 'video' ? (
//         <View style={{ flex: 1, width: '100%' }}>

//           {/* REMOTE OR SELF */}
//           {remoteUid !== null ? (
//             <RtcSurfaceView
//               style={{ flex: 1 }}
//               canvas={{
//                 uid: remoteUid,
//                 sourceType: VideoSourceType.VideoSourceRemote,
//               }}
//             />
//           ) : (
//             <RtcSurfaceView
//               style={{ flex: 1 }}
//               canvas={{
//                 uid: 0,
//                 sourceType: VideoSourceType.VideoSourceCamera,
//               }}
//             />
//           )}

//           {/* TOP INFO */}
//           <View style={styles.topOverlay}>
//             <Text style={styles.name}>
//               {callState?.remoteName || 'User'}
//             </Text>
//             <Text style={styles.status}>
//               {remoteUid !== null ? formatTime() : status}
//             </Text>
//           </View>

//           {/* LOCAL SMALL */}
//           {remoteUid !== null && (
//             <RtcSurfaceView
//               style={styles.localVideo}
//               canvas={{
//                 uid: 0,
//                 sourceType: VideoSourceType.VideoSourceCamera,
//               }}
//             />
//           )}

//           {/* CONTROLS */}
//           <View style={styles.controls}>
//             <TouchableOpacity onPress={toggleSpeaker} style={styles.btn}>
//               <Text style={styles.icon}>🔊</Text>
//             </TouchableOpacity>

//             <TouchableOpacity style={styles.endBtn} onPress={endCall}>
//               <Text style={styles.icon}>End</Text>
//             </TouchableOpacity>

//             <TouchableOpacity onPress={toggleMute} style={styles.btn}>
//               <Text style={styles.icon}>🎤</Text>
//             </TouchableOpacity>
//           </View>

//         </View>
//       ) : (

//         /* ================= VOICE UI ================= */
//         <>
//           <View style={styles.center}>

//             <Animated.View
//               style={[
//                 styles.wave,
//                 { transform: [{ scale: scaleAnim }] },
//               ]}
//             />

//             <Image
//               source={{
//                 uri:
//                   callState?.remoteAvatar ||
//                   'https://i.pravatar.cc/300',
//               }}
//               style={styles.avatar}
//             />

//             <Text style={styles.name}>
//               {callState?.remoteName || 'User'}
//             </Text>

//             <Text style={styles.status}>
//               {remoteUid !== null ? formatTime() : status}
//             </Text>
//           </View>

//           <View style={styles.controls}>
//             <TouchableOpacity onPress={toggleSpeaker} style={styles.btn}>
//               <Text style={styles.icon}>🔊</Text>
//             </TouchableOpacity>

//             <TouchableOpacity style={styles.endBtn} onPress={endCall}>
//               <Text style={styles.icon}>End</Text>
//             </TouchableOpacity>

//             <TouchableOpacity onPress={toggleMute} style={styles.btn}>
//               <Text style={styles.icon}>🎤</Text>
//             </TouchableOpacity>

//             {remoteUid !== null && (
//               <TouchableOpacity onPress={toggleVideo} style={styles.btn}>
//                 <Text style={styles.icon}>🎥</Text>
//               </TouchableOpacity>
//             )}
//           </View>
//         </>
//       )}
//     </View>
//   );
// };

// export default VoiceCallScreen;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#000',
//   },

//   center: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },

//   wave: {
//     position: 'absolute',
//     width: 180,
//     height: 180,
//     borderRadius: 90,
//     backgroundColor: 'rgba(255,255,255,0.1)',
//   },

//   avatar: {
//     width: 120,
//     height: 120,
//     borderRadius: 60,
//   },

//   name: {
//     color: '#fff',
//     fontSize: 24,
//     marginTop: 15,
//   },

//   status: {
//     color: '#ccc',
//     marginTop: 5,
//   },

//   controls: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     marginBottom: 40,
//   },

//   btn: {
//     margin: 10,
//     padding: 15,
//     backgroundColor: '#333',
//     borderRadius: 50,
//   },

//   endBtn: {
//     margin: 10,
//     padding: 15,
//     backgroundColor: 'red',
//     borderRadius: 50,
//   },

//   icon: {
//     color: '#fff',
//   },

//   topOverlay: {
//     position: 'absolute',
//     top: 60,
//     width: '100%',
//     alignItems: 'center',
//   },

//   localVideo: {
//     position: 'absolute',
//     width: 120,
//     height: 160,
//     top: 60,
//     right: 10,
//     borderRadius: 10,
//     overflow: 'hidden',
//   },
// });
//===========UI modify final============


import { useContext, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  ChannelProfileType,
  ClientRoleType,
  RtcSurfaceView,
  VideoSourceType,
} from 'react-native-agora';

import { BackHandler } from 'react-native';
import InCallManager from 'react-native-incall-manager';
import { ThemeContext } from '../../../src/theme/ThemeProvider.jsx';
import { initAgoraEngine } from '../../agora/AgoraEngine.jsx';
import privateAPI from '../../api/privateAPI.js';
import { useCall } from '../../context/CallContext';

const VoiceCallScreen = ({ navigation }) => {
  const { callState, resetCall, setIsMinimized, isJoined, setIsJoined, remoteUid, setRemoteUid, setCallStartTime, callStartTime, setCallState } = useCall();
  console.log("----,callStat,,,----", callState, resetCall, setIsMinimized, isJoined, setIsJoined, remoteUid, setRemoteUid, setCallStartTime, callStartTime)
  const engineRef = useRef(null);
  const theme = useContext(ThemeContext);
  const [status, setStatus] = useState('');
  const [, forceUpdate] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [isVideo, setIsVideo] = useState(false);
  // 🔥 animation
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.4,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const requestPermission = async () => {
    if (Platform.OS === 'android') {
      await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        PermissionsAndroid.PERMISSIONS.CAMERA,
      ]);
    }
  };

  // ⏱ TIMER
  useEffect(() => {
    let interval;

    if (callStartTime) {
      interval = setInterval(() => {
        forceUpdate(prev => prev + 1);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [callStartTime]);

  const formatTime = () => {
    if (!callStartTime) return status;

    const diff = Math.floor((Date.now() - callStartTime) / 1000);

    const m = Math.floor(diff / 60);
    const s = diff % 60;

    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // 🔥 CALL STATE
  useEffect(() => {
    if (!callState) return;
    console.log("Isjoined    ", isJoined)
    if (isJoined) return;

    if (callState.status === 'OUTGOING') {
      setStatus('Calling...');
      InCallManager.start({ media: 'audio' });
      InCallManager.startRingback();
      startAgoraCall();
    }

    if (callState.status === 'ACCEPTED') {
      setStatus('Connecting...');
      startAgoraCall();
    }
  }, [callState]);

  // 🚀 START AGORA
  const startAgoraCall = async () => {

    console.log("Start agora call navigae from banner   ", isJoined)
    if (isJoined) return; // ✅ PREVENT REJOIN

    setIsJoined(true);
    console.log("first")


    await requestPermission();

    const engine = initAgoraEngine();
    engineRef.current = engine;
    console.log("Global agora engine")
    global.agoraEngine = engine;

    engine.registerEventHandler({
      onJoinChannelSuccess: () => {
        console.log("Enter register    ")
        setStatus('Ringing...');
      },

      onUserJoined: (uid) => {
        setRemoteUid(uid);
        InCallManager.stopRingback();
        setStatus('Connected');
        if (!callStartTime) {
          const now = Date.now();

          // 🔥 round to nearest second
          const syncedTime = Math.floor(now / 1000) * 1000;

          setCallStartTime(syncedTime);
        }
        if (callState?.type === 'video') {
          setTimeout(() => {
            global.enableVideoCall?.();
          }, 300);
        }
      },

      onUserOffline: () => {
        setRemoteUid(null);
      },
    });

    engine.enableAudio();
    engine.enableVideo();

    engine.setEnableSpeakerphone(true);
    engine.joinChannel(
      callState.token,
      callState.channel,
      Number(callState.uid),
      {
        channelProfile: ChannelProfileType.ChannelProfileCommunication,
        clientRoleType: ClientRoleType.ClientRoleBroadcaster,
      }
    );
  };
  const requestVideoUpgrade = async () => {
    try {
      await privateAPI.post('/api/call/video-action', {
        callerId: Number(callState.uid),
        receiverId: Number(callState.remoteUserId),
        channelName: callState.channel,
        actionType: 'request',
      });
    } catch (e) {
      console.log('❌ Video request failed', e);
    }
  };

  useEffect(() => {
    global.enableVideoCall = () => {
      const engine = engineRef.current;
      if (!engine) return;

      setIsVideo(true);

      engine.enableVideo();
      engine.enableLocalVideo(true);
      engine.muteLocalVideoStream(false);
      engine.startPreview();

      if (!remoteUid && callState?.remoteUserId) {
        setRemoteUid(callState.remoteUserId);
      }
    };
  }, []);

  useEffect(() => {
    const backAction = () => {
      if (callState) {
        setIsMinimized(true);
        navigation.goBack();
        return true; // prevent default
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, [callState]);

  const cleanupCall = async () => {
    try {

      console.log('🧹 CLEANUP CALL START');

      // 🔥 STOP RING / AUDIO SESSION
      InCallManager.stopRingback();
      InCallManager.stopRingtone();
      InCallManager.stop(); // 🔥 IMPORTANT

      // 🔥 FORCE SPEAKER OFF
      InCallManager.setSpeakerphoneOn(false);

      // 🔥 AGORA CLEANUP
      if (engineRef.current) {
        engineRef.current.stopPreview();
        engineRef.current.muteLocalAudioStream(true);
        engineRef.current.muteLocalVideoStream(true);
        await engineRef.current.leaveChannel();
      }

      // 🔥 RESET ENGINE
      engineRef.current = null;
      global.agoraEngine = null;

      // 🔥 RESET STATES
      setIsJoined(false);
      setRemoteUid(null);
      setCallStartTime(null);
      setIsMuted(false);
      setSpeakerOn(false);

      console.log('✅ CLEANUP DONE');

    } catch (e) {
      console.log('❌ CLEANUP ERROR', e);
    }
  };

  const endCall = async () => {
    try {

      console.log('end callll chck field  ', callState.uid, '    ', callState.channel, '  ', remoteUid)
      await privateAPI.post('/api/call/end', {
        userId: Number(callState.uid),
        channelName: callState.channel,
        status: remoteUid ? 'ended' : 'cancelled',
        userName: callState.remoteName || 'User',
      });

      await cleanupCall();
      resetCall();

      if (navigation.canGoBack()) navigation.goBack();
    } catch (e) { }
  };

  useEffect(() => {
    console.log("Console for back    ", callState)
    if (!callState) {
      cleanupCall();
      if (navigation.canGoBack()) navigation.goBack();
    }
  }, [callState]);

  // 🎛 CONTROLS
  const toggleVideo = () => {
    console.log("check video ")
    if (!isVideo) requestVideoUpgrade();
  };

  const toggleMute = () => {
    engineRef.current?.muteLocalAudioStream(!isMuted);
    setIsMuted(!isMuted);
  };

  const toggleSpeaker = () => {
    engineRef.current?.setEnableSpeakerphone(!speakerOn);
    setSpeakerOn(!speakerOn);
  };

  if (!callState) return null;


  return (
    <View style={styles.container}>

      {/* ================= VIDEO UI ================= */}
      {callState.type === 'video' ? (
        <View style={{ flex: 1, width: '100%' }}>

          {/* REMOTE OR SELF */}
          {remoteUid !== null ? (
            <RtcSurfaceView
              style={{ flex: 1 }}
              canvas={{
                uid: remoteUid,
                sourceType: VideoSourceType.VideoSourceRemote,
              }}
            />
          ) : (
            <RtcSurfaceView
              style={{ flex: 1 }}
              canvas={{
                uid: 0,
                sourceType: VideoSourceType.VideoSourceCamera,
              }}
            />
          )}

          {/* TOP INFO */}
          <View style={styles.topOverlay}>
            <Text style={styles.name}>
              {callState?.remoteName || 'User'}
            </Text>
            <Text style={styles.status}>
              {remoteUid !== null ? formatTime() : status}
            </Text>
          </View>

          {/* LOCAL SMALL */}
          {remoteUid !== null && (
            <RtcSurfaceView
              style={styles.localVideo}
              canvas={{
                uid: 0,
                sourceType: VideoSourceType.VideoSourceCamera,
              }}
            />
          )}

          {/* CONTROLS */}
          <View
            style={[
              styles.bottomPanel,
              {
                backgroundColor: "lightgray",
                borderColor: theme.borderColor,
              },
            ]}
          >

            {/* 🔊 SPEAKER */}
            <TouchableOpacity
              onPress={toggleSpeaker}
              activeOpacity={0.7}
              style={[
                styles.controlBtn,
                {
                  backgroundColor: speakerOn
                    ? theme.iconColor
                    : theme.buttonColor,
                },
              ]}
            >
              <Text style={{ color: '#fff', fontSize: 22 }}>🔊</Text>
            </TouchableOpacity>

            {/* ❌ END */}
            <TouchableOpacity
              style={[
                styles.endBtn,
                { backgroundColor: '#ef4444' }, // keep red always
              ]}
              onPress={endCall}
            >
              <Text style={{ color: '#fff', fontSize: 22 }}>📞</Text>
            </TouchableOpacity>

            {/* 🎤 MUTE */}
            <TouchableOpacity
              onPress={toggleMute}
              style={[
                styles.controlBtn,
                {
                  backgroundColor: isMuted
                    ? theme.iconColor
                    : theme.buttonColor,
                },
              ]}
            >
              <Text style={{ color: '#fff', fontSize: 22 }}>🎤</Text>
            </TouchableOpacity>

          </View>

        </View>
      ) : (

        /* ================= VOICE UI ================= */
        <>
          <View style={styles.center}>

            <Animated.View
              style={[
                styles.wave,
                { transform: [{ scale: scaleAnim }] },
              ]}
            />

            <Image
              source={{
                uri:
                  callState?.remoteAvatar ||
                  'https://i.pravatar.cc/300',
              }}
              style={styles.avatar}
            />

            <Text style={styles.name}>
              {callState?.remoteName || 'User'}
            </Text>

            <Text style={styles.status}>
              {remoteUid !== null ? formatTime() : status}
            </Text>
          </View>

          <View
            style={[
              styles.bottomPanel,
              {
                backgroundColor: "lightgray",
                borderColor: theme.borderColor,
              },
            ]}
          >

            {/* 🔊 SPEAKER */}
            <TouchableOpacity
              onPress={toggleSpeaker}
              style={[
                styles.controlBtn,
                {
                  backgroundColor: speakerOn
                    ? theme.iconColor
                    : theme.buttonColor,
                },
              ]}
            >
              <Text style={{ color: '#fff', fontSize: 22 }}>🔊</Text>
            </TouchableOpacity>

            {/* 🎤 MUTE */}
            <TouchableOpacity
              onPress={toggleMute}
              style={[
                styles.controlBtn,
                {
                  backgroundColor: isMuted
                    ? theme.iconColor
                    : theme.buttonColor,
                },
              ]}
            >
              <Text style={{ color: '#fff', fontSize: 22 }}>🎤</Text>
            </TouchableOpacity>

            {/* 🎥 VIDEO */}
            {remoteUid !== null && (
              <>
                <TouchableOpacity
                  onPress={toggleVideo}
                  style={[
                    styles.controlBtn,
                    {
                      backgroundColor: isVideo
                        ? theme.iconColor
                        : theme.buttonColor,
                    },
                  ]}
                >
                  <Text style={{ color: '#fff', fontSize: 22 }}>🎥</Text>
                </TouchableOpacity>
                {/* <TouchableOpacity
                  onPress={() => navigation.navigate('InviteUserScreen', {
                    channelName: callState.channel,
                    groupCallId: callState.groupCallId || null,
                    callType: callState.type,
                  })}
                  style={styles.controlBtn}
                >
                  <Text style={{ color: '#fff', fontSize: 22 }}>➕</Text>
                </TouchableOpacity> */}
              </>
            )}

            {/* ❌ END */}
            <TouchableOpacity
              style={[
                styles.endBtn,
                { backgroundColor: '#ef4444' }, // keep red always
              ]}
              onPress={endCall}
            >
              <Text style={{ color: '#fff', fontSize: 22 }}>📞</Text>
            </TouchableOpacity>


          </View>
        </>
      )}
    </View>
  );
};

export default VoiceCallScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  wave: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },

  name: {
    color: '#fff',
    fontSize: 24,
    marginTop: 15,
  },

  status: {
    color: '#ccc',
    marginTop: 5,
  },


  endBtn: {
    width: 65,
    height: 65,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
  },

  topOverlay: {
    position: 'absolute',
    top: 60,
    width: '100%',
    alignItems: 'center',
  },

  localVideo: {
    position: 'absolute',
    width: 120,
    height: 160,
    top: 60,
    right: 10,
    borderRadius: 10,
    overflow: 'hidden',
  },
  bottomPanel: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',

    marginHorizontal: 20,
    marginBottom: 30,
    paddingVertical: 15,

    borderRadius: 40,
    borderWidth: 1,

    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },

  controlBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },


});