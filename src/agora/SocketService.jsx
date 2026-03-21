import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const CALL_EVENTS = [
    'NEW_CALL_INCOMING',  // ✅ Added
    'CALL_REJECTED', 'CALL_CANCELLED',
    'CALL_ACCEPTED', 'CALL_ENDED', 'CALL_MISSED',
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
        console.log('📩 [CallSocket] RAW FRAME — active callbacks:', [...this._callCallbacks.keys()]);
        try {
            const parsedData = JSON.parse(message.body);
            const { event } = parsedData;

            if (CALL_EVENTS.includes(event)) {
                this._callCallbacks.forEach((fn, name) => {
                    try { fn(parsedData); }
                    catch (err) { console.error(`❌ [CallSocket] Call callback error [${name}]:`, err); }
                });
                return;
            }

            console.log('⚠️ [CallSocket] Unknown or non-call event ignored:', event);

        } catch (error) {
            console.error('❌ [CallSocket] Parse error:', error);
        }
    }

    connect(sessionToken, userId, onCallEvent) {
        if (!sessionToken) {
            console.log('❌ [CallSocket] Cannot connect — no sessionToken');
            return;
        }
        if (this.stompClient?.active && this._connectedSessionToken === sessionToken) {
            console.log('⚠️ [CallSocket] Already connected with same token — skipping');
            return;
        }
        if (this.stompClient) {
            console.log('🔄 [CallSocket] Killing old connection before reconnect');
            this.stompClient.deactivate();
            this.stompClient = null;
            this._connectedSessionToken = null;
            this._isSubscribed = false;
        }

        console.log('🔌 [CallSocket] Initiating connection for userId:', userId);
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
            console.log('📡 [CallSocket] Subscribed to /user/queue/call');
            this._isSubscribed = true;

            // ✅ Register the callback passed from App.js
            if (onCallEvent) {
                this._callCallbacks.set('__app__', onCallEvent);
                console.log('🔁 [CallSocket] App callback registered');
            }

            if (this._onReadyCallback) {
                console.log('🚀 [CallSocket] Firing onReady callback');
                this._onReadyCallback();
                this._onReadyCallback = null;
            }
        };

        this.stompClient.onDisconnect = () => {
            this._isSubscribed = false;
            console.log('🔴 [CallSocket] Disconnected — userId:', userId);
        };

        this.stompClient.onStompError = (f) =>
            console.log('❌ [CallSocket] STOMP error:', f.headers['message']);
        this.stompClient.onWebSocketError = (e) =>
            console.log('❌ [CallSocket] WS error:', e);

        this.stompClient.activate();
    }

    isConnected() {
        return !!this.stompClient?.connected;
    }

    onReady(cb) {
        if (this._isSubscribed) {
            console.log('🚀 [CallSocket] Already subscribed — firing onReady immediately');
            cb();
        } else {
            console.log('⏳ [CallSocket] Queuing onReady until subscription confirmed');
            this._onReadyCallback = cb;
        }
    }

    setCallCallback(nameOrFn, fn) {
        if (typeof nameOrFn === 'function') {
            this._callCallbacks.set('__default__', nameOrFn);
            console.log('🔁 [CallSocket] Call callback registered [legacy/default]');
        } else {
            this._callCallbacks.set(nameOrFn, fn);
            console.log(`🔁 [CallSocket] Call callback registered [${nameOrFn}]`);
        }
    }

    clearCallCallback(name) {
        if (name) {
            this._callCallbacks.delete(name);
            console.log(`🧹 [CallSocket] Call callback cleared [${name}]`);
        } else {
            this._callCallbacks.delete('__default__');
            console.log('🧹 [CallSocket] Call callback cleared [legacy/default]');
        }
    }

    clearAllCallCallbacks() {
        this._callCallbacks.clear();
        console.log('🧹 [CallSocket] All call callbacks cleared');
    }

    sendMessage(destination, body) {
        if (!this.stompClient || !this.stompClient.connected) {
            console.log('❌ [CallSocket] Cannot send — STOMP not connected');
            return;
        }
        this.stompClient.publish({ destination, body: JSON.stringify(body) });
        console.log('📤 [CallSocket] Sent to', destination, body);
    }

    disconnect() {
        if (this.stompClient) {
            this.stompClient.deactivate();
            this.stompClient = null;
            this._connectedSessionToken = null;
            this._isSubscribed = false;
            this._onReadyCallback = null;
            console.log('🔌 [CallSocket] Disconnected');
        }
    }
}

export default new SocketService();
