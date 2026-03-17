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
        this._callCallbacks = new Map();

        this._handleFrame = this._handleFrame.bind(this);
    }

    _dispatch(name, parsedData) {
        const fn = this._chatCallbacks.get(name);
        if (fn) {
            try { fn(parsedData); }
            catch (err) { console.error(`❌ Chat callback error [${name}]:`, err); }
        } else {
            console.log(`⚠️ [Socket] ${name} not registered — event dropped:`, parsedData.event);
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

            // ── ChatScreen ONLY ───────────────────────────────────────────────
            // MESSAGE_READ   → single tick → double blue tick
            // MESSAGE_READ_BULK → bulk tick update
            if (event === 'MESSAGE_READ' || event === 'MESSAGE_READ_BULK') {
                this._dispatch('chatScreen', parsedData);
                return;
            }

            // ── NEW_MESSAGE → ChatScreen (if open) + ChatProfiles (always) ───
            // ChatScreen:    adds real-time bubble
            // ChatProfiles:  updates latest message preview + unread badge
            if (event === 'NEW_MESSAGE') {
                const chatScreenFn = this._chatCallbacks.get('chatScreen');
                if (chatScreenFn) {
                    try { chatScreenFn(parsedData); }
                    catch (err) { console.error('❌ Chat callback error [chatScreen]:', err); }
                } else {
                    console.log('⚠️ [Socket] chatScreen not registered — NEW_MESSAGE skipped for chat view (user not in chat)');
                }
                return;
            }

            // ── ChatProfiles ONLY ─────────────────────────────────────────────
            // CHAT_LIST_UPDATE → reorder list, update latest message preview
            // ONLINE_STATUS    → show/hide green dot
            if (event === 'CHAT_LIST_UPDATE') {
                console.log('🔍 CHAT_LIST_UPDATE full data:', JSON.stringify(parsedData.data, null, 2));
                this._dispatch('chatProfiles', parsedData);
                this._dispatch('chatScreen', parsedData);    // ✅ also update tick in chat screen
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

            // ── BOTH screens ──────────────────────────────────────────────────
            // TYPING → bubble in ChatScreen + "Typing..." label in ChatProfiles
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
                    console.log('⚠️ [Socket] No callbacks registered for TYPING');
                }
                return;
            }

            if (event === 'MESSAGE_STATUS') {
                this._dispatch('chatScreen', parsedData);
                return;
            }

            // After MESSAGE_STATUS handler
            if (event === 'MESSAGE_DELIVERED') {
                this._dispatch('chatScreen', parsedData);
                return;
            }

            if (event === 'VOICECHAT_PLAYED') {
                this._dispatch('chatScreen', parsedData);
                return;
            }
            // ✅ Fix — dispatch to BOTH, same pattern as NEW_MESSAGE and TYPING
            if (event === 'DELETE_MESSAGE') {
                const chatScreenFn = this._chatCallbacks.get('chatScreen');
                const chatProfilesFn = this._chatCallbacks.get('chatProfiles');

                if (chatScreenFn) {
                    try { chatScreenFn(parsedData); }
                    catch (err) { console.error('❌ Chat callback error [chatScreen]:', err); }
                } else {
                    console.log('⚠️ [Socket] chatScreen not registered — DELETE_MESSAGE skipped for chat view');
                }

                if (chatProfilesFn) {
                    try { chatProfilesFn(parsedData); }
                    catch (err) { console.error('❌ Chat callback error [chatProfiles]:', err); }
                } else {
                    console.log('⚠️ [Socket] chatProfiles not registered — DELETE_MESSAGE skipped for list view');
                }
                return;
            }

            // ── Call events ───────────────────────────────────────────────────
            const isCallEvent = [
                'CALL_INITIATED', 'CALL_ACCEPTED',
                'CALL_REJECTED', 'CALL_ENDED', 'CALL_MISSED',
            ].includes(event);

            if (isCallEvent) {
                this._callCallbacks.forEach((fn, name) => {
                    try { fn(parsedData); }
                    catch (err) { console.error(`❌ Call callback error [${name}]:`, err); }
                });
                return;
            }

            console.log('⚠️ [Socket] Unknown event:', event);

        } catch (error) {
            console.error('❌ Parse error:', error);
        }
    }

    // ─── Connect ─────────────────────────────────────────────────────────────
    connect(sessionToken, userId) {
        if (!sessionToken) {
            console.log('❌ [Socket] Cannot connect — no sessionToken');
            return;
        }
        if (this.stompClient?.active && this._connectedSessionToken === sessionToken) {
            console.log('⚠️ [Socket] Already connected with same token — skipping');
            return;
        }
        if (this.stompClient) {
            console.log('🔄 [Socket] Killing old connection before reconnect');
            this.stompClient.deactivate();
            this.stompClient = null;
            this._connectedSessionToken = null;
            this._isSubscribed = false;
        }

        console.log('🔌 [Socket] Initiating connection for userId:', userId);
        this._connectedSessionToken = sessionToken;

        this.stompClient = new Client({
            webSocketFactory: () => new SockJS('https://filmhookapps.com/ws'),
            connectHeaders: { sessionToken, userId },
            debug: (str) => console.log('🔧 [STOMP]', str),
            reconnectDelay: 5000,
        });

        this.stompClient.onConnect = () => {
            console.log('✅ [Socket] Connected — userId:', userId, '| active:', this.stompClient?.active);
            this.stompClient.subscribe('/user/queue/chat', this._handleFrame);
            console.log('📡 [Socket] Subscribed to /user/queue/chat');
            this._isSubscribed = true;

            if (this._onReadyCallback) {
                console.log('🚀 [Socket] Firing onReady callback after confirmed subscription');
                this._onReadyCallback();
                this._onReadyCallback = null;
            }
        };

        this.stompClient.onDisconnect = () => {
            this._isSubscribed = false;
            console.log('🔴 [Socket] Disconnected — userId:', userId);
        };

        this.stompClient.onStompError = (f) =>
            console.log('❌ [Socket] STOMP error:', f.headers['message']);
        this.stompClient.onWebSocketError = (e) =>
            console.log('❌ [Socket] WS error:', e);

        this.stompClient.activate();
    }

    // ─── Health check ─────────────────────────────────────────────────────────
    isConnected() {
        const connected = !!this.stompClient?.connected;
        console.log('🔍 [Socket] isConnected check:', connected);
        return connected;
    }

    // ─── onReady ──────────────────────────────────────────────────────────────
    onReady(cb) {
        if (this._isSubscribed) {
            console.log('🚀 [Socket] Already subscribed — firing onReady immediately');
            cb();
        } else {
            console.log('⏳ [Socket] Queuing onReady until subscription confirmed');
            this._onReadyCallback = cb;
        }
    }

    // ─── Chat callbacks ───────────────────────────────────────────────────────
    setChatCallback(nameOrFn, fn) {
        if (typeof nameOrFn === 'function') {
            this._chatCallbacks.set('__default__', nameOrFn);
            console.log('🔁 Chat callback registered [legacy/default]');
        } else {
            this._chatCallbacks.set(nameOrFn, fn);
            console.log(`🔁 Chat callback registered [${nameOrFn}]`);
        }
    }

    clearChatCallback(name) {
        if (name) {
            this._chatCallbacks.delete(name);
            console.log(`🧹 Chat callback cleared [${name}] — remaining:`, [...this._chatCallbacks.keys()]);
        } else {
            this._chatCallbacks.delete('__default__');
            console.log('🧹 Chat callback cleared [legacy/default]');
        }
    }

    clearAllChatCallbacks() {
        this._chatCallbacks.clear();
        console.log('🧹 All chat callbacks cleared');
    }

    // ─── Call callbacks ───────────────────────────────────────────────────────
    setCallCallback(nameOrFn, fn) {
        if (typeof nameOrFn === 'function') {
            this._callCallbacks.set('__default__', nameOrFn);
            console.log('🔁 Call callback registered [legacy/default]');
        } else {
            this._callCallbacks.set(nameOrFn, fn);
            console.log(`🔁 Call callback registered [${nameOrFn}]`);
        }
    }

    clearCallCallback(name) {
        if (name) {
            this._callCallbacks.delete(name);
            console.log(`🧹 Call callback cleared [${name}]`);
        } else {
            this._callCallbacks.delete('__default__');
            console.log('🧹 Call callback cleared [legacy/default]');
        }
    }

    clearAllCallCallbacks() {
        this._callCallbacks.clear();
        console.log('🧹 All call callbacks cleared');
    }

    // ─── Legacy aliases ───────────────────────────────────────────────────────
    setCallback(fn) { this.setChatCallback(fn); }
    clearCallback() { this.clearChatCallback(); }

    // ─── Send ─────────────────────────────────────────────────────────────────
    sendMessage(destination, body) {
        if (!this.stompClient || !this.stompClient.connected) {
            console.log('❌ Cannot send — STOMP not connected yet');
            return;
        }

        this.stompClient.publish({
            destination,
            body: JSON.stringify(body),
        });

        console.log('📤 Sent to', destination, body);
    }

    // ─── Disconnect (deferred — only fires if no callbacks remain) ────────────
    disconnect(delay = 300) {
        if (this._disconnectTimer) {
            clearTimeout(this._disconnectTimer);
            this._disconnectTimer = null;
        }

        this._disconnectTimer = setTimeout(() => {
            console.log('🔌 [Socket] disconnect timer fired — callbacks still registered:', [...this._chatCallbacks.keys()]);
            if (this._chatCallbacks.size === 0) {
                if (this.stompClient) {
                    console.log('🔌 [Socket] No active callbacks — disconnecting now');
                    this.stompClient.deactivate();
                    this.stompClient = null;
                    this._connectedSessionToken = null;
                    this._onReadyCallback = null;
                    this._isSubscribed = false;
                }
            } else {
                console.log('⚠️ [Socket] Disconnect skipped — active callbacks:', [...this._chatCallbacks.keys()]);
            }
            this._disconnectTimer = null;
        }, delay);
    }

    // ─── Cancel pending disconnect ────────────────────────────────────────────
    cancelDisconnect() {
        if (this._disconnectTimer) {
            clearTimeout(this._disconnectTimer);
            this._disconnectTimer = null;
            console.log('✅ [Socket] Pending disconnect cancelled');
        }
    }
}

export default new ChatSocketService();