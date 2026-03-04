import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

class ChatSocketService {
    constructor() {
        this.stompClient = null;
        this._connectedSessionToken = null;
        this.onChatCallback = null;
        this.onCallCallback = null;
        this._handleFrame = this._handleFrame.bind(this);
    }

    _handleFrame(message) {
        console.log("📩 RAW FRAME RECEIVED on destination:", message.headers?.destination, "body:", message.body);
        try {
            const parsedData = JSON.parse(message.body);
            const event = parsedData.event;

            const isChatEvent = ['NEW_MESSAGE', 'MESSAGE_READ', 'MESSAGE_READ_BULK'].includes(event);
            const isCallEvent = ['CALL_INITIATED', 'CALL_ACCEPTED', 'CALL_REJECTED', 'CALL_ENDED', 'CALL_MISSED'].includes(event);

            if (isChatEvent) {
                if (this.onChatCallback) {
                    this.onChatCallback(parsedData);
                } else {
                    console.log("⚠️ No chat callback registered for event:", event);
                }
            } else if (isCallEvent) {
                if (this.onCallCallback) {
                    this.onCallCallback(parsedData);
                } else {
                    console.log("⚠️ No call callback registered for event:", event);
                }
            } else {
                console.log("⚠️ Unknown event, firing both callbacks:", event);
                if (this.onChatCallback) this.onChatCallback(parsedData);
                if (this.onCallCallback) this.onCallCallback(parsedData);
            }
        } catch (error) {
            console.log("❌ Parse error:", error);
        }
    }

    connect(sessionToken, userId) {
        if (!sessionToken) {
            console.log("❌ Cannot connect — sessionToken is null");
            return;
        }

        if (
            this.stompClient &&
            this.stompClient.active &&
            this._connectedSessionToken === sessionToken
        ) {
            console.log("⚠️ Already connected with same token — skipping");
            return;
        }

        if (this.stompClient) {
            this.stompClient.deactivate();
            this.stompClient = null;
            this._connectedSessionToken = null;
            console.log("🔄 Killed existing connection");
        }

        this._connectedSessionToken = sessionToken;

        this.stompClient = new Client({
            webSocketFactory: () => new SockJS('https://www.filmhookapps.com/ws'),
            connectHeaders: { sessionToken, userId },
            debug: (str) => console.log("STOMP:", str),
            reconnectDelay: 5000,
        });

        this.stompClient.onConnect = () => {
            console.log("✅ WebSocket Connected — userId:", userId);
            this.stompClient.subscribe('/user/queue/chat', this._handleFrame);
            this.stompClient.subscribe('/user/queue/call', this._handleFrame);
        };

        this.stompClient.onDisconnect = () => console.log("🔴 Disconnected");
        this.stompClient.onStompError = (f) => console.log("❌ STOMP error:", f.headers['message']);
        this.stompClient.onWebSocketError = (e) => console.log("❌ WS error:", e);

        this.stompClient.activate();
    }

    setChatCallback(fn) {
        this.onChatCallback = fn;
        console.log("🔁 Chat callback registered");
    }

    clearChatCallback() {
        this.onChatCallback = null;
        console.log("🧹 Chat callback cleared");
    }

    setCallCallback(fn) {
        this.onCallCallback = fn;
        console.log("🔁 Call callback registered");
    }

    clearCallCallback() {
        this.onCallCallback = null;
        console.log("🧹 Call callback cleared");
    }

    // Legacy aliases
    setCallback(fn) { this.setChatCallback(fn); }
    clearCallback() { this.clearChatCallback(); }

    sendMessage(destination, body) {
        if (!this.stompClient || !this.stompClient.active) {
            console.log("❌ Cannot send — not connected");
            return;
        }
        this.stompClient.publish({ destination, body: JSON.stringify(body) });
        console.log("📤 Sent to", destination, body);
    }

    disconnect() {
        if (this.stompClient) {
            this.stompClient.deactivate();
            this.stompClient = null;
            this._connectedSessionToken = null;
            console.log("🔌 Disconnected");
        }
    }
}

export default new ChatSocketService();