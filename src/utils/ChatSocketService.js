import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

class ChatSocketService {
    constructor() {
        this.stompClient = null;
        this._connectedSessionToken = null;
        this._isSubscribed = false;
        this._onReadyCallback = null;
        this._disconnectTimer = null;

        this._chatCallbacks = new Map();

        this._handleFrame = this._handleFrame.bind(this);
    }

    _dispatch(name, parsedData) {
        const fn = this._chatCallbacks.get(name);
        if (fn) {
            try { fn(parsedData); }
            catch (err) { console.error(`❌ Chat callback error [${name}]:`, err); }
        } else {
            console.log(`⚠️ [ChatSocket] ${name} not registered — event dropped:`, parsedData.event);
        }
    }

    _handleFrame(message) {
        console.log('📩 RAW FRAME — active callbacks:', [...this._chatCallbacks.keys()]);
        console.log(
            '📩 RAW FRAME RECEIVED on destination:',
            message.headers?.destination,
            'body:',
            message.body,
        );
        try {
            const parsedData = JSON.parse(message.body);
            const { event } = parsedData;

            if (event === 'MESSAGE_READ' || event === 'MESSAGE_READ_BULK') {
                this._dispatch('chatScreen', parsedData);
                return;
            }

            if (event === 'NEW_MESSAGE') {
                const chatScreenFn = this._chatCallbacks.get('chatScreen');
                if (chatScreenFn) {
                    try { chatScreenFn(parsedData); }
                    catch (err) { console.error('❌ Chat callback error [chatScreen]:', err); }
                } else {
                    console.log('⚠️ [ChatSocket] chatScreen not registered — NEW_MESSAGE skipped for chat view');
                }
                return;
            }

            if (event === 'CHAT_LIST_UPDATE') {
                console.log('🔍 CHAT_LIST_UPDATE full data:', JSON.stringify(parsedData.data, null, 2));
                this._dispatch('chatProfiles', parsedData);
                this._dispatch('chatScreen', parsedData);
                return;
            }

            if (event === 'USER_ONLINE_STATUS') {
                console.log('🔍 USER_ONLINE_STATUS full data:', JSON.stringify(parsedData.data, null, 2));
                this._dispatch('chatProfiles', parsedData);
                return;
            }

            if (event === 'CHAT_LIST_MSG_STATUS') {
                this._dispatch('chatProfiles', parsedData);
                return;
            }

            if (event === 'TYPING') {
                const chatScreenFn = this._chatCallbacks.get('chatScreen');
                const chatProfilesFn = this._chatCallbacks.get('chatProfiles');

                if (chatScreenFn) {
                    try { chatScreenFn(parsedData); }
                    catch (err) { console.error('❌ Chat callback error [chatScreen]:', err); }
                }
                if (chatProfilesFn) {
                    try { chatProfilesFn(parsedData); }
                    catch (err) { console.error('❌ Chat callback error [chatProfiles]:', err); }
                }
                if (!chatScreenFn && !chatProfilesFn) {
                    console.log('⚠️ [ChatSocket] No callbacks registered for TYPING');
                }
                return;
            }

            if (event === 'MESSAGE_STATUS') {
                this._dispatch('chatScreen', parsedData);
                return;
            }

            if (event === 'MESSAGE_DELIVERED') {
                this._dispatch('chatScreen', parsedData);
                return;
            }

            if (event === 'VOICECHAT_PLAYED') {
                this._dispatch('chatScreen', parsedData);
                return;
            }

            if (event === 'DELETE_MESSAGE') {
                const chatScreenFn = this._chatCallbacks.get('chatScreen');
                const chatProfilesFn = this._chatCallbacks.get('chatProfiles');

                if (chatScreenFn) {
                    try { chatScreenFn(parsedData); }
                    catch (err) { console.error('❌ Chat callback error [chatScreen]:', err); }
                } else {
                    console.log('⚠️ [ChatSocket] chatScreen not registered — DELETE_MESSAGE skipped');
                }
                if (chatProfilesFn) {
                    try { chatProfilesFn(parsedData); }
                    catch (err) { console.error('❌ Chat callback error [chatProfiles]:', err); }
                } else {
                    console.log('⚠️ [ChatSocket] chatProfiles not registered — DELETE_MESSAGE skipped');
                }
                return;
            }

            console.log('⚠️ [ChatSocket] Unknown event:', event);

        } catch (error) {
            console.error('❌ Parse error:', error);
        }
    }

