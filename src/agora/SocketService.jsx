// import { Client } from '@stomp/stompjs';
// import SockJS from 'sockjs-client';

// // ✅ All events that should be dispatched to callbacks
// const CALL_EVENTS = [
//     'NEW_CALL_INCOMING',
//     'NEW_GROUP_CALL',
//     'GROUP_CALL_INVITE',
//     'GROUP_USER_JOINED',
//     'GROUP_USER_LEFT',
//     'CALL_REJECTED',
//     'CALL_CANCELLED',
//     'CALL_ACCEPTED',
//     'CALL_ENDED',
//     'CALL_MISSED',
//     'USER_BUSY',
//     'USER_ONLINE_STATUS', // if routed through call socket
// ];

// class SocketService {
//     constructor() {
//         this.stompClient = null;
//         this._connectedSessionToken = null;
//         this._isSubscribed = false;
//         this._onReadyCallback = null;
//         this._callCallbacks = new Map();
//         this._handleFrame = this._handleFrame.bind(this);
//     }

//     _handleFrame(message) {
//         try {
//             const parsedData = JSON.parse(message.body);
//             const { event } = parsedData;

//             if (CALL_EVENTS.includes(event)) {
//                 this._callCallbacks.forEach((fn, name) => {
//                     try { fn(parsedData); }
//                     catch (err) { console.error(`❌ [CallSocket] Callback error [${name}]:`, err); }
//                 });
//                 return;
//             }

//             console.log('⚠️ [CallSocket] Unhandled event:', event);
//         } catch (error) {
//             console.error('❌ [CallSocket] Parse error:', error);
//         }
//     }

//     connect(sessionToken, userId, onCallEvent) {
//         if (!sessionToken) {
//             console.log('❌ [CallSocket] No sessionToken');
//             return;
//         }

//         // ✅ Register callback immediately, before even connecting
//         if (onCallEvent) {
//             this._callCallbacks.set('__app__', onCallEvent);
//         }

//         if (this.stompClient?.active && this._connectedSessionToken === sessionToken) {
//             console.log('⚠️ [CallSocket] Already connected with same token — skipping');
//             return;
//         }

//         if (this.stompClient) {
//             console.log('🔄 [CallSocket] Killing old connection');
//             this.stompClient.deactivate();
//             this.stompClient = null;
//             this._connectedSessionToken = null;
//             this._isSubscribed = false;
//         }

//         this._connectedSessionToken = sessionToken;

//         this.stompClient = new Client({
//             webSocketFactory: () => new SockJS('https://filmhookapps.com/ws'),
//             connectHeaders: { sessionToken, userId },
//             debug: (str) => console.log('🔧 [CallSTOMP]', str),
//             reconnectDelay: 5000,
//         });

//         this.stompClient.onConnect = () => {
//             console.log('✅ [CallSocket] Connected — userId:', userId);
//             this.stompClient.subscribe('/user/queue/call', this._handleFrame);
//             this._isSubscribed = true;

//             if (this._onReadyCallback) {
//                 this._onReadyCallback();
//                 this._onReadyCallback = null;
//             }
//         };

//         this.stompClient.onDisconnect = () => {
//             this._isSubscribed = false;
//             console.log('🔴 [CallSocket] Disconnected');
//         };

//         this.stompClient.onStompError = (f) =>
//             console.error('❌ [CallSocket] STOMP error:', f.headers['message']);
//         this.stompClient.onWebSocketError = (e) =>
//             console.error('❌ [CallSocket] WS error:', e);

//         this.stompClient.activate();
//     }

//     // ✅ Use .active consistently (not .connected)
//     isConnected() {
//         return !!this.stompClient?.active;
//     }

//     onReady(cb) {
//         if (this._isSubscribed) cb();
//         else this._onReadyCallback = cb;
//     }

//     setCallCallback(nameOrFn, fn) {
//         if (typeof nameOrFn === 'function') {
//             this._callCallbacks.set('__default__', nameOrFn);
//         } else {
//             this._callCallbacks.set(nameOrFn, fn);
//         }
//     }

//     clearCallCallback(name) {
//         this._callCallbacks.delete(name ?? '__default__');
//     }

//     clearAllCallCallbacks() {
//         this._callCallbacks.clear();
//     }

