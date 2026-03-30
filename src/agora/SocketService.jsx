import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

// ✅ All events that should be dispatched to callbacks
const CALL_EVENTS = [
    'NEW_CALL_INCOMING',
    'NEW_GROUP_CALL',
    'GROUP_CALL_INVITE',
    'GROUP_USER_JOINED',
    'GROUP_USER_LEFT',
    'CALL_REJECTED',
    'CALL_CANCELLED',
    'CALL_ACCEPTED',
    'CALL_ENDED',
    'CALL_MISSED',
    'USER_BUSY',
    'USER_ONLINE_STATUS', // if routed through call socket
];

class SocketService {
    constructor() {
        this.stompClient = null;
        this._connectedSessionToken = null;
        this._isSubscribed = false;
        this._onReadyCallback = null;
        this._callCallbacks = new Map();
        this._handleFrame = this._handleFrame.bind(this);
    }

    _handleFrame(message) {
        try {
            const parsedData = JSON.parse(message.body);
            const { event } = parsedData;

            if (CALL_EVENTS.includes(event)) {
                this._callCallbacks.forEach((fn, name) => {
                    try { fn(parsedData); }
                    catch (err) { console.error(`❌ [CallSocket] Callback error [${name}]:`, err); }
                });
                return;
            }

            console.log('⚠️ [CallSocket] Unhandled event:', event);
        } catch (error) {
            console.error('❌ [CallSocket] Parse error:', error);
        }
    }

    connect(sessionToken, userId, onCallEvent) {
        if (!sessionToken) {
            console.log('❌ [CallSocket] No sessionToken');
            return;
        }

        // ✅ Register callback immediately, before even connecting
        if (onCallEvent) {
            this._callCallbacks.set('__app__', onCallEvent);
        }

        if (this.stompClient?.active && this._connectedSessionToken === sessionToken) {
            console.log('⚠️ [CallSocket] Already connected with same token — skipping');
            return;
        }

        if (this.stompClient) {
            console.log('🔄 [CallSocket] Killing old connection');
            this.stompClient.deactivate();
            this.stompClient = null;
            this._connectedSessionToken = null;
            this._isSubscribed = false;
        }

        this._connectedSessionToken = sessionToken;

        this.stompClient = new Client({
            webSocketFactory: () => new SockJS('https://filmhookapps.com/ws'),
            connectHeaders: { sessionToken, userId },
            debug: (str) => console.log('🔧 [CallSTOMP]', str),
            reconnectDelay: 5000,
        });

        this.stompClient.onConnect = () => {
            console.log('✅ [CallSocket] Connected — userId:', userId);
            this.stompClient.subscribe('/user/queue/call', this._handleFrame);
            this._isSubscribed = true;

            if (this._onReadyCallback) {
                this._onReadyCallback();
                this._onReadyCallback = null;
            }
        };

        this.stompClient.onDisconnect = () => {
            this._isSubscribed = false;
            console.log('🔴 [CallSocket] Disconnected');
        };

        this.stompClient.onStompError = (f) =>
            console.error('❌ [CallSocket] STOMP error:', f.headers['message']);
        this.stompClient.onWebSocketError = (e) =>
            console.error('❌ [CallSocket] WS error:', e);

        this.stompClient.activate();
    }

    // ✅ Use .active consistently (not .connected)
    isConnected() {
        return !!this.stompClient?.active;
    }

    onReady(cb) {
        if (this._isSubscribed) cb();
        else this._onReadyCallback = cb;
    }

    setCallCallback(nameOrFn, fn) {
        if (typeof nameOrFn === 'function') {
            this._callCallbacks.set('__default__', nameOrFn);
        } else {
            this._callCallbacks.set(nameOrFn, fn);
        }
    }

    clearCallCallback(name) {
        this._callCallbacks.delete(name ?? '__default__');
    }

    clearAllCallCallbacks() {
        this._callCallbacks.clear();
    }

    sendMessage(destination, body) {
        if (!this.stompClient?.connected) {
            console.log('❌ [CallSocket] Cannot send — not connected');
            return;
        }
        this.stompClient.publish({ destination, body: JSON.stringify(body) });
    }

    disconnect() {
        if (this.stompClient) {
            this.stompClient.deactivate();
            this.stompClient = null;
            this._connectedSessionToken = null;
            this._isSubscribed = false;
            this._onReadyCallback = null;
        }
    }
}

export default new SocketService();