    connect(sessionToken, userId) {
        if (!sessionToken) {
            console.log('❌ [ChatSocket] Cannot connect — no sessionToken');
            return;
        }
        if (this.stompClient?.active && this._connectedSessionToken === sessionToken) {
            console.log('⚠️ [ChatSocket] Already connected with same token — skipping');
            return;
        }
        if (this.stompClient) {
            console.log('🔄 [ChatSocket] Killing old connection before reconnect');
            this.stompClient.deactivate();
            this.stompClient = null;
            this._connectedSessionToken = null;
            this._isSubscribed = false;
        }

        console.log('🔌 [ChatSocket] Initiating connection for userId:', userId);
        this._connectedSessionToken = sessionToken;

        this.stompClient = new Client({
            webSocketFactory: () => new SockJS('https://filmhookapps.com/ws'),
            connectHeaders: { sessionToken, userId },
            debug: (str) => console.log('🔧 [ChatSTOMP]', str),
            reconnectDelay: 5000,
        });

        this.stompClient.onConnect = () => {
            console.log('✅ [ChatSocket] Connected — userId:', userId);
            this.stompClient.subscribe('/user/queue/chat', this._handleFrame);
            console.log('📡 [ChatSocket] Subscribed to /user/queue/chat');
            this._isSubscribed = true;

            if (this._onReadyCallback) {
                console.log('🚀 [ChatSocket] Firing onReady callback');
                this._onReadyCallback();
                this._onReadyCallback = null;
            }
        };

        this.stompClient.onDisconnect = () => {
            this._isSubscribed = false;
            console.log('🔴 [ChatSocket] Disconnected — userId:', userId);
        };

        this.stompClient.onStompError = (f) =>
            console.log('❌ [ChatSocket] STOMP error:', f.headers['message']);
        this.stompClient.onWebSocketError = (e) =>
            console.log('❌ [ChatSocket] WS error:', e);

        this.stompClient.activate();
    }

    isConnected() {
        return !!this.stompClient?.connected;
    }

    onReady(cb) {
        if (this._isSubscribed) {
            console.log('🚀 [ChatSocket] Already subscribed — firing onReady immediately');
            cb();
        } else {
            console.log('⏳ [ChatSocket] Queuing onReady until subscription confirmed');
            this._onReadyCallback = cb;
        }
    }

    setChatCallback(nameOrFn, fn) {
        if (typeof nameOrFn === 'function') {
            this._chatCallbacks.set('__default__', nameOrFn);
            console.log('🔁 [ChatSocket] Chat callback registered [legacy/default]');
        } else {
            this._chatCallbacks.set(nameOrFn, fn);
            console.log(`🔁 [ChatSocket] Chat callback registered [${nameOrFn}]`);
        }
    }

    clearChatCallback(name) {
        if (name) {
            this._chatCallbacks.delete(name);
            console.log(`🧹 [ChatSocket] Chat callback cleared [${name}] — remaining:`, [...this._chatCallbacks.keys()]);
        } else {
            this._chatCallbacks.delete('__default__');
            console.log('🧹 [ChatSocket] Chat callback cleared [legacy/default]');
        }
    }

    clearAllChatCallbacks() {
        this._chatCallbacks.clear();
        console.log('🧹 [ChatSocket] All chat callbacks cleared');
    }

    // ─── Legacy aliases ───────────────────────────────────────────────────────
    setCallback(fn) { this.setChatCallback(fn); }
    clearCallback() { this.clearChatCallback(); }

    sendMessage(destination, body) {
        if (!this.stompClient || !this.stompClient.connected) {
            console.log('❌ [ChatSocket] Cannot send — STOMP not connected');
            return;
        }
        this.stompClient.publish({ destination, body: JSON.stringify(body) });
        console.log('📤 [ChatSocket] Sent to', destination, body);
    }

    disconnect(delay = 300) {
        if (this._disconnectTimer) {
            clearTimeout(this._disconnectTimer);
            this._disconnectTimer = null;
        }

        this._disconnectTimer = setTimeout(() => {
            console.log('🔌 [ChatSocket] disconnect timer fired — callbacks still registered:', [...this._chatCallbacks.keys()]);
            if (this._chatCallbacks.size === 0) {
                if (this.stompClient) {
                    console.log('🔌 [ChatSocket] No active callbacks — disconnecting');
                    this.stompClient.deactivate();
                    this.stompClient = null;
                    this._connectedSessionToken = null;
                    this._onReadyCallback = null;
                    this._isSubscribed = false;
                }
            } else {
                console.log('⚠️ [ChatSocket] Disconnect skipped — active callbacks:', [...this._chatCallbacks.keys()]);
            }
            this._disconnectTimer = null;
        }, delay);
    }

    cancelDisconnect() {
        if (this._disconnectTimer) {
            clearTimeout(this._disconnectTimer);
            this._disconnectTimer = null;
            console.log('✅ [ChatSocket] Pending disconnect cancelled');
        }
    }
}

export default new ChatSocketService();