//     sendMessage(destination, body) {
//         if (!this.stompClient?.connected) {
//             console.log('❌ [CallSocket] Cannot send — not connected');
//             return;
//         }
//         this.stompClient.publish({ destination, body: JSON.stringify(body) });
//     }

//     disconnect() {
//         if (this.stompClient) {
//             this.stompClient.deactivate();
//             this.stompClient = null;
//             this._connectedSessionToken = null;
//             this._isSubscribed = false;
//             this._onReadyCallback = null;
//         }
//     }
// }

// export default new SocketService();

//-------Dinesh Code --------------


// import { Client } from '@stomp/stompjs';
// import SockJS from 'sockjs-client';
// import { setCallStateGlobal } from '../context/CallContext';

// let stompClient = null;

// // 🔥 PASS sessionToken + userId
// export const connectSocket = (userId, sessionToken) => {
//     if (stompClient && stompClient.connected) {
//         console.log('⚠️ Socket already connected');
//         return;
//     }

//     stompClient = new Client({
//         webSocketFactory: () =>
//             new SockJS('http://192.168.0.120:8080/ws'), // 🔥 your URL

//         connectHeaders: {
//             sessionToken: sessionToken, // 🔥 VERY IMPORTANT
//         },

//         debug: (str) => {
//             console.log('STOMP:', str);
//         },

//         reconnectDelay: 5000,

//         onConnect: () => {
//             console.log('✅ WebSocket Connected');

//             // 🔥 SUBSCRIBE
//             stompClient.subscribe('/user/queue/call', (message) => {
//                 const payload = JSON.parse(message.body);

//                 console.log('📩 WS MESSAGE:', payload);

//                 handleCallEvents(payload.event, payload.data);
//             });
//         },

//         onStompError: (frame) => {
//             console.log('❌ Broker error:', frame.headers['message']);
//         },

//         onWebSocketError: (error) => {
//             console.log('❌ WebSocket error:', error);
//         },
//     });

//     stompClient.activate();
// };

// // 🔌 DISCONNECT
// export const disconnectSocket = () => {
//     if (stompClient) {
//         stompClient.deactivate();
//         stompClient = null;
//         console.log('🔌 Socket disconnected');
//     }
// };

// // HANDLE EVENTS

// const handleCallEvents = (event, data) => {
//     console.log('🔥 CALL EVENT:', event, data);

//     switch (event) {

//         case 'CALL_ACCEPTED':
//             setCallStateGlobal(prev => ({
//                 ...prev,
//                 status: 'ACCEPTED',
//             }));
//             break;

//         case 'CALL_CANCELLED':
//         case 'CALL_REJECTED':
//         case 'CALL_ENDED':
//         case 'CALL_MISSED':

//             setCallStateGlobal(prev => {
//                 if (!prev) return null;

//                 // Ignore if different call
//                 if (prev.channel !== data?.channelName) {
//                     return prev;
//                 }

//                 return null;
//             });

//             break;

//         case 'NEW_CALL_INCOMING':
//             setCallStateGlobal({
//                 status: 'INCOMING',
//                 channel: data.channelName,
//                 uid: data.callerId,
//                 remoteName: data.userName,
//                 type: data.callType,
//                 isCaller: false,
//             });
//             break;

//         case 'VIDEO_UPGRADE_REQUEST':

//             setCallStateGlobal(prev => {
//                 if (!prev || prev.channel !== data.channelName) return prev;

//                 console.log('🎥 Incoming video request');

//                 return {
//                     ...prev,
//                     videoUpgradeRequest: true,
//                 };
//             });

//             break;


//         case 'VIDEO_UPGRADE_ACCEPTED':

//             setCallStateGlobal(prev => {
//                 if (!prev || prev.channel !== data.channelName) return prev;

//                 console.log('🎥 Video accepted → switching both users');

//                 return {
//                     ...prev,
//                     type: 'video', // 🔥 SWITCH MODE
//                     videoUpgradeRequest: false,
//                 };
//             });

//             break;


//         case 'VIDEO_UPGRADE_REJECTED':

//             console.log('❌ Video request rejected');

//             setCallStateGlobal(prev => ({
//                 ...prev,
//                 videoUpgradeRequest: false,
//             }));

//             break;

//         default:
//             console.log('⚠️ Unknown event:', event);
//     }
// };

//====================

import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { setCallStateGlobal } from '../context/CallContext';
import { navigationRef } from '../legacy/Screens/navigationService';

let stompClient = null;

