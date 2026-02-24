import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

class SocketService {
  constructor() {
    this.stompClient = null;
  }

  connect(sessionToken, userId, onMessageCallback) {
    if (this.stompClient && this.stompClient.active) {
      console.log("⚠️ WebSocket already connected");
      return;
    }

    this.stompClient = new Client({
      webSocketFactory: () =>
        new SockJS('https://www.filmhookapps.com/ws'),
      connectHeaders: {
        sessionToken: sessionToken,
        userId: userId,
      },
      debug: (str) => console.log("STOMP:", str),
      reconnectDelay: 5000,
    });

    this.stompClient.onConnect = () => {
      console.log("✅ WebSocket Connected");
      this.stompClient.subscribe('/user/queue/call', (message) => {
        try {
          const parsedData = JSON.parse(message.body);
          console.log("📩 WS MESSAGE:", parsedData);
          if (onMessageCallback) onMessageCallback(parsedData);
        } catch (error) {
          console.log("❌ Message parse error:", error);
        }
      });
    };

    this.stompClient.onStompError = (frame) => {
      console.log("❌ Broker error:", frame.headers['message']);
    };

    this.stompClient.onWebSocketError = (error) => {
      console.log("❌ WebSocket error:", error);
    };

    this.stompClient.activate();
  }

  // ✅ Add this method
  sendMessage(destination, body) {
    if (!this.stompClient || !this.stompClient.active) {
      console.log("❌ Cannot send — socket not connected");
      return;
    }

    this.stompClient.publish({
      destination: destination,
      body: JSON.stringify(body),
    });

    console.log("📤 Sent to", destination, body);
  }

  disconnect() {
    if (this.stompClient) {
      this.stompClient.deactivate();
      this.stompClient = null;
      console.log("🔌 WebSocket Disconnected");
    }
  }
}

export default new SocketService();