export const connectSocket = (userId, sessionToken) => {
    if (stompClient && stompClient.connected) {
        console.log('⚠️ Socket already connected');
        return;
    }

    stompClient = new Client({
        webSocketFactory: () =>
            new SockJS('https://www.filmhookapps.com/ws'),

        connectHeaders: {
            sessionToken: sessionToken,
        },

        debug: (str) => {
            console.log('STOMP:', str);
        },

        reconnectDelay: 5000,

        onConnect: () => {
            console.log('✅ WebSocket Connected');

            stompClient.subscribe('/user/queue/call', (message) => {
                const payload = JSON.parse(message.body);

                console.log('📩 WS MESSAGE:', payload);

                handleCallEvents(payload.event, payload.data);
            });
        },

        onStompError: (frame) => {
            console.log('❌ Broker error:', frame.headers['message']);
        },

        onWebSocketError: (error) => {
            console.log('❌ WebSocket error:', error);
        },
    });

    stompClient.activate();
};

export const disconnectSocket = () => {
    if (stompClient) {
        stompClient.deactivate();
        stompClient = null;
        console.log('🔌 Socket disconnected');
    }
};

// HANDLE EVENTS (FINAL FIXED)
const handleCallEvents = (event, data) => {
    console.log('CALL EVENT:', event, data);

    switch (event) {


        // 📞 CALL EVENTS


        case 'CALL_ACCEPTED':
            setCallStateGlobal(prev => {
                if (!prev) return prev;

                console.log('Call accepted');

                return {
                    ...prev,
                    status: 'ACCEPTED',
                };
            });
            break;
        case 'CALL_CANCELLED':
        case 'CALL_REJECTED':
        case 'CALL_ENDED':
        case 'CALL_MISSED':

            setCallStateGlobal(prev => {
                if (!prev) return null;

                if (prev.channel !== data?.channelName) {
                    return prev;
                }

                return null;
            });

            break;

        case 'NEW_CALL_INCOMING':
            setCallStateGlobal({
                status: 'INCOMING',
                channel: data.channelName,

                uid: data.receiverId,          // 👈 current user
                remoteUserId: data.fromUserId,   // 👈 OTHER USER (VERY IMPORTANT)
                remoteAvatar: data.callerPic,
                remoteName: data.userName,
                type: data.callType,
                isCaller: false,
                groupCallId: null,
                participants: []

            });
            break;


        // 🎥 VIDEO UPGRADE FLOW (FIXED)


        case 'VIDEO_UPGRADE_REQUEST':

            setCallStateGlobal(prev => {
                if (!prev || prev.channel !== data.channelName) return prev;

                console.log('🎥 Incoming video request');

                // 🔥 SHOW POPUP (IMPORTANT)
                global.navigationRef?.navigate('VideoUpgradeModal', {
                    request: data,
                });

                return {
                    ...prev,
                    videoUpgradeRequest: true,
                };
            });

            break;


        case 'VIDEO_UPGRADE_ACCEPTED':

            setCallStateGlobal(prev => {
                if (!prev || prev.channel !== data.channelName) return prev;

                console.log('🎥 Video accepted → enabling BOTH');

                // 🔥 THIS IS MOST IMPORTANT
                setTimeout(() => {
                    global.enableVideoCall?.();
                }, 300); // small delay to ensure engine ready

                return {
                    ...prev,
                    type: 'video',
                    videoUpgradeRequest: false,
                };
            });

            break;


        case 'VIDEO_UPGRADE_REJECTED':

            console.log('❌ Video request rejected');

            setCallStateGlobal(prev => {
                if (!prev) return prev;

                return {
                    ...prev,
                    videoUpgradeRequest: false,
                };
            });

            break;
        case 'GROUP_CALL_INVITE':
            console.log('📞 GROUP CALL INVITE', data);

            setCallStateGlobal({
                status: 'INCOMING',
                channel: data.channelName,

                uid: data.receiverId || data.toUserId,
                remoteUserId: data.fromUserId,

                remoteName: data.fromUserName,
                remoteAvatar: data.fromUserPic,

                type: data.callType,
                isCaller: false,

                // 🔥 IMPORTANT
                groupCallId: data.groupCallId,
                participants: [],

                isGroupCall: true,
            });

            navigationRef.navigate('IncomingCall');
            break;

        default:
            console.log('⚠️ Unknown event:', event);
    }
};